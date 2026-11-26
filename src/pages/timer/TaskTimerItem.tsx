import { useEffect, useState, useRef } from 'react'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import PauseRoundedIcon from '@mui/icons-material/PauseRounded'
import StopRoundedIcon from '@mui/icons-material/StopRounded'
import FlashOnRoundedIcon from '@mui/icons-material/FlashOnRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded'
import { RunningTask } from '../../api/client'
import { CircularTimerCanvas } from '../../components/canvas/CircularTimerCanvas'
import { ROLE_THEMES, DESIGN_TOKENS } from '../../constants/themeColors'
import { computeElapsedSeconds } from './planning'

interface TaskTimerItemProps {
  task: RunningTask
  onStop: (taskName: string, autoBlocked?: boolean) => void
  onPause: (taskName: string) => void
  onResume: (taskName: string) => void
  onAdjustDuration?: (taskName: string, deltaMin: number) => void
  serverTimeOffset?: number
  isComboActive?: boolean
}

export function TaskTimerItem({ task, onStop, onPause, onResume, onAdjustDuration, serverTimeOffset, isComboActive }: TaskTimerItemProps) {
  const [elapsed, setElapsed] = useState(0)
  const autoStoppedRef = useRef(false)

  useEffect(() => {
    let interval: number | undefined
    if (task.is_running) {
      const update = () => {
        setElapsed(computeElapsedSeconds(task, new Date().getTime(), serverTimeOffset))
      }
      update()
      interval = window.setInterval(update, 1000)
    } else {
      setElapsed(computeElapsedSeconds(task, new Date().getTime(), serverTimeOffset))
    }
    return () => window.clearInterval(interval)
  }, [task, serverTimeOffset])

  // Reset the auto-stop guard whenever this timer session stops being active
  useEffect(() => {
    if (!task.is_running) autoStoppedRef.current = false
  }, [task.is_running])

  // Auto-stop monitor
  useEffect(() => {
    if (task.is_running && task.target_duration && task.target_duration > 0) {
      if (elapsed >= task.target_duration * 60 && !autoStoppedRef.current) {
        autoStoppedRef.current = true
        onStop(task.task_name, true)
      }
    }
  }, [elapsed, task, onStop])

  const theme = ROLE_THEMES[task.role] || ROLE_THEMES.work
  const targetSeconds = (task.target_duration || 0) * 60

  return (
    <Box
      sx={{
        p: { xs: 2.5, sm: 3.5 },
        borderRadius: 3.5,
        border: '1px solid',
        borderColor: task.is_running ? theme.primary : DESIGN_TOKENS.borderColor,
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        boxShadow: task.is_running ? `0 16px 40px ${theme.glow}` : '0 10px 30px rgba(0, 0, 0, 0.3)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems="center" justifyContent="space-between">
        {/* Circular Canvas Timer */}
        <Box sx={{ flexShrink: 0 }}>
          <CircularTimerCanvas
            elapsedSeconds={elapsed}
            targetSeconds={targetSeconds}
            isRunning={task.is_running}
            role={task.role}
            size={240}
          />
        </Box>

        {/* Task Info & Controls */}
        <Stack spacing={2} sx={{ width: '100%', minWidth: 0, alignItems: { xs: 'center', md: 'flex-start' } }}>
          <Box sx={{ textAlign: { xs: 'center', md: 'left' }, width: '100%' }}>
            <Stack direction="row" spacing={1} alignItems="center" justifyContent={{ xs: 'center', md: 'flex-start' }} sx={{ mb: 1, flexWrap: 'wrap', gap: 1 }}>
              <Chip
                size="small"
                label={theme.label}
                sx={{
                  bgcolor: theme.badgeBg,
                  color: theme.primary,
                  fontWeight: 700,
                  border: `1px solid ${theme.primary}40`,
                  fontSize: '0.75rem',
                }}
              />
              {task.target_duration ? (
                <Chip
                  size="small"
                  label={`Цель: ${task.target_duration} мин`}
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.06)',
                    color: DESIGN_TOKENS.textSecondary,
                    fontSize: '0.75rem',
                  }}
                />
              ) : (
                <Chip
                  size="small"
                  label="Свободный фокус"
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.06)',
                    color: DESIGN_TOKENS.textSecondary,
                    fontSize: '0.75rem',
                  }}
                />
              )}
              {task.source_day && (
                <Chip
                  size="small"
                  label={`Rollover: ${task.source_day}`}
                  sx={{
                    bgcolor: 'rgba(59, 130, 246, 0.15)',
                    color: '#60A5FA',
                    fontSize: '0.75rem',
                  }}
                />
              )}
            </Stack>

            <Typography
              variant="h5"
              fontWeight={800}
              sx={{
                color: DESIGN_TOKENS.textPrimary,
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
                mb: 0.5,
              }}
            >
              {task.task_name}
            </Typography>

            <Typography
              variant="body2"
              sx={{
                color: task.is_running ? theme.light : DESIGN_TOKENS.textMuted,
                fontWeight: 600,
              }}
            >
              {task.is_running ? '● Сессия в процессе' : '⏸ На паузе'}
            </Typography>
          </Box>

          {/* Quick delta buttons (+5m / -5m) */}
          {onAdjustDuration && (
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted, fontWeight: 600 }}>
                Коррекция времени:
              </Typography>
              <Chip
                size="small"
                icon={<RemoveRoundedIcon fontSize="small" />}
                label="5 мин"
                onClick={() => onAdjustDuration(task.task_name, -5)}
                sx={{ cursor: 'pointer', bgcolor: 'rgba(255, 255, 255, 0.05)', color: DESIGN_TOKENS.textSecondary }}
              />
              <Chip
                size="small"
                icon={<AddRoundedIcon fontSize="small" />}
                label="5 мин"
                onClick={() => onAdjustDuration(task.task_name, 5)}
                sx={{ cursor: 'pointer', bgcolor: 'rgba(255, 255, 255, 0.05)', color: DESIGN_TOKENS.textSecondary }}
              />
            </Stack>
          )}

          {/* Action Buttons */}
          <Stack direction="row" spacing={1.5} sx={{ width: '100%', pt: 0.5 }}>
            {task.is_running ? (
              <Button
                variant="outlined"
                fullWidth
                onClick={() => onPause(task.task_name)}
                startIcon={<PauseRoundedIcon />}
                sx={{
                  py: 1.2,
                  borderColor: 'rgba(245, 158, 11, 0.4)',
                  color: '#FBBF24',
                  '&:hover': { borderColor: '#F59E0B', bgcolor: 'rgba(245, 158, 11, 0.1)' },
                }}
              >
                Пауза (Space)
              </Button>
            ) : (
              <Button
                variant="contained"
                fullWidth
                onClick={() => onResume(task.task_name)}
                startIcon={<PlayArrowRoundedIcon />}
                sx={{
                  py: 1.2,
                  bgcolor: theme.primary,
                  color: '#0B0F17',
                  boxShadow: `0 4px 16px ${theme.glow}`,
                  '&:hover': { bgcolor: theme.light },
                }}
              >
                Возобновить (Space)
              </Button>
            )}

            {isComboActive ? (
              <Button
                variant="contained"
                fullWidth
                onClick={() => onStop(task.task_name, true)}
                startIcon={<FlashOnRoundedIcon />}
                sx={{
                  py: 1.2,
                  bgcolor: '#EC4899',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  boxShadow: '0 4px 16px rgba(236, 72, 153, 0.35)',
                  '&:hover': { bgcolor: '#DB2777' },
                }}
              >
                Завершить спринт и далее ⏭
              </Button>
            ) : (
              <Button
                variant="contained"
                fullWidth
                color="error"
                onClick={() => onStop(task.task_name)}
                startIcon={<StopRoundedIcon />}
                sx={{
                  py: 1.2,
                  bgcolor: 'rgba(239, 68, 68, 0.2)',
                  color: '#F87171',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.3)', borderColor: '#EF4444' },
                }}
              >
                Завершить
              </Button>
            )}
          </Stack>
        </Stack>
      </Stack>
    </Box>
  )
}
