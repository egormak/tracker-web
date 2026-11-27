import { useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'

import { useNavigate } from 'react-router-dom'
import { api, StartOrigin } from '../api/client'
import { EveningFocusCard } from '../components/EveningFocusCard'
import { DebtCard } from '../components/DebtCard'
import { TodayTaskProgressCard } from '../components/TodayTaskProgressCard'
import type { TimelineSession } from '../components/canvas/Timeline24hCanvas'
import type { DonutSegment } from '../components/canvas/DonutChartCanvas'
import {
  DEMO_DONUT_SEGMENTS,
  DEMO_SESSIONS,
  buildDonutSegments,
  buildTimelineSessions,
  computeBalance,
  computeDayTotals,
  weekdayIndex,
} from './dashboard/analytics'
import { useDashboardData } from './dashboard/useDashboardData'
import { DemoModeBar } from './dashboard/DemoModeBar'
import { ActivityOverviewCard } from './dashboard/ActivityOverviewCard'
import { CategoryBalanceCard } from './dashboard/CategoryBalanceCard'
import { DayTimelineCard } from './dashboard/DayTimelineCard'
import { BalanceGoalsCard } from './dashboard/BalanceGoalsCard'
import { SessionLogCard } from './dashboard/SessionLogCard'
import { WeeklyAnalyticsCard } from './dashboard/WeeklyAnalyticsCard'

export default function Dashboard() {
  const navigate = useNavigate()
  const { tasks, weeklyStats, runningTasks, error, loading, handleApplySchedule } = useDashboardData()
  const [isDemoMode, setIsDemoMode] = useState(false)

  const handleStartTask = async (taskName: string, role: string, duration?: number, origin?: StartOrigin, debtShare?: number) => {
    try {
      await api.startTask({
        task_name: taskName,
        role: role || 'work',
        target_duration: duration || 25,
        origin,
        debt_share: debtShare || undefined,
      })
      navigate(`/timer?task=${encodeURIComponent(taskName)}&role=${encodeURIComponent(role)}&target=${duration || 25}`)
    } catch {
      navigate(`/timer?task=${encodeURIComponent(taskName)}&role=${encodeURIComponent(role)}&target=${duration || 25}`)
    }
  }

  // Today's entry of the current week (Monday = 0, as selectedDayIndex); on Monday yesterday is in the previous week and counts 0
  const todayIndex = weekdayIndex(new Date())
  const todayStats = weeklyStats?.days[todayIndex]

  const totals = useMemo(() => computeDayTotals(weeklyStats?.days ?? [], todayIndex), [weeklyStats, todayIndex])

  // Prepare 24h timeline sessions for today
  const timelineSessions = useMemo<TimelineSession[]>(
    () => (isDemoMode ? DEMO_SESSIONS : buildTimelineSessions(tasks, runningTasks, new Date())),
    [tasks, runningTasks, isDemoMode]
  )

  // Prepare donut segments for today
  const donutSegments = useMemo<DonutSegment[]>(
    () => (isDemoMode ? DEMO_DONUT_SEGMENTS : buildDonutSegments(todayStats, tasks)),
    [todayStats, tasks, isDemoMode]
  )

  // Focus & Balance Health Score Algorithm
  const balanceAnalytics = useMemo(() => computeBalance(donutSegments, isDemoMode), [donutSegments, isDemoMode])

  return (
    <Box sx={{ width: '100%' }}>
      {/* Demo Day Switcher & Banner */}
      <DemoModeBar isDemoMode={isDemoMode} onToggle={() => setIsDemoMode((v) => !v)} />

      <EveningFocusCard onStartTask={(name, taskRole, duration) => handleStartTask(name, taskRole, duration, 'evening')} />

      <DebtCard />

      <Grid container spacing={{ xs: 2, md: 3 }} alignItems="stretch">
        {/* Today's Task Progress & Analytics */}
        <Grid item xs={12}>
          <TodayTaskProgressCard
            tasks={tasks}
            runningTasks={runningTasks}
            isDemoMode={isDemoMode}
            onStartTask={(name, taskRole, duration, debtShare) => handleStartTask(name, taskRole, duration, undefined, debtShare)}
            onApplySchedule={handleApplySchedule}
          />
        </Grid>

        {/* 1. Overview Metric Tiles */}
        <Grid item xs={12} md={6}>
          <ActivityOverviewCard error={error} loading={loading} totals={totals} isDemoMode={isDemoMode} />
        </Grid>

        {/* 2. Today Categories & Donut Balance */}
        <Grid item xs={12} md={6}>
          <CategoryBalanceCard loading={loading} isDemoMode={isDemoMode} todayStats={todayStats} donutSegments={donutSegments} />
        </Grid>

        {/* 3. 24h Timeline Section (with Live Active Sessions) */}
        <Grid item xs={12}>
          <DayTimelineCard timelineSessions={timelineSessions} />
        </Grid>

        {/* 4. Focus & Balance Score Card + Goals (from scratch concept) */}
        <Grid item xs={12} md={6}>
          <BalanceGoalsCard balanceAnalytics={balanceAnalytics} />
        </Grid>

        {/* 5. Session History Table */}
        <Grid item xs={12} md={6}>
          <SessionLogCard timelineSessions={timelineSessions} />
        </Grid>

        {/* 6. Weekly Analytics */}
        <Grid item xs={12}>
          <WeeklyAnalyticsCard loading={loading} weeklyStats={weeklyStats} />
        </Grid>
      </Grid>
    </Box>
  )
}
