# TASKORA Architecture

## Stack
- **Frontend:** HTML5, CSS3 (design tokens + glassmorphism), vanilla JavaScript ES modules. No framework (per project rule).
- **Backend:** Node.js 20+, Express 5, Helmet for security headers.
- **Database (Phase 2+):** PostgreSQL with Prisma ORM. Schema and migrations are not yet created.
- **Tests:** Node's built-in test runner (`node --test`), jsdom for DOM-level checks.

## Layout
```
frontend/                 Static client, served by the backend
  index.html              App shell (sidebar, topbar, views)
  assets/css/             tokens.css (design tokens), base.css, layout.css, components.css
  assets/js/              app.js (boot), i18n.js, theme.js, router.js, sidebar.js,
                          ui.js (toasts, menus, drawer), navigation.js (route config),
                          icons.js (inline SVG set), locales/fa.js, locales/en.js
  assets/images/          logo.svg
backend/src/
  app.js                  Express app factory (security headers, static files, API stub)
  server.js               Listener entry point (0.0.0.0)
  config/                 Environment-driven configuration
  controllers/ routes/ middleware/ services/ validators/ utils/   (Phase 2+)
database/                 schema.prisma, migrations/, seed/ (Phase 2+)
tests/                    unit/, integration/, security/
docs/                     Architecture and design notes
```

## Phase status
| Phase | Scope | Status |
|-------|-------|--------|
| 1 | Architecture, design system, glass components, responsive layout, navigation, Persian/English i18n, light/dark theme | **Done** |
| 2 | PostgreSQL, registration, email verification, login, sessions, password reset, authorization middleware | Not started |
| 3 | Dashboard data, task CRUD, projects, categories, tags, subtasks | Not started |
| 4 | Kanban, calendar, time tracker, Pomodoro, notifications, notes | Not started |
| 5 | Analytics (Chart.js), search, settings persistence, data import/export | Not started |
| 6 | Testing hardening, performance, deployment | Not started |

Phase 1 screens that are not yet functional show an honest "Phase N" badge and empty state. No placeholder action pretends to save data.

## Navigation
Hash routing (`#/route`). Each route maps to one `<section class="view" data-view="...">`.
Live views: `dashboard`, `settings`. The other 13 routes render a generated placeholder from `navigation.js`.
Navigation never reloads the page.

## Localization
- Default language is Persian (`fa-IR`, RTL). English (`en-US`, LTR) is the alternate.
- Keys live in `frontend/assets/js/locales/`. Both dictionaries must have identical keys (enforced by `tests/unit`).
- Elements declare translations with `data-i18n`, `data-i18n-placeholder`, `data-i18n-aria-label`, `data-i18n-title`, and `data-i18n-phase`.
- Dates use the Persian (Jalali) calendar in Persian mode. Numbers use Persian digits in Persian mode.
- The sidebar sits on the inline-start edge via flex order, so it flips automatically.

## Security posture (current)
- Strict CSP (`script-src 'self'`, no inline scripts), `frame-ancestors 'none'`, HSTS and other Helmet defaults.
- `X-Powered-By` removed. Dotfiles are never served. Unknown `/api` routes return JSON 404.
- API responses use `Cache-Control: no-store`.
- Only UI preferences (language, theme, sidebar state) are stored in `localStorage`. No credentials or tokens are stored there.
- Authentication, sessions, CSRF, rate limiting, and ownership checks are **not implemented yet** (Phase 2). Do not treat the current build as production-secure.
