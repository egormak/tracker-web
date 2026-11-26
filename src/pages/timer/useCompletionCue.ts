import { useCallback, useRef } from 'react'
import type { MutableRefObject } from 'react'
import { RunningTask } from '../../api/client'
import { soundSynth } from '../../utils/audio'
import type { BatchSession, ComboItem } from '../../utils/timerSessions'
import { completionCueKind, shouldPlayCue } from './planning'

interface CompletionCueRefs {
  runningTasksRef: MutableRefObject<RunningTask[]>
  comboQueueRef: MutableRefObject<ComboItem[]>
  comboIndexRef: MutableRefObject<number>
  batchSessionRef: MutableRefObject<BatchSession | null>
}

// Single owner of the completion sound. Server auto-stop and the local tick both
// report the same finish, so a repeat for the same task within 3s is dropped.
export function useCompletionCue({ runningTasksRef, comboQueueRef, comboIndexRef, batchSessionRef }: CompletionCueRefs) {
  const lastCueRef = useRef<{ name: string; at: number }>({ name: '', at: 0 })
  // The deps are ref objects, so the callback stays the same for the page's lifetime
  const playCompletionCue = useCallback((tName: string, roleHint?: string) => {
    const name = tName.trim().toLowerCase()
    const now = Date.now()
    if (!shouldPlayCue(lastCueRef.current, tName, now)) return
    lastCueRef.current = { name, at: now }

    const kind = completionCueKind({
      taskName: tName,
      roleHint,
      runningTasks: runningTasksRef.current,
      comboQueue: comboQueueRef.current,
      comboIndex: comboIndexRef.current,
      batch: batchSessionRef.current,
    })
    if (kind === 'comboStep') {
      soundSynth.playComboStep()
    } else if (kind === 'breakComplete') {
      soundSynth.playBreakComplete()
    } else {
      soundSynth.playComplete()
    }
  }, [runningTasksRef, comboQueueRef, comboIndexRef, batchSessionRef])

  return playCompletionCue
}
