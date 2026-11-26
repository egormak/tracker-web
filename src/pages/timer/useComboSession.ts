import { useRef, useState } from 'react'
import { ComboItem, loadStoredCombo } from '../../utils/timerSessions'

// Combo chain state, restored from localStorage; the refs always hold the latest values
export function useComboSession() {
  const [comboQueue, setComboQueue] = useState<ComboItem[]>(() => {
    const stored = loadStoredCombo()
    return stored ? stored.queue : []
  })
  const [comboIndex, setComboIndex] = useState<number>(() => {
    const stored = loadStoredCombo()
    return stored ? stored.currentIndex : 0
  })
  const comboQueueRef = useRef<ComboItem[]>(comboQueue)
  comboQueueRef.current = comboQueue
  const comboIndexRef = useRef<number>(comboIndex)
  comboIndexRef.current = comboIndex
  const lastHandledComboIndexRef = useRef<number>(-1)

  return {
    comboQueue,
    setComboQueue,
    comboIndex,
    setComboIndex,
    comboQueueRef,
    comboIndexRef,
    lastHandledComboIndexRef,
  }
}

export type ComboSessionState = ReturnType<typeof useComboSession>
