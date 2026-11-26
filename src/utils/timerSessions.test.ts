import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { EveningFocusCandidate } from '../api/client'
import {
  BATCH_STORAGE_KEY,
  BatchSession,
  COMBO_STORAGE_KEY,
  ComboItem,
  SESSION_TTL_MS,
  buildBatchQueue,
  clearStoredBatch,
  clearStoredCombo,
  loadStoredBatch,
  loadStoredCombo,
  saveStoredBatch,
  saveStoredCombo,
} from './timerSessions'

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

const T0 = new Date('2026-11-26T18:00:00Z').getTime()

const QUEUE: ComboItem[] = [
  { taskName: 'Read', role: 'learn', duration: 20, origin: 'batch', debtShare: 50 },
  { taskName: 'Code', role: 'work', duration: 15 },
]

const BATCH: BatchSession = {
  totalMinutes: 45,
  remainingMinutes: 45,
  step: 1,
  currentTaskName: 'Code',
  currentTaskDuration: 20,
  currentRole: 'work',
}

let storage: MemoryStorage

beforeEach(() => {
  storage = new MemoryStorage()
  vi.stubGlobal('localStorage', storage)
  vi.useFakeTimers()
  vi.setSystemTime(T0)
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('combo session storage', () => {
  it('round-trips the queue and the index', () => {
    saveStoredCombo(QUEUE, 1)
    expect(JSON.parse(storage.getItem(COMBO_STORAGE_KEY) as string).updatedAt).toBe(T0)
    expect(loadStoredCombo()).toEqual({ queue: QUEUE, currentIndex: 1 })
  })

  it('returns null when nothing is stored', () => {
    expect(loadStoredCombo()).toBeNull()
  })

  it('keeps a session exactly 4 h old', () => {
    saveStoredCombo(QUEUE, 0)
    vi.setSystemTime(T0 + SESSION_TTL_MS)
    expect(loadStoredCombo()).toEqual({ queue: QUEUE, currentIndex: 0 })
  })

  it('drops and removes a session older than 4 h', () => {
    saveStoredCombo(QUEUE, 0)
    vi.setSystemTime(T0 + SESSION_TTL_MS + 1)
    expect(loadStoredCombo()).toBeNull()
    expect(storage.getItem(COMBO_STORAGE_KEY)).toBeNull()
  })

  it('returns null for invalid JSON', () => {
    storage.setItem(COMBO_STORAGE_KEY, '{not json')
    expect(loadStoredCombo()).toBeNull()
  })

  it('returns null when the index is past the end', () => {
    saveStoredCombo(QUEUE, 2)
    expect(loadStoredCombo()).toBeNull()
  })

  it('returns null for an empty queue', () => {
    saveStoredCombo([], 0)
    expect(loadStoredCombo()).toBeNull()
  })

  it('clears the stored session', () => {
    saveStoredCombo(QUEUE, 0)
    clearStoredCombo()
    expect(storage.getItem(COMBO_STORAGE_KEY)).toBeNull()
  })
})

describe('batch session storage', () => {
  it('round-trips the session with its save time', () => {
    saveStoredBatch(BATCH)
    expect(loadStoredBatch()).toEqual({ ...BATCH, updatedAt: T0 })
  })

  it('returns null when nothing is stored', () => {
    expect(loadStoredBatch()).toBeNull()
  })

  it('drops and removes a session older than 4 h', () => {
    saveStoredBatch(BATCH)
    vi.setSystemTime(T0 + SESSION_TTL_MS + 1)
    expect(loadStoredBatch()).toBeNull()
    expect(storage.getItem(BATCH_STORAGE_KEY)).toBeNull()
  })

  it('returns null for invalid JSON', () => {
    storage.setItem(BATCH_STORAGE_KEY, 'oops')
    expect(loadStoredBatch()).toBeNull()
  })

  it('returns null when no minutes remain', () => {
    saveStoredBatch({ ...BATCH, remainingMinutes: 0 })
    expect(loadStoredBatch()).toBeNull()
  })

  it('returns null without a current task', () => {
    saveStoredBatch({ ...BATCH, currentTaskName: '' })
    expect(loadStoredBatch()).toBeNull()
  })

  it('clears the stored session', () => {
    saveStoredBatch(BATCH)
    clearStoredBatch()
    expect(storage.getItem(BATCH_STORAGE_KEY)).toBeNull()
  })
})

function candidate(task_name: string, role = 'work'): EveningFocusCandidate {
  return { task_name, role, weekly_gap: 30, priority: 1, is_strict: false }
}

describe('buildBatchQueue', () => {
  const candidates = [candidate('A'), candidate('B', 'learn'), candidate('C'), candidate('D', '')]
  const opts = { size: 3, sprint: 15, anchorSprint: null, debtShare: 25 }

  it('puts the anchor first, then the others in server order', () => {
    const q = buildBatchQueue(candidates, candidates[2], opts)
    expect(q.map((i) => i.taskName)).toEqual(['C', 'A', 'B'])
  })

  it('clamps to the requested size', () => {
    expect(buildBatchQueue(candidates, candidates[0], { ...opts, size: 1 })).toHaveLength(1)
    expect(buildBatchQueue(candidates, candidates[0], { ...opts, size: 10 })).toHaveLength(4)
  })

  it('gives the anchor sprint to item 0 only', () => {
    const q = buildBatchQueue(candidates, candidates[0], { ...opts, anchorSprint: 45 })
    expect(q.map((i) => i.duration)).toEqual([45, 15, 15])
  })

  it('uses the common sprint for every item without an anchor sprint', () => {
    const q = buildBatchQueue(candidates, candidates[0], opts)
    expect(q.map((i) => i.duration)).toEqual([15, 15, 15])
  })

  it('marks every item as a batch start with the debt share', () => {
    const q = buildBatchQueue(candidates, candidates[0], { ...opts, size: 4 })
    for (const item of q) {
      expect(item.origin).toBe('batch')
      expect(item.debtShare).toBe(25)
    }
  })

  it('defaults an empty role to work', () => {
    const q = buildBatchQueue(candidates, candidates[3], opts)
    expect(q[0]).toEqual({ taskName: 'D', role: 'work', duration: 15, origin: 'batch', debtShare: 25 })
    expect(q[2].role).toBe('learn')
  })

  it('returns an empty queue without an anchor', () => {
    expect(buildBatchQueue(candidates, null, opts)).toEqual([])
  })
})
