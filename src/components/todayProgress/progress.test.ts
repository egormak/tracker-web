import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DebtItem, RunningTask, TaskResult } from '../../api/client'
import {
  DEBT_SHARE_STORAGE_KEY,
  TaskFilters,
  computeDayAnalytics,
  debtByTaskName,
  filterAndSortTasks,
  isTaskRunning,
  loadDebtShare,
  saveDebtShare,
  taskProgress,
} from './progress'

class MemoryStorage implements Storage {
  private data = new Map<string, string>()

  get length(): number {
    return this.data.size
  }

  clear(): void {
    this.data.clear()
  }

  getItem(key: string): string | null {
    return this.data.has(key) ? (this.data.get(key) as string) : null
  }

  key(index: number): string | null {
    return Array.from(this.data.keys())[index] ?? null
  }

  removeItem(key: string): void {
    this.data.delete(key)
  }

  setItem(key: string, value: string): void {
    this.data.set(key, String(value))
  }
}

class ThrowingStorage extends MemoryStorage {
  getItem(): string | null {
    throw new Error('storage disabled')
  }

  setItem(): void {
    throw new Error('storage disabled')
  }
}

function task(name: string, role: string, time_duration: number, time_done: number, priority = 0): TaskResult {
  return { name, role, time_duration, time_done, priority }
}

function running(task_name: string, is_running: boolean): RunningTask {
  return { task_name, role: 'work', start_time: '', accumulated: 0, is_running }
}

function debt(task_name: string, remaining: number): DebtItem {
  return { task_name, role: 'work', day: 'monday', date: '23 November 2026', remaining }
}

const NO_FILTERS: TaskFilters = { searchQuery: '', roleFilter: 'all', statusFilter: 'all', sortBy: 'name' }

let storage: MemoryStorage

beforeEach(() => {
  storage = new MemoryStorage()
  vi.stubGlobal('localStorage', storage)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('loadDebtShare', () => {
  it('returns 0 when nothing is stored', () => {
    expect(loadDebtShare()).toBe(0)
  })

  it('returns a stored option', () => {
    storage.setItem(DEBT_SHARE_STORAGE_KEY, '50')
    expect(loadDebtShare()).toBe(50)
  })

  it('returns 0 for a number that is not an option', () => {
    storage.setItem(DEBT_SHARE_STORAGE_KEY, '30')
    expect(loadDebtShare()).toBe(0)
  })

  it('returns 0 for a value that is not a number', () => {
    storage.setItem(DEBT_SHARE_STORAGE_KEY, 'abc')
    expect(loadDebtShare()).toBe(0)
  })

  it('returns 0 when storage throws', () => {
    vi.stubGlobal('localStorage', new ThrowingStorage())
    expect(loadDebtShare()).toBe(0)
  })
})

describe('saveDebtShare', () => {
  it('writes the share as a string', () => {
    saveDebtShare(25)
    expect(storage.getItem(DEBT_SHARE_STORAGE_KEY)).toBe('25')
  })

  it('does not throw when storage throws', () => {
    vi.stubGlobal('localStorage', new ThrowingStorage())
    expect(() => saveDebtShare(100)).not.toThrow()
  })
})

describe('debtByTaskName', () => {
  it('sums the remaining minutes per lowercased task name', () => {
    expect(debtByTaskName([debt('Read', 20), debt('read', 15), debt('Code', 10)])).toEqual({ read: 35, code: 10 })
  })

  it('returns an empty map for no items', () => {
    expect(debtByTaskName([])).toEqual({})
  })
})

describe('computeDayAnalytics', () => {
  it('counts the four statuses and the totals', () => {
    const a = computeDayAnalytics([
      task('done', 'work', 60, 60),
      task('over', 'learn', 30, 45),
      task('half', 'rest', 40, 10),
      task('todo', 'work', 20, 0),
    ])
    expect(a).toEqual({
      totalPlanned: 150,
      totalDone: 115,
      totalRemaining: 50,
      completedCount: 2,
      inProgressCount: 1,
      pendingCount: 1,
      overtimeCount: 1,
      totalTasks: 4,
      overallPct: 77,
      roleStats: {
        work: { planned: 80, done: 60, count: 2 },
        learn: { planned: 30, done: 45, count: 1 },
        rest: { planned: 40, done: 10, count: 1 },
      },
    })
  })

  it('treats a task with nothing planned as in progress or pending, never completed', () => {
    const a = computeDayAnalytics([task('extra', 'work', 0, 15), task('empty', 'work', 0, 0)])
    expect(a.completedCount).toBe(0)
    expect(a.overtimeCount).toBe(0)
    expect(a.inProgressCount).toBe(1)
    expect(a.pendingCount).toBe(1)
    expect(a.totalRemaining).toBe(0)
    expect(a.overallPct).toBe(0)
  })

  it('counts an unknown role as work', () => {
    const a = computeDayAnalytics([task('misc', 'other', 30, 10)])
    expect(a.roleStats.work).toEqual({ planned: 30, done: 10, count: 1 })
    expect(a.roleStats.other).toBeUndefined()
  })

  it('returns zeros for no tasks', () => {
    const a = computeDayAnalytics([])
    expect(a.totalTasks).toBe(0)
    expect(a.overallPct).toBe(0)
    expect(a.roleStats.rest).toEqual({ planned: 0, done: 0, count: 0 })
  })
})

describe('filterAndSortTasks', () => {
  const tasks = [
    task('Write Docs', 'work', 60, 60, 5),
    task('Read Book', 'learn', 30, 10, 7),
    task('Walk', 'rest', 0, 0, 3),
    task('Code Review', 'work', 40, 20, 5),
  ]
  const names = (list: TaskResult[]) => list.map((t) => t.name)

  it('filters by a trimmed, case-insensitive search', () => {
    expect(names(filterAndSortTasks(tasks, { ...NO_FILTERS, searchQuery: '  RE ' }))).toEqual(['Code Review', 'Read Book'])
  })

  it('ignores a search of spaces only', () => {
    expect(filterAndSortTasks(tasks, { ...NO_FILTERS, searchQuery: '   ' })).toHaveLength(4)
  })

  it('filters by role', () => {
    expect(names(filterAndSortTasks(tasks, { ...NO_FILTERS, roleFilter: 'work' }))).toEqual(['Code Review', 'Write Docs'])
  })

  it('keeps completed tasks for the completed filter', () => {
    expect(names(filterAndSortTasks(tasks, { ...NO_FILTERS, statusFilter: 'completed' }))).toEqual(['Write Docs'])
  })

  it('keeps unfinished tasks and tasks with nothing planned for the active filter', () => {
    expect(names(filterAndSortTasks(tasks, { ...NO_FILTERS, statusFilter: 'active' }))).toEqual([
      'Code Review',
      'Read Book',
      'Walk',
    ])
  })

  it('sorts by priority, then by longer planned time', () => {
    expect(names(filterAndSortTasks(tasks, { ...NO_FILTERS, sortBy: 'priority' }))).toEqual([
      'Read Book',
      'Write Docs',
      'Code Review',
      'Walk',
    ])
  })

  it('sorts by progress, highest first, then by more time done', () => {
    const list = [task('a', 'work', 40, 20), task('b', 'work', 20, 10), task('c', 'work', 10, 10)]
    expect(names(filterAndSortTasks(list, { ...NO_FILTERS, sortBy: 'progress_desc' }))).toEqual(['c', 'a', 'b'])
  })

  it('sorts by progress, lowest first, then by less time done', () => {
    const list = [task('a', 'work', 40, 20), task('b', 'work', 20, 10), task('c', 'work', 10, 10)]
    expect(names(filterAndSortTasks(list, { ...NO_FILTERS, sortBy: 'progress_asc' }))).toEqual(['b', 'a', 'c'])
  })

  it('sorts by remaining time, then by priority', () => {
    const list = [task('a', 'work', 30, 10, 1), task('b', 'work', 50, 10, 2), task('c', 'work', 20, 0, 9)]
    expect(names(filterAndSortTasks(list, { ...NO_FILTERS, sortBy: 'remaining' }))).toEqual(['b', 'c', 'a'])
  })

  it('sorts by name', () => {
    expect(names(filterAndSortTasks(tasks, NO_FILTERS))).toEqual(['Code Review', 'Read Book', 'Walk', 'Write Docs'])
  })

  it('does not mutate the input', () => {
    const before = names(tasks)
    filterAndSortTasks(tasks, { ...NO_FILTERS, sortBy: 'priority' })
    expect(names(tasks)).toEqual(before)
  })
})

describe('isTaskRunning', () => {
  it('matches a running task case-insensitively', () => {
    expect(isTaskRunning([running('Read Book', true)], 'read book')).toBe(true)
  })

  it('is false for a paused task', () => {
    expect(isTaskRunning([running('Read Book', false)], 'Read Book')).toBe(false)
  })

  it('is false when nothing runs', () => {
    expect(isTaskRunning([], 'Read Book')).toBe(false)
  })
})

describe('taskProgress', () => {
  it('rounds the percentage', () => {
    expect(taskProgress(task('a', 'work', 30, 10)).pct).toBe(33)
    expect(taskProgress(task('b', 'work', 3, 2)).pct).toBe(67)
  })

  it('keeps the remaining time at zero or above', () => {
    expect(taskProgress(task('a', 'work', 30, 45)).remaining).toBe(0)
    expect(taskProgress(task('b', 'work', 30, 10)).remaining).toBe(20)
  })

  it('marks done only when something was planned', () => {
    expect(taskProgress(task('a', 'work', 30, 30)).isDone).toBe(true)
    expect(taskProgress(task('b', 'work', 0, 0)).isDone).toBe(false)
  })

  it('marks overtime when more was done than planned', () => {
    expect(taskProgress(task('a', 'work', 30, 45))).toEqual({
      planned: 30,
      done: 45,
      pct: 150,
      remaining: 0,
      isDone: true,
      isOvertime: true,
    })
    expect(taskProgress(task('b', 'work', 30, 30)).isOvertime).toBe(false)
  })
})
