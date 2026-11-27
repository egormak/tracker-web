import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import HistoryEduOutlinedIcon from '@mui/icons-material/HistoryEduOutlined'
import Card from '../../components/Card'
import type { TimelineSession } from '../../components/canvas/Timeline24hCanvas'
import { ROLE_THEMES, DESIGN_TOKENS } from '../../constants/themeColors'
import { formatTimeOfDay } from '../../utils/format'

interface SessionLogCardProps {
  timelineSessions: TimelineSession[]
}

// Table of today's sessions: role, task, time range and length
export function SessionLogCard({ timelineSessions }: SessionLogCardProps) {
  return (
    <Card
      title="Журнал сессий за сегодня"
      subtitle="Хронология выполненных интервалов"
      icon={<HistoryEduOutlinedIcon />}
    >
      <TableContainer sx={{ maxHeight: 270, overflowY: 'auto' }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow sx={{ '& th': { bgcolor: 'rgba(15, 23, 42, 0.95)', color: DESIGN_TOKENS.textMuted, fontSize: '0.72rem', fontWeight: 700 } }}>
              <TableCell>Роль</TableCell>
              <TableCell>Задача</TableCell>
              <TableCell>Время</TableCell>
              <TableCell align="right">Длит.</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {timelineSessions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 3, color: DESIGN_TOKENS.textMuted }}>
                  Нет записанных сессий за сегодня
                </TableCell>
              </TableRow>
            ) : (
              timelineSessions.map((sess) => {
                const theme = ROLE_THEMES[sess.role] || ROLE_THEMES.other
                return (
                  <TableRow
                    key={sess.id}
                    sx={{
                      '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.04)' },
                      '& td': { borderColor: DESIGN_TOKENS.borderColor, py: 1.2 },
                    }}
                  >
                    <TableCell>
                      <Chip
                        size="small"
                        label={theme.label}
                        sx={{
                          height: 20,
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          bgcolor: theme.badgeBg,
                          color: theme.primary,
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ color: DESIGN_TOKENS.textPrimary, fontWeight: 600, maxWidth: 140 }}>
                      <Typography variant="body2" noWrap sx={{ fontSize: '0.8rem' }}>
                        {sess.taskName} {sess.isLive && '●'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ fontFamily: DESIGN_TOKENS.fontMono, color: DESIGN_TOKENS.textSecondary, fontSize: '0.75rem' }}>
                      {formatTimeOfDay(sess.startSeconds)} - {formatTimeOfDay(sess.startSeconds + sess.durationSeconds)}
                    </TableCell>
                    <TableCell align="right" sx={{ fontFamily: DESIGN_TOKENS.fontMono, fontWeight: 700, color: theme.primary, fontSize: '0.75rem' }}>
                      {Math.round(sess.durationSeconds / 60)}м
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  )
}
