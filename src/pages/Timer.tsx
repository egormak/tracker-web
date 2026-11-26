import { useState, useRef, useCallback } from 'react'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'
import AvTimerOutlinedIcon from '@mui/icons-material/AvTimerOutlined'

import { useSearchParams } from 'react-router-dom'
import { RunningTask } from '../api/client'
import Alert from '../components/Alert'
import Card from '../components/Card'
import { BreakSelector } from '../components/BreakSelector'
import { useHotkeys } from '../hooks/useHotkeys'
import { useTimerSync } from '../hooks/useTimerSync'
import { ROLE_TAGS, DESIGN_TOKENS } from '../constants/themeColors'
import { isSameTask, quickTagsFor, serverStopMessage } from './timer/planning'
import { useTimerForm } from './timer/useTimerForm'
import { useRampTarget } from './timer/useRampTarget'
import { useAvailableTasks } from './timer/useAvailableTasks'
import { useComboSession } from './timer/useComboSession'
import { useBatchSession } from './timer/useBatchSession'
import { useCompletionCue } from './timer/useCompletionCue'
import { useComboFlow } from './timer/useComboFlow'
import { useSequenceMode } from './timer/useSequenceMode'
import { useTaskControls } from './timer/useTaskControls'
import { useBatchFlow } from './timer/useBatchFlow'
import { TimerToolbar } from './timer/TimerToolbar'
import { ComboBanner } from './timer/ComboBanner'
import { BatchBanner } from './timer/BatchBanner'
import { RunningTasksPanel } from './timer/RunningTasksPanel'
import { StartSessionHeader } from './timer/StartSessionHeader'
import { NextTaskCard } from './timer/NextTaskCard'
import { TaskStartForm } from './timer/TaskStartForm'

export default function Timer() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { taskName, setTaskName, role, setRole, targetMinutes, setTargetMinutes, timerMode, setTimerMode } =
    useTimerForm(searchParams)
  const { rampStatus, applyRampStatus } = useRampTarget(searchParams, setTargetMinutes)

  const [msg, setMsg] = useState<string | null>(null)
  const [showBreakSelector, setShowBreakSelector] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const runningTasksRef = useRef<RunningTask[]>([])
  const advanceComboStepRef = useRef<(taskName?: string, force?: boolean) => Promise<void>>()
  const advanceBatchSessionRef = useRef<(taskName?: string, force?: boolean) => Promise<void>>()

  const combo = useComboSession()
  const { comboQueue, comboIndex, comboQueueRef, comboIndexRef } = combo
  const batch = useBatchSession()
  const { batchSession, batchSessionRef } = batch
  const playCompletionCue = useCompletionCue({ runningTasksRef, comboQueueRef, comboIndexRef, batchSessionRef })

  const handleServerAutoStop = useCallback(
    (tName: string, reason?: string, taskRole?: string) => {
      playCompletionCue(tName, taskRole)

      setMsg(serverStopMessage(tName, reason))
      if (comboQueueRef.current.length > 0) {
        advanceComboStepRef.current?.(tName)
      }
      if (batchSessionRef.current) {
        advanceBatchSessionRef.current?.(tName)
      }
    },
    [playCompletionCue, comboQueueRef, batchSessionRef]
  )

  const { runningTasks, setRunningTasks, serverTimeOffset } = useTimerSync(handleServerAutoStop)
  runningTasksRef.current = runningTasks

  const { startComboStep, advanceComboStep, handleSkipComboStep, handleAbortCombo } = useComboFlow({
    combo,
    setRunningTasks,
    setMsg,
    setError,
    playCompletionCue,
    searchParams,
    setSearchParams,
  })
  const availableTasks = useAvailableTasks()
  const { sequenceMode, setSequenceMode, nextTaskInfo, setNextTaskInfo, handleSkipSequenceTask } = useSequenceMode({
    availableTasks,
    targetMinutes,
    runningTasks,
    setMsg,
    setError,
  })
  const { handleStart, handleStop, handlePause, handleResume, handleAdjustRunningDuration } = useTaskControls({
    taskName,
    setTaskName,
    role,
    timerMode,
    targetMinutes,
    availableTasks,
    runningTasks,
    setRunningTasks,
    setMsg,
    setError,
    setNextTaskInfo,
    setShowBreakSelector,
    playCompletionCue,
    runningTasksRef,
    comboQueueRef,
    batchSessionRef,
    advanceComboStepRef,
    advanceBatchSessionRef,
  })
  const { advanceBatchSession, startBatchStep, handleAbortBatch, handleBatchSession } = useBatchFlow({
    batch,
    availableTasks,
    role,
    setRole,
    setTaskName,
    setTargetMinutes,
    setTimerMode,
    runningTasks,
    setRunningTasks,
    setNextTaskInfo,
    setMsg,
    setError,
    handleStart,
  })
  advanceComboStepRef.current = advanceComboStep
  advanceBatchSessionRef.current = advanceBatchSession

  // Hotkeys handling
  const togglePlayActive = useCallback(() => {
    if (runningTasks.length > 0) {
      const active = runningTasks[0]
      if (active.is_running) {
        handlePause(active.task_name)
      } else {
        handleResume(active.task_name)
      }
    }
  }, [runningTasks, handlePause, handleResume])

  useHotkeys({
    onTogglePlay: togglePlayActive,
    onSelectRole: (newRole) => setRole(newRole),
  })

  // Contextual Quick Tags: Combine standard role tags + tasks available in schedule for this role
  const quickTags = quickTagsFor(ROLE_TAGS[role] || [], availableTasks, role)

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={10} lg={9} sx={{ mx: 'auto' }}>
        <Card
          title="Интерактивный таймер"
          subtitle="TimeFlow Canvas — фокус, трекинг и помодоро-спринты"
          icon={<AvTimerOutlinedIcon />}
        >
          {/* Sequence mode selector & Hotkey hint */}
          <TimerToolbar sequenceMode={sequenceMode} onSequenceModeChange={setSequenceMode} />

          {error && <Alert type="error">{error}</Alert>}
          {msg && <Alert type="success">{msg}</Alert>}

          {showBreakSelector && (
            <BreakSelector
              onStart={(name, taskRole, minutes) =>
                handleStart(undefined, { taskName: name, role: taskRole, targetDuration: minutes, origin: 'break' })
              }
              onClose={() => setShowBreakSelector(false)}
            />
          )}

          {/* Prominent Combo Status Banner */}
          {comboQueue.length > 0 && comboQueue[comboIndex] && (
            <ComboBanner
              queue={comboQueue}
              index={comboIndex}
              isStepRunning={runningTasks.some((t) => isSameTask(t.task_name, comboQueue[comboIndex].taskName))}
              onStartStep={() => startComboStep(comboIndex)}
              onFinishStep={() => handleStop(comboQueue[comboIndex].taskName, true)}
              onSkip={handleSkipComboStep}
              onAbort={handleAbortCombo}
            />
          )}

          {/* Prominent Batch Session Status Banner */}
          {batchSession && (
            <BatchBanner
              session={batchSession}
              isStepRunning={runningTasks.some((t) => isSameTask(t.task_name, batchSession.currentTaskName))}
              onStartStep={startBatchStep}
              onFinishStep={() => handleStop(batchSession.currentTaskName, true)}
              onAbort={handleAbortBatch}
            />
          )}

          {/* Active Running Task Display */}
          <RunningTasksPanel
            runningTasks={runningTasks}
            serverTimeOffset={serverTimeOffset}
            comboQueue={comboQueue}
            comboIndex={comboIndex}
            batchSession={batchSession}
            onStop={handleStop}
            onPause={handlePause}
            onResume={handleResume}
            onAdjustDuration={handleAdjustRunningDuration}
            onStartComboStep={startComboStep}
            onSkipComboStep={handleSkipComboStep}
            onStartBatchStep={startBatchStep}
            onAbortBatch={handleAbortBatch}
          />

          <Divider sx={{ my: 3.5, borderColor: DESIGN_TOKENS.borderColor }} />

          {/* Gamified Next Task or Manual Start Form */}
          <StartSessionHeader
            rampStatus={rampStatus}
            onRampStatusChange={applyRampStatus}
            onStepClick={(step) => setTargetMinutes(step)}
            onBatchSession={handleBatchSession}
          />

          {nextTaskInfo && sequenceMode !== 'none' ? (
            <NextTaskCard
              task={nextTaskInfo}
              onStart={() => handleStart(undefined, nextTaskInfo)}
              onSkip={handleSkipSequenceTask}
            />
          ) : (
            <TaskStartForm
              onSubmit={handleStart}
              taskName={taskName}
              setTaskName={setTaskName}
              role={role}
              setRole={setRole}
              timerMode={timerMode}
              setTimerMode={setTimerMode}
              targetMinutes={targetMinutes}
              setTargetMinutes={setTargetMinutes}
              rampStatus={rampStatus}
              availableTasks={availableTasks}
              quickTags={quickTags}
              onBatchSession={handleBatchSession}
            />
          )}
        </Card>
      </Grid>
    </Grid>
  )
}
