import type { RunningTask, StartOrigin, TaskResult } from '../../api/client'
import type { BatchSession, ComboItem } from '../../utils/timerSessions'

export type TimerRole = 'work' | 'learn' | 'rest'

export interface NextTaskInfo {
  taskName: string
  role: string
  targetDuration: number
  sourceDay?: string
  percent?: number
  origin?: StartOrigin
}

// ?role= value, when it names one of the three roles
export function parseRoleParam(v: string | null): TimerRole | null {
  return v === 'work' || v === 'learn' || v === 'rest' ? v : null
}

// ?target= value in minutes, at least 1, when it is a number
export function parseTargetParam(v: string | null): number | null {
  return v && !isNaN(Number(v)) ? Math.max(1, Number(v)) : null
}

// Seconds shown by a timer: the accumulated minutes plus the running session (never negative)
export function computeElapsedSeconds(
  task: Pick<RunningTask, 'is_running' | 'start_time' | 'accumulated'>,
  nowMs: number,
  serverTimeOffset?: number
): number {
  if (!task.is_running) return task.accumulated * 60
  const start = new Date(task.start_time).getTime()
  const now = nowMs + (serverTimeOffset || 0)
  const currentSessionSeconds = Math.max(0, Math.floor((now - start) / 1000))
  return task.accumulated * 60 + currentSessionSeconds
}

// A batch step runs the task's own length when it is positive and below the budget, else the budget
export function clampStepDuration(taskMinutes: number | undefined, budgetMinutes: number): number {
  return taskMinutes && taskMinutes > 0 && taskMinutes < budgetMinutes ? taskMinutes : budgetMinutes
}

// Minutes left in the batch once the current step is done
export function remainingAfterStep(s: BatchSession): number {
  return Math.max(0, s.remainingMinutes - s.currentTaskDuration)
}

export function startBatchSession(batchMinutes: number, task: NextTaskInfo): BatchSession {
  return {
    totalMinutes: batchMinutes,
    remainingMinutes: batchMinutes,
    step: 1,
    currentTaskName: task.taskName,
    currentTaskDuration: clampStepDuration(task.targetDuration, batchMinutes),
    currentRole: task.role,
  }
}

export function nextBatchSession(s: BatchSession, newRemaining: number, next: NextTaskInfo): BatchSession {
  return {
    totalMinutes: s.totalMinutes,
    remainingMinutes: newRemaining,
    step: s.step + 1,
    currentTaskName: next.taskName,
    currentTaskDuration: clampStepDuration(next.targetDuration, newRemaining),
    currentRole: next.role,
  }
}

// Plan-percent task length: what is left today, else the task's default, else 25
export function planTargetDuration(timeLeft: number, taskDefault?: number): number {
  return timeLeft > 0 ? timeLeft : taskDefault || 25
}

// Sequence step length: what is left when it is below the default, else the default
export function sequenceStepDuration(timeLeft: number, defaultMinutes: number): number {
  return timeLeft > 0 && timeLeft < defaultMinutes ? timeLeft : defaultMinutes
}

export function isSameTask(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

export type CueKind = 'comboStep' | 'breakComplete' | 'complete'

// Which sound marks a finished task: a mid-chain combo step, the end of a rest, or a plain finish
export function completionCueKind(i: {
  taskName: string
  roleHint?: string
  runningTasks: RunningTask[]
  comboQueue: ComboItem[]
  comboIndex: number
  batch: BatchSession | null
}): CueKind {
  const comboTask = i.comboQueue[i.comboIndex]
  const isCurrentComboTask = Boolean(comboTask) && isSameTask(comboTask.taskName, i.taskName)
  const batch = i.batch
  const effectiveRole =
    i.roleHint ||
    i.runningTasks.find((t) => isSameTask(t.task_name, i.taskName))?.role ||
    (isCurrentComboTask ? comboTask.role : undefined) ||
    (batch && isSameTask(batch.currentTaskName, i.taskName) ? batch.currentRole : undefined)

  if (isCurrentComboTask && i.comboIndex + 1 < i.comboQueue.length) return 'comboStep'
  if (effectiveRole === 'rest') return 'breakComplete'
  return 'complete'
}

// Server auto-stop and the local tick both report the same finish: a repeat for the
// same task within 3 s is dropped
export function shouldPlayCue(last: { name: string; at: number }, taskName: string, nowMs: number): boolean {
  const name = taskName.trim().toLowerCase()
  return !(last.name === name && nowMs - last.at < 3000)
}

export function serverStopMessage(taskName: string, reason?: string): string {
  if (reason === 'target_reached') {
    return `🎉 Спринт завершен по дедлайну для '${taskName}'!`
  } else if (reason === 'safety_cap_reached') {
    return `⏹ Сессия для '${taskName}' завершена по лимиту безопасности (20 мин).`
  } else if (reason === 'heartbeat_timeout') {
    return `⏸ Сессия для '${taskName}' приостановлена из-за таймаута активности.`
  }
  return `Задача '${taskName}' завершена`
}

// Contextual quick tags: the role's standard tags, then today's tasks of that role, without repeats
export function quickTagsFor(roleTags: string[], tasks: TaskResult[], role: string): string[] {
  return [...roleTags, ...tasks.filter((t) => t.role === role).map((t) => t.name)].filter(
    (v, i, arr) => arr.indexOf(v) === i
  )
}
