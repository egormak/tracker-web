import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { WeeklyStatsResponse } from '../../api/client'
import Progress from '../../components/Progress'
import { DESIGN_TOKENS } from '../../constants/themeColors'

interface WeeklyTasksListProps {
  weeklyStats: WeeklyStatsResponse
}

// The week's tasks with their progress, most done first
export function WeeklyTasksList({ weeklyStats }: WeeklyTasksListProps) {
  return (
    <Box sx={{ maxHeight: 320, overflowY: 'auto', pr: 1 }}>
      {weeklyStats.weekly_tasks.length === 0 ? (
        <Typography color="text.secondary">Нет задач за эту неделю</Typography>
      ) : (
        weeklyStats.weekly_tasks
          .sort((a, b) => b.time_done - a.time_done)
          .map((task) => {
            const pct = task.time_duration ? (task.time_done / task.time_duration) * 100 : 0
            return (
              <Box key={task.name} sx={{ mb: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                  <Box sx={{ minWidth: 0, mr: 2 }}>
                    <Typography variant="subtitle2" fontWeight={700} noWrap>
                      {task.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted }}>
                      роль: {task.role}
                    </Typography>
                  </Box>
                  <Typography variant="caption" sx={{ fontFamily: DESIGN_TOKENS.fontMono, fontWeight: 700, color: DESIGN_TOKENS.textSecondary }}>
                    {task.time_done} / {task.time_duration} мин ({Math.round(pct)}%)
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
