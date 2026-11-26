import { describe, expect, it } from 'vitest'
import type { RunningTask, TaskResult } from '../../api/client'
import type { BatchSession, ComboItem } from '../../utils/timerSessions'
import {
  clampStepDuration,
  completionCueKind,
  computeElapsedSeconds,
  isSameTask,
  nextBatchSession,
  parseRoleParam,
  parseTargetParam,
  planTargetDuration,
  quickTagsFor,
  remainingAfterStep,
  sequenceStepDuration,
  serverStopMessage,
  shouldPlayCue,
  startBatchSession,
} from './planning'

const START = '2026-11-26T18:00:00Z'
const START_MS = new Date(START).getTime()

function running(task_name: string, role: string): RunningTask {
  return { task_name, role, start_time: START, accumulated: 0, is_running: true }
}

const BATCH: BatchSession = {
  totalMinutes: 45,
  remainingMinutes: 45,
  step: 1,
  currentTaskName: 'Code',
  currentTaskDuration: 20,
  currentRole: 'work',
}

describe('parseRoleParam', () => {
  it('accepts the three roles', () => {
    expect(parseRoleParam('work')).toBe('work')
    expect(parseRoleParam('learn')).toBe('learn')
    expect(parseRoleParam('rest')).toBe('rest')
  })

  it('rejects anything else', () => {
    expect(parseRoleParam(null)).toBeNull()
    expect(parseRoleParam('')).toBeNull()
    expect(parseRoleParam('Work')).toBeNull()
    expect(parseRoleParam('other')).toBeNull()
  })
})

describe('parseTargetParam', () => {
  it('reads a number of minutes', () => {
    expect(parseTargetParam('25')).toBe(25)
    expect(parseTargetParam('2.5')).toBe(2.5)
  })

  it('raises values below 1 to 1', () => {
    expect(parseTargetParam('0')).toBe(1)
    expect(parseTargetParam('-5')).toBe(1)
  })

  it('rejects a missing, empty or non-numeric value', () => {
    expect(parseTargetParam(null)).toBeNull()
    expect(parseTargetParam('')).toBeNull()
    expect(parseTargetParam('abc')).toBeNull()
  })
})

describe('computeElapsedSeconds', () => {
  it('shows only the accumulated minutes of a paused task', () => {
    const task = { is_running: false, start_time: START, accumulated: 3 }
    expect(computeElapsedSeconds(task, START_MS + 600_000)).toBe(180)
  })

  it('adds the running session to the accumulated minutes', () => {
    const task = { is_running: true, start_time: START, accumulated: 2 }
    expect(computeElapsedSeconds(task, START_MS + 90_000)).toBe(210)
  })

  it('floors partial seconds', () => {
    const task = { is_running: true, start_time: START, accumulated: 0 }
    expect(computeElapsedSeconds(task, START_MS + 1_999)).toBe(1)
  })

  it('applies the server time offset', () => {
    const task = { is_running: true, start_time: START, accumulated: 0 }
    expect(computeElapsedSeconds(task, START_MS + 90_000, 30_000)).toBe(120)
  })

  it('clamps a start in the future (clock skew) to zero', () => {
    const task = { is_running: true, start_time: START, accumulated: 1 }
    expect(computeElapsedSeconds(task, START_MS - 5_000)).toBe(60)
    expect(computeElapsedSeconds(task, START_MS, -10_000)).toBe(60)
  })
})

describe('clampStepDuration', () => {
  it('falls back to the budget for a missing or non-positive length', () => {
    expect(clampStepDuration(undefined, 30)).toBe(30)
    expect(clampStepDuration(0, 30)).toBe(30)
    expect(clampStepDuration(-5, 30)).toBe(30)
  })

  it('uses the task length only when it is below the budget', () => {
    expect(clampStepDuration(20, 30)).toBe(20)
    expect(clampStepDuration(30, 30)).toBe(30)
    expect(clampStepDuration(45, 30)).toBe(30)
  })
})

describe('remainingAfterStep', () => {
  it('subtracts the current step', () => {
    expect(remainingAfterStep(BATCH)).toBe(25)
  })

  it('never goes below zero', () => {
    expect(remainingAfterStep({ ...BATCH, remainingMinutes: 10 })).toBe(0)
  })
})

describe('startBatchSession', () => {
  it('starts step 1 with the full budget left', () => {
    expect(startBatchSession(45, { taskName: 'Read', role: 'learn', targetDuration: 20 })).toEqual({
      totalMinutes: 45,
      remainingMinutes: 45,
      step: 1,
      currentTaskName: 'Read',
      currentTaskDuration: 20,
      currentRole: 'learn',
    })
  })

  it('clamps the first step to the budget', () => {
    expect(startBatchSession(30, { taskName: 'Read', role: 'learn', targetDuration: 60 }).currentTaskDuration).toBe(30)
  })
})

describe('nextBatchSession', () => {
  it('moves to the next step with the new remainder', () => {
    expect(nextBatchSession(BATCH, 25, { taskName: 'Read', role: 'learn', targetDuration: 15 })).toEqual({
      totalMinutes: 45,
      remainingMinutes: 25,
      step: 2,
      currentTaskName: 'Read',
      currentTaskDuration: 15,
      currentRole: 'learn',
    })
  })

  it('clamps the next step to what is left', () => {
    expect(nextBatchSession(BATCH, 25, { taskName: 'Read', role: 'learn', targetDuration: 40 }).currentTaskDuration).toBe(25)
  })
})

describe('planTargetDuration', () => {
  it('uses the time left when there is some', () => {
    expect(planTargetDuration(15, 30)).toBe(15)
    expect(planTargetDuration(45, 30)).toBe(45)
  })

  it('falls back to the task default, then to 25', () => {
    expect(planTargetDuration(0, 30)).toBe(30)
    expect(planTargetDuration(0)).toBe(25)
    expect(planTargetDuration(-3, 0)).toBe(25)
  })
})

describe('sequenceStepDuration', () => {
  it('uses the time left only when it is below the default', () => {
    expect(sequenceStepDuration(10, 25)).toBe(10)
    expect(sequenceStepDuration(25, 25)).toBe(25)
    expect(sequenceStepDuration(40, 25)).toBe(25)
    expect(sequenceStepDuration(0, 25)).toBe(25)
  })
})

describe('isSameTask', () => {
  it('ignores case and surrounding spaces', () => {
    expect(isSameTask(' Read ', 'read')).toBe(true)
    expect(isSameTask('CODE', 'code ')).toBe(true)
  })

  it('tells different tasks apart', () => {
    expect(isSameTask('Read', 'Reading')).toBe(false)
  })
})

describe('completionCueKind', () => {
  const combo: ComboItem[] = [
    { taskName: 'Read', role: 'learn', duration: 20 },
    { taskName: 'Walk', role: 'rest', duration: 10 },
  ]
  const base = { runningTasks: [] as RunningTask[], comboQueue: [] as ComboItem[], comboIndex: 0, batch: null }

  it('plays the combo step sound mid-chain', () => {
    expect(completionCueKind({ ...base, taskName: ' read', comboQueue: combo, comboIndex: 0 })).toBe('comboStep')
  })

  it('plays the plain or rest sound on the last combo step', () => {
    expect(completionCueKind({ ...base, taskName: 'Walk', comboQueue: combo, comboIndex: 1 })).toBe('breakComplete')
    const workLast: ComboItem[] = [combo[0], { taskName: 'Code', role: 'work', duration: 15 }]
    expect(completionCueKind({ ...base, taskName: 'Code', comboQueue: workLast, comboIndex: 1 })).toBe('complete')
  })

  it('does not treat another task as the combo step', () => {
    expect(completionCueKind({ ...base, taskName: 'Other', comboQueue: combo, comboIndex: 0 })).toBe('complete')
  })

  it('plays the rest sound from the role hint, a running task or the batch', () => {
    expect(completionCueKind({ ...base, taskName: 'Walk', roleHint: 'rest' })).toBe('breakComplete')
    expect(completionCueKind({ ...base, taskName: 'walk', runningTasks: [running('Walk ', 'rest')] })).toBe('breakComplete')
    expect(
      completionCueKind({ ...base, taskName: 'Nap', batch: { ...BATCH, currentTaskName: 'nap', currentRole: 'rest' } })
    ).toBe('breakComplete')
  })

  it('prefers the role hint over a running task', () => {
    expect(completionCueKind({ ...base, taskName: 'Walk', roleHint: 'work', runningTasks: [running('Walk', 'rest')] })).toBe(
      'complete'
    )
  })

  it('plays the plain sound by default', () => {
    expect(completionCueKind({ ...base, taskName: 'Code' })).toBe('complete')
    expect(completionCueKind({ ...base, taskName: 'Code', batch: BATCH })).toBe('complete')
  })
})

describe('shouldPlayCue', () => {
  const last = { name: 'read', at: 1_000 }

  it('drops a repeat for the same task within 3 s', () => {
    expect(shouldPlayCue(last, ' Read', 1_000 + 2_999)).toBe(false)
  })

  it('plays again from 3 s on', () => {
    expect(shouldPlayCue(last, 'Read', 1_000 + 3_000)).toBe(true)
  })

  it('plays at once for another task', () => {
    expect(shouldPlayCue(last, 'Code', 1_500)).toBe(true)
  })
})

describe('serverStopMessage', () => {
  it.each([
    ['target_reached', "🎉 Спринт завершен по дедлайну для 'Read'!"],
    ['safety_cap_reached', "⏹ Сессия для 'Read' завершена по лимиту безопасности (20 мин)."],
    ['heartbeat_timeout', "⏸ Сессия для 'Read' приостановлена из-за таймаута активности."],
    ['manual', "Задача 'Read' завершена"],
  ])('%s', (reason, text) => {
    expect(serverStopMessage('Read', reason)).toBe(text)
  })

  it('uses the plain text without a reason', () => {
    expect(serverStopMessage('Read')).toBe("Задача 'Read' завершена")
  })
})

describe('quickTagsFor', () => {
  const tasks: TaskResult[] = [
    { name: 'Code', role: 'work', time_duration: 60, time_done: 0, priority: 1 },
    { name: 'Docs', role: 'work', time_duration: 30, time_done: 0, priority: 2 },
    { name: 'Walk', role: 'rest', time_duration: 20, time_done: 0, priority: 3 },
  ]

  it('lists the role tags, then the tasks of that role', () => {
    expect(quickTagsFor(['Review'], tasks, 'work')).toEqual(['Review', 'Code', 'Docs'])
  })

  it('removes repeats, keeping the first place', () => {
    expect(quickTagsFor(['Code', 'Review', 'Code'], tasks, 'work')).toEqual(['Code', 'Review', 'Docs'])
  })

  it('returns only the tags when no task has the role', () => {
    expect(quickTagsFor(['Book'], tasks, 'learn')).toEqual(['Book'])
  })
})
