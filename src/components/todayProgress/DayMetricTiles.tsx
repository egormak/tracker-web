import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import { DESIGN_TOKENS, ROLE_COLORS } from '../../constants/themeColors'
import type { DayAnalytics } from './progress'

interface DayMetricTilesProps {
  analytics: DayAnalytics
}

// 4 Metric Tiles
export function DayMetricTiles({ analytics }: DayMetricTilesProps) {
  return (
    <Grid container spacing={{ xs: 1.5, sm: 2 }}>
      <Grid item xs={6} sm={3}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2.5,
            bgcolor: 'rgba(15, 23, 42, 0.65)',
            border: `1px solid ${DESIGN_TOKENS.borderColor}`,
          }}
        >
          <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted, display: 'block', mb: 0.3 }}>
            План на сегодня
          </Typography>
          <Typography variant="subtitle1" sx={{ fontFamily: DESIGN_TOKENS.fontMono, fontWeight: 700 }}>
            {analytics.totalPlanned} мин
          </Typography>
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2.5,
            bgcolor: 'rgba(15, 23, 42, 0.65)',
            border: `1px solid ${DESIGN_TOKENS.borderColor}`,
          }}
        >
          <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted, display: 'block', mb: 0.3 }}>
            Выполнено
          </Typography>
          <Typography
            variant="subtitle1"
            sx={{ fontFamily: DESIGN_TOKENS.fontMono, fontWeight: 700, color: ROLE_COLORS.work }}
          >
            {analytics.totalDone} мин
          </Typography>
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2.5,
            bgcolor: 'rgba(15, 23, 42, 0.65)',
            border: `1px solid ${DESIGN_TOKENS.borderColor}`,
          }}
        >
          <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted, display: 'block', mb: 0.3 }}>
            Осталось закрыть
          </Typography>
          <Typography
            variant="subtitle1"
            sx={{
              fontFamily: DESIGN_TOKENS.fontMono,
              fontWeight: 700,
              color: analytics.totalRemaining === 0 ? ROLE_COLORS.rest : '#60A5FA',
            }}
          >
            {analytics.totalRemaining} мин
          </Typography>
        </Box>
      </Grid>

      <Grid item xs={6} sm={3}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2.5,
            bgcolor: 'rgba(15, 23, 42, 0.65)',
            border: `1px solid ${DESIGN_TOKENS.borderColor}`,
          }}
        >
          <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted, display: 'block', mb: 0.3 }}>
            Статус задач
          </Typography>
          <Typography variant="subtitle1" sx={{ fontFamily: DESIGN_TOKENS.fontMono, fontWeight: 700 }}>
            <Box component="span" sx={{ color: ROLE_COLORS.rest }}>
              {analytics.completedCount}
            </Box>
            /{analytics.totalTasks}{' '}
            <Typography component="span" variant="caption" sx={{ color: DESIGN_TOKENS.textMuted }}>
              закрыто
            </Typography>
          </Typography>
        </Box>
      </Grid>
    </Grid>
  )
}
