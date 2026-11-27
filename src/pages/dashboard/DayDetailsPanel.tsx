import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import type { WeeklyStatsDay } from '../../api/client'
import Progress from '../../components/Progress'
import { ROLE_COLORS, DESIGN_TOKENS } from '../../constants/themeColors'

// Right panel of the weekly analytics: the selected day's total and its tasks
export function DayDetailsPanel({ day }: { day: WeeklyStatsDay | undefined }) {
  if (!day) return null
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2.5,
        borderRadius: 3,
        height: '100%',
        minHeight: 280,
        bgcolor: 'rgba(15, 23, 42, 0.6)',
        borderColor: DESIGN_TOKENS.borderColor,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box sx={{ mb: 1.5 }}>
        <Typography variant="h6" fontWeight={800} sx={{ textTransform: 'capitalize', lineHeight: 1.2 }}>
          {day.day}
        </Typography>
        <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted }}>
          {day.date} • {day.total_done} мин выполнено
        </Typography>
      </Box>

      <Divider sx={{ mb: 2, borderColor: DESIGN_TOKENS.borderColor }} />

      <Box sx={{ flexGrow: 1, overflowY: 'auto', maxHeight: 220 }}>
        {day.tasks.length === 0 ? (
          <Typography color="text.secondary" variant="body2" sx={{ fontStyle: 'italic', mt: 2, textAlign: 'center' }}>
            Нет задач за этот день
          </Typography>
        ) : (
          <List disablePadding>
            {day.tasks
              .sort((a, b) => b.time_done - a.time_done)
              .map((t) => {
                const pct = t.time_duration ? (t.time_done / t.time_duration) * 100 : 0
                const roleColor = ROLE_COLORS[t.role] || ROLE_COLORS.other
                return (
                  <ListItem key={t.name} disableGutters sx={{ flexDirection: 'column', alignItems: 'stretch', mb: 1.8, p: 0, bgcolor: 'transparent', border: 'none' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5, gap: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, minWidth: 0 }}>
                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: roleColor, flexShrink: 0 }} />
                        <Typography variant="body2" fontWeight={600} noWrap>
                          {t.name}
                        </Typography>
                      </Box>
                      <Typography variant="caption" sx={{ fontFamily: DESIGN_TOKENS.fontMono, color: DESIGN_TOKENS.textSecondary }}>
                        {t.time_done}/{t.time_duration}м
                      </Typography>
                    </Box>
                    <Progress value={pct} />
                  </ListItem>
                )
              })}
          </List>
        )}
      </Box>
    </Paper>
  )
}
