# AGENTS.md

## Project goal
Refactor the typing competition system to a Flask + Vue + SQLite app without changing behavior. Preserve the keyboard hint logic and reuse the existing SQLite database file.

## Architecture snapshot
- Flask app lives in `server/` with routes that mirror the legacy endpoints.
- Vue frontend lives in `web/` and is served from `web/dist` in production.
- Shared config: `server/constants.py` (classes, key pools, admin password, defaults).
- SQLite access: `server/db.py` using `sqlite3` and `data/scores.db`.
- Static assets: `web/public/` (keep existing CSS/JS behavior).

## Hard requirements (do not break)
- Database schema must remain unchanged. Keep the `scores` and `settings` tables and their columns.
- Continue using `data/scores.db` as the primary database file.
- Preserve the keyboard hint UI and all DOM IDs referenced by `web/public/js/game.js`:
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
- If you change HTML markup, re-check that `web/public/js/game.js`, `web/public/js/admin.js`, and `web/public/js/rank.js` still find their target IDs.
- If you add new pages or APIs, keep them consistent with the existing naming and response patterns.

## Useful commands
- Install deps: `python -m venv .venv && source .venv/bin/activate && pip install -r server/requirements.txt`
- Dev server (API): `cd server && python app.py`
- Dev server (Vite): `cd web && npm install && npm run dev`
- Dev server (one command): `./scripts/dev.sh`
- Production build: `cd server && python app.py` (uses `web/dist`)
- Rebuild frontend (optional): `cd web && npm install && npm run build`
