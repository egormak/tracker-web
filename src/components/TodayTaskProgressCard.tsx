import { useState, useMemo, FC } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'

// Icons
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined'

import { TaskResult, RunningTask } from '../api/client'
import Card from './Card'
import { DESIGN_TOKENS } from '../constants/themeColors'
import {
  DEMO_TASKS,
  RoleFilter,
  SortBy,
  StatusFilter,
  ViewMode,
  computeDayAnalytics,
  filterAndSortTasks,
  isTaskRunning,
} from './todayProgress/progress'
import { useDebtShare } from './todayProgress/useDebtShare'
import { useTaskDebt } from './todayProgress/useTaskDebt'
import { DayProgressHero } from './todayProgress/DayProgressHero'
import { TaskToolbar } from './todayProgress/TaskToolbar'
import { EmptyTasksState } from './todayProgress/EmptyTasksState'
import { TaskGridCard } from './todayProgress/TaskGridCard'
import { TaskListRow } from './todayProgress/TaskListRow'

export interface TodayTaskProgressCardProps {
  tasks: TaskResult[]
  runningTasks?: RunningTask[]
  isDemoMode?: boolean
  // debtShare: % (0-100) of the session that pays the task's past debt on stop
  onStartTask?: (taskName: string, role: string, duration?: number, debtShare?: number) => void
  onApplySchedule?: () => void
}

export const TodayTaskProgressCard: FC<TodayTaskProgressCardProps> = ({
  tasks: realTasks,
  runningTasks = [],
  isDemoMode = false,
  onStartTask,
  onApplySchedule,
}) => {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('priority')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const { debtShare, changeDebtShare } = useDebtShare()
  const taskDebt = useTaskDebt(isDemoMode)

  const startTask = (t: TaskResult, remaining: number) => {
    if (!onStartTask) return
    // A share with no debt to pay is harmless: the server returns the unused part to today
    onStartTask(t.name, t.role, remaining > 0 ? remaining : 25, debtShare)
  }

  const tasks = useMemo(() => {
    return isDemoMode ? DEMO_TASKS : realTasks
  }, [isDemoMode, realTasks])

  // Aggregate Metrics for Today
  const analytics = useMemo(() => computeDayAnalytics(tasks), [tasks])

  // Filtered & Sorted Tasks
  const displayedTasks = useMemo(
    () => filterAndSortTasks(tasks, { searchQuery, roleFilter, statusFilter, sortBy }),
    [tasks, searchQuery, roleFilter, statusFilter, sortBy],
  )

  return (
    <Card
      title="Прогресс по задачам на сегодня"
      subtitle="Аналитика выполнения плана дня, тайминги и управление задачами"
      icon={<AssignmentTurnedInOutlinedIcon />}
      glowColor="rgba(255, 107, 74, 0.18)"
    >
      <Stack spacing={3}>
        {/* =========================================================================
            1. TOP HERO KPI BANNER: Overall Day Progress & Key Metrics
           ========================================================================= */}
        <DayProgressHero
          analytics={analytics}
          roleFilter={roleFilter}
          onToggleRole={(rKey) => setRoleFilter((prev) => (prev === rKey ? 'all' : rKey))}
        />

        {/* =========================================================================
            2. TOOLBAR: Search, Filters, Sorting & View Toggle
           ========================================================================= */}
        <TaskToolbar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          debtShare={debtShare}
          changeDebtShare={changeDebtShare}
          sortBy={sortBy}
          setSortBy={setSortBy}
          viewMode={viewMode}
          setViewMode={setViewMode}
          taskCount={tasks.length}
          analytics={analytics}
        />

        {/* =========================================================================
            3. TASKS CONTENT: Grid or List Mode
           ========================================================================= */}
        {displayedTasks.length === 0 ? (
          <EmptyTasksState
            taskCount={tasks.length}
            onApplySchedule={onApplySchedule}
            onResetFilters={() => {
              setSearchQuery('')
              setRoleFilter('all')
              setStatusFilter('all')
            }}
          />
        ) : viewMode === 'grid' ? (
          /* ---------------------- GRID VIEW ---------------------- */
          <Grid container spacing={2}>
            {displayedTasks.map((t) => (
              <TaskGridCard
                key={t.name}
                t={t}
                isRunning={isTaskRunning(runningTasks, t.name)}
                debtMinutes={taskDebt(t.name)}
                onStart={onStartTask ? startTask : undefined}
              />
            ))}
          </Grid>
        ) : (
          /* ---------------------- LIST / TABLE VIEW ---------------------- */
          <Paper
            variant="outlined"
            sx={{
              borderRadius: 3,
              overflow: 'hidden',
              bgcolor: 'rgba(15, 23, 42, 0.75)',
              borderColor: DESIGN_TOKENS.borderColor,
            }}
          >
            <Stack divider={<Box sx={{ borderBottom: `1px solid ${DESIGN_TOKENS.borderColor}` }} />}>
              {displayedTasks.map((t) => (
                <TaskListRow
                  key={t.name}
                  t={t}
                  isRunning={isTaskRunning(runningTasks, t.name)}
                  debtMinutes={taskDebt(t.name)}
                  onStart={onStartTask ? startTask : undefined}
                />
              ))}
            </Stack>
          </Paper>
        )}
      </Stack>
    </Card>
  )
}

export default TodayTaskProgressCard
