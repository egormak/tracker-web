import Avatar from '@mui/material/Avatar'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ListItemText from '@mui/material/ListItemText'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import PieChartOutlineOutlinedIcon from '@mui/icons-material/PieChartOutlineOutlined'
import type { WeeklyStatsDay } from '../../api/client'
import Card from '../../components/Card'
import { DonutChartCanvas, DonutSegment } from '../../components/canvas/DonutChartCanvas'
import { ROLE_THEMES, DESIGN_TOKENS } from '../../constants/themeColors'

interface CategoryBalanceCardProps {
  loading: boolean
  isDemoMode: boolean
  todayStats: WeeklyStatsDay | undefined
  donutSegments: DonutSegment[]
}

// Today's minutes by role as a donut and a list
export function CategoryBalanceCard({ loading, isDemoMode, todayStats, donutSegments }: CategoryBalanceCardProps) {
  return (
    <Card
      title="Баланс категорий"
      subtitle="Распределение времени за сегодня"
      icon={<PieChartOutlineOutlinedIcon />}
      glowColor="rgba(59, 130, 246, 0.15)"
    >
      {loading && (
        <Stack spacing={2}>
          <Skeleton variant="rounded" height={160} animation="wave" />
        </Stack>
      )}
      {!loading && (todayStats?.total_done ?? 0) === 0 && !isDemoMode && (
        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
          Нет записанных данных за сегодня. Запустите таймер или включите превью.
        </Typography>
      )}
      {((todayStats?.total_done ?? 0) > 0 || isDemoMode) && (
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6}>
            <DonutChartCanvas segments={donutSegments} size={160} thickness={12} centerLabel="Сегодня" />
          </Grid>
          <Grid item xs={12} sm={6}>
            <List disablePadding sx={{ width: '100%' }}>
              {donutSegments.map((seg) => {
                const theme = ROLE_THEMES[seg.role] || ROLE_THEMES.other
                return (
                  <ListItem
                    key={seg.role}
                    sx={{
                      mb: 1,
                      p: 1.2,
                      borderRadius: 2,
                      bgcolor: 'rgba(15, 23, 42, 0.6)',
                      border: `1px solid ${DESIGN_TOKENS.borderColor}`,
                    }}
                  >
                    <ListItemAvatar sx={{ minWidth: 36 }}>
                      <Avatar
                        sx={{
                          width: 26,
                          height: 26,
                          bgcolor: theme.badgeBg,
                          color: theme.primary,
                          fontSize: '0.75rem',
                          fontWeight: 700,
                        }}
                      >
                        {seg.role.slice(0, 1).toUpperCase()}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography variant="body2" fontWeight={600}>
                          {theme.label}
                        </Typography>
                      }
                    />
                    <Chip
                      size="small"
                      label={`${seg.minutes}м`}
                      sx={{
                        fontFamily: DESIGN_TOKENS.fontMono,
                        fontWeight: 700,
                        bgcolor: theme.badgeBg,
                        color: theme.primary,
                        border: `1px solid ${theme.primary}35`,
                        height: 22,
                      }}
                    />
                  </ListItem>
                )
              })}
            </List>
          </Grid>
        </Grid>
      )}
    </Card>
  )
}
