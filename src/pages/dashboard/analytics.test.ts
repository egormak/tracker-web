import { describe, expect, it } from 'vitest'
import type { RunningTask, TaskResult, WeeklyStatsDay, WeeklyStatsResponse } from '../../api/client'
import {
  DEMO_DONUT_SEGMENTS,
  DEMO_SESSIONS,
  buildDonutSegments,
  buildTimelineSessions,
  computeBalance,
  computeDayTotals,
  computeInsights,
  computeMaxDayDone,
  weekdayIndex,
} from './analytics'

function day(name: string, total_done: number, tasks: TaskResult[] = []): WeeklyStatsDay {
  return { day: name, date: `date-${name}`, total_done, roles: {}, tasks }
}

function task(name: string, role: string, time_done: number, time_duration = 60): TaskResult {
  return { name, role, time_duration, time_done, priority: 1 }
}

function stats(days: WeeklyStatsDay[], weekly_targets: WeeklyStatsResponse['weekly_targets'] = []): WeeklyStatsResponse {
  return { week_start_date: '', week_end_date: '', days, weekly_targets, weekly_tasks: [] }
}

function running(overrides: Partial<RunningTask> = {}): RunningTask {
  return { task_name: 'Code', role: 'work', start_time: '', accumulated: 0, is_running: true, ...overrides }
}

// Local noon, so the seconds of the day do not depend on the time zone
const NOW = new Date(2026, 10, 27, 12, 0, 0)
const NOW_SECS = 12 * 3600

describe('weekdayIndex', () => {
  it('counts Monday as 0 and Sunday as 6', () => {
    expect(weekdayIndex(new Date(2026, 10, 23))).toBe(0)
    expect(weekdayIndex(new Date(2026, 10, 25))).toBe(2)
    expect(weekdayIndex(new Date(2026, 10, 29))).toBe(6)
  })
})

describe('computeInsights', () => {
  it('sums focus as work plus learn and the completion of all targets', () => {
    const ws = stats(
      [day('monday', 10)],
      [
        { role: 'work', time_duration: 200, time_done: 100 },
        { role: 'learn', time_duration: 100, time_done: 50 },
        { role: 'rest', time_duration: 60, time_done: 30 },
      ]
    )
    const insights = computeInsights(ws)
    expect(insights.totalFocus).toBe(150)
    expect(insights.overallCompletion).toBe(50)
  })

  it('gives 0% when nothing is scheduled', () => {
    const ws = stats([day('monday', 10)], [{ role: 'work', time_duration: 0, time_done: 40 }])
    expect(computeInsights(ws).overallCompletion).toBe(0)
  })

  it('picks the best day and keeps the first one on a tie', () => {
    const ws = stats([day('monday', 30), day('tuesday', 90), day('wednesday', 90)])
    expect(computeInsights(ws)).toMatchObject({ bestDayName: 'tuesday', bestDayMinutes: 90, bestDayDate: 'date-tuesday' })
  })

  it('reports N/A without days', () => {
    expect(computeInsights(stats([]))).toEqual({
      totalFocus: 0,
      overallCompletion: 0,
      bestDayName: 'N/A',
      bestDayMinutes: 0,
      bestDayDate: '',
    })
  })
})

describe('computeMaxDayDone', () => {
  it('is 60 without stats or when every day is below 60', () => {
    expect(computeMaxDayDone(null)).toBe(60)
    expect(computeMaxDayDone(stats([day('monday', 20), day('tuesday', 59)]))).toBe(60)
  })

  it('is the largest day total otherwise', () => {
    expect(computeMaxDayDone(stats([day('monday', 20), day('tuesday', 95)]))).toBe(95)
  })
})

describe('computeDayTotals', () => {
  it('compares today with yesterday and sums the week', () => {
    expect(computeDayTotals([day('monday', 60), day('tuesday', 90)], 1)).toEqual({
      today: 90,
      yesterday: 60,
      all: 150,
      vsYesterday: 150,
    })
  })

  it('counts yesterday as 0 on Monday', () => {
    expect(computeDayTotals([day('monday', 60), day('tuesday', 90)], 0)).toEqual({
      today: 60,
      yesterday: 0,
      all: 150,
      vsYesterday: 0,
    })
  })

  it('gives 0% when yesterday is 0', () => {
    expect(computeDayTotals([day('monday', 0), day('tuesday', 45)], 1).vsYesterday).toBe(0)
  })

  it('handles an empty week', () => {
    expect(computeDayTotals([], 3)).toEqual({ today: 0, yesterday: 0, all: 0, vsYesterday: 0 })
  })
})

describe('buildTimelineSessions', () => {
  it('lays out completed tasks from 09:00 with 10 min gaps and skips tasks with no time', () => {
    const sessions = buildTimelineSessions([task('Code', 'work', 30), task('Idle', 'work', 0), task('Read', '', 15)], [], NOW)
    expect(sessions).toEqual([
      { id: 'task-0-Code', taskName: 'Code', role: 'work', startSeconds: 32400, durationSeconds: 1800 },
      { id: 'task-2-Read', taskName: 'Read', role: 'work', startSeconds: 32400 + 1800 + 600, durationSeconds: 900 },
    ])
  })

  it('adds only the first running task as the live segment', () => {
    const start = new Date(2026, 10, 27, 10).toISOString()
    const sessions = buildTimelineSessions(
      [],
      [running({ start_time: start, role: '' }), running({ task_name: 'Other', start_time: start })],
      NOW
    )
    expect(sessions).toEqual([
      {
        id: 'active-live-session',
        taskName: 'Code',
        role: 'work',
        startSeconds: 10 * 3600,
        durationSeconds: NOW_SECS - 10 * 3600,
        isLive: true,
      },
    ])
  })

  it('starts from the accumulated minutes when there is no start time', () => {
    const [live] = buildTimelineSessions([], [running({ accumulated: 30, is_running: false })], NOW)
    expect(live.startSeconds).toBe(NOW_SECS - 1800)
    expect(live.durationSeconds).toBe(1800)
    expect(live.isLive).toBe(false)
  })

  it('clamps the start to 10 s before now and the length to at least 60 s', () => {
    const later = new Date(2026, 10, 27, 13).toISOString()
    const [live] = buildTimelineSessions([], [running({ start_time: later })], NOW)
    expect(live.startSeconds).toBe(NOW_SECS - 10)
    expect(live.durationSeconds).toBe(60)
  })

  it('clamps a start before midnight to 0', () => {
    const justAfterMidnight = new Date(2026, 10, 27, 0, 10, 0)
    const [live] = buildTimelineSessions([], [running({ accumulated: 30 })], justAfterMidnight)
    expect(live.startSeconds).toBe(0)
    expect(live.durationSeconds).toBe(600)
  })

  it('has eight demo sessions', () => {
    expect(DEMO_SESSIONS).toHaveLength(8)
  })
})

describe('buildDonutSegments', () => {
  it('returns nothing without today stats', () => {
    expect(buildDonutSegments(undefined, [task('Code', 'work', 10)])).toEqual([])
  })

  it('sums minutes by the role of the task, matched case-insensitively', () => {
    const today = day('friday', 0, [task('code', '', 40), task('READ', '', 20), task('Walk', '', 15), task('Unknown', '', 5)])
    const tasks = [task('Code', 'work', 0), task('read', 'learn', 0), task('walk', 'rest', 0)]
    expect(buildDonutSegments(today, tasks)).toEqual([
      { role: 'work', minutes: 45, label: 'Работа' },
      { role: 'learn', minutes: 20, label: 'Изучение' },
      { role: 'rest', minutes: 15, label: 'Отдых' },
    ])
  })

  it('drops an unknown role and segments with zero minutes', () => {
    const today = day('friday', 0, [task('Misc', '', 30), task('Code', '', 10)])
    const tasks = [task('Misc', 'chores', 0), task('Code', 'work', 0)]
    expect(buildDonutSegments(today, tasks)).toEqual([{ role: 'work', minutes: 10, label: 'Работа' }])
  })

  it('has three demo segments', () => {
    expect(DEMO_DONUT_SEGMENTS.map((s) => s.role)).toEqual(['work', 'learn', 'rest'])
  })
})

describe('computeBalance', () => {
  const seg = (work: number, learn: number, rest: number) => [
    { role: 'work', minutes: work },
    { role: 'learn', minutes: learn },
    { role: 'rest', minutes: rest },
  ]

  it('uses the demo minutes in demo mode', () => {
    expect(computeBalance([], true)).toMatchObject({ workMin: 345, learnMin: 120, restMin: 80, score: 8.1 })
  })

  it('scores 5.0 without focus time', () => {
    const b = computeBalance(seg(0, 0, 30), false)
    expect(b.score).toBe(5.0)
    expect(b.feedback).toBe('Начните первую сессию, чтобы сформировать индекс баланса дня.')
  })

  it('scores 9.5 for a ratio of 2.5 to 5.5 with at least 2.5 h of focus', () => {
    expect(computeBalance(seg(120, 60, 60), false).score).toBe(9.5)
  })

  it('scores 8.1 for a ratio over 5.5 with at least 3.5 h of focus', () => {
    expect(computeBalance(seg(240, 0, 30), false).score).toBe(8.1)
  })

  it('scores 7.0 for a ratio under 2 with under 2 h of focus', () => {
    expect(computeBalance(seg(60, 0, 60), false).score).toBe(7.0)
  })

  it('scores 8.8 otherwise', () => {
    expect(computeBalance(seg(90, 30, 60), false).score).toBe(8.8)
  })

  it('treats no rest as a ratio of 10', () => {
    expect(computeBalance(seg(240, 0, 0), false).score).toBe(8.1)
    expect(computeBalance(seg(60, 0, 0), false).score).toBe(8.8)
  })

  it('caps the goal percentages at 100', () => {
    expect(computeBalance(seg(720, 60, 200), false)).toMatchObject({
      workGoalPct: 100,
      learnGoalPct: 50,
      restGoalPct: 100,
    })
  })
})
