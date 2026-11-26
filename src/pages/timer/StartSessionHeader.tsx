import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import FlashOnRoundedIcon from '@mui/icons-material/FlashOnRounded'
import { RampStatus } from '../../api/client'
import { RampBadge } from '../../components/RampBadge'
import { DESIGN_TOKENS } from '../../constants/themeColors'

interface StartSessionHeaderProps {
  rampStatus: RampStatus | null
  onRampStatusChange: (status: RampStatus) => void
  onStepClick: (step: number) => void
  onBatchSession: (batchMinutes: number) => void
}

// "Start a session" heading with the ramp badge and the batch presets
export function StartSessionHeader({ rampStatus, onRampStatusChange, onStepClick, onBatchSession }: StartSessionHeaderProps) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      spacing={1.5}
      sx={{ mb: 2 }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
        <Typography variant="h6" fontWeight={800} sx={{ letterSpacing: '-0.01em' }}>
          Запустить сессию
        </Typography>
        <RampBadge
          initialStatus={rampStatus}
          onStatusChange={onRampStatusChange}
          onStepClick={onStepClick}
        />
      </Stack>
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
        <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted, fontWeight: 600 }}>
          Пакет (план):
        </Typography>
        {[30, 45].map((mins) => (
          <Button
            key={`header-batch-${mins}`}
            size="small"
            variant="outlined"
            startIcon={<FlashOnRoundedIcon sx={{ color: '#FBBF24 !important', fontSize: '1rem !important' }} />}
            onClick={() => onBatchSession(mins)}
            sx={{
              borderColor: 'rgba(245, 158, 11, 0.35)',
              color: '#FBBF24',
              fontWeight: 700,
              fontSize: '0.75rem',
              textTransform: 'none',
              py: 0.3,
              px: 1.2,
              borderRadius: 2,
              bgcolor: 'rgba(245, 158, 11, 0.08)',
              '&:hover': {
                borderColor: '#FCD34D',
                bgcolor: 'rgba(245, 158, 11, 0.18)',
              },
            }}
          >
            ⚡️ Сессия {mins}м
          </Button>
        ))}
      </Stack>
    </Stack>
  )
}
