import type { DebtItem, RunningTask, TaskResult } from '../../api/client'

export const DEBT_SHARE_OPTIONS = [0, 25, 50, 100]
export const DEBT_SHARE_STORAGE_KEY = 'tracker_today_debt_share'
export const DEBT_ACCENT = '#F59E0B'

export function loadDebtShare(): number {
  try {
    const v = Number(localStorage.getItem(DEBT_SHARE_STORAGE_KEY))
    return DEBT_SHARE_OPTIONS.includes(v) ? v : 0
  } catch {
    return 0
  }
}

export function saveDebtShare(p: number): void {
  try {
    localStorage.setItem(DEBT_SHARE_STORAGE_KEY, String(p))
  } catch {
    // storage unavailable: the choice lasts until reload
  }
}

// Demo tasks for preview mode
export const DEMO_TASKS: TaskResult[] = [
  { name: 'Проектирование API и архитектуры', role: 'work', time_duration: 180, time_done: 180, priority: 9 },
  { name: 'Разработка UI на Canvas', role: 'work', time_duration: 120, time_done: 105, priority: 8 },
  { name: 'Code Review & синк команды', role: 'work', time_duration: 60, time_done: 60, priority: 7 },
  { name: 'Курс по алгоритмам и Go', role: 'learn', time_duration: 90, time_done: 75, priority: 8 },
  { name: 'Английский язык (Speaking)', role: 'learn', time_duration: 30, time_done: 0, priority: 7 },
  { name: 'Обед и прогулка на воздухе', role: 'rest', time_duration: 60, time_done: 60, priority: 4 },
  { name: 'Кофе-брейк и разминка', role: 'rest', time_duration: 20, time_done: 20, priority: 3 },
  { name: 'Чтение профильных статей', role: 'learn', time_duration: 20, time_done: 45, priority: 5 },
]

export type RoleFilter = 'all' | 'work' | 'learn' | 'rest'
export type StatusFilter = 'all' | 'active' | 'completed'
export type SortBy = 'priority' | 'progress_desc' | 'progress_asc' | 'remaining' | 'name'
export type ViewMode = 'grid' | 'list'

// Past-days debt per task (lowercased name -> minutes)
export function debtByTaskName(items: DebtItem[]): Record<string, number> {
  const byTask: Record<string, number> = {}
  for (const it of items) {
    const key = it.task_name.toLowerCase()
    byTask[key] = (byTask[key] || 0) + it.remaining
  }
  return byTask
}

export interface RoleStat {
  planned: number
  done: number
  count: number
}

export interface DayAnalytics {
  totalPlanned: number
  totalDone: number
  totalRemaining: number
  completedCount: number
  inProgressCount: number
  pendingCount: number
  overtimeCount: number
  totalTasks: number
  overallPct: number
  roleStats: Record<string, RoleStat>
}

// Aggregate Metrics for Today
export function computeDayAnalytics(tasks: TaskResult[]): DayAnalytics {
  let totalPlanned = 0
  let totalDone = 0
  let totalRemaining = 0
  let completedCount = 0
  let inProgressCount = 0
  let pendingCount = 0
  let overtimeCount = 0

  const roleStats: Record<string, RoleStat> = {
    work: { planned: 0, done: 0, count: 0 },
    learn: { planned: 0, done: 0, count: 0 },
    rest: { planned: 0, done: 0, count: 0 },
  }

  tasks.forEach((t) => {
    const planned = t.time_duration || 0
    const done = t.time_done || 0
    const rem = Math.max(0, planned - done)

    totalPlanned += planned
    totalDone += done
    totalRemaining += rem

    if (done >= planned && planned > 0) {
      completedCount++
      if (done > planned) overtimeCount++
    } else if (done > 0) {
      inProgressCount++
    } else {
      pendingCount++
    }

    const roleKey = t.role in roleStats ? t.role : 'work'
    roleStats[roleKey].planned += planned
    roleStats[roleKey].done += done
    roleStats[roleKey].count += 1
  })

  const overallPct = totalPlanned > 0 ? Math.round((totalDone / totalPlanned) * 100) : 0

  return {
    totalPlanned,
    totalDone,
    totalRemaining,
    completedCount,
    inProgressCount,
    pendingCount,
    overtimeCount,
    totalTasks: tasks.length,
    overallPct,
    roleStats,
  }
}

export interface TaskFilters {
  searchQuery: string
  roleFilter: RoleFilter
  statusFilter: StatusFilter
  sortBy: SortBy
}

// Filtered & Sorted Tasks
export function filterAndSortTasks(tasks: TaskResult[], f: TaskFilters): TaskResult[] {
  const { searchQuery, roleFilter, statusFilter, sortBy } = f
  let list = [...tasks]

  // 1. Search filter
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim()
    list = list.filter((t) => t.name.toLowerCase().includes(q))
  }

  // 2. Role filter
  if (roleFilter !== 'all') {
    list = list.filter((t) => t.role === roleFilter)
  }

  // 3. Status filter
  if (statusFilter === 'completed') {
    list = list.filter((t) => t.time_done >= t.time_duration && t.time_duration > 0)
  } else if (statusFilter === 'active') {
    list = list.filter((t) => t.time_done < t.time_duration || t.time_duration === 0)
  }

  // 4. Sorting
  list.sort((a, b) => {
    const pctA = a.time_duration > 0 ? (a.time_done / a.time_duration) * 100 : 0
    const pctB = b.time_duration > 0 ? (b.time_done / b.time_duration) * 100 : 0
    const remA = Math.max(0, a.time_duration - a.time_done)
    const remB = Math.max(0, b.time_duration - b.time_done)

    switch (sortBy) {
      case 'priority':
        return (b.priority || 0) - (a.priority || 0) || b.time_duration - a.time_duration
      case 'progress_desc':
        return pctB - pctA || b.time_done - a.time_done
      case 'progress_asc':
        return pctA - pctB || a.time_done - b.time_done
      case 'remaining':
        return remB - remA || (b.priority || 0) - (a.priority || 0)
      case 'name':
        return a.name.localeCompare(b.name)
      default:
        return 0
    }
  })

  return list
}

// Check if a task is currently running in live timer
export function isTaskRunning(runningTasks: RunningTask[], taskName: string): boolean {
  return runningTasks.some((rt) => rt.is_running && rt.task_name.toLowerCase() === taskName.toLowerCase())
}

export interface TaskProgress {
  planned: number
  done: number
  pct: number
  remaining: number
  isDone: boolean
  isOvertime: boolean
}

// Per-task progress numbers shown in the grid and list views
export function taskProgress(t: TaskResult): TaskProgress {
  const planned = t.time_duration || 0
  const done = t.time_done || 0
  const pct = planned > 0 ? Math.round((done / planned) * 100) : 0
  const remaining = Math.max(0, planned - done)
  const isDone = done >= planned && planned > 0
  const isOvertime = done > planned
  return { planned, done, pct, remaining, isDone, isOvertime }
}
