import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import FlashOnRoundedIcon from '@mui/icons-material/FlashOnRounded'
import { DESIGN_TOKENS } from '../../constants/themeColors'
import type { ComboItem } from '../../utils/timerSessions'

interface ComboBannerProps {
  queue: ComboItem[]
  index: number
  isStepRunning: boolean
  onStartStep: () => void
  onFinishStep: () => void
  onSkip: () => void
  onAbort: () => void
}

// Status of the combo chain: the current step, the step pills and the step controls
export function ComboBanner({ queue, index, isStepRunning, onStartStep, onFinishStep, onSkip, onAbort }: ComboBannerProps) {
  return (
    <Box
      sx={{
        mb: 3,
        p: 2.5,
        borderRadius: 3,
        background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.15) 0%, rgba(139, 92, 246, 0.2) 100%)',
        border: '1px solid rgba(236, 72, 153, 0.4)',
        boxShadow: '0 8px 32px rgba(236, 72, 153, 0.15)',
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
            <FlashOnRoundedIcon sx={{ color: '#F472B6', fontSize: '1.5rem' }} />
            <Typography variant="subtitle1" fontWeight={800} sx={{ color: '#FDF2F8', letterSpacing: '-0.01em' }}>
              ⚡️ {queue[index].origin === 'batch' ? 'Батч' : 'Вечерняя комбо-цепочка'}: Шаг {index + 1} из {queue.length} — {queue[index].taskName} ({queue[index].duration} мин)
            </Typography>
          </Stack>

          {/* Step pills */}
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            {queue.map((item, idx) => {
              const isDone = idx < index
              const isCurrent = idx === index
              return (
                <Chip
                  key={`${item.taskName}-${idx}`}
                  size="small"
                  label={`${idx + 1}. ${item.taskName} (${item.duration}м)`}
                  sx={{
                    fontWeight: isCurrent ? 700 : 500,
                    fontSize: '0.72rem',
                    bgcolor: isCurrent
                      ? 'rgba(236, 72, 153, 0.3)'
                      : isDone
                      ? 'rgba(16, 185, 129, 0.2)'
                      : 'rgba(255, 255, 255, 0.05)',
                    color: isCurrent ? '#FDF2F8' : isDone ? '#34D399' : DESIGN_TOKENS.textMuted,
                    border: isCurrent
                      ? '1px solid rgba(236, 72, 153, 0.6)'
                      : isDone
                      ? '1px solid rgba(16, 185, 129, 0.4)'
                      : `1px solid ${DESIGN_TOKENS.borderColor}`,
                  }}
                />
              )
            })}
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
                bgcolor: '#EC4899',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.75rem',
                '&:hover': { bgcolor: '#DB2777' },
              }}
            >
              ▶️ Запустить шаг {index + 1}
            </Button>
          ) : (
            <Button
              size="small"
              variant="contained"
              startIcon={<FlashOnRoundedIcon />}
              onClick={onFinishStep}
              sx={{
                bgcolor: '#EC4899',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.75rem',
                '&:hover': { bgcolor: '#DB2777' },
              }}
            >
              Завершить шаг ⏭
            </Button>
          )}
          <Button
            size="small"
            variant="outlined"
            onClick={onSkip}
            sx={{
              borderColor: 'rgba(255, 255, 255, 0.2)',
              color: DESIGN_TOKENS.textSecondary,
              fontSize: '0.75rem',
            }}
          >
            Пропустить
          </Button>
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
