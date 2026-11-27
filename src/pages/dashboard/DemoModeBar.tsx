import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined'
import { ROLE_COLORS, DESIGN_TOKENS } from '../../constants/themeColors'

interface DemoModeBarProps {
  isDemoMode: boolean
  onToggle: () => void
}

// Demo Day Switcher & Banner
export function DemoModeBar({ isDemoMode, onToggle }: DemoModeBarProps) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      spacing={1.5}
      sx={{ mb: 2.5 }}
    >
      <Typography variant="body2" sx={{ color: DESIGN_TOKENS.textMuted }}>
        Интерактивный дашборд TimeFlow Canvas
      </Typography>
      <Button
        size="small"
        variant={isDemoMode ? 'contained' : 'outlined'}
        startIcon={<AutoAwesomeOutlinedIcon />}
        onClick={onToggle}
        sx={{
          borderRadius: 2,
          textTransform: 'none',
          fontSize: '0.8rem',
          bgcolor: isDemoMode ? ROLE_COLORS.learn : 'rgba(255, 255, 255, 0.05)',
          color: isDemoMode ? '#FFFFFF' : DESIGN_TOKENS.textPrimary,
        }}
      >
        {isDemoMode ? '✨ Выйти из Демо-дня' : '✨ Демо-день (Превью)'}
      </Button>
    </Stack>
  )
}
