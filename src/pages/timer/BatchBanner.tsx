import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import FlashOnRoundedIcon from '@mui/icons-material/FlashOnRounded'
import { DESIGN_TOKENS } from '../../constants/themeColors'
import type { BatchSession } from '../../utils/timerSessions'

interface BatchBannerProps {
  session: BatchSession
  isStepRunning: boolean
  onStartStep: () => void
  onFinishStep: () => void
  onAbort: () => void
}

// Status of the batch session: the current step, the minutes left and the step controls
export function BatchBanner({ session, isStepRunning, onStartStep, onFinishStep, onAbort }: BatchBannerProps) {
  return (
    <Box
      sx={{
        mb: 3,
        p: 2.5,
        borderRadius: 3,
        background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(234, 88, 12, 0.2) 100%)',
        border: '1px solid rgba(245, 158, 11, 0.45)',
        boxShadow: '0 8px 32px rgba(245, 158, 11, 0.18)',
        backdropFilter: 'blur(16px)',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
            <FlashOnRoundedIcon sx={{ color: '#FBBF24', fontSize: '1.5rem' }} />
            <Typography variant="subtitle1" fontWeight={800} sx={{ color: '#FEF3C7', letterSpacing: '-0.01em' }}>
              ⚡️ Пакетная сессия {session.totalMinutes}м (шаг {session.step}: {session.currentTaskDuration} мин) — {session.currentTaskName}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Chip
              size="small"
              label={`Шаг ${session.step}`}
              sx={{
                fontWeight: 700,
                fontSize: '0.72rem',
                bgcolor: 'rgba(245, 158, 11, 0.25)',
                color: '#FDE68A',
                border: '1px solid rgba(245, 158, 11, 0.5)',
              }}
            />
            <Chip
              size="small"
              label={`Осталось в сессии: ${session.remainingMinutes} мин`}
              sx={{
                fontWeight: 600,
                fontSize: '0.72rem',
                bgcolor: 'rgba(255, 255, 255, 0.06)',
                color: DESIGN_TOKENS.textSecondary,
                border: `1px solid ${DESIGN_TOKENS.borderColor}`,
              }}
            />
          </Stack>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center" sx={{ alignSelf: { xs: 'flex-end', sm: 'center' }, flexWrap: 'wrap', gap: 1 }}>
          {!isStepRunning ? (
            <Button
              size="small"
              variant="contained"
              startIcon={<PlayArrowRoundedIcon />}
              onClick={onStartStep}
              sx={{
                bgcolor: '#F59E0B',
                color: '#0B0F17',
                fontWeight: 700,
                fontSize: '0.75rem',
                '&:hover': { bgcolor: '#D97706' },
              }}
            >
              ▶️ Запустить шаг {session.step} ({session.currentTaskDuration}м)
            </Button>
          ) : (
            <Button
              size="small"
              variant="contained"
              startIcon={<FlashOnRoundedIcon />}
              onClick={onFinishStep}
              sx={{
                bgcolor: '#F59E0B',
                color: '#0B0F17',
                fontWeight: 700,
                fontSize: '0.75rem',
                '&:hover': { bgcolor: '#D97706' },
              }}
            >
              Завершить шаг ⏭
            </Button>
          )}
          <Button
            size="small"
            variant="outlined"
            onClick={onAbort}
            sx={{
              borderColor: 'rgba(239, 68, 68, 0.4)',
              color: '#F87171',
              fontSize: '0.75rem',
              '&:hover': { borderColor: '#EF4444', bgcolor: 'rgba(239, 68, 68, 0.1)' },
            }}
          >
            Прервать
          </Button>
        </Stack>
      </Stack>
    </Box>
  )
}
