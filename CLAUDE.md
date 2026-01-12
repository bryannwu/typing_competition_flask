# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A typing competition system for 3rd grade elementary school students (三年级打字比赛系统). Students practice typing home row keys (ASDFGHJKL) with visual keyboard highlighting feedback.

Built with **Next.js 14** (App Router) and **Bun** runtime.

## Commands

```bash
# Install dependencies
bun install

# Run development server
bun run dev  # Default: http://localhost:3000

# Build for production
bun run build

# Start production server
bun run start
```

Database (`data/scores.db`) is auto-initialized on first run.

## Architecture

### Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Runtime**: Bun
- **Database**: SQLite via better-sqlite3
- **UI**: React Server Components + Client-side JavaScript

### Backend (Next.js API Routes)
Server-side routes in `app/` directory:
- **Pages**:
  - `/` (app/page.js) - Login/home page
  - `/play` (app/play/page.js) - Game interface with authentication
  - `/rank/[class_name]` (app/rank/[class_name]/page.js) - Leaderboard view
  - `/admin` (app/admin/page.js) - Admin panel with authentication
  - `/admin/login` (app/admin/login/page.js) - Admin login

- **API Routes** (app/api/):
  - `/api/question` - GET: Returns random characters (80% home row, 20% other)
  - `/api/submit` - POST: Submit score with authentication check
  - `/api/rank/[class_name]` - GET: Fetch class leaderboard
  - `/api/settings` - GET/POST: Manage system settings (char_count)
  - `/api/verify-admin` - POST: Verify admin password
  - `/api/admin-login` - POST: Admin login, sets admin_verified cookie
  - `/api/clear-class` - POST: Clear class data (requires admin password)
  - `/api/export/[class_name]` - GET: Export class data as CSV
  - `/login` - POST: Student login, sets class_name and student_name cookies
  - `/logout` - GET: Clear session cookies

- **Authentication**:
  - **Students**: Cookie-based (class_name, student_name) - checked in play/page.js
  - **Admin**: Cookie-based (admin_verified) - set via /api/admin-login, checked in admin/page.js
  - All cookies use httpOnly, sameSite: 'lax' for security

- **Database** (lib/db.js):
  - SQLite with `scores` and `settings` tables
  - Auto-initialization and schema migration
  - better-sqlite3 configured as external package in next.config.js

### Frontend

#### Pages & Components (React Server Components)
- Server-side rendering with Next.js App Router
- Pages inject configuration via `<Script>` tags (window.CLASS_NAME, window.STUDENT_NAME, etc.)
- Client-side JavaScript files in `public/js/` handle interactivity

#### Client-side JavaScript (`public/js/`)
- **game.js**: Core game logic - keyboard rendering, key highlighting, input handling, timer, score submission, leaderboard polling (10s interval)
- **admin.js**: Admin panel functionality - stats loading, class selection, data operations
- **admin-login.js**: Admin login form handling
- **login.js**: Student login form handling
- **rank.js**: Leaderboard display and polling

#### Styling (`public/css/style.css`)
- "Keyboard Arcade" theme with playful candy colors (coral, teal, yellow)
- 3D keyboard effects with shadows and gradients
- Fredoka One & Nunito fonts for playful typography
- Responsive design for various screen sizes

### Key DOM Dependencies (game.js)
The game.js relies on specific element IDs that must be preserved:
- `#keyboard`, `#practiceText`, `#hintKey` - game display
- `#progressBar`, `#progressText` - progress tracking
- `#correctCount`, `#wrongCount`, `#accuracy` - statistics
- `#resultModal`, `#resultTime`, `#resultInfo` - completion modal
- `#leaderboardContent`, `#totalPlayers` - sidebar leaderboard

### Data Flow
1. Student login → `/login` sets cookies (class_name, student_name)
2. Access `/play` → Server checks cookies, redirects if missing
3. Game loads → `/api/question` returns random characters
4. User types → game.js tracks correct/wrong, updates UI in real-time
5. Completion → `/api/submit` with time and accuracy (authenticated)
6. Backend calculates rank, updates best_time if improved
7. Leaderboard auto-refreshes every 10 seconds

### Admin Flow
1. Access `/admin` → Server checks admin_verified cookie, redirects to `/admin/login` if missing
2. Login → `/api/admin-login` verifies password, sets admin_verified cookie
3. Admin panel loads stats from all classes via `/api/rank/[class]`
4. Operations (settings, clear data) require password re-verification

## Configuration (lib/constants.js)

- `CLASSES`: Array of class names (三1班 through 三6班)
- `ADMIN_PASSWORD`: Environment variable `ADMIN_PASSWORD` or default '9876'
- `PRACTICE_KEYS`: 'ASDFGHJKL' (home row)
- `OTHER_KEYS`: 'QWERTYUIOPZXCVBNM' (non-home row)
- `CHAR_COUNT`: Default 50, configurable via admin panel (10-200)

## Security Notes

- All authentication uses httpOnly cookies to prevent XSS
- Admin operations require password verification
- CSRF protection via SameSite cookie attribute
- No passwords stored in database (admin password in env/constants only)
- Rate limiting not implemented (TODO for production)

## Known Issues

- ⚠️ No rate limiting on password endpoints (vulnerable to brute force)
- ⚠️ `/api/rank/[class_name]` is public (no authentication required)
