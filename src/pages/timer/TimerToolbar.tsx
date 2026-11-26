import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import InputLabel from '@mui/material/InputLabel'
import FormControl from '@mui/material/FormControl'
import { DESIGN_TOKENS } from '../../constants/themeColors'
import type { SequenceMode } from './useSequenceMode'

interface TimerToolbarProps {
  sequenceMode: SequenceMode
  onSequenceModeChange: (mode: SequenceMode) => void
}

// Hotkey hint and the sequence mode selector above the timer
export function TimerToolbar({ sequenceMode, onSequenceModeChange }: TimerToolbarProps) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      spacing={2}
      sx={{ mb: 3 }}
    >
      <Stack direction="row" spacing={1} alignItems="center">
        <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted }}>
          Горячие клавиши: <kbd style={{ background: 'rgba(255,255,255,0.08)', padding: '2px 6px', borderRadius: 4, fontFamily: DESIGN_TOKENS.fontMono }}>Space</kbd> Старт/Пауза, <kbd style={{ background: 'rgba(255,255,255,0.08)', padding: '2px 6px', borderRadius: 4, fontFamily: DESIGN_TOKENS.fontMono }}>1-3</kbd> Категории
        </Typography>
      </Stack>

      <FormControl size="small" sx={{ minWidth: 220 }}>
        <InputLabel sx={{ color: DESIGN_TOKENS.textSecondary }}>Режим последовательности</InputLabel>
        <Select
          label="Режим последовательности"
          value={sequenceMode}
          onChange={(e) => onSequenceModeChange(e.target.value as SequenceMode)}
          sx={{
            bgcolor: 'rgba(15, 23, 42, 0.6)',
            color: DESIGN_TOKENS.textPrimary,
          }}
        >
          <MenuItem value="none">Ручной выбор (Manual)</MenuItem>
          <MenuItem value="percent">Геймификация плана (%)</MenuItem>
          <MenuItem value="backlog">Геймификация бэклога</MenuItem>
          <MenuItem value="evening">Вечерний добор (Evening Focus)</MenuItem>
        </Select>
      </FormControl>
    </Stack>
  )
}
