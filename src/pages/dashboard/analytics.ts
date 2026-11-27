import type { RunningTask, TaskResult, WeeklyStatsDay, WeeklyStatsResponse } from '../../api/client'
import type { TimelineSession } from '../../components/canvas/Timeline24hCanvas'
import type { DonutSegment } from '../../components/canvas/DonutChartCanvas'

export interface WeeklyInsights {
  totalFocus: number
  overallCompletion: number
  bestDayName: string
  bestDayMinutes: number
  bestDayDate: string
}

export interface DayTotals {
  today: number
  yesterday: number
  all: number
  vsYesterday: number
}

export interface BalanceAnalytics {
  score: number
  feedback: string
  workMin: number
  learnMin: number
  restMin: number
  workGoalPct: number
  learnGoalPct: number
  restGoalPct: number
}

// Index of the date's weekday in the current week: Monday = 0, ..., Sunday = 6
export function weekdayIndex(date: Date): number {
  const d = date.getDay()
  return d === 0 ? 6 : d - 1
}

// Insights from weekly stats
export function computeInsights(ws: WeeklyStatsResponse): WeeklyInsights {
  let totalFocus = 0
  let totalScheduled = 0
  let totalDone = 0

  ws.weekly_targets.forEach((t) => {
    if (t.role === 'work' || t.role === 'learn') {
      totalFocus += t.time_done
    }
    totalScheduled += t.time_duration
    totalDone += t.time_done
  })

  const overallCompletion = totalScheduled > 0 ? Math.round((totalDone / totalScheduled) * 100) : 0

  let bestDay = ws.days[0]
  ws.days.forEach((d) => {
    if (d.total_done > (bestDay?.total_done || 0)) {
      bestDay = d
    }
  })

  return {
    totalFocus,
    overallCompletion,
    bestDayName: bestDay ? bestDay.day : 'N/A',
    bestDayMinutes: bestDay ? bestDay.total_done : 0,
    bestDayDate: bestDay ? bestDay.date : '',
  }
}

// Height of the tallest bar of the weekly chart, at least 60 minutes
export function computeMaxDayDone(ws: WeeklyStatsResponse | null): number {
  if (!ws) return 60
  return Math.max(...ws.days.map((d) => d.total_done), 60)
}

// Today, yesterday and week totals; on Monday yesterday is in the previous week and counts 0
export function computeDayTotals(days: WeeklyStatsDay[], todayIndex: number): DayTotals {
  const today = days[todayIndex]?.total_done ?? 0
  const yesterday = todayIndex > 0 ? (days[todayIndex - 1]?.total_done ?? 0) : 0
  const all = days.reduce((a, d) => a + d.total_done, 0)
  const vsYesterday = yesterday ? Math.round((today / yesterday) * 100) : 0
  return { today, yesterday, all, vsYesterday }
}

// Demo Day Sessions
export const DEMO_SESSIONS: TimelineSession[] = [
  { id: 'd1', taskName: 'Чтение документации & книги', role: 'learn', startSeconds: 8.5 * 3600, durationSeconds: 45 * 60 },
  { id: 'd2', taskName: 'Проектирование API и архитектуры', role: 'work', startSeconds: 9.5 * 3600, durationSeconds: 90 * 60 },
  { id: 'd3', taskName: 'Кофе-брейк и разминка', role: 'rest', startSeconds: 11 * 3600, durationSeconds: 20 * 60 },
  { id: 'd4', taskName: 'Разработка UI на Canvas', role: 'work', startSeconds: 11.35 * 3600, durationSeconds: 105 * 60 },
  { id: 'd5', taskName: 'Обед и прогулка', role: 'rest', startSeconds: 13.1 * 3600, durationSeconds: 60 * 60 },
  { id: 'd6', taskName: 'Code Review & синк команды', role: 'work', startSeconds: 14.25 * 3600, durationSeconds: 90 * 60 },
  { id: 'd7', taskName: 'Курс по алгоритмам и английскому', role: 'learn', startSeconds: 16 * 3600, durationSeconds: 75 * 60 },
  { id: 'd8', taskName: 'Интеграционное тестирование', role: 'work', startSeconds: 17.5 * 3600, durationSeconds: 60 * 60 },
]

// 24h timeline sessions for today: completed tasks from 09:00 with 10 min gaps, then the live running task
export function buildTimelineSessions(tasks: TaskResult[], runningTasks: RunningTask[], now: Date): TimelineSession[] {
  const sessions: TimelineSession[] = []
  let currentSeconds = 9 * 3600 // 09:00:00

  // 1. Completed tasks today
  tasks.forEach((t, idx) => {
    if (t.time_done > 0) {
      const durSec = t.time_done * 60
      sessions.push({
        id: `task-${idx}-${t.name}`,
        taskName: t.name,
        role: t.role || 'work',
        startSeconds: currentSeconds,
        durationSeconds: durSec,
      })
      currentSeconds += durSec + 10 * 60 // 10 min break interval
    }
  })

  // 2. Active running task (Live segment!)
  if (runningTasks.length > 0) {
    const active = runningTasks[0]
    const nowSecs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()
    let startSecs = nowSecs - (active.accumulated * 60)
    if (active.start_time) {
      const st = new Date(active.start_time)
      startSecs = st.getHours() * 3600 + st.getMinutes() * 60 + st.getSeconds()
    }
    startSecs = Math.max(0, Math.min(startSecs, nowSecs - 10))

    sessions.push({
      id: 'active-live-session',
      taskName: active.task_name,
      role: active.role || 'work',
      startSeconds: startSecs,
      durationSeconds: Math.max(60, nowSecs - startSecs),
      isLive: active.is_running,
    })
  }

  return sessions
}

export const DEMO_DONUT_SEGMENTS: DonutSegment[] = [
  { role: 'work', minutes: 345, label: 'Работа' },
  { role: 'learn', minutes: 120, label: 'Изучение' },
  { role: 'rest', minutes: 80, label: 'Отдых' },
]

// Donut segments for today: minutes of today's tasks summed by the role of the matching task
export function buildDonutSegments(todayStats: WeeklyStatsDay | undefined, tasks: TaskResult[]): DonutSegment[] {
  const roleSums: Record<string, number> = { work: 0, learn: 0, rest: 0, other: 0 }

  if (todayStats) {
    todayStats.tasks.forEach(({ name, time_done: minutes }) => {
      const matchingTask = tasks.find((t) => t.name.toLowerCase() === name.toLowerCase())
      const role = matchingTask?.role || 'work'
      if (role in roleSums) {
        roleSums[role] += minutes
      } else {
        roleSums.other += minutes
      }
    })
  }

  return [
    { role: 'work', minutes: roleSums.work, label: 'Работа' },
    { role: 'learn', minutes: roleSums.learn, label: 'Изучение' },
    { role: 'rest', minutes: roleSums.rest, label: 'Отдых' },
  ].filter((s) => s.minutes > 0)
}

// Focus & Balance Health Score Algorithm
export function computeBalance(segments: DonutSegment[], isDemoMode: boolean): BalanceAnalytics {
  let workMin = 0
  let learnMin = 0
  let restMin = 0

  if (isDemoMode) {
    workMin = 345
    learnMin = 120
    restMin = 80
  } else {
    segments.forEach((s) => {
      if (s.role === 'work') workMin += s.minutes
      if (s.role === 'learn') learnMin += s.minutes
      if (s.role === 'rest') restMin += s.minutes
    })
  }

  const totalFocusMin = workMin + learnMin
  let score = 5.0
  let feedback = 'Начните первую сессию, чтобы сформировать индекс баланса дня.'

  if (totalFocusMin > 0) {
    const focusHours = totalFocusMin / 60
    const restHours = restMin / 60
    const ratio = restHours > 0 ? focusHours / restHours : 10

    if (ratio >= 2.5 && ratio <= 5.5 && focusHours >= 2.5) {
      score = 9.5
      feedback = 'Идеальный баланс! Глубокий фокус гармонично сочетается с регулярными восстановительными паузами.'
    } else if (ratio > 5.5 && focusHours >= 3.5) {
      score = 8.1
      feedback = 'Высокая концентрация и объем работы. Рекомендуется сделать паузу для отдыха глаз и разминки.'
    } else if (ratio < 2.0 && focusHours < 2.0) {
      score = 7.0
      feedback = 'Много времени отведено паузам. Самое время погрузиться в глубокую рабочую или учебную сессию.'
    } else {
      score = 8.8
      feedback = 'Хороший продуктивный темп. Продолжайте поддерживать регулярность интервалов.'
    }
  }

  // Daily Goals (Work 6h = 360m, Learn 2h = 120m, Rest 1.5h = 90m)
  const workGoalPct = Math.min(100, Math.round((workMin / 360) * 100))
  const learnGoalPct = Math.min(100, Math.round((learnMin / 120) * 100))
  const restGoalPct = Math.min(100, Math.round((restMin / 90) * 100))

  return {
    score,
    feedback,
    workMin,
    learnMin,
    restMin,
    workGoalPct,
    learnGoalPct,
    restGoalPct,
  }
}
