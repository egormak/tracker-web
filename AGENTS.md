# Repository Guidelines

## Project Structure & Module Organization

This repository is a Vite + React 18 + TypeScript web UI and Telegram Mini App for the `tracker-server` REST API. Source code lives in `src/`:

- `src/pages/`: Route-level screens (`Dashboard.tsx`, `Schedule.tsx`, `Timer.tsx`, `Plan.tsx`, `Record.tsx`, `Manage.tsx`). Each page is self-contained with local state and `useEffect` fetches.
- `src/components/`: Shared UI components divided into:
  - Presentational components (`Card`, `Header`, `Alert`, `Progress`).
  - Feature widgets (`PlanPercents`, `EveningFocusCard`, `DebtCard`, `RampBadge`, `RampSettingsModal`, `TodayTaskProgressCard`) that interact with `api` directly.
- `src/components/canvas/`: High-DPI HTML5 Canvas 2D visualizations (`CircularTimerCanvas`, `Timeline24hCanvas`, `DonutChartCanvas`). Extend these instead of adding third-party chart libraries.
- `src/hooks/`: Custom React hooks:
  - `useTimerSync.ts`: WebSocket client for `/api/v1/timer/ws`, real-time task state updates, heartbeats, exponential reconnect, and server clock skew compensation.
  - `useHotkeys.ts`: Keyboard shortcut handling (Space for play/pause, 1/2/3 for task role selection).
- `src/constants/`: Central styling constants:
  - `themeColors.ts`: Design tokens (`DESIGN_TOKENS`), role themes (`ROLE_THEMES` for work/learn/rest/other), role colors (`ROLE_COLORS`), role tags (`ROLE_TAGS`), and timer presets (`TIMER_PRESETS`).
- `src/api/client.ts`: Centralized API client. Contains all DTO interfaces (matching `openapi.yml`), typed `api` endpoint methods, and `getTimerWebSocketUrl()`. Automatically attaches Telegram `initData` via headers/query params.
- `src/utils/`: Browser utility functions:
  - `audio.ts`: `soundSynth` zero-asset Web Audio API synthesizer for tactile session sounds.
  - `format.ts`, `errors.ts`, `timerSessions.ts`: formatting helpers, `errorMessage`, and combo/batch `localStorage` sessions with `buildBatchQueue`.
- `src/theme.ts` & `src/styles.css`: Dark MUI theme configuration and app-wide CSS custom properties.
- `src/main.tsx` & `src/App.tsx`: App mount, route definitions, dynamic ambient glow background, responsive desktop/mobile shells, and Telegram WebApp lifecycle.

## Build, Test, and Development Commands

- `npm install`: Install dependencies from `package-lock.json`.
- `npm run dev`: Start Vite dev server on `http://localhost:5173`; `/api` is proxied to `http://localhost:3000` via `vite.config.ts`.
- `npm run lint`: Run ESLint (`eslint.config.js`, every rule an error, `--max-warnings 0`). No `eslint-disable`, `@ts-ignore` or `@ts-expect-error`.
- `npm run test`: Run the Vitest unit tests (`vitest run`).
- `npm run build`: Run TypeScript project checks (`tsc -b`), then build production assets with Vite. **Lint, test and build must all pass before submitting changes.**
- `npm run preview`: Serve the production build locally on port `5173`.

Set `VITE_API_BASE_URL` when the API is not same-origin, for example `VITE_API_BASE_URL=http://localhost:3000 npm run dev`.

## Architecture & Subsystem Conventions

- **Centralized API**: All network interaction belongs in `src/api/client.ts`. Never inline raw `fetch()` or `WebSocket` instances in pages or components.
- **Real-Time Timer Sync**: Live running-task state is managed via `useTimerSync.ts` over WebSocket (`/api/v1/timer/ws`). Do not poll `/api/v1/timer/run/list` in intervals. Visual smoothness is maintained via a 1s local tick in `TaskTimerItem`.
- **Session Chains & Storage**: Client-side multi-task chains (`tracker_evening_combo_session`, `tracker_batch_session`) persist to `localStorage`.
- **Debt & Day Closed**: `DebtCard` reads `GET /api/v1/debt` and refetches on the window event `debt-updated`, which `useTimerSync` dispatches after every `TASK_STOPPED`. The `DAY_CLOSED` WebSocket event is re-dispatched as `day-closed` and shown by the app-level `DayClosedToast`.
- **Linear Warm-Up Ramp**: Warm-Up Ladder 2.0 (`/api/v1/ramp/*`) synchronizes across components using the custom event `ramp-updated` on `window`.
- **Telegram Mini App**: Code interacting with Telegram must guard on `window.Telegram?.WebApp` to ensure compatibility with standalone desktop browsers.

## Coding Style & Naming Conventions

- TypeScript with `strict` mode enabled.
- Two-space indentation, single quotes, no semicolons.
- React function components; PascalCase for component/page filenames (`Dashboard.tsx`, `RampBadge.tsx`).
- camelCase for functions, variables, and API methods.
- Styling: Use MUI `sx` props referencing theme tokens or `DESIGN_TOKENS` / `ROLE_THEMES`. Avoid introducing new CSS files.
- Keep API DTO interfaces in `src/api/client.ts` unless they warrant a dedicated module.

## Testing Guidelines

Unit tests cover the pure helpers with Vitest, colocated as `*.test.ts` (`src/utils/format.test.ts`, `src/utils/errors.test.ts`, `src/utils/timerSessions.test.ts`, `src/pages/timer/planning.test.ts`, `src/pages/dashboard/analytics.test.ts`, `src/components/todayProgress/progress.test.ts`). They run in the node environment with `localStorage` stubbed through `vi.stubGlobal`; there is no DOM environment, and component tests (React Testing Library) are not set up. The required checks are `npm run lint`, `npm run test` and `npm run build` (`tsc -b && vite build`).

## Commit & Pull Request Guidelines

Follow Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `perf:`), for example:
- `feat: implement WebSocket-based real-time timer synchronization`
- `fix: keep the batch anchor when candidates refresh`

Keep commit messages imperative and scoped to one logical change. Pull requests should summarize changes and confirm that `npm run lint`, `npm run test` and `npm run build` succeed.
