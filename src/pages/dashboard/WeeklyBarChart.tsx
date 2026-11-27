import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import type { WeeklyStatsResponse } from '../../api/client'
import { ROLE_COLORS, ROLE_THEMES, DESIGN_TOKENS } from '../../constants/themeColors'

interface WeeklyBarChartProps {
  weeklyStats: WeeklyStatsResponse
  maxDayDone: number
  selectedDayIndex: number
  onSelectDay: (idx: number) => void
}

// Stacked bar per day of the week by role; a click selects the day
export function WeeklyBarChart({ weeklyStats, maxDayDone, selectedDayIndex, onSelectDay }: WeeklyBarChartProps) {
  return (
    <Stack spacing={2}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          height: 240,
          pt: 2,
          pb: 1,
          position: 'relative',
        }}
      >
        {weeklyStats.days.map((day, idx) => {
          const work = day.roles.work || 0
          const learn = day.roles.learn || 0
          const rest = day.roles.rest || 0
          const totalRoles = work + learn + rest
          const other = Math.max(0, day.total_done - totalRoles)
          const isSelected = selectedDayIndex === idx

          return (
            <Box
              key={day.day}
              onClick={() => onSelectDay(idx)}
              sx={{
                flex: 1,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                alignItems: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s',
                px: { xs: 0.2, sm: 0.5 },
                py: 0.5,
                borderRadius: 2,
                bgcolor: isSelected ? 'rgba(255, 107, 74, 0.12)' : 'transparent',
                border: isSelected ? `1px solid ${ROLE_COLORS.work}60` : '1px solid transparent',
                '&:hover': {
                  bgcolor: isSelected ? 'rgba(255, 107, 74, 0.18)' : 'rgba(255, 255, 255, 0.04)',
                },
              }}
            >
              <Box
                sx={{
                  width: { xs: 14, sm: 20, md: 28 },
                  height: `${(day.total_done / maxDayDone) * 100}%`,
                  display: 'flex',
                  flexDirection: 'column-reverse',
                  borderRadius: '4px 4px 0 0',
                  overflow: 'hidden',
                  minHeight: day.total_done > 0 ? 6 : 0,
                  bgcolor: 'rgba(255, 255, 255, 0.05)',
                }}
              >
                {work > 0 && (
                  <Tooltip title={`Работа: ${work} мин`} placement="top" arrow>
                    <Box sx={{ height: `${(work / day.total_done) * 100}%`, bgcolor: ROLE_COLORS.work }} />
                  </Tooltip>
                )}
                {learn > 0 && (
                  <Tooltip title={`Изучение: ${learn} мин`} placement="top" arrow>
                    <Box sx={{ height: `${(learn / day.total_done) * 100}%`, bgcolor: ROLE_COLORS.learn }} />
                  </Tooltip>
                )}
                {rest > 0 && (
                  <Tooltip title={`Отдых: ${rest} мин`} placement="top" arrow>
                    <Box sx={{ height: `${(rest / day.total_done) * 100}%`, bgcolor: ROLE_COLORS.rest }} />
                  </Tooltip>
                )}
                {other > 0 && (
                  <Tooltip title={`Другое: ${other} мин`} placement="top" arrow>
                    <Box sx={{ height: `${(other / day.total_done) * 100}%`, bgcolor: ROLE_COLORS.other }} />
                  </Tooltip>
                )}
              </Box>

              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  mt: 1,
                  textTransform: 'capitalize',
                  fontSize: { xs: '0.65rem', sm: '0.75rem' },
                  color: isSelected ? ROLE_COLORS.work : DESIGN_TOKENS.textPrimary,
                }}
              >
                {day.day.slice(0, 3)}
              </Typography>
              <Typography variant="caption" sx={{ fontFamily: DESIGN_TOKENS.fontMono, fontSize: '0.65rem', color: DESIGN_TOKENS.textMuted }}>
                {day.total_done}м
              </Typography>
            </Box>
          )
        })}
      </Box>

      {/* Chart Legend */}
      <Stack direction="row" spacing={2} justifyContent="center">
        {Object.entries(ROLE_THEMES).map(([rKey, theme]) => (
          <Stack key={rKey} direction="row" spacing={0.8} alignItems="center">
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: theme.primary }} />
            <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textSecondary, fontWeight: 600 }}>
              {theme.label}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  )
}
