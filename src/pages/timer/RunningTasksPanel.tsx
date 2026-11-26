import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import { RunningTask } from '../../api/client'
import { DESIGN_TOKENS } from '../../constants/themeColors'
import type { BatchSession, ComboItem } from '../../utils/timerSessions'
import { TaskTimerItem } from './TaskTimerItem'

interface RunningTasksPanelProps {
  runningTasks: RunningTask[]
  serverTimeOffset?: number
  comboQueue: ComboItem[]
  comboIndex: number
  batchSession: BatchSession | null
  onStop: (taskName: string, autoBlocked?: boolean) => void
  onPause: (taskName: string) => void
  onResume: (taskName: string) => void
  onAdjustDuration: (taskName: string, deltaMin: number) => void
  onStartComboStep: (stepIndex: number) => void
  onSkipComboStep: () => void
  onStartBatchStep: () => void
  onAbortBatch: () => void
}

// The running timers, or the next combo/batch step ready to start, or the empty state
export function RunningTasksPanel({
  runningTasks,
  serverTimeOffset,
  comboQueue,
  comboIndex,
  batchSession,
  onStop,
  onPause,
  onResume,
  onAdjustDuration,
  onStartComboStep,
  onSkipComboStep,
  onStartBatchStep,
  onAbortBatch,
}: RunningTasksPanelProps) {
  return (
    <Stack spacing={2.5} sx={{ mb: 4 }}>
      {runningTasks.length > 0 ? (
        runningTasks.map((task) => (
          <TaskTimerItem
            key={task.id || `${task.task_name}-${task.start_time}`}
            task={task}
            onStop={onStop}
            onPause={onPause}
            onResume={onResume}
            onAdjustDuration={onAdjustDuration}
            serverTimeOffset={serverTimeOffset}
            isComboActive={comboQueue.length > 0}
          />
        ))
      ) : comboQueue.length > 0 && comboQueue[comboIndex] ? (
        <Box
          sx={{
            py: 5,
            px: 3,
            textAlign: 'center',
            bgcolor: 'rgba(236, 72, 153, 0.08)',
            borderRadius: 3.5,
            border: '1px dashed rgba(236, 72, 153, 0.4)',
          }}
        >
          <Typography variant="h6" fontWeight={700} sx={{ color: '#FDF2F8', mb: 1 }}>
            ⚡️ Шаг {comboIndex + 1} из {comboQueue.length} готов к запуску
          </Typography>
          <Typography variant="body2" sx={{ color: DESIGN_TOKENS.textSecondary, mb: 2.5 }}>
            Задача: <b>{comboQueue[comboIndex].taskName}</b> ({comboQueue[comboIndex].duration} мин)
          </Typography>
          <Stack direction="row" spacing={1.5} justifyContent="center">
            <Button
              variant="contained"
              startIcon={<PlayArrowRoundedIcon />}
              onClick={() => onStartComboStep(comboIndex)}
              sx={{
                py: 1,
                px: 3,
                bgcolor: '#EC4899',
                color: '#FFFFFF',
                fontWeight: 700,
                boxShadow: '0 4px 16px rgba(236, 72, 153, 0.35)',
                '&:hover': { bgcolor: '#DB2777' },
              }}
            >
              Запустить спринт ({comboQueue[comboIndex].duration} мин)
            </Button>
            <Button
              variant="outlined"
              onClick={onSkipComboStep}
              sx={{
                borderColor: 'rgba(255, 255, 255, 0.2)',
                color: DESIGN_TOKENS.textSecondary,
              }}
            >
              Пропустить шаг
            </Button>
          </Stack>
        </Box>
      ) : batchSession ? (
        <Box
          sx={{
            py: 5,
            px: 3,
            textAlign: 'center',
            bgcolor: 'rgba(245, 158, 11, 0.08)',
            borderRadius: 3.5,
            border: '1px dashed rgba(245, 158, 11, 0.4)',
          }}
        >
          <Typography variant="h6" fontWeight={700} sx={{ color: '#FEF3C7', mb: 1 }}>
            ⚡️ Пакетная сессия: Шаг {batchSession.step} готов к запуску
          </Typography>
          <Typography variant="body2" sx={{ color: DESIGN_TOKENS.textSecondary, mb: 2.5 }}>
            Задача: <b>{batchSession.currentTaskName}</b> ({batchSession.currentTaskDuration} мин) &nbsp;|&nbsp; Осталось в сессии: <b>{batchSession.remainingMinutes} мин</b>
          </Typography>
          <Stack direction="row" spacing={1.5} justifyContent="center">
            <Button
              variant="contained"
              startIcon={<PlayArrowRoundedIcon />}
              onClick={onStartBatchStep}
              sx={{
                py: 1,
                px: 3,
                bgcolor: '#F59E0B',
                color: '#0B0F17',
                fontWeight: 700,
                boxShadow: '0 4px 16px rgba(245, 158, 11, 0.35)',
                '&:hover': { bgcolor: '#D97706' },
              }}
            >
              Запустить шаг {batchSession.step} ({batchSession.currentTaskDuration} мин)
            </Button>
            <Button
              variant="outlined"
              onClick={onAbortBatch}
              sx={{
                borderColor: 'rgba(239, 68, 68, 0.4)',
                color: '#F87171',
              }}
            >
              Прервать
            </Button>
          </Stack>
        </Box>
      ) : (
        <Box
          sx={{
            py: 6,
            px: 3,
            textAlign: 'center',
            bgcolor: 'rgba(15, 23, 42, 0.4)',
            borderRadius: 3.5,
            border: `1px dashed ${DESIGN_TOKENS.borderColor}`,
          }}
        >
          <Typography variant="h6" fontWeight={700} sx={{ color: DESIGN_TOKENS.textSecondary, mb: 0.5 }}>
            Нет активных таймеров
          </Typography>
          <Typography variant="body2" sx={{ color: DESIGN_TOKENS.textMuted }}>
            Выберите категорию, длительность или быстрый тег ниже для старта сессии
          </Typography>
        </Box>
      )}
    </Stack>
  )
}
