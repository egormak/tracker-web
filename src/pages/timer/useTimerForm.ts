import { useEffect, useState } from 'react'
import { TimerRole, parseRoleParam, parseTargetParam } from './planning'

export type TimerMode = 'pomodoro' | 'free'

// Start-form fields; ?task=, ?role= and ?target= fill them on load and whenever the URL changes
export function useTimerForm(searchParams: URLSearchParams) {
  const [taskName, setTaskName] = useState(() => searchParams.get('task') || '')
  const [role, setRole] = useState<TimerRole>(() => parseRoleParam(searchParams.get('role')) ?? 'work')
  const [targetMinutes, setTargetMinutes] = useState<number>(() => parseTargetParam(searchParams.get('target')) ?? 1)
  const [timerMode, setTimerMode] = useState<TimerMode>('pomodoro')

  useEffect(() => {
    const paramTask = searchParams.get('task')
    const paramRole = parseRoleParam(searchParams.get('role'))
    const paramTarget = parseTargetParam(searchParams.get('target'))

    if (paramTask) setTaskName(paramTask)
    if (paramRole) setRole(paramRole)
    if (paramTarget !== null) setTargetMinutes(paramTarget)
  }, [searchParams])

  return { taskName, setTaskName, role, setRole, targetMinutes, setTargetMinutes, timerMode, setTimerMode }
}
