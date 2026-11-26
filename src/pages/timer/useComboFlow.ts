import { useCallback, useEffect, useRef } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { useSearchParams } from 'react-router-dom'
import { api, RunningTask } from '../../api/client'
import { soundSynth } from '../../utils/audio'
import { ComboItem, clearStoredCombo, saveStoredCombo } from '../../utils/timerSessions'
import { errorMessage } from '../../utils/errors'
import { isSameTask } from './planning'
import type { ComboSessionState } from './useComboSession'

interface ComboFlowArgs {
  combo: ComboSessionState
  setRunningTasks: Dispatch<SetStateAction<RunningTask[]>>
  setMsg: Dispatch<SetStateAction<string | null>>
  setError: Dispatch<SetStateAction<string | null>>
  playCompletionCue: (taskName: string, roleHint?: string) => void
  searchParams: URLSearchParams
  setSearchParams: ReturnType<typeof useSearchParams>[1]
}

// Combo chain: start a step, advance after a finish, skip, abort, and the ?combo= start
export function useComboFlow({
  combo,
  setRunningTasks,
  setMsg,
  setError,
  playCompletionCue,
  searchParams,
  setSearchParams,
}: ComboFlowArgs) {
  const { setComboQueue, setComboIndex, comboQueueRef, comboIndexRef, lastHandledComboIndexRef } = combo

  const startComboStep = useCallback(
    async (stepIndex: number) => {
      const queue = comboQueueRef.current
      if (!queue || stepIndex < 0 || stepIndex >= queue.length) return
      const stepTask = queue[stepIndex]

      setComboIndex(stepIndex)
      comboIndexRef.current = stepIndex
      saveStoredCombo(queue, stepIndex)
      lastHandledComboIndexRef.current = -1

      try {
        const res = await api.startTask({
          task_name: stepTask.taskName,
          role: stepTask.role || 'work',
          target_duration: stepTask.duration,
          origin: stepTask.origin ?? 'combo',
          debt_share: stepTask.debtShare,
        })
        soundSynth.playStart()
        setRunningTasks((prev) => [...prev.filter((t) => t.task_name !== stepTask.taskName), res.data])
        setMsg(`⚡️ Запущен шаг ${stepIndex + 1} из ${queue.length}: ${stepTask.taskName} (${stepTask.duration} мин)`)
      } catch (err) {
        console.error('Failed to start combo step', err)
        setError(`Ошибка запуска шага комбо: ${errorMessage(err) || err}`)
      }
    },
    [comboQueueRef, comboIndexRef, lastHandledComboIndexRef, setComboIndex, setRunningTasks, setMsg, setError]
  )

  const advanceComboStep = useCallback(
    async (finishedTaskName?: string, force: boolean = false) => {
      const queue = comboQueueRef.current
      const currentIndex = comboIndexRef.current
      if (!queue || queue.length === 0 || currentIndex >= queue.length) return

      const currentTask = queue[currentIndex]
      if (
        !force &&
        finishedTaskName &&
        !isSameTask(currentTask.taskName, finishedTaskName)
      ) {
        return
      }

      if (!force && lastHandledComboIndexRef.current === currentIndex) {
        return
      }
      lastHandledComboIndexRef.current = currentIndex

      if (currentIndex + 1 < queue.length) {
        const nextIndex = currentIndex + 1
        await startComboStep(nextIndex)
      } else {
        const totalSteps = queue.length
        clearStoredCombo()
        setComboQueue([])
        setComboIndex(0)
        comboIndexRef.current = 0
        lastHandledComboIndexRef.current = -1
        setMsg(`🎉 Комбо-цепочка из ${totalSteps} спринтов успешно завершена! Все дефициты закрыты.`)
      }
    },
    [startComboStep, comboQueueRef, comboIndexRef, lastHandledComboIndexRef, setComboQueue, setComboIndex, setMsg]
  )

  const handleSkipComboStep = useCallback(async () => {
    const queue = comboQueueRef.current
    const currentIndex = comboIndexRef.current
    if (!queue || currentIndex >= queue.length) return

    const currentTask = queue[currentIndex]
    try {
      await api.stopTask({ task_name: currentTask.taskName })
    } catch {
      // ignore if already stopped
    }
    setRunningTasks((prev) => prev.filter((t) => t.task_name !== currentTask.taskName))
    playCompletionCue(currentTask.taskName, currentTask.role)
    await advanceComboStep(currentTask.taskName, true)
  }, [advanceComboStep, playCompletionCue, setRunningTasks, comboQueueRef, comboIndexRef])

  const handleAbortCombo = useCallback(() => {
    clearStoredCombo()
    setComboQueue([])
    setComboIndex(0)
    comboQueueRef.current = []
    comboIndexRef.current = 0
    lastHandledComboIndexRef.current = -1
    setMsg('Комбо-цепочка отменена')
  }, [comboQueueRef, comboIndexRef, lastHandledComboIndexRef, setComboQueue, setComboIndex, setMsg])

  // Parse combo search parameter on mount
  const comboInitializedRef = useRef(false)
  useEffect(() => {
    const comboParam = searchParams.get('combo')
    if (comboParam && !comboInitializedRef.current) {
      comboInitializedRef.current = true
      try {
        const parsed: ComboItem[] = JSON.parse(comboParam)
        if (Array.isArray(parsed) && parsed.length > 0) {
          saveStoredCombo(parsed, 0)
          setComboQueue(parsed)
          setComboIndex(0)
          comboQueueRef.current = parsed
          comboIndexRef.current = 0
          lastHandledComboIndexRef.current = -1

          // Strip 'combo' from URL parameters to keep URL clean
          setSearchParams(
            (prev) => {
              const next = new URLSearchParams(prev)
              next.delete('combo')
              return next
            },
            { replace: true }
          )

          startComboStep(0)
        }
      } catch (e) {
        console.error('Failed to parse combo parameter', e)
      }
    }
  }, [searchParams, setSearchParams, startComboStep, comboQueueRef, comboIndexRef, lastHandledComboIndexRef, setComboQueue, setComboIndex])

  return { startComboStep, advanceComboStep, handleSkipComboStep, handleAbortCombo }
}
