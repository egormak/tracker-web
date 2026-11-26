import { useEffect, useRef, useState, useCallback } from 'react'
import { api, RunningTask, getTimerWebSocketUrl } from '../api/client'

export interface TimerEvent {
  type:
    | 'TASK_STARTED'
    | 'TASK_PAUSED'
    | 'TASK_RESUMED'
    | 'TASK_STOPPED'
    | 'TASK_ADJUSTED'
    | 'HEARTBEAT_ACK'
    | 'STATE_SYNC'
    | 'DAY_CLOSED'
  task_name?: string
  role?: string
  duration?: number
  reason?: string
  server_time: number
  // RunningTask[] for STATE_SYNC, a RunningTask for task events, a DayClosedDetail for DAY_CLOSED
  data?: unknown
}

// Payload of DAY_CLOSED: a previous day's schedule became fully done.
export interface DayClosedDetail {
  day: string
  date: string
}

// Window events other widgets listen to (no global store in this app).
export const DAY_CLOSED_EVENT = 'day-closed'
export const DEBT_UPDATED_EVENT = 'debt-updated'

export function useTimerSync(onServerAutoStop?: (taskName: string, reason?: string, role?: string) => void) {
  const [runningTasks, setRunningTasks] = useState<RunningTask[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [serverTimeOffset, setServerTimeOffset] = useState(0) // serverTime - localTime

  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<number | undefined>(undefined)
  const reconnectAttemptsRef = useRef(0)
  const runningTasksRef = useRef<RunningTask[]>([])
  runningTasksRef.current = runningTasks

  const onServerAutoStopRef = useRef(onServerAutoStop)
  onServerAutoStopRef.current = onServerAutoStop

  // Manual fallback fetch
  const fetchStatus = useCallback(async () => {
    try {
      const res = await api.getRunningTasks()
      setRunningTasks(res.data || [])
    } catch (e) {
      console.error('Failed to fetch running tasks via HTTP fallback', e)
    }
  }, [])

  // Connect WebSocket
  useEffect(() => {
    let unmounted = false

    const connect = () => {
      if (unmounted) return

      try {
        const wsUrl = getTimerWebSocketUrl()
        const ws = new WebSocket(wsUrl)
        wsRef.current = ws

        ws.onopen = () => {
          if (unmounted) {
            ws.close()
            return
          }
          setIsConnected(true)
          reconnectAttemptsRef.current = 0
          console.log('⚡ Timer WebSocket connected to', wsUrl)
        }

        ws.onmessage = (event) => {
          try {
            const data: TimerEvent = JSON.parse(event.data)
            if (data.server_time) {
              setServerTimeOffset(data.server_time - Date.now())
            }

            switch (data.type) {
              case 'STATE_SYNC':
                if (Array.isArray(data.data)) {
                  setRunningTasks(data.data)
                }
                break

              case 'TASK_STARTED':
              case 'TASK_RESUMED': {
                const task = data.data as RunningTask | undefined
                if (task && task.task_name) {
                  setRunningTasks((prev) => [
                    ...prev.filter((t) => t.task_name !== task.task_name),
                    task,
                  ])
                }
                break
              }

              case 'TASK_PAUSED': {
                const task = data.data as RunningTask | undefined
                if (task && task.task_name) {
                  setRunningTasks((prev) =>
                    prev.map((t) => (t.task_name === task.task_name ? task : t))
                  )
                }
                break
              }

              case 'TASK_STOPPED':
                if (data.task_name) {
                  const stoppingTask = runningTasksRef.current.find((t) => t.task_name === data.task_name)
                  setRunningTasks((prev) => prev.filter((t) => t.task_name !== data.task_name))
                  if (data.reason && data.reason !== 'manual') {
                    onServerAutoStopRef.current?.(data.task_name, data.reason, stoppingTask?.role || data.role)
                  }
                }
                // Every stop may pay off debt, so debt widgets refetch.
                window.dispatchEvent(new CustomEvent(DEBT_UPDATED_EVENT))
                break

              case 'DAY_CLOSED': {
                const closed = data.data as Partial<DayClosedDetail> | undefined
                if (closed && closed.day) {
                  const detail: DayClosedDetail = { day: closed.day, date: closed.date || '' }
                  window.dispatchEvent(new CustomEvent<DayClosedDetail>(DAY_CLOSED_EVENT, { detail }))
                  window.dispatchEvent(new CustomEvent(DEBT_UPDATED_EVENT))
                }
                break
              }

              case 'TASK_ADJUSTED': {
                const task = data.data as RunningTask | undefined
                if (task && task.task_name) {
                  setRunningTasks((prev) =>
                    prev.map((t) => (t.task_name === task.task_name ? task : t))
                  )
                }
                break
              }

              case 'HEARTBEAT_ACK': {
                const task = data.data as RunningTask | undefined
                if (task && task.task_name) {
                  setRunningTasks((prev) =>
                    prev.map((t) => (t.task_name === task.task_name ? task : t))
                  )
                }
                break
              }
            }
          } catch (err) {
            console.error('Failed to parse WebSocket message', err)
          }
        }

        ws.onerror = (err) => {
          console.warn('Timer WebSocket encountered error', err)
        }

        ws.onclose = () => {
          setIsConnected(false)
          wsRef.current = null
          if (!unmounted) {
            // Exponential backoff reconnect
            const delay = Math.min(10000, 1000 * Math.pow(1.5, reconnectAttemptsRef.current))
            reconnectAttemptsRef.current += 1
            reconnectTimeoutRef.current = window.setTimeout(connect, delay)
          }
        }
      } catch (err) {
        console.warn('Failed to initiate WebSocket connection, falling back to HTTP', err)
        setIsConnected(false)
        if (!unmounted) {
          reconnectTimeoutRef.current = window.setTimeout(connect, 5000)
        }
      }
    }

    // Initial fetch to have data instantly
    fetchStatus()
    connect()

    return () => {
      unmounted = true
      if (reconnectTimeoutRef.current) {
        window.clearTimeout(reconnectTimeoutRef.current)
      }
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [fetchStatus])

  // Periodic heartbeat every 25 seconds for active running tasks
  useEffect(() => {
    const interval = window.setInterval(() => {
      const active = runningTasksRef.current.find((t) => t.is_running)
      if (active) {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: 'heartbeat', task_name: active.task_name }))
        } else {
          // HTTP fallback heartbeat
          api.sendHeartbeat(active.task_name).catch((e) => console.warn('Heartbeat HTTP fallback failed', e))
        }
      }
    }, 25000)

    return () => window.clearInterval(interval)
  }, [])

  // Re-sync on visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchStatus()
        const active = runningTasksRef.current.find((t) => t.is_running)
        if (active && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: 'heartbeat', task_name: active.task_name }))
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [fetchStatus])

  return {
    runningTasks,
    setRunningTasks,
    isConnected,
    serverTimeOffset,
    refreshStatus: fetchStatus,
  }
}
