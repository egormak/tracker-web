import { useEffect, useState } from 'react'
import { api, TaskResult, WeeklyStatsResponse, RunningTask } from '../../api/client'
import { errorMessage } from '../../utils/errors'

export interface DashboardData {
  tasks: TaskResult[]
  weeklyStats: WeeklyStatsResponse | null
  runningTasks: RunningTask[]
  error: string | null
  loading: boolean
  handleApplySchedule: () => Promise<void>
}

// Today's tasks, weekly stats and running tasks, loaded once on mount; applying the schedule reloads the first two
export function useDashboardData(): DashboardData {
  const [tasks, setTasks] = useState<TaskResult[]>([])
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStatsResponse | null>(null)
  const [runningTasks, setRunningTasks] = useState<RunningTask[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const [state, ws, rt] = await Promise.all([
          api.getDashboardState(),
          api.getWeeklyStats(),
          api.getRunningTasks().catch(() => ({ data: [] })),
        ])
        if (!mounted) return
        setTasks(state.today_tasks)
        setWeeklyStats(ws)
        setRunningTasks(rt.data || [])
      } catch (e) {
        setError(errorMessage(e))
      } finally {
        setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [])

  const handleApplySchedule = async () => {
    try {
      setError(null)
      await api.applySchedule()
      const [state, ws] = await Promise.all([
        api.getDashboardState(),
        api.getWeeklyStats(),
      ])
      setTasks(state.today_tasks)
      setWeeklyStats(ws)
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return { tasks, weeklyStats, runningTasks, error, loading, handleApplySchedule }
}
