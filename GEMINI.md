# tracker-web

A modern web interface and Telegram Mini App for `tracker-server`, providing analytics dashboards, weekly schedule editing, plan rotation management, weekly debt tracking, linear warm-up ramp progression, and real-time running-task timers.

## Project Overview

- **Technology Stack**: React 18, TypeScript (strict), Vite, Material UI (MUI v6).
- **Dual Runtime**: Operates both as a standalone web browser application and embedded inside Telegram as a Telegram Mini App (`window.Telegram.WebApp`).
- **No Global Store**: Pure React hooks and local component state. API state is fetched per-page or per-widget in `useEffect`.

## Build, Test, and Development Commands

- `npm install`: Install dependencies from `package-lock.json`.
- `npm run dev`: Start Vite dev server on `http://localhost:5173`. `/api` is proxied to `http://localhost:3000` via `vite.config.ts` to avoid CORS against a local `tracker-server`.
- `npm run lint`: Run ESLint (`eslint.config.js`: `@eslint/js` + typescript-eslint recommended + react-hooks rules), every rule an error, `--max-warnings 0`. No `eslint-disable`, `@ts-ignore` or `@ts-expect-error`.
- `npm run test`: Run the Vitest unit tests (`vitest run`).
- `npm run build`: Run `tsc -b` (strict project-wide type check) and `vite build`. **Lint, test and build must all pass before finishing any task.** `../scripts/preflight-check.sh web` runs them in that order.
- `npm run preview`: Serve the production build locally on port 5173.

Set `VITE_API_BASE_URL` when the API is not same-origin, for example `VITE_API_BASE_URL=http://localhost:3000 npm run dev`. Default is same-origin (`''`), relying on the dev proxy or nginx reverse proxy.

## Architecture & Directory Structure

- `src/main.tsx`: Entrypoint wrapping `App` in `BrowserRouter`, MUI `ThemeProvider`, and `CssBaseline`.
- `src/App.tsx`: App shell, route definitions, responsive navigation (desktop top `Header` vs. mobile `BottomNavigation` + `Drawer`), route-based dynamic ambient glow backgrounds, and Telegram WebApp lifecycle (`ready()`, `expand()`, `BackButton`).
- `src/api/client.ts`: Centralized API client and single source of truth for backend interaction.
  - Contains all DTO interfaces aligned with `tracker-server`'s `openapi.yml`.
  - Typed request wrappers in `api` object grouped by domain (stats, records, plan-percent, manage, timer, schedule, running-timer, evening-focus, debt, break, ramp).
  - All HTTP requests go through `request<T>()`, which attaches `X-Telegram-Init-Data` header from `window.Telegram.WebApp.initData` when running in Telegram.
  - Exports `getTimerWebSocketUrl()` for WebSocket connections, appending `initData` as query parameter.
- `src/pages/`: Self-contained route components:
  - `Dashboard.tsx`: Weekly analytics with tabbed insights (Overview, Daily Breakdown, Task Targets), 24h timeline canvas, role donut chart, Evening Focus card (with the evening batch launcher), Debt card, and Today task progress card with search & filtering. The page composes components and a data hook in `src/pages/dashboard/`, pure logic in `analytics.ts`; the progress card's parts are in `src/components/todayProgress/`, pure logic in `progress.ts`.
  - `Schedule.tsx`: Weekly schedule editor with day tabs, task planning with priorities and percent groups, rollover & backlog task viewer, and schedule activation.
  - `Timer.tsx`: Live running tasks, circular canvas timer, WebSocket sync, audio cues, keyboard shortcuts, sequence modes (percent, backlog, evening combo), batch session runner, duration adjusters (+/- minutes), task selection autocomplete, and URL query parameter initialization (`?task=&role=&target=&combo=`). The page composes components and hooks in `src/pages/timer/`, pure logic in `planning.ts`.
  - `Plan.tsx`: Next task by plan rotation, plan percent group rotation, and legacy percent configurations (`/api/v1/manage/procents`).
  - `Record.tsx`: Direct manual logging of completed task duration, source day, and service distribution.
  - `Manage.tsx`: Task creation with role assignment (`work`, `learn`, `rest`, `plan`).
- `src/components/`:
  - **Presentational**: `Card`, `Header`, `Alert`, `Progress`. Keep free of domain business logic.
  - **Feature Widgets**: Self-fetching components dropped into pages (`PlanPercents`, `EveningFocusCard`, `DebtCard`, `RampBadge`, `RampSettingsModal`, `TodayTaskProgressCard`). `DayClosedToast` is mounted once in `App.tsx`.
- `src/components/canvas/`: Hand-drawn high-DPI HTML5 Canvas 2D visualizations scaling for `devicePixelRatio`:
  - `CircularTimerCanvas.tsx`: Radial countdown/countup timer ring with 60 tick marks, role color glow, and smooth animations.
  - `Timeline24hCanvas.tsx`: 24-hour horizontal session timeline bar with role color segments.
  - `DonutChartCanvas.tsx`: Multi-segment donut chart displaying role breakdown percentages.
- `src/hooks/`:
  - `useTimerSync.ts`: Real-time WebSocket hook connecting to `/api/v1/timer/ws`. Handles event-driven updates (`STATE_SYNC`, `TASK_STARTED`, `TASK_PAUSED`, `TASK_RESUMED`, `TASK_STOPPED`, `TASK_ADJUSTED`, `HEARTBEAT_ACK`, `DAY_CLOSED`), exponential backoff reconnection, 25s heartbeats (with HTTP fallback), tab visibility re-sync, server clock skew calculation (`serverTimeOffset`), and server auto-stop callbacks.
  - `useHotkeys.ts`: Global keyboard shortcuts (`Space` to toggle play/pause, `1`/`2`/`3` to switch role to work/learn/rest) ignoring input/textarea elements.
- `src/constants/themeColors.ts`: Role themes (`ROLE_THEMES` for work/learn/rest/other with primary, light, glow, bg, badgeBg colors and Russian labels), `ROLE_COLORS`, `ROLE_TAGS`, `DESIGN_TOKENS` (bgMain, bgCard, bgInput, borderColor, etc.), and `TIMER_PRESETS` ([15, 20, 25, 45, 60]).
- `src/utils/`:
  - `audio.ts`: `soundSynth` zero-asset Web Audio API synthesizer for tactile sound feedback (session start triangle wave ramp, pause sine wave slide, completion bell chord) stored in `localStorage` (`timeflow_sound_enabled`).
  - `format.ts`: Formatting of minutes, clock time and time of day, and the Russian plural.
  - `errors.ts`: `errorMessage` turns a caught `unknown` into text.
  - `timerSessions.ts`: Combo and batch session storage in `localStorage`, and `buildBatchQueue`; shared by the Timer page and `EveningFocusCard`.
- `src/theme.ts`: MUI dark theme configuring palette, glassmorphism cards/appbar, rounded typography, and custom component styles.
- `src/styles.css`: App-wide CSS variables, dark utility classes, custom scrollbar styling, and canvas wrapper styling.

## Key Subsystems & Behavioral Patterns

### Real-Time Running-Timer Model
- Task state does **not** poll every 5s; it syncs via WebSocket through `src/hooks/useTimerSync.ts`.
- On the Timer page, each `TaskTimerItem` (`src/pages/timer/TaskTimerItem.tsx`, elapsed from `computeElapsedSeconds` in `planning.ts`) ticks elapsed seconds locally every 1s using `accumulated * 60 + (now + serverTimeOffset - start_time)`. When reaching `target_duration`, the client triggers `onStop`.
- Client-side multi-task sessions on top of the server timer:
  - **Evening Focus Combo Chain**: `tracker_evening_combo_session` stored in `localStorage` (expires after 4 hours).
  - **Batch Session**: `tracker_batch_session` stored in `localStorage`.
- Deep linking / URL params: the Timer page reads `?task=...&role=...&target=...&combo=...` (`useTimerForm.ts`; `?combo=` in `useComboFlow.ts`) to automatically configure and launch timer sessions from other views.

### Linear Warm-Up Ramp (Warm-Up Ladder 2.0)
- Configured via `/api/v1/ramp/config` and `/api/v1/ramp/status`.
- Manages daily cap progression (`cap_minutes`, `current_step`), resetting, advancing, and task role filtering.
- Component sync: `RampBadge` and `RampSettingsModal` notify other components using `window.dispatchEvent(new CustomEvent('ramp-updated', { detail }))`.

### Debt & Evening Batch
- `GET /api/v1/debt` returns the previous days' unfinished schedule of this week (`total_minutes`, `items` oldest day first, `today_remaining`, 7 `days` with a status). `DebtCard` shows it and refetches on the window event `debt-updated`, which `useTimerSync` dispatches after every `TASK_STOPPED` (and the Timer page after its own HTTP stop).
- `DAY_CLOSED` (data `{day, date}`) is re-dispatched by `useTimerSync` as the window event `day-closed`; the app-level `DayClosedToast` shows «День закрыт» and plays a chime.
- The evening batch in `EveningFocusCard` builds a combo queue (anchor first, then the next candidates) whose items carry `origin: 'batch'` and `debtShare`; the Timer page (`useComboFlow.ts`) passes them to `api.startTask` as `origin` and `debt_share`.

### Telegram Mini App Integration
- Telegram WebApp types are globally declared in `src/vite-env.d.ts`.
- Always guard Telegram calls with `window.Telegram?.WebApp` for standalone browser compatibility.
- Telegram `BackButton` is wired in `App.tsx` to `navigate(-1)` whenever the route is not `/`.
- Auth data (`window.Telegram.WebApp.initData`) is sent via `X-Telegram-Init-Data` header on HTTP requests and query parameter on WebSockets.

## Development Conventions

- **Centralized API**: All network calls belong in `src/api/client.ts`. Never inline raw `fetch()` or `WebSocket` instances in pages.
- **Styling**: Use MUI `sx` props referencing theme tokens or `DESIGN_TOKENS` / `ROLE_THEMES`. Avoid adding new CSS files.
- **Charts and Visualizations**: Hand-drawn `<canvas>` components in `src/components/canvas/`. Do not introduce heavyweight chart libraries.
- **TypeScript & Linting**: Strict mode. `npm run lint` (ESLint) must pass with no disable comments. The style (2-space indentation, single quotes, no semicolons) is a convention, not linted.
- **Verification**: Run `npm run lint`, `npm run test` and `npm run build` after changes to verify lint, unit tests, type safety and Vite asset compilation.
- **Commits**: Follow Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, etc.).
