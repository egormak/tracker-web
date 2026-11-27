import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Avatar from '@mui/material/Avatar'
import LinearProgress from '@mui/material/LinearProgress'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import TimelapseRoundedIcon from '@mui/icons-material/TimelapseRounded'
import type { TaskResult } from '../../api/client'
import { DESIGN_TOKENS, ROLE_COLORS, ROLE_THEMES } from '../../constants/themeColors'
import { DEBT_ACCENT, taskProgress } from './progress'

interface TaskListRowProps {
  t: TaskResult
  isRunning: boolean
  debtMinutes: number
  onStart?: (t: TaskResult, remaining: number) => void
}

// One task row of the list view
export function TaskListRow({ t, isRunning, debtMinutes, onStart }: TaskListRowProps) {
  const theme = ROLE_THEMES[t.role] || ROLE_THEMES.other
  const { planned, done, pct, remaining, isDone } = taskProgress(t)

  return (
    <Box
      key={t.name}
      sx={{
        p: { xs: 1.5, sm: 2 },
        bgcolor: isRunning ? 'rgba(26, 38, 59, 0.6)' : 'transparent',
        transition: 'background 0.2s ease',
        '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.03)' },
      }}
    >
      <Grid container spacing={2} alignItems="center">
        {/* Role & Name */}
        <Grid item xs={12} sm={5} md={4}>
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Avatar
              sx={{
                width: 28,
                height: 28,
                bgcolor: theme.badgeBg,
                color: theme.primary,
                fontSize: '0.75rem',
                fontWeight: 800,
              }}
            >
              {t.role.slice(0, 1).toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" fontWeight={700} noWrap sx={{ color: DESIGN_TOKENS.textPrimary }}>
                {t.name}
              </Typography>
              <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted }}>
                {theme.label} • Приоритет P{t.priority}
                {debtMinutes > 0 && (
                  <Box component="span" sx={{ color: DEBT_ACCENT, fontWeight: 700 }}>
                    {` • долг ${debtMinutes}м`}
                  </Box>
                )}
              </Typography>
            </Box>
          </Stack>
        </Grid>

        {/* Progress Bar & Numbers */}
        <Grid item xs={8} sm={4} md={5}>
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" sx={{ fontFamily: DESIGN_TOKENS.fontMono, color: DESIGN_TOKENS.textSecondary }}>
                {done}/{planned} мин ({pct}%)
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  fontFamily: DESIGN_TOKENS.fontMono,
                  fontWeight: 700,
                  color: isDone ? ROLE_COLORS.rest : DESIGN_TOKENS.textMuted,
                }}
              >
                {isDone ? 'Завершено' : `ост. ${remaining}м`}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={Math.min(100, pct)}
              sx={{
                height: 6,
                borderRadius: 3,
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 3,
                  backgroundColor: isDone ? ROLE_COLORS.rest : theme.primary,
                },
              }}
            />
          </Box>
        </Grid>

        {/* Action Button */}
        <Grid item xs={4} sm={3} md={3} sx={{ textAlign: 'right' }}>
          {onStart && (
            <Button
              size="small"
              variant={isRunning ? 'contained' : 'outlined'}
              startIcon={isRunning ? <TimelapseRoundedIcon /> : <PlayArrowRoundedIcon />}
              onClick={() => onStart(t, remaining)}
              disabled={isRunning}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontSize: '0.75rem',
                fontWeight: 700,
                borderColor: `${theme.primary}50`,
                color: isRunning ? '#FFFFFF' : theme.primary,
                bgcolor: isRunning ? theme.primary : 'transparent',
              }}
            >
              {isRunning ? 'В эфире' : 'Старт'}
            </Button>
          )}
        </Grid>
      </Grid>
    </Box>
  )
}
