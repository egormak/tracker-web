import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import HourglassEmptyRoundedIcon from '@mui/icons-material/HourglassEmptyRounded'
import { DESIGN_TOKENS, ROLE_COLORS } from '../../constants/themeColors'

interface EmptyTasksStateProps {
  taskCount: number
  onApplySchedule?: () => void
  onResetFilters: () => void
}

// Shown when no task passes the filters, or when the day has no tasks at all
export function EmptyTasksState({ taskCount, onApplySchedule, onResetFilters }: EmptyTasksStateProps) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 4,
        textAlign: 'center',
        borderRadius: 3,
        bgcolor: 'rgba(15, 23, 42, 0.5)',
        borderColor: DESIGN_TOKENS.borderColor,
      }}
    >
      <HourglassEmptyRoundedIcon sx={{ fontSize: 42, color: DESIGN_TOKENS.textMuted, mb: 1 }} />
      <Typography variant="subtitle1" fontWeight={700} sx={{ color: DESIGN_TOKENS.textPrimary, mb: 0.5 }}>
        {taskCount === 0 ? 'Расписание на сегодня пусто' : 'Нет задач, соответствующих фильтрам'}
      </Typography>
      <Typography variant="body2" sx={{ color: DESIGN_TOKENS.textSecondary, mb: 2, maxWidth: 460, mx: 'auto' }}>
        {taskCount === 0
          ? 'Нажмите «Применить расписание», чтобы импортировать задачи на текущий день из активного недельного плана.'
          : 'Попробуйте сбросить фильтры или изменить поисковый запрос.'}
      </Typography>

      {taskCount === 0 && onApplySchedule && (
        <Button
          variant="contained"
          startIcon={<CheckCircleRoundedIcon />}
          onClick={onApplySchedule}
          sx={{
            bgcolor: ROLE_COLORS.work,
            color: '#FFFFFF',
            textTransform: 'none',
            borderRadius: 2,
            fontWeight: 700,
            '&:hover': { bgcolor: '#FF8F6B' },
          }}
        >
          Применить расписание на сегодня
        </Button>
      )}

      {taskCount > 0 && (
        <Button
          variant="outlined"
          size="small"
          onClick={onResetFilters}
          sx={{
            textTransform: 'none',
            borderRadius: 2,
            borderColor: DESIGN_TOKENS.borderColor,
            color: DESIGN_TOKENS.textPrimary,
          }}
        >
          Сбросить фильтры
        </Button>
      )}
    </Paper>
  )
}
