import { useState } from 'react'
import { loadDebtShare, saveDebtShare } from './progress'

export interface DebtShareState {
  debtShare: number
  changeDebtShare: (p: number) => void
}

// Share (0-100) of a started session that pays the task's past debt, kept in localStorage
export function useDebtShare(): DebtShareState {
  const [debtShare, setDebtShare] = useState<number>(loadDebtShare)

  const changeDebtShare = (p: number) => {
    setDebtShare(p)
    saveDebtShare(p)
  }

  return { debtShare, changeDebtShare }
}
