import { useRef, useState } from 'react'
import { BatchSession, loadStoredBatch } from '../../utils/timerSessions'

// Batch session state, restored from localStorage; the ref always holds the latest value
export function useBatchSession() {
  const [batchSession, setBatchSession] = useState<BatchSession | null>(() => loadStoredBatch())
  const batchSessionRef = useRef(batchSession)
  batchSessionRef.current = batchSession
  const lastHandledBatchStepRef = useRef<number>(-1)

  return { batchSession, setBatchSession, batchSessionRef, lastHandledBatchStepRef }
}

export type BatchSessionState = ReturnType<typeof useBatchSession>
