import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import SkipNextRoundedIcon from '@mui/icons-material/SkipNextRounded'
import FlashOnRoundedIcon from '@mui/icons-material/FlashOnRounded'
import { ROLE_THEMES, DESIGN_TOKENS } from '../../constants/themeColors'
import type { NextTaskInfo } from './planning'

interface NextTaskCardProps {
  task: NextTaskInfo
  onStart: () => void
  onSkip: () => void
}

// The next task a sequence mode proposes, with start and skip
export function NextTaskCard({ task, onStart, onSkip }: NextTaskCardProps) {
  return (
    <Box
      sx={{
        p: 3,
        bgcolor: 'rgba(19, 27, 42, 0.85)',
        border: `1px solid ${ROLE_THEMES[task.role]?.primary || DESIGN_TOKENS.borderColor}`,
        borderRadius: 3,
        boxShadow: `0 8px 30px ${ROLE_THEMES[task.role]?.glow || 'none'}`,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <FlashOnRoundedIcon sx={{ color: ROLE_THEMES[task.role]?.primary }} />
        <Typography variant="subtitle1" fontWeight={700} sx={{ color: DESIGN_TOKENS.textPrimary }}>
          Следующая задача по плану: {task.taskName}
        </Typography>
      </Stack>
      <Typography variant="body2" sx={{ color: DESIGN_TOKENS.textSecondary, mb: 2.5 }}>
        Длительность: {task.targetDuration} мин &nbsp;|&nbsp; Категория:{' '}
        {ROLE_THEMES[task.role]?.label}{' '}
        {task.sourceDay && ` [Из: ${task.sourceDay}]`}
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        <Button
          variant="contained"
          size="large"
          fullWidth
          onClick={onStart}
          startIcon={<PlayArrowRoundedIcon />}
          sx={{
            py: 1.4,
            bgcolor: ROLE_THEMES[task.role]?.primary || ROLE_THEMES.work.primary,
            color: '#0B0F17',
            fontWeight: 700,
          }}
        >
          Запустить задачу ({task.targetDuration} мин)
        </Button>
        <Button
          variant="outlined"
          size="large"
          fullWidth
          onClick={onSkip}
          startIcon={<SkipNextRoundedIcon />}
          sx={{ py: 1.4 }}
        >
          Пропустить
        </Button>
      </Stack>
    </Box>
  )
}
