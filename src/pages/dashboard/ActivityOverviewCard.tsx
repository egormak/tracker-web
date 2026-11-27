import type { ReactNode } from 'react'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import HistoryToggleOffOutlinedIcon from '@mui/icons-material/HistoryToggleOffOutlined'
import TimelineOutlinedIcon from '@mui/icons-material/TimelineOutlined'
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined'
import Alert from '../../components/Alert'
import Card from '../../components/Card'
import Progress from '../../components/Progress'
import { ROLE_COLORS, DESIGN_TOKENS } from '../../constants/themeColors'
import type { DayTotals } from './analytics'

interface ActivityOverviewCardProps {
  error: string | null
  loading: boolean
  totals: DayTotals
  isDemoMode: boolean
}

// Today, yesterday and week totals as tiles, and today's progress against yesterday
export function ActivityOverviewCard({ error, loading, totals, isDemoMode }: ActivityOverviewCardProps) {
  const overviewItems = [
    {
      label: 'Всего сегодня',
      value: `${isDemoMode ? 545 : totals.today} мин`,
      icon: <AccessTimeOutlinedIcon fontSize="small" />,
      color: ROLE_COLORS.work,
    },
    {
      label: 'Вчера',
      value: `${totals.yesterday} мин`,
      icon: <HistoryToggleOffOutlinedIcon fontSize="small" />,
      color: '#60A5FA',
    },
    {
      label: 'Все время',
      value: `${totals.all} мин`,
      icon: <TimelineOutlinedIcon fontSize="small" />,
      color: '#A78BFA',
    },
  ] as Array<{ label: string; value: string; icon: ReactNode; color: string }>

  return (
    <Card title="Сводка активности" subtitle="Метрики текущего дня" icon={<TaskAltOutlinedIcon />}>
      {error && <Alert type="error">{error}</Alert>}
      {loading ? (
        <Stack spacing={2}>
          {[1, 2, 3].map((key) => (
            <Skeleton key={key} variant="rounded" height={80} animation="wave" />
          ))}
        </Stack>
      ) : (
        <Stack spacing={2.5}>
          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            {overviewItems.map((item) => (
              <Grid item xs={6} sm={6} key={item.label}>
                <Stack
                  spacing={1}
                  alignItems="flex-start"
                  sx={{
                    p: { xs: 1.8, sm: 2.2 },
                    borderRadius: 3,
                    background: 'rgba(15, 23, 42, 0.75)',
                    border: `1px solid ${DESIGN_TOKENS.borderColor}`,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      borderColor: 'rgba(255, 255, 255, 0.15)',
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  <Avatar
                    sx={{
                      width: { xs: 32, sm: 36 },
                      height: { xs: 32, sm: 36 },
                      bgcolor: `${item.color}20`,
                      color: item.color,
                      border: `1px solid ${item.color}40`,
                    }}
                  >
                    {item.icon}
                  </Avatar>
                  <Box textAlign="left">
                    <Typography
                      variant="overline"
                      sx={{
                        color: DESIGN_TOKENS.textMuted,
                        fontSize: { xs: '0.65rem', sm: '0.72rem' },
                        letterSpacing: '0.04em',
                      }}
                    >
                      {item.label}
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{
                        fontFamily: DESIGN_TOKENS.fontMono,
                        fontSize: { xs: '1.15rem', sm: '1.3rem' },
                        fontWeight: 700,
                        color: DESIGN_TOKENS.textPrimary,
                      }}
                    >
                      {item.value}
                    </Typography>
                  </Box>
                </Stack>
              </Grid>
            ))}
          </Grid>

          <Stack spacing={1}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textSecondary, fontWeight: 600 }}>
                Прогресс к вчерашнему дню
              </Typography>
              <Typography variant="caption" sx={{ fontFamily: DESIGN_TOKENS.fontMono, fontWeight: 700, color: totals.vsYesterday >= 100 ? ROLE_COLORS.rest : ROLE_COLORS.work }}>
                {totals.vsYesterday}%
              </Typography>
            </Box>
            <Tooltip title={`${totals.vsYesterday}% от вчерашнего дня`} placement="top">
              <Box>
                <Progress value={totals.vsYesterday} />
              </Box>
            </Tooltip>
          </Stack>
        </Stack>
      )}
    </Card>
  )
}
