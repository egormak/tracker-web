import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api/client'
import { DEBT_UPDATED_EVENT } from '../../hooks/useTimerSync'
import { debtByTaskName } from './progress'

// Past-days debt of a task by name; loaded on mount and on every debt update, 0 in demo mode
export function useTaskDebt(isDemoMode: boolean): (name: string) => number {
  // Past-days debt per task (lowercased name -> minutes)
  const [debtByTask, setDebtByTask] = useState<Record<string, number>>({})

  const fetchDebt = useCallback(async () => {
    try {
      const res = await api.getDebt()
      setDebtByTask(debtByTaskName(res.data?.items || []))
    } catch {
      // the debt chips are a hint; the card works without them
    }
  }, [])

  useEffect(() => {
    if (isDemoMode) return
    fetchDebt()
    window.addEventListener(DEBT_UPDATED_EVENT, fetchDebt)
    return () => window.removeEventListener(DEBT_UPDATED_EVENT, fetchDebt)
  }, [isDemoMode, fetchDebt])

  const taskDebt = (name: string) => (isDemoMode ? 0 : debtByTask[name.toLowerCase()] || 0)

  return taskDebt
}
