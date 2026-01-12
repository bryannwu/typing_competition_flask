# AGENTS.md

## Project goal
Refactor the typing competition system to a Next.js app without changing behavior. Preserve the keyboard hint logic and reuse the existing SQLite database file.

## Architecture snapshot
- Next.js App Router pages live in `app/`.
- API routes live in `app/api/` and mirror the legacy Flask endpoints.
- Shared config: `lib/constants.js` (classes, key pools, admin password, defaults).
- SQLite access: `lib/db.js` using `better-sqlite3` and `data/scores.db`.
- Static assets: `public/css/style.css`, `public/js/game.js`, plus page scripts under `public/js/`.

## Hard requirements (do not break)
- Database schema must remain unchanged. Keep the `scores` and `settings` tables and their columns.
- Continue using `data/scores.db` as the primary database file.
- Preserve the keyboard hint UI and all DOM IDs referenced by `public/js/game.js`:
  - `keyboard`, `practiceText`, `hintKey`, `progressBar`, `progressText`,
    `correctCount`, `wrongCount`, `accuracy`, `timer`, `timerToggle`,
    `timerValue`, `timerHidden`, `eyeIcon`, `resultModal`, `resultTime`,
    `resultInfo`, `btnPlayAgain`, `leaderboardContent`, `totalPlayers`,
    `refreshHint`.
- Keep the same API shapes, paths, and messages (e.g., `/api/question`, `/api/submit`, `/api/rank/:class`).
- Question generation must remain 80% home-row keys and 20% other letters.
- Admin password default stays `9876` unless explicitly overridden by env.

## Development notes
- Manual testing only; do not add automated tests.
- If you change HTML markup, re-check that `public/js/game.js`, `public/js/admin.js`, and `public/js/rank.js` still find their target IDs.
- If you add new pages or APIs, keep them consistent with the existing naming and response patterns.

## Useful commands
- Install deps: `bun install`
- Dev server: `bun run dev`
- Production build: `bun run build && bun run start`
