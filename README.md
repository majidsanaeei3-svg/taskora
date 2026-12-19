# TASKORA

A premium, secure task management platform. Persian (RTL, default) and English (LTR).

**Current status: Phase 1 complete** (architecture, design system, responsive glass UI, navigation, i18n, theme).
Authentication, database, and task data arrive in Phases 2 and 3. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Requirements
- Node.js 20.11 or newer
- npm 10 or newer

## Setup
```bash
git clone https://github.com/majidsanaeei3-svg/taskora.git
cd taskora
npm install
cp .env.example .env        # optional for Phase 1; fill in real values in later phases
npm start                   # http://localhost:3000
```

For development with auto-restart: `npm run dev`.

## Scripts
| Command | Purpose |
|---------|---------|
| `npm start` | Run the server (serves the frontend and `/api/health`) |
| `npm run dev` | Same as start, restarts on backend changes |
| `npm test` | Unit, integration, DOM, and security tests |

## Features in Phase 1
- Floating glass sidebar with grouped navigation, animated active indicator, collapsible on desktop, drawer on mobile
- Topbar with global search (both languages), quick-create menu, notifications panel, language switch, theme switch, profile link
- Dashboard with stat cards, completion rate, and honest empty states
- Settings for language (Persian and English, instant, no reload) and theme (system, dark, light)
- Placeholder screens for all 15 navigation routes, each labelled with its delivery phase
- Persian Jalali calendar and Persian digits in Persian mode

## Project structure
```
frontend/   Static client (HTML, CSS, vanilla JS ES modules)
backend/    Express app and server
database/   Prisma schema, migrations, seeds (Phase 2+)
tests/      unit, integration, security
docs/       Architecture and design system
```

## Configuration
All settings come from environment variables. See `.env.example`. Never commit `.env` or any secret.

## Security notes
The current build serves static files with a strict Content-Security-Policy and security headers.
Authentication, sessions, CSRF protection, rate limiting, and per-user data access are not implemented yet and are required before any production deployment.

## Licence
Private project. All rights reserved.
