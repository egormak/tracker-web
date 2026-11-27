import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import LinearProgress from '@mui/material/LinearProgress'
import { DESIGN_TOKENS, ROLE_THEMES } from '../../constants/themeColors'
import type { DayAnalytics, RoleFilter } from './progress'

export type RoleKey = Exclude<RoleFilter, 'all'>

interface RoleBreakdownPillsProps {
  analytics: DayAnalytics
  roleFilter: RoleFilter
  onToggleRole: (rKey: RoleKey) => void
}

// Role Breakdown Interactive Pills
export function RoleBreakdownPills({ analytics, roleFilter, onToggleRole }: RoleBreakdownPillsProps) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 2.5 }}>
      {(['work', 'learn', 'rest'] as const).map((rKey) => {
        const rStats = analytics.roleStats[rKey]
        const theme = ROLE_THEMES[rKey]
        const pct = rStats.planned > 0 ? Math.round((rStats.done / rStats.planned) * 100) : 0
        const isSelected = roleFilter === rKey

        return (
          <Box
            key={rKey}
            onClick={() => onToggleRole(rKey)}
            sx={{
              flex: 1,
              p: 1.2,
              borderRadius: 2,
              bgcolor: isSelected ? theme.badgeBg : 'rgba(15, 23, 42, 0.5)',
              border: `1px solid ${isSelected ? theme.primary : DESIGN_TOKENS.borderColor}`,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: `${theme.primary}80`,
                bgcolor: theme.badgeBg,
                transform: 'translateY(-1px)',
              },
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.6 }}>
              <Stack direction="row" spacing={0.8} alignItems="center">
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: theme.primary }} />
                <Typography variant="caption" fontWeight={700} sx={{ color: DESIGN_TOKENS.textPrimary }}>
                  {theme.label}
                </Typography>
              </Stack>
              <Typography
                variant="caption"
                sx={{ fontFamily: DESIGN_TOKENS.fontMono, fontWeight: 700, color: theme.primary }}
              >
                {pct}%
              </Typography>
            </Stack>

            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.6 }}>
              <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted, fontSize: '0.7rem' }}>
                {rStats.count} {rStats.count === 1 ? 'задача' : 'задач'}
              </Typography>
              <Typography
                variant="caption"
                sx={{ fontFamily: DESIGN_TOKENS.fontMono, color: DESIGN_TOKENS.textSecondary, fontSize: '0.72rem' }}
              >
                {rStats.done}/{rStats.planned}м
              </Typography>
            </Stack>

            <LinearProgress
              variant="determinate"
              value={Math.min(100, pct)}
              sx={{
                height: 4,
                borderRadius: 2,
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 2,
                  backgroundColor: theme.primary,
                },
              }}
            />
          </Box>
        )
      })}
    </Stack>
  )
}
