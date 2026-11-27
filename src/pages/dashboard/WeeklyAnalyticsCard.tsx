import { useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined'
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined'
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined'
import TimelineOutlinedIcon from '@mui/icons-material/TimelineOutlined'
import type { WeeklyStatsResponse } from '../../api/client'
import Card from '../../components/Card'
import { WeeklyDigestBlock } from '../../components/WeeklyDigestBlock'
import { DESIGN_TOKENS } from '../../constants/themeColors'
import { computeInsights, computeMaxDayDone, weekdayIndex } from './analytics'
import { WeeklyInsightTiles } from './WeeklyInsightTiles'
import { WeeklyBarChart } from './WeeklyBarChart'
import { WeeklyTargetsList } from './WeeklyTargetsList'
import { WeeklyTasksList } from './WeeklyTasksList'
import { DayDetailsPanel } from './DayDetailsPanel'

interface WeeklyAnalyticsCardProps {
  loading: boolean
  weeklyStats: WeeklyStatsResponse | null
}

// Weekly digest, insight tiles, the chart, targets and tasks tabs, and the selected day's details
export function WeeklyAnalyticsCard({ loading, weeklyStats }: WeeklyAnalyticsCardProps) {
  const [weeklyTab, setWeeklyTab] = useState(0)
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(() => weekdayIndex(new Date()))

  // Insights from weekly stats
  const insights = useMemo(() => (weeklyStats ? computeInsights(weeklyStats) : null), [weeklyStats])

  const maxDayDone = useMemo(() => computeMaxDayDone(weeklyStats), [weeklyStats])

  return (
    <Card title="Недельная аналитика" subtitle="Продуктивность, цели и логи за неделю" icon={<AssessmentOutlinedIcon />}>
      {loading ? (
        <Stack spacing={2}>
          <Skeleton variant="rounded" height={60} animation="wave" />
          <Skeleton variant="rounded" height={240} animation="wave" />
        </Stack>
      ) : !weeklyStats ? (
        <Typography color="text.secondary">Недельная статистика недоступна</Typography>
      ) : (
        <Stack spacing={3}>
          <WeeklyDigestBlock />

          {/* Insights overview tiles */}
          {insights && <WeeklyInsightTiles insights={insights} />}

          {/* Visualizations Tabs */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={7} lg={8}>
              <Box sx={{ borderBottom: 1, borderColor: DESIGN_TOKENS.borderColor, mb: 2 }}>
                <Tabs value={weeklyTab} onChange={(_, v) => setWeeklyTab(v)} textColor="secondary" indicatorColor="secondary">
                  <Tab label="График активности" icon={<BarChartOutlinedIcon fontSize="small" />} iconPosition="start" />
                  <Tab label="Цели ролей" icon={<TrendingUpOutlinedIcon fontSize="small" />} iconPosition="start" />
                  <Tab label="Задачи недели" icon={<TimelineOutlinedIcon fontSize="small" />} iconPosition="start" />
                </Tabs>
              </Box>

              {/* Tab 0: Stacked Bar Chart */}
              {weeklyTab === 0 && (
                <WeeklyBarChart
                  weeklyStats={weeklyStats}
                  maxDayDone={maxDayDone}
                  selectedDayIndex={selectedDayIndex}
                  onSelectDay={setSelectedDayIndex}
                />
              )}

              {/* Tab 1: Weekly Targets */}
              {weeklyTab === 1 && <WeeklyTargetsList weeklyStats={weeklyStats} />}

              {/* Tab 2: Weekly Tasks */}
              {weeklyTab === 2 && <WeeklyTasksList weeklyStats={weeklyStats} />}
            </Grid>

            {/* Right Panel: Day Details */}
            <Grid item xs={12} md={5} lg={4}>
              <DayDetailsPanel day={weeklyStats.days[selectedDayIndex]} />
            </Grid>
          </Grid>
        </Stack>
      )}
    </Card>
  )
}
