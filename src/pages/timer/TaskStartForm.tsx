import type { Dispatch, FormEvent, SetStateAction } from 'react'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import FlashOnRoundedIcon from '@mui/icons-material/FlashOnRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import BoltRoundedIcon from '@mui/icons-material/BoltRounded'
import { TaskResult, RampStatus } from '../../api/client'
import { ROLE_THEMES, TIMER_PRESETS, DESIGN_TOKENS } from '../../constants/themeColors'
import type { TimerRole } from './planning'
import type { TimerMode } from './useTimerForm'

interface TaskStartFormProps {
  onSubmit: (e: FormEvent) => void
  taskName: string
  setTaskName: Dispatch<SetStateAction<string>>
  role: TimerRole
  setRole: Dispatch<SetStateAction<TimerRole>>
  timerMode: TimerMode
  setTimerMode: Dispatch<SetStateAction<TimerMode>>
  targetMinutes: number
  setTargetMinutes: Dispatch<SetStateAction<number>>
  rampStatus: RampStatus | null
  availableTasks: TaskResult[]
  quickTags: string[]
  onBatchSession: (batchMinutes: number) => void
}

// Manual start form: category, mode and target, batch presets, task name and quick tags
export function TaskStartForm({
  onSubmit,
  taskName,
  setTaskName,
  role,
  setRole,
  timerMode,
  setTimerMode,
  targetMinutes,
  setTargetMinutes,
  rampStatus,
  availableTasks,
  quickTags,
  onBatchSession,
}: TaskStartFormProps) {
  return (
    <Stack component="form" onSubmit={onSubmit} spacing={2.5}>
      {/* Category Quick Switcher Chips (1, 2, 3) */}
      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
        <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted, fontWeight: 600 }}>
          Категория:
        </Typography>
        {(['work', 'learn', 'rest'] as const).map((rKey, idx) => {
          const rTheme = ROLE_THEMES[rKey]
          const isSelected = role === rKey
          return (
            <Chip
              key={rKey}
              label={`${idx + 1}. ${rTheme.label}`}
              onClick={() => setRole(rKey)}
              sx={{
                cursor: 'pointer',
                fontWeight: isSelected ? 700 : 500,
                fontSize: '0.82rem',
                py: 2,
                px: 0.5,
                bgcolor: isSelected ? rTheme.badgeBg : 'rgba(255, 255, 255, 0.04)',
                color: isSelected ? rTheme.primary : DESIGN_TOKENS.textSecondary,
                border: isSelected ? `1px solid ${rTheme.primary}` : `1px solid ${DESIGN_TOKENS.borderColor}`,
                boxShadow: isSelected ? `0 0 16px ${rTheme.glow}` : 'none',
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: isSelected ? rTheme.badgeBg : 'rgba(255, 255, 255, 0.08)',
                },
              }}
            />
          )
        })}
      </Stack>

      {/* Mode & Preset Duration Pills */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'flex-start', sm: 'center' }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted, fontWeight: 600 }}>
            Режим:
          </Typography>
          <Chip
            label="Помодоро"
            size="small"
            onClick={() => setTimerMode('pomodoro')}
            sx={{
              cursor: 'pointer',
              bgcolor: timerMode === 'pomodoro' ? 'rgba(255, 255, 255, 0.14)' : 'transparent',
              color: timerMode === 'pomodoro' ? DESIGN_TOKENS.textPrimary : DESIGN_TOKENS.textMuted,
              border: `1px solid ${timerMode === 'pomodoro' ? 'rgba(255, 255, 255, 0.2)' : 'transparent'}`,
              fontWeight: 600,
            }}
          />
          <Chip
            label="Секундомер"
            size="small"
            onClick={() => setTimerMode('free')}
            sx={{
              cursor: 'pointer',
              bgcolor: timerMode === 'free' ? 'rgba(255, 255, 255, 0.14)' : 'transparent',
              color: timerMode === 'free' ? DESIGN_TOKENS.textPrimary : DESIGN_TOKENS.textMuted,
              border: `1px solid ${timerMode === 'free' ? 'rgba(255, 255, 255, 0.2)' : 'transparent'}`,
              fontWeight: 600,
            }}
          />
        </Stack>

        {timerMode === 'pomodoro' && (
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted, fontWeight: 600 }}>
              Цель:
            </Typography>
            {/* Active Ramp Step Chip */}
            {rampStatus && (
              <Tooltip title={`Текущая ступенька разгона: ${rampStatus.current_step} мин (клик для выбора)`} arrow>
                <Chip
                  icon={<BoltRoundedIcon sx={{ color: '#F59E0B !important', fontSize: '1rem !important' }} />}
                  label={`${rampStatus.current_step}м`}
                  size="small"
                  onClick={() => setTargetMinutes(rampStatus.current_step)}
                  sx={{
                    cursor: 'pointer',
                    fontFamily: DESIGN_TOKENS.fontMono,
                    fontWeight: targetMinutes === rampStatus.current_step ? 700 : 600,
                    bgcolor: targetMinutes === rampStatus.current_step ? 'rgba(245, 158, 11, 0.28)' : 'rgba(245, 158, 11, 0.1)',
                    color: '#FBBF24',
                    border: targetMinutes === rampStatus.current_step ? '1px solid #F59E0B' : '1px solid rgba(245, 158, 11, 0.3)',
                    boxShadow: targetMinutes === rampStatus.current_step ? '0 0 12px rgba(245, 158, 11, 0.35)' : 'none',
                    transition: 'all 0.2s ease',
                  }}
                />
              </Tooltip>
            )}
            {TIMER_PRESETS.filter((mins) => mins !== rampStatus?.current_step).map((mins) => (
              <Chip
                key={mins}
                label={`${mins}м`}
                size="small"
                onClick={() => setTargetMinutes(mins)}
                sx={{
                  cursor: 'pointer',
                  fontFamily: DESIGN_TOKENS.fontMono,
                  fontWeight: targetMinutes === mins ? 700 : 500,
                  bgcolor: targetMinutes === mins ? ROLE_THEMES[role]?.badgeBg : 'rgba(255, 255, 255, 0.04)',
                  color: targetMinutes === mins ? ROLE_THEMES[role]?.primary : DESIGN_TOKENS.textSecondary,
                  border: targetMinutes === mins ? `1px solid ${ROLE_THEMES[role]?.primary}` : `1px solid ${DESIGN_TOKENS.borderColor}`,
                }}
              />
            ))}
            <Chip
              size="small"
              icon={<AddRoundedIcon fontSize="small" />}
              label="5м"
              onClick={() => setTargetMinutes((prev) => prev + 5)}
              sx={{ cursor: 'pointer', bgcolor: 'rgba(255,255,255,0.04)', color: DESIGN_TOKENS.textSecondary }}
            />
          </Stack>
        )}
      </Stack>

      {/* Batch Session Presets (Phase 4) */}
      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
        <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted, fontWeight: 600 }}>
          Пакетная сессия:
        </Typography>
        {[30, 45].map((mins) => (
          <Button
            key={`batch-btn-${mins}`}
            size="small"
            variant="outlined"
            startIcon={<FlashOnRoundedIcon sx={{ color: '#FBBF24 !important', fontSize: '1rem !important' }} />}
            onClick={() => onBatchSession(mins)}
            sx={{
              borderColor: 'rgba(245, 158, 11, 0.4)',
              color: '#FBBF24',
              fontWeight: 700,
              fontSize: '0.78rem',
              textTransform: 'none',
              py: 0.4,
              px: 1.4,
              borderRadius: 2,
              bgcolor: 'rgba(245, 158, 11, 0.08)',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.1)',
              '&:hover': {
                borderColor: '#FCD34D',
                bgcolor: 'rgba(245, 158, 11, 0.2)',
                boxShadow: '0 4px 14px rgba(245, 158, 11, 0.25)',
              },
            }}
          >
            ⚡️ Сессия {mins}м
          </Button>
        ))}
      </Stack>

      {/* Task Name and Autocomplete */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
        <Autocomplete
          options={availableTasks.map((t) => t.name)}
          value={taskName}
          onChange={(_, newValue) => {
            setTaskName(newValue || '')
            const f = availableTasks.find((t) => t.name === newValue)
            if (f) setRole((f.role as 'work' | 'learn' | 'rest') || 'work')
          }}
          freeSolo
          fullWidth
          renderInput={(params) => (
            <TextField
              {...params}
              label="Название задачи"
              placeholder="Например: Разработка UI, Книга, Code review..."
              required
            />
          )}
        />

        <Button
          variant="contained"
          type="submit"
          size="large"
          startIcon={<PlayArrowRoundedIcon />}
          sx={{
            py: 1.8,
            px: 4,
            minWidth: 160,
            width: { xs: '100%', sm: 'auto' },
            bgcolor: ROLE_THEMES[role]?.primary || ROLE_THEMES.work.primary,
            color: '#0B0F17',
            fontWeight: 700,
            boxShadow: `0 4px 20px ${ROLE_THEMES[role]?.glow || 'rgba(255, 107, 74, 0.35)'}`,
          }}
        >
          Старт {timerMode === 'pomodoro' ? `(${targetMinutes}м)` : ''}
        </Button>
      </Stack>

      {/* Quick Tags Section */}
      {quickTags.length > 0 && (
        <Box sx={{ pt: 0.5 }}>
          <Typography variant="caption" sx={{ color: DESIGN_TOKENS.textMuted, fontWeight: 600, display: 'block', mb: 1 }}>
            Быстрые теги и задачи:
          </Typography>
          <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
            {quickTags.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                size="small"
                onClick={() => {
                  setTaskName(tag)
                  const f = availableTasks.find((t) => t.name === tag)
                  if (f) setRole((f.role as 'work' | 'learn' | 'rest') || role)
                }}
                sx={{
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  bgcolor: 'rgba(255, 255, 255, 0.04)',
                  color: DESIGN_TOKENS.textSecondary,
                  border: `1px solid ${DESIGN_TOKENS.borderColor}`,
                  transition: 'all 0.15s ease',
                  '&:hover': {
                    bgcolor: ROLE_THEMES[role]?.badgeBg,
                    color: ROLE_THEMES[role]?.primary,
                    borderColor: ROLE_THEMES[role]?.primary,
                  },
                }}
              />
            ))}
          </Stack>
        </Box>
      )}
    </Stack>
  )
}
