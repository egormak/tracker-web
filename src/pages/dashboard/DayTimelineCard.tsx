import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ViewTimelineOutlinedIcon from '@mui/icons-material/ViewTimelineOutlined'
import Card from '../../components/Card'
import { Timeline24hCanvas, TimelineSession } from '../../components/canvas/Timeline24hCanvas'
import { ROLE_THEMES, DESIGN_TOKENS } from '../../constants/themeColors'

interface DayTimelineCardProps {
  timelineSessions: TimelineSession[]
}

// 24h timeline of today's sessions with the role legend
export function DayTimelineCard({ timelineSessions }: DayTimelineCardProps) {
  return (
    <Card
      title="24-часовая временная шкала дня"
      subtitle="Интерактивный хронометраж интервалов (наведите курсор на сегменты)"
      icon={<ViewTimelineOutlinedIcon />}
      glowColor="rgba(16, 185, 129, 0.15)"
    >
      <Timeline24hCanvas sessions={timelineSessions} height={96} />
      <Stack direction="row" spacing={3} justifyContent="center" sx={{ mt: 1.5 }}>
        {Object.entries(ROLE_THEMES).map(([rKey, theme]) => (
          <Stack key={rKey} direction="row" spacing={0.8} alignItems="center">
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: theme.primary }} />
            <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textSecondary, fontWeight: 600 }}>
              {theme.label}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Card>
  )
}
