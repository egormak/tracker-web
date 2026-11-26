import { useCallback } from 'react'
import type { Dispatch, FormEvent, SetStateAction } from 'react'
import { api, RunningTask, TaskResult, PlanPercentResponse } from '../../api/client'
import { soundSynth } from '../../utils/audio'
import { clearStoredBatch, saveStoredBatch } from '../../utils/timerSessions'
import { errorMessage } from '../../utils/errors'
import {
  NextTaskInfo,
  TimerRole,
  isSameTask,
  nextBatchSession,
  planTargetDuration,
  remainingAfterStep,
  startBatchSession,
} from './planning'
import type { BatchSessionState } from './useBatchSession'
import type { TimerMode } from './useTimerForm'

interface BatchFlowArgs {
  batch: BatchSessionState
  availableTasks: TaskResult[]
  role: TimerRole
  setRole: Dispatch<SetStateAction<TimerRole>>
  setTaskName: Dispatch<SetStateAction<string>>
  setTargetMinutes: Dispatch<SetStateAction<number>>
  setTimerMode: Dispatch<SetStateAction<TimerMode>>
  runningTasks: RunningTask[]
  setRunningTasks: Dispatch<SetStateAction<RunningTask[]>>
  setNextTaskInfo: Dispatch<SetStateAction<NextTaskInfo | null>>
  setMsg: Dispatch<SetStateAction<string | null>>
  setError: Dispatch<SetStateAction<string | null>>
  handleStart: (e?: FormEvent, forceTaskInfo?: NextTaskInfo) => Promise<void>
}

// Batch session by plan: pick the next plan task, start a step, advance after a finish, abort
export function useBatchFlow({
  batch,
  availableTasks,
  role,
  setRole,
  setTaskName,
  setTargetMinutes,
  setTimerMode,
  runningTasks,
  setRunningTasks,
  setNextTaskInfo,
  setMsg,
  setError,
  handleStart,
}: BatchFlowArgs) {
  const { setBatchSession, batchSessionRef, lastHandledBatchStepRef } = batch

  // Changes only with availableTasks; advanceBatchSession below depends on it
  const fetchNextTask = useCallback(async (): Promise<NextTaskInfo | null> => {
    try {
      let r: PlanPercentResponse | null = null
      try {
        r = await api.getTaskPlanPercentWithSchedule()
      } catch (err) {
        console.warn('getTaskPlanPercentWithSchedule failed, falling back to getTaskPlanPercent', err)
      }
      if (!r || !r.task_name) {
        r = await api.getTaskPlanPercent()
      }
      if (!r || !r.task_name) {
        throw new Error('Нет доступных задач по плану')
      }
      const tName = r.task_name
      const taskDef = availableTasks.find((t) => t.name.toLowerCase() === tName.toLowerCase())
      const tRole = taskDef?.role || 'work'
      return {
        taskName: tName,
        role: tRole,
        targetDuration: planTargetDuration(r.time_left, taskDef?.time_duration),
        sourceDay: r.source_day,
        percent: r.percent,
      }
    } catch (e) {
      setError(errorMessage(e) || 'Ошибка загрузки задачи по плану')
      return null
    }
  }, [availableTasks, setError])

  const advanceBatchSession = useCallback(
    async (finishedTaskName?: string, force: boolean = false) => {
      const session = batchSessionRef.current
      if (!session) return

      if (
        !force &&
        finishedTaskName &&
        !isSameTask(session.currentTaskName, finishedTaskName)
      ) {
        return
      }

      if (!force && lastHandledBatchStepRef.current === session.step) {
        return
      }
      lastHandledBatchStepRef.current = session.step

      const newRemaining = remainingAfterStep(session)

      if (newRemaining <= 0) {
        clearStoredBatch()
        setBatchSession(null)
        batchSessionRef.current = null
        lastHandledBatchStepRef.current = -1
        setMsg(`🎉 Пакетная сессия ${session.totalMinutes}м полностью выполнена!`)
        return
      }

      const nextStep = session.step + 1
      const nextTaskInfo = await fetchNextTask()

      if (!nextTaskInfo) {
        const updated = {
          ...session,
          remainingMinutes: newRemaining,
          step: nextStep,
        }
        setBatchSession(updated)
        batchSessionRef.current = updated
        saveStoredBatch(updated)
        setMsg(`Пакетная сессия: шаг ${session.step} завершен. Осталось ${newRemaining} мин в пакете.`)
        return
      }

      // Clamp targetDuration to min(nextTask.timeLeft, newRemaining)
      const updatedSession = nextBatchSession(session, newRemaining, nextTaskInfo)
      const nextDuration = updatedSession.currentTaskDuration

      setBatchSession(updatedSession)
      batchSessionRef.current = updatedSession
      saveStoredBatch(updatedSession)

      setTaskName(nextTaskInfo.taskName)
      setRole((nextTaskInfo.role as 'work' | 'learn' | 'rest') || 'work')
      setTargetMinutes(nextDuration)
      setTimerMode('pomodoro')

      setMsg(
        `Сессия ${session.totalMinutes}м (шаг ${nextStep}: ${nextDuration} мин) готова к запуску: ${nextTaskInfo.taskName}. Осталось в пакете: ${newRemaining} мин.`
      )
    },
    [fetchNextTask, batchSessionRef, lastHandledBatchStepRef, setBatchSession, setMsg, setTaskName, setRole, setTargetMinutes, setTimerMode]
  )

  const startBatchStep = useCallback(async () => {
    const session = batchSessionRef.current
    if (!session) return

    const preparedTask: NextTaskInfo = {
      taskName: session.currentTaskName,
      role: session.currentRole || role,
      targetDuration: session.currentTaskDuration,
    }

    lastHandledBatchStepRef.current = -1

    try {
      const res = await api.startTask({
        task_name: preparedTask.taskName,
        role: preparedTask.role || 'work',
        target_duration: preparedTask.targetDuration,
      })
      soundSynth.playStart()
      setRunningTasks((prev) => [...prev.filter((t) => t.task_name !== preparedTask.taskName), res.data])
      setTaskName('')
      setNextTaskInfo(null)
      setMsg(
        `⚡️ Сессия ${session.totalMinutes}м (шаг ${session.step}: ${session.currentTaskDuration} мин) — ${session.currentTaskName}. Осталось в пакете: ${session.remainingMinutes} мин.`
      )
    } catch (err) {
      console.error('Failed to start batch step', err)
      setError(`Ошибка запуска шага сессии: ${errorMessage(err) || err}`)
    }
  }, [role, setRunningTasks, batchSessionRef, lastHandledBatchStepRef, setTaskName, setNextTaskInfo, setMsg, setError])

  const handleAbortBatch = useCallback(() => {
    clearStoredBatch()
    setBatchSession(null)
    batchSessionRef.current = null
    lastHandledBatchStepRef.current = -1
    setMsg('Пакетная сессия отменена')
  }, [batchSessionRef, lastHandledBatchStepRef, setBatchSession, setMsg])

  const handleBatchSession = async (batchMinutes: number) => {
    setMsg(null)
    setError(null)
    const taskInfo = await fetchNextTask()
    if (!taskInfo) return

    // Clamp task targetDuration if schedule timeLeft is smaller than batchMinutes
    const session = startBatchSession(batchMinutes, taskInfo)
    const taskDuration = session.currentTaskDuration

    setBatchSession(session)
    batchSessionRef.current = session
    saveStoredBatch(session)
    lastHandledBatchStepRef.current = -1

    const preparedTask: NextTaskInfo = {
      ...taskInfo,
      targetDuration: taskDuration,
    }

    setTaskName(preparedTask.taskName)
    setRole((preparedTask.role as 'work' | 'learn' | 'rest') || 'work')
    setTargetMinutes(taskDuration)
    setTimerMode('pomodoro')

    if (!runningTasks.some((t) => t.task_name.toLowerCase() === preparedTask.taskName.toLowerCase())) {
      await handleStart(undefined, preparedTask)
      setMsg(`⚡️ Сессия ${batchMinutes}м (шаг 1: ${taskDuration} мин) — ${preparedTask.taskName}`)
    } else {
      setMsg(`Подготовлена сессия ${batchMinutes}м (шаг 1: ${taskDuration} мин) — ${preparedTask.taskName}`)
    }
  }

  return { fetchNextTask, advanceBatchSession, startBatchStep, handleAbortBatch, handleBatchSession }
}
