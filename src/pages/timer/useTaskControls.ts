import { useCallback } from 'react'
import type { Dispatch, FormEvent, MutableRefObject, SetStateAction } from 'react'
import { api, RunningTask, TaskResult } from '../../api/client'
import { soundSynth } from '../../utils/audio'
import { DEBT_UPDATED_EVENT } from '../../hooks/useTimerSync'
import type { BatchSession, ComboItem } from '../../utils/timerSessions'
import { errorMessage } from '../../utils/errors'
import { NextTaskInfo, TimerRole, isSameTask } from './planning'
import type { TimerMode } from './useTimerForm'

type AdvanceFn = (taskName?: string, force?: boolean) => Promise<void>

interface TaskControlsArgs {
  taskName: string
  setTaskName: Dispatch<SetStateAction<string>>
  role: TimerRole
  timerMode: TimerMode
  targetMinutes: number
  availableTasks: TaskResult[]
  runningTasks: RunningTask[]
  setRunningTasks: Dispatch<SetStateAction<RunningTask[]>>
  setMsg: Dispatch<SetStateAction<string | null>>
  setError: Dispatch<SetStateAction<string | null>>
  setNextTaskInfo: Dispatch<SetStateAction<NextTaskInfo | null>>
  setShowBreakSelector: Dispatch<SetStateAction<boolean>>
  playCompletionCue: (taskName: string, roleHint?: string) => void
  runningTasksRef: MutableRefObject<RunningTask[]>
  comboQueueRef: MutableRefObject<ComboItem[]>
  batchSessionRef: MutableRefObject<BatchSession | null>
  advanceComboStepRef: MutableRefObject<AdvanceFn | undefined>
  advanceBatchSessionRef: MutableRefObject<AdvanceFn | undefined>
}

// Start, stop, pause, resume and adjust a running timer
export function useTaskControls({
  taskName,
  setTaskName,
  role,
  timerMode,
  targetMinutes,
  availableTasks,
  runningTasks,
  setRunningTasks,
  setMsg,
  setError,
  setNextTaskInfo,
  setShowBreakSelector,
  playCompletionCue,
  runningTasksRef,
  comboQueueRef,
  batchSessionRef,
  advanceComboStepRef,
  advanceBatchSessionRef,
}: TaskControlsArgs) {
  const handleStart = async (e?: FormEvent, forceTaskInfo?: NextTaskInfo) => {
    if (e) e.preventDefault()
    setMsg(null)
    setError(null)

    let tName = forceTaskInfo ? forceTaskInfo.taskName : taskName
    let tRole = forceTaskInfo ? forceTaskInfo.role : role
    const tTarget = forceTaskInfo
      ? forceTaskInfo.targetDuration
      : timerMode === 'pomodoro'
      ? targetMinutes
      : undefined
    const tSource = forceTaskInfo ? forceTaskInfo.sourceDay : undefined

    tName = tName.trim()
    if (!tName) {
      setError('Введите название задачи')
      return
    }

    if (!forceTaskInfo) {
      const match = availableTasks.find((t) => t.name.trim().toLowerCase() === tName.toLowerCase())
      if (match) {
        tName = match.name
        tRole = (match.role as 'work' | 'learn' | 'rest') || role
      }
    }

    if (runningTasks.some((t) => t.task_name.toLowerCase() === tName.toLowerCase())) {
      setError(`Задача '${tName}' уже активна`)
      return
    }

    try {
      const r = await api.startTask({
        task_name: tName,
        role: tRole,
        target_duration: tTarget,
        source_day: tSource,
        origin: forceTaskInfo?.origin,
      })
      soundSynth.playStart()
      setRunningTasks((prev) => [...prev.filter((t) => t.task_name !== tName), r.data])
      setTaskName('')
      setNextTaskInfo(null)
      setShowBreakSelector(false)
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  const handleStop = async (tName: string, autoBlocked: boolean = false) => {
    setMsg(null)
    setError(null)
    // Captured before the await: the WebSocket TASK_STOPPED removes the task meanwhile
    const stoppingRole = runningTasksRef.current.find((t) => isSameTask(t.task_name, tName))?.role
    const isCombo = comboQueueRef.current.length > 0
    const isBatch = Boolean(batchSessionRef.current)
    try {
      await api.stopTask({ task_name: tName })
    } catch (e) {
      // If error is "no running task found", it means server watchdog or another process already stopped it.
      const message = errorMessage(e)
      if (!message.toLowerCase().includes('no running task')) {
        setError(message)
      }
    }

    setRunningTasks((prev) => prev.filter((t) => t.task_name !== tName))

    // Refresh ramp status after task stop to update ladder step
    api.getRampStatus().then((newStatus) => {
      window.dispatchEvent(new CustomEvent('ramp-updated', { detail: newStatus }))
    }).catch(() => {})
    // The stop may have paid off debt (the WebSocket also signals this when connected)
    window.dispatchEvent(new CustomEvent(DEBT_UPDATED_EVENT))

    if (autoBlocked || isCombo || isBatch) {
      playCompletionCue(tName, stoppingRole)
      setMsg(`🎉 Спринт завершен для '${tName}'!`)
      // Through refs: the batch flow is created after these controls
      if (isCombo) {
        await advanceComboStepRef.current?.(tName)
      } else if (isBatch) {
        await advanceBatchSessionRef.current?.(tName)
      }
    } else {
      soundSynth.playPause()
      setMsg(`Задача '${tName}' остановлена и сохранена`)
    }

    // Offer a break after a focus block; combo and batch flows pick the next step themselves.
    if (!isCombo && !isBatch && (stoppingRole === 'work' || stoppingRole === 'learn')) {
      setShowBreakSelector(true)
    }
  }

  // Stable (state setters only), so the hotkey toggle still changes only with runningTasks
  const handlePause = useCallback(
    async (tName: string) => {
      setError(null)
      try {
        const r = await api.pauseTask({ task_name: tName })
        soundSynth.playPause()
        setRunningTasks((prev) => prev.map((t) => (t.task_name === tName ? r.data : t)))
      } catch (e) {
        setError(errorMessage(e))
      }
    },
    [setRunningTasks, setError]
  )

  const handleResume = useCallback(
    async (tName: string) => {
      setError(null)
      try {
        const r = await api.resumeTask({ task_name: tName })
        soundSynth.playStart()
        setRunningTasks((prev) => prev.map((t) => (t.task_name === tName ? r.data : t)))
      } catch (e) {
        setError(errorMessage(e))
      }
    },
    [setRunningTasks, setError]
  )

  const handleAdjustRunningDuration = async (tName: string, deltaMin: number) => {
    setError(null)
    try {
      const r = await api.adjustRunningTask(tName, deltaMin)
      setRunningTasks((prev) => prev.map((t) => (t.task_name === tName ? r.data : t)))
    } catch {
      setRunningTasks((prev) =>
        prev.map((t) => {
          if (t.task_name !== tName) return t
          const cur = t.target_duration || targetMinutes
          const next = Math.max(5, cur + deltaMin)
          return { ...t, target_duration: next }
        })
      )
    }
  }

  return { handleStart, handleStop, handlePause, handleResume, handleAdjustRunningDuration }
}
