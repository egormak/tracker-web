import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined'
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined'
import { ROLE_COLORS, DESIGN_TOKENS } from '../../constants/themeColors'
import type { WeeklyInsights } from './analytics'

interface WeeklyInsightTilesProps {
  insights: WeeklyInsights
}

// Three tiles of the week: focus minutes, goal completion and the best day
export function WeeklyInsightTiles({ insights }: WeeklyInsightTilesProps) {
  return (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={4}>
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            borderRadius: 3,
            bgcolor: 'rgba(15, 23, 42, 0.7)',
            border: `1px solid ${ROLE_COLORS.work}30`,
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ bgcolor: `${ROLE_COLORS.work}20`, color: ROLE_COLORS.work, border: `1px solid ${ROLE_COLORS.work}40` }}>
              <AccessTimeOutlinedIcon />
            </Avatar>
            <Box>
              <Typography variant="overline" sx={{ color: DESIGN_TOKENS.textMuted }}>
                Фокус за неделю
              </Typography>
              <Typography variant="h6" fontWeight={700} sx={{ fontFamily: DESIGN_TOKENS.fontMono }}>
                {insights.totalFocus} мин
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Grid>

      <Grid item xs={12} sm={4}>
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            borderRadius: 3,
            bgcolor: 'rgba(15, 23, 42, 0.7)',
            border: `1px solid ${ROLE_COLORS.rest}30`,
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ bgcolor: `${ROLE_COLORS.rest}20`, color: ROLE_COLORS.rest, border: `1px solid ${ROLE_COLORS.rest}40` }}>
              <TrendingUpOutlinedIcon />
            </Avatar>
            <Box>
              <Typography variant="overline" sx={{ color: DESIGN_TOKENS.textMuted }}>
                Выполнение целей
              </Typography>
              <Typography variant="h6" fontWeight={700} sx={{ fontFamily: DESIGN_TOKENS.fontMono }}>
                {insights.overallCompletion}%
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Grid>

      <Grid item xs={12} sm={4}>
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            borderRadius: 3,
            bgcolor: 'rgba(15, 23, 42, 0.7)',
            border: `1px solid ${ROLE_COLORS.learn}30`,
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ bgcolor: `${ROLE_COLORS.learn}20`, color: ROLE_COLORS.learn, border: `1px solid ${ROLE_COLORS.learn}40` }}>
              <EventNoteOutlinedIcon />
            </Avatar>
            <Box>
              <Typography variant="overline" sx={{ color: DESIGN_TOKENS.textMuted }}>
                Лучший день
              </Typography>
              <Typography variant="h6" fontWeight={700} sx={{ textTransform: 'capitalize', fontFamily: DESIGN_TOKENS.fontMono }}>
                {insights.bestDayName} ({insights.bestDayMinutes}м)
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Grid>
    </Grid>
  )
}
