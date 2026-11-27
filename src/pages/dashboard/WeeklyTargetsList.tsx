import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { WeeklyStatsResponse } from '../../api/client'
import Progress from '../../components/Progress'
import { ROLE_THEMES, DESIGN_TOKENS } from '../../constants/themeColors'

interface WeeklyTargetsListProps {
  weeklyStats: WeeklyStatsResponse
}

// Weekly targets per role with their progress, most done first
export function WeeklyTargetsList({ weeklyStats }: WeeklyTargetsListProps) {
  return (
    <Box sx={{ pr: 1 }}>
      {weeklyStats.weekly_targets.length === 0 ? (
        <Typography color="text.secondary">Цели на неделю не настроены</Typography>
      ) : (
        weeklyStats.weekly_targets
          .sort((a, b) => b.time_done - a.time_done)
          .map((target) => {
            const pct = target.time_duration ? (target.time_done / target.time_duration) * 100 : 0
            const theme = ROLE_THEMES[target.role] || ROLE_THEMES.other
            return (
              <Box key={target.role} sx={{ mb: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8 }}>
                  <Stack direction="row" spacing={1.2} alignItems="center">
                    <Avatar
                      sx={{
                        width: 26,
                        height: 26,
                        bgcolor: theme.badgeBg,
                        color: theme.primary,
                        fontSize: '0.75rem',
                        fontWeight: 800,
                      }}
                    >
                      {target.role.slice(0, 1).toUpperCase()}
                    </Avatar>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ textTransform: 'capitalize' }}>
                      {theme.label}
                    </Typography>
                  </Stack>
                  <Typography variant="caption" sx={{ fontFamily: DESIGN_TOKENS.fontMono, fontWeight: 700, color: DESIGN_TOKENS.textSecondary }}>
                    {target.time_done} / {target.time_duration} мин ({Math.round(pct)}%)
                  </Typography>
                </Box>
                <Progress value={pct} />
              </Box>
            )
          })
      )}
    </Box>
  )
}
