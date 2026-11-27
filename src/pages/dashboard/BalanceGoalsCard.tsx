import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined'
import Card from '../../components/Card'
import Progress from '../../components/Progress'
import { ROLE_COLORS, ROLE_THEMES, DESIGN_TOKENS } from '../../constants/themeColors'
import type { BalanceAnalytics } from './analytics'

interface BalanceGoalsCardProps {
  balanceAnalytics: BalanceAnalytics
}

// Focus & balance score with its feedback, and the daily goal bars per role
export function BalanceGoalsCard({ balanceAnalytics }: BalanceGoalsCardProps) {
  return (
    <Card
      title="Индекс баланса и цели дня"
      subtitle="Соотношение глубокого фокуса и восстановления"
      icon={<FavoriteBorderOutlinedIcon />}
      glowColor="rgba(255, 107, 74, 0.15)"
    >
      <Box
        sx={{
          p: 2,
          mb: 2.5,
          borderRadius: 2.5,
          bgcolor: 'rgba(15, 23, 42, 0.7)',
          border: `1px solid ${DESIGN_TOKENS.borderColor}`,
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
          <Typography variant="subtitle2" fontWeight={700} sx={{ color: DESIGN_TOKENS.textPrimary }}>
            Индекс фокуса и баланса
          </Typography>
          <Chip
            size="small"
            label={`${balanceAnalytics.score.toFixed(1)} / 10`}
            sx={{
              fontFamily: DESIGN_TOKENS.fontMono,
              fontWeight: 800,
              bgcolor: ROLE_THEMES.work.badgeBg,
              color: ROLE_THEMES.work.primary,
              border: `1px solid ${ROLE_THEMES.work.primary}50`,
            }}
          />
        </Stack>
        <Typography variant="body2" sx={{ color: DESIGN_TOKENS.textSecondary, fontSize: '0.82rem', lineHeight: 1.5 }}>
          {balanceAnalytics.feedback}
        </Typography>
      </Box>

      {/* Daily Goal Bars */}
      <Stack spacing={2}>
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textSecondary, fontWeight: 600 }}>
              Цель: Работа (норма 6ч)
            </Typography>
            <Typography variant="caption" sx={{ fontFamily: DESIGN_TOKENS.fontMono, fontWeight: 700 }}>
              {balanceAnalytics.workMin} / 360 мин
            </Typography>
          </Box>
          <Progress value={balanceAnalytics.workGoalPct} color={ROLE_COLORS.work} />
        </Box>

        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textSecondary, fontWeight: 600 }}>
              Цель: Изучение (норма 2ч)
            </Typography>
            <Typography variant="caption" sx={{ fontFamily: DESIGN_TOKENS.fontMono, fontWeight: 700 }}>
              {balanceAnalytics.learnMin} / 120 мин
            </Typography>
          </Box>
          <Progress value={balanceAnalytics.learnGoalPct} color={ROLE_COLORS.learn} />
        </Box>

        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textSecondary, fontWeight: 600 }}>
              Отдых и перерывы (норма 1.5ч)
            </Typography>
            <Typography variant="caption" sx={{ fontFamily: DESIGN_TOKENS.fontMono, fontWeight: 700 }}>
              {balanceAnalytics.restMin} / 90 мин
            </Typography>
          </Box>
          <Progress value={balanceAnalytics.restGoalPct} color={ROLE_COLORS.rest} />
        </Box>
      </Stack>
    </Card>
  )
}
