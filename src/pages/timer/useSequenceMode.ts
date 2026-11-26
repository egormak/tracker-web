import { useEffect, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { api, RunningTask, TaskResult, RolloverTask } from '../../api/client'
import { errorMessage } from '../../utils/errors'
import { NextTaskInfo, sequenceStepDuration } from './planning'

export type SequenceMode = 'none' | 'percent' | 'backlog' | 'evening'

interface SequenceModeArgs {
  availableTasks: TaskResult[]
  targetMinutes: number
  runningTasks: RunningTask[]
  setMsg: Dispatch<SetStateAction<string | null>>
  setError: Dispatch<SetStateAction<string | null>>
}

// Sequence modes (plan percent, backlog, evening focus): propose the next task when no timer runs
export function useSequenceMode({ availableTasks, targetMinutes, runningTasks, setMsg, setError }: SequenceModeArgs) {
  const [sequenceMode, setSequenceMode] = useState<SequenceMode>('none')
  const [nextTaskInfo, setNextTaskInfo] = useState<NextTaskInfo | null>(null)

  const fetchingNextRef = useRef(false)
  const fetchNextSequenceTask = async () => {
    if (fetchingNextRef.current) return
    fetchingNextRef.current = true
    setMsg(null)
    setError(null)
    try {
      let tName = ''
      let sourceDay = ''
      let targetDuration = 0
      let tRole = 'work'

      if (sequenceMode === 'percent') {
        const r = await api.getTaskPlanPercentWithSchedule()
        if (!r) throw new Error('No tasks available in plan percent')
        tName = r.task_name
        sourceDay = r.source_day || ''

        const taskDef = availableTasks.find((t) => t.name === tName)
        tRole = taskDef?.role || 'work'

        const timeLeft = r.time_left
        const defDur = taskDef?.time_duration || 25
        targetDuration = sequenceStepDuration(timeLeft, defDur)
      } else if (sequenceMode === 'backlog') {
        const r = await api.getRolloverTasks()
        if (!r.data || !r.data.rollover_tasks || r.data.rollover_tasks.length === 0) {
          throw new Error('No backlog tasks found or all completed')
        }
        const tasks = r.data.rollover_tasks.filter((t: RolloverTask) => t.remaining_time > 0)
        if (tasks.length === 0) throw new Error('All backlog tasks completed')

        const first = tasks[0]
        tName = first.task_name
        tRole = first.role || 'work'
        sourceDay = first.source_day || ''

        const taskDef = availableTasks.find((t) => t.name === tName)
        const defDur = taskDef?.time_duration || 25
        targetDuration = sequenceStepDuration(first.remaining_time, defDur)
      } else if (sequenceMode === 'evening') {
        const r = await api.getEveningFocus(undefined, targetMinutes)
        if (!r.data || !r.data.current_task || !r.data.current_task.task_name) {
          throw new Error('Все задачи на эту неделю закрыты по плану (нет дефицита)')
        }
        const cur = r.data.current_task
        tName = cur.task_name
        tRole = cur.role || 'work'
        sourceDay = 'Вечерний добор'
        targetDuration = targetMinutes || r.data.sprint_time || 20
      }

      setNextTaskInfo({
        taskName: tName,
        role: tRole,
        targetDuration,
        sourceDay,
      })
      setMsg(`Следующая задача: ${tName} (${targetDuration} мин). Нажмите "Старт" для запуска.`)
    } catch (e) {
      setError(errorMessage(e))
      setSequenceMode('none')
    } finally {
      fetchingNextRef.current = false
    }
  }

  const handleSkipSequenceTask = async () => {
    if (sequenceMode === 'evening' && nextTaskInfo?.taskName) {
      try {
        await api.skipEveningFocus(nextTaskInfo.taskName, undefined, targetMinutes)
      } catch (e) {
        console.error('Failed to skip evening focus task', e)
      }
    }
    fetchNextSequenceTask()
  }

  // Latest values for the effect below, which must fire only on sequenceMode/runningTasks changes
  const nextTaskInfoRef = useRef(nextTaskInfo)
  nextTaskInfoRef.current = nextTaskInfo
  const fetchNextSequenceTaskRef = useRef(fetchNextSequenceTask)
  fetchNextSequenceTaskRef.current = fetchNextSequenceTask

  // Fetch sequence when mode changes
  useEffect(() => {
    if (sequenceMode !== 'none' && runningTasks.length === 0 && !nextTaskInfoRef.current) {
      fetchNextSequenceTaskRef.current()
    }
    if (sequenceMode === 'none') {
      setNextTaskInfo(null)
    }
  }, [sequenceMode, runningTasks])

  return { sequenceMode, setSequenceMode, nextTaskInfo, setNextTaskInfo, handleSkipSequenceTask }
}
