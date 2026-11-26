import { useCallback, useEffect, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { api, RampStatus } from '../../api/client'
import { parseTargetParam } from './planning'

// Warm-Up ramp status for the start form; the target follows the ramp step
export function useRampTarget(searchParams: URLSearchParams, setTargetMinutes: Dispatch<SetStateAction<number>>) {
  const [rampStatus, setRampStatus] = useState<RampStatus | null>(null)

  // Apply a ramp status; targetMinutes follows the ramp only when the step actually
  // changes (and no ?target= param), so a refetch doesn't override the user's choice
  const lastRampStepRef = useRef<number | null>(null)
  const applyRampStatus = useCallback((next: RampStatus) => {
    setRampStatus(next)
    const step = next.current_step || (next.is_capped ? (next.cap_minutes || 25) : 1)
    if (lastRampStepRef.current === step) return
    lastRampStepRef.current = step
    if (parseTargetParam(searchParams.get('target')) === null) {
      setTargetMinutes(step)
    }
  }, [searchParams, setTargetMinutes])

  // Fetch current ramp status on mount
  useEffect(() => {
    let mounted = true
    api.getRampStatus()
      .then((data) => {
        if (mounted) applyRampStatus(data)
      })
      .catch((err) => console.warn('Failed to load ramp status in Timer', err))
    return () => {
      mounted = false
    }
  }, [applyRampStatus])

  // Listen for global ramp updates across components
  useEffect(() => {
    const handleRampUpdated = (e: Event) => {
      const customEvent = e as CustomEvent<RampStatus>
      if (customEvent.detail) applyRampStatus(customEvent.detail)
    }
    window.addEventListener('ramp-updated', handleRampUpdated)
    return () => {
      window.removeEventListener('ramp-updated', handleRampUpdated)
    }
  }, [applyRampStatus])

  return { rampStatus, applyRampStatus }
}
