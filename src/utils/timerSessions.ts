import type { EveningFocusCandidate, StartOrigin } from '../api/client'

export interface ComboItem {
  taskName: string
  role: string
  duration: number
  // Optional so sessions stored before the evening batch still load
  origin?: StartOrigin
  // Percent (0-100) of the session that pays this task's past debt on stop
  debtShare?: number
}

// Stored combo and batch sessions older than this are dropped on load
export const SESSION_TTL_MS = 4 * 60 * 60 * 1000

export const COMBO_STORAGE_KEY = 'tracker_evening_combo_session'

export interface StoredComboSession {
  queue: ComboItem[]
  currentIndex: number
  updatedAt: number
}

export function loadStoredCombo(): { queue: ComboItem[]; currentIndex: number } | null {
  try {
    const raw = localStorage.getItem(COMBO_STORAGE_KEY)
    if (!raw) return null
    const parsed: StoredComboSession = JSON.parse(raw)
    // Expire combo sessions older than 4 hours
    if (Date.now() - parsed.updatedAt > SESSION_TTL_MS) {
      localStorage.removeItem(COMBO_STORAGE_KEY)
      return null
    }
    if (Array.isArray(parsed.queue) && parsed.queue.length > 0 && parsed.currentIndex < parsed.queue.length) {
      return { queue: parsed.queue, currentIndex: parsed.currentIndex }
    }
  } catch (e) {
    console.warn('Failed to load combo session from localStorage', e)
  }
  return null
}

export function saveStoredCombo(queue: ComboItem[], currentIndex: number) {
  try {
    const session: StoredComboSession = {
      queue,
      currentIndex,
      updatedAt: Date.now(),
    }
    localStorage.setItem(COMBO_STORAGE_KEY, JSON.stringify(session))
  } catch (e) {
    console.warn('Failed to save combo session to localStorage', e)
  }
}

export function clearStoredCombo() {
  try {
    localStorage.removeItem(COMBO_STORAGE_KEY)
  } catch {
    // ignore
  }
}

export const BATCH_STORAGE_KEY = 'tracker_batch_session'

// A batch ("Сессия Nм") in progress: the budget, what is left and the step being run
export interface BatchSession {
  totalMinutes: number
  remainingMinutes: number
  step: number
  currentTaskName: string
  currentTaskDuration: number
  currentRole?: string
}

export interface StoredBatchSession extends BatchSession {
  updatedAt: number
}

export function loadStoredBatch(): BatchSession | null {
  try {
    const raw = localStorage.getItem(BATCH_STORAGE_KEY)
    if (!raw) return null
    const parsed: StoredBatchSession = JSON.parse(raw)
    // Expire batch sessions older than 4 hours
    if (Date.now() - parsed.updatedAt > SESSION_TTL_MS) {
      localStorage.removeItem(BATCH_STORAGE_KEY)
      return null
    }
    if (parsed.remainingMinutes > 0 && parsed.currentTaskName) {
      return parsed
    }
  } catch (e) {
    console.warn('Failed to load batch session from localStorage', e)
  }
  return null
}

export function saveStoredBatch(session: BatchSession) {
  try {
    const stored: StoredBatchSession = {
      ...session,
      updatedAt: Date.now(),
    }
    localStorage.setItem(BATCH_STORAGE_KEY, JSON.stringify(stored))
  } catch (e) {
    console.warn('Failed to save batch session to localStorage', e)
  }
}

export function clearStoredBatch() {
  try {
    localStorage.removeItem(BATCH_STORAGE_KEY)
  } catch {
    // ignore
  }
}

// Evening batch queue: the anchor first, then the next candidates in server order
// (by debt_to_date), up to `size` tasks; only the anchor may get its own sprint length
export function buildBatchQueue(
  candidates: EveningFocusCandidate[],
  anchor: EveningFocusCandidate | null,
  opts: { size: number; sprint: number; anchorSprint: number | null; debtShare: number }
): ComboItem[] {
  return anchor
    ? [anchor, ...candidates.filter((c) => c.task_name !== anchor.task_name)]
        .slice(0, opts.size)
        .map((c, idx) => ({
          taskName: c.task_name,
          role: c.role || 'work',
          duration: idx === 0 && opts.anchorSprint ? opts.anchorSprint : opts.sprint,
          origin: 'batch' as const,
          debtShare: opts.debtShare,
        }))
    : []
}
