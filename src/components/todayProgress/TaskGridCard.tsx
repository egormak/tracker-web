import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Button from '@mui/material/Button'
import Tooltip from '@mui/material/Tooltip'
import LinearProgress from '@mui/material/LinearProgress'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import TimelapseRoundedIcon from '@mui/icons-material/TimelapseRounded'
import RocketLaunchRoundedIcon from '@mui/icons-material/RocketLaunchRounded'
import FlagRoundedIcon from '@mui/icons-material/FlagRounded'
import type { TaskResult } from '../../api/client'
import { DESIGN_TOKENS, ROLE_COLORS, ROLE_THEMES } from '../../constants/themeColors'
import { taskProgress } from './progress'
import { DebtChip } from './DebtChip'

interface TaskGridCardProps {
  t: TaskResult
  isRunning: boolean
  debtMinutes: number
  onStart?: (t: TaskResult, remaining: number) => void
}

// One task tile of the grid view
export function TaskGridCard({ t, isRunning, debtMinutes, onStart }: TaskGridCardProps) {
  const theme = ROLE_THEMES[t.role] || ROLE_THEMES.other
  const { planned, done, pct, remaining, isDone, isOvertime } = taskProgress(t)

  return (
    <Grid item xs={12} sm={6} lg={4} key={t.name}>
      <Box
        sx={{
          p: 2.2,
          borderRadius: 3,
          bgcolor: isRunning ? 'rgba(26, 38, 59, 0.9)' : 'rgba(15, 23, 42, 0.75)',
          border: `1px solid ${
            isRunning ? theme.primary : isDone ? `${ROLE_COLORS.rest}40` : DESIGN_TOKENS.borderColor
          }`,
          boxShadow: isRunning ? `0 8px 24px ${theme.glow}` : '0 6px 20px rgba(0, 0, 0, 0.2)',
          transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          '&:hover': {
            borderColor: isRunning ? theme.primary : `${theme.primary}60`,
            transform: 'translateY(-2px)',
            boxShadow: `0 12px 28px rgba(0,0,0,0.3), 0 0 16px ${theme.glow}`,
          },
        }}
      >
        {/* Top Header Row: Role & Badges */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              size="small"
              label={theme.label}
              sx={{
                height: 22,
                fontSize: '0.7rem',
                fontWeight: 700,
                bgcolor: theme.badgeBg,
                color: theme.primary,
                border: `1px solid ${theme.primary}35`,
              }}
            />
            {t.priority !== undefined && (
              <Tooltip title={`Приоритет задачи: P${t.priority}`} placement="top">
                <Chip
                  size="small"
                  icon={<FlagRoundedIcon sx={{ fontSize: 13 }} />}
                  label={`P${t.priority}`}
                  sx={{
                    height: 22,
                    fontSize: '0.68rem',
                    fontFamily: DESIGN_TOKENS.fontMono,
                    fontWeight: 700,
                    bgcolor: 'rgba(255, 255, 255, 0.05)',
                    color: DESIGN_TOKENS.textMuted,
                  }}
                />
              </Tooltip>
            )}
            <DebtChip minutes={debtMinutes} />
          </Stack>

          {/* Status / Live Badge */}
          {isRunning ? (
            <Chip
              size="small"
              icon={<TimelapseRoundedIcon sx={{ fontSize: 14, animation: 'spin 3s linear infinite' }} />}
              label="Live"
              sx={{
                height: 22,
                fontSize: '0.7rem',
                fontWeight: 800,
                bgcolor: 'rgba(255, 107, 74, 0.25)',
                color: '#FF8F6B',
                border: '1px solid rgba(255, 107, 74, 0.6)',
                '@keyframes spin': { '100%': { transform: 'rotate(360deg)' } },
              }}
            />
          ) : isOvertime ? (
            <Chip
              size="small"
              icon={<RocketLaunchRoundedIcon sx={{ fontSize: 13 }} />}
              label={`+${done - planned}м`}
              sx={{
                height: 22,
                fontSize: '0.68rem',
                fontFamily: DESIGN_TOKENS.fontMono,
                fontWeight: 700,
                bgcolor: 'rgba(168, 85, 247, 0.18)',
                color: '#C084FC',
                border: '1px solid rgba(168, 85, 247, 0.4)',
              }}
            />
          ) : isDone ? (
            <Chip
              size="small"
              icon={<CheckCircleRoundedIcon sx={{ fontSize: 13 }} />}
              label="Готово"
              sx={{
                height: 22,
                fontSize: '0.68rem',
                fontWeight: 700,
                bgcolor: 'rgba(16, 185, 129, 0.16)',
                color: ROLE_COLORS.rest,
                border: `1px solid ${ROLE_COLORS.rest}40`,
              }}
            />
          ) : (
            <Typography
              variant="caption"
              sx={{
                fontFamily: DESIGN_TOKENS.fontMono,
                fontSize: '0.72rem',
                color: DESIGN_TOKENS.textMuted,
              }}
            >
              ост. {remaining}м
            </Typography>
          )}
        </Stack>

        {/* Task Title */}
        <Typography
          variant="subtitle2"
          fontWeight={700}
          sx={{
            color: DESIGN_TOKENS.textPrimary,
            fontSize: '0.92rem',
            lineHeight: 1.3,
            mb: 1.8,
            flexGrow: 1,
          }}
        >
          {t.name}
        </Typography>

        {/* Progress Bar & Numeric Labels */}
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.6 }}>
            <Typography
              variant="caption"
              sx={{
                fontFamily: DESIGN_TOKENS.fontMono,
                fontWeight: 700,
                fontSize: '0.78rem',
                color: isDone ? ROLE_COLORS.rest : DESIGN_TOKENS.textPrimary,
              }}
            >
              {done} / {planned} мин
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontFamily: DESIGN_TOKENS.fontMono,
                fontWeight: 800,
                fontSize: '0.8rem',
                color: isDone ? ROLE_COLORS.rest : theme.primary,
              }}
            >
              {pct}%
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
                boxShadow: isDone ? `0 0 8px ${ROLE_COLORS.rest}50` : `0 0 8px ${theme.primary}50`,
              },
            }}
          />
        </Box>

        {/* Action Button: Quick Start Timer */}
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
              fontSize: '0.78rem',
              fontWeight: 700,
              py: 0.6,
              borderColor: `${theme.primary}50`,
              color: isRunning ? '#FFFFFF' : theme.primary,
              bgcolor: isRunning ? theme.primary : 'rgba(255, 255, 255, 0.03)',
              '&:hover': {
                bgcolor: `${theme.primary}20`,
                borderColor: theme.primary,
              },
            }}
          >
            {isRunning ? 'Сейчас активна' : isDone ? 'Добавить время' : 'Запустить задачу'}
          </Button>
        )}
      </Box>
    </Grid>
  )
}
