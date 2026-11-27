import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import { DESIGN_TOKENS } from '../../constants/themeColors'
import { DEBT_ACCENT } from './progress'

interface DebtChipProps {
  minutes: number
}

// Past-days debt of a task; nothing when there is none
export function DebtChip({ minutes }: DebtChipProps) {
  return minutes > 0 ? (
    <Tooltip title="Недобор за прошлые дни недели" placement="top">
      <Chip
        size="small"
        label={`долг ${minutes}м`}
        sx={{
          height: 22,
          fontSize: '0.68rem',
          fontFamily: DESIGN_TOKENS.fontMono,
          fontWeight: 700,
          bgcolor: 'rgba(245, 158, 11, 0.14)',
          color: DEBT_ACCENT,
          border: `1px solid ${DEBT_ACCENT}55`,
        }}
      />
    </Tooltip>
  ) : null
}
