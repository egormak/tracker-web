import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded'
import SpeedRoundedIcon from '@mui/icons-material/SpeedRounded'
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded'
import { DESIGN_TOKENS, ROLE_COLORS } from '../../constants/themeColors'
import type { DayAnalytics, RoleFilter } from './progress'
import { DayMetricTiles } from './DayMetricTiles'
import { RoleBreakdownPills, RoleKey } from './RoleBreakdownPills'

interface DayProgressHeroProps {
  analytics: DayAnalytics
  roleFilter: RoleFilter
  onToggleRole: (rKey: RoleKey) => void
}

// Top hero KPI banner: overall day progress, metric tiles and role pills
export function DayProgressHero({ analytics, roleFilter, onToggleRole }: DayProgressHeroProps) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: 3,
        background: 'linear-gradient(135deg, rgba(19, 27, 42, 0.85) 0%, rgba(15, 23, 42, 0.7) 100%)',
        backdropFilter: 'blur(16px)',
        border: `1px solid ${DESIGN_TOKENS.borderColor}`,
        boxShadow: '0 12px 30px rgba(0, 0, 0, 0.25)',
      }}
    >
      {/* Main Progress Bar & Percentage */}
      <Stack spacing={1.5} sx={{ mb: 2.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-end" sx={{ flexWrap: 'wrap', gap: 1 }}>
          <Box>
            <Typography variant="overline" sx={{ color: DESIGN_TOKENS.textMuted, letterSpacing: '0.06em', fontWeight: 700 }}>
              Общий прогресс дня
            </Typography>
            <Stack direction="row" spacing={1.5} alignItems="baseline">
              <Typography
                variant="h4"
                sx={{
                  fontFamily: DESIGN_TOKENS.fontMono,
                  fontWeight: 800,
                  color: analytics.overallPct >= 100 ? ROLE_COLORS.rest : analytics.overallPct >= 50 ? ROLE_COLORS.work : '#60A5FA',
                  lineHeight: 1.1,
                }}
              >
                {analytics.overallPct}%
              </Typography>
              <Typography variant="body2" sx={{ color: DESIGN_TOKENS.textSecondary, fontWeight: 600 }}>
                ({analytics.totalDone} из {analytics.totalPlanned} мин)
              </Typography>
            </Stack>
          </Box>

          <Chip
            icon={
              analytics.overallPct >= 100 ? (
                <DoneAllRoundedIcon fontSize="small" />
              ) : analytics.overallPct >= 50 ? (
                <TrendingUpRoundedIcon fontSize="small" />
              ) : (
                <SpeedRoundedIcon fontSize="small" />
              )
            }
            label={
              analytics.overallPct >= 100
                ? '🏆 План дня закрыт!'
                : analytics.overallPct >= 50
                ? '⚡ Отличный темп'
                : '🎯 В начале пути'
            }
            size="small"
            sx={{
              fontFamily: DESIGN_TOKENS.fontMain,
              fontWeight: 700,
              fontSize: '0.78rem',
              bgcolor:
                analytics.overallPct >= 100
                  ? 'rgba(16, 185, 129, 0.16)'
                  : analytics.overallPct >= 50
                  ? 'rgba(255, 107, 74, 0.16)'
                  : 'rgba(59, 130, 246, 0.16)',
              color:
                analytics.overallPct >= 100
                  ? ROLE_COLORS.rest
                  : analytics.overallPct >= 50
                  ? ROLE_COLORS.work
                  : ROLE_COLORS.learn,
              border: `1px solid ${
                analytics.overallPct >= 100
                  ? `${ROLE_COLORS.rest}40`
                  : analytics.overallPct >= 50
                  ? `${ROLE_COLORS.work}40`
                  : `${ROLE_COLORS.learn}40`
              }`,
            }}
          />
        </Stack>

        {/* Glowing Day Progress Bar */}
        <Box sx={{ position: 'relative' }}>
          <LinearProgress
            variant="determinate"
            value={Math.min(100, analytics.overallPct)}
            sx={{
              height: 10,
              borderRadius: 5,
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              border: `1px solid ${DESIGN_TOKENS.borderColor}`,
              '& .MuiLinearProgress-bar': {
                borderRadius: 5,
                backgroundImage:
                  analytics.overallPct >= 100
                    ? `linear-gradient(90deg, ${ROLE_COLORS.rest}, #34D399)`
                    : `linear-gradient(90deg, ${ROLE_COLORS.work}, #FF8F6B)`,
                boxShadow: `0 0 12px ${analytics.overallPct >= 100 ? ROLE_COLORS.rest : ROLE_COLORS.work}60`,
                transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              },
            }}
          />
        </Box>
      </Stack>

      <DayMetricTiles analytics={analytics} />

      <RoleBreakdownPills analytics={analytics} roleFilter={roleFilter} onToggleRole={onToggleRole} />
    </Paper>
  )
}
