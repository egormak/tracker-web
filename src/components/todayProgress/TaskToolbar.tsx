import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import Tooltip from '@mui/material/Tooltip'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import FormControl from '@mui/material/FormControl'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import ClearRoundedIcon from '@mui/icons-material/ClearRounded'
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded'
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded'
import { DESIGN_TOKENS, ROLE_COLORS } from '../../constants/themeColors'
import { DEBT_ACCENT, DEBT_SHARE_OPTIONS } from './progress'
import type { DayAnalytics, SortBy, StatusFilter, ViewMode } from './progress'

interface TaskToolbarProps {
  searchQuery: string
  setSearchQuery: (q: string) => void
  statusFilter: StatusFilter
  setStatusFilter: (s: StatusFilter) => void
  debtShare: number
  changeDebtShare: (p: number) => void
  sortBy: SortBy
  setSortBy: (s: SortBy) => void
  viewMode: ViewMode
  setViewMode: (v: ViewMode) => void
  taskCount: number
  analytics: DayAnalytics
}

// Search, filters, debt share, sorting and the grid/list toggle
export function TaskToolbar({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  debtShare,
  changeDebtShare,
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
  taskCount,
  analytics,
}: TaskToolbarProps) {
  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ xs: 'stretch', md: 'center' }}>
      {/* Search Field */}
      <TextField
        size="small"
        placeholder="Поиск задачи..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchRoundedIcon sx={{ color: DESIGN_TOKENS.textMuted, fontSize: 20 }} />
            </InputAdornment>
          ),
          endAdornment: searchQuery ? (
            <InputAdornment position="end">
              <IconButton size="small" onClick={() => setSearchQuery('')}>
                <ClearRoundedIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </InputAdornment>
          ) : null,
        }}
        sx={{
          minWidth: { xs: '100%', md: 240 },
          '& .MuiOutlinedInput-root': {
            bgcolor: 'rgba(15, 23, 42, 0.7)',
            borderRadius: 2.5,
            borderColor: DESIGN_TOKENS.borderColor,
            fontSize: '0.85rem',
          },
        }}
      />

      {/* Filters & Controls */}
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexWrap: 'wrap', gap: 1 }}>
        {/* Status Filter Chips */}
        <ToggleButtonGroup
          size="small"
          value={statusFilter}
          exclusive
          onChange={(_, val) => val && setStatusFilter(val)}
          sx={{
            bgcolor: 'rgba(15, 23, 42, 0.7)',
            borderRadius: 2.5,
            border: `1px solid ${DESIGN_TOKENS.borderColor}`,
            '& .MuiToggleButton-root': {
              color: DESIGN_TOKENS.textSecondary,
              fontSize: '0.75rem',
              textTransform: 'none',
              px: 1.4,
              py: 0.5,
              border: 'none',
              '&.Mui-selected': {
                bgcolor: 'rgba(255, 107, 74, 0.18)',
                color: ROLE_COLORS.work,
                fontWeight: 700,
              },
            },
          }}
        >
          <ToggleButton value="all">Все ({taskCount})</ToggleButton>
          <ToggleButton value="active">В работе ({analytics.inProgressCount + analytics.pendingCount})</ToggleButton>
          <ToggleButton value="completed">Готово ({analytics.completedCount})</ToggleButton>
        </ToggleButtonGroup>

        {/* Debt share for the start buttons */}
        <Stack direction="row" spacing={0.8} alignItems="center">
          <Tooltip title="Какая доля сессии пойдёт в долг задачи за прошлые дни" placement="top">
            <Typography variant="caption" sx={{ color: DEBT_ACCENT, fontWeight: 700, whiteSpace: 'nowrap' }}>
              В долг:
            </Typography>
          </Tooltip>
          <ToggleButtonGroup
            size="small"
            value={debtShare}
            exclusive
            onChange={(_, val) => val !== null && changeDebtShare(val)}
            sx={{
              bgcolor: 'rgba(15, 23, 42, 0.7)',
              borderRadius: 2.5,
              border: `1px solid ${DESIGN_TOKENS.borderColor}`,
              '& .MuiToggleButton-root': {
                color: DESIGN_TOKENS.textSecondary,
                fontSize: '0.75rem',
                textTransform: 'none',
                px: 1.2,
                py: 0.5,
                border: 'none',
                '&.Mui-selected': {
                  bgcolor: 'rgba(245, 158, 11, 0.18)',
                  color: DEBT_ACCENT,
                  fontWeight: 700,
                },
              },
            }}
          >
            {DEBT_SHARE_OPTIONS.map((p) => (
              <ToggleButton key={p} value={p}>
                {p}%
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>

        {/* Sorting Select */}
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            displayEmpty
            sx={{
              bgcolor: 'rgba(15, 23, 42, 0.7)',
              borderRadius: 2.5,
              borderColor: DESIGN_TOKENS.borderColor,
              fontSize: '0.78rem',
              color: DESIGN_TOKENS.textPrimary,
              '& .MuiSelect-select': { py: 0.8, px: 1.5 },
            }}
          >
            <MenuItem value="priority" sx={{ fontSize: '0.8rem' }}>
              По приоритету
            </MenuItem>
            <MenuItem value="progress_desc" sx={{ fontSize: '0.8rem' }}>
              Прогресс: сначала больше
            </MenuItem>
            <MenuItem value="progress_asc" sx={{ fontSize: '0.8rem' }}>
              Прогресс: сначала меньше
            </MenuItem>
            <MenuItem value="remaining" sx={{ fontSize: '0.8rem' }}>
              По остатку времени
            </MenuItem>
            <MenuItem value="name" sx={{ fontSize: '0.8rem' }}>
              По алфавиту
            </MenuItem>
          </Select>
        </FormControl>

        {/* View Mode Toggle (Grid vs List) */}
        <ToggleButtonGroup
          size="small"
          value={viewMode}
          exclusive
          onChange={(_, val) => val && setViewMode(val)}
          sx={{
            bgcolor: 'rgba(15, 23, 42, 0.7)',
            borderRadius: 2.5,
            border: `1px solid ${DESIGN_TOKENS.borderColor}`,
            '& .MuiToggleButton-root': {
              color: DESIGN_TOKENS.textMuted,
              p: 0.6,
              border: 'none',
              '&.Mui-selected': {
                color: DESIGN_TOKENS.textPrimary,
                bgcolor: 'rgba(255, 255, 255, 0.08)',
              },
            },
          }}
        >
          <ToggleButton value="grid" aria-label="Сетка">
            <GridViewRoundedIcon fontSize="small" />
          </ToggleButton>
          <ToggleButton value="list" aria-label="Список">
            <ViewListRoundedIcon fontSize="small" />
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>
    </Stack>
  )
}
