# TASKORA Design System (Phase 1)

All values are defined once in `frontend/assets/css/tokens.css`. Components reference tokens and never hard-code colours.

## Colour
| Token | Value | Use |
|-------|-------|-----|
| `--navy` | `#080F25` | Dark background base |
| `--deep-blue` | `#101B3D` | Elevated dark surfaces |
| `--surface` | `#142344` | Surface reference |
| `--electric-blue` | `#2563EB` | Primary action gradient start |
| `--neon-blue` | `#38BDF8` | Active indicator, focus ring, icon accent |
| `--purple` | `#8B5CF6` | Gradient end, ambient light |
| `--success` / `--warning` / `--danger` | `#22C55E` / `#F59E0B` / `#EF4444` | Status |
| `--muted` | `#94A3B8` | Secondary text |

Semantic tokens (`--bg`, `--text`, `--glass-bg`, `--glass-border`, `--field-bg`, ...) switch between dark (default) and `[data-theme="light"]`.

## Typography
- Persian: Vazirmatn. English: Inter. Both load from Google Fonts with system fallbacks.
- Headings are 700 weight with tight tracking. Body is 15px at 1.65 line height.
- Numbers and times use `font-variant-numeric: tabular-nums`.

## Spacing, radius, elevation, motion
- Spacing: 4px base scale (`--space-1` … `--space-12`).
- Radius: `--radius-xs` 8, `--radius-sm` 12, `--radius-md` 16, `--radius-lg` 24, pill.
- Elevation: `--shadow-1` … `--shadow-3`, plus inset highlight for glass edges.
- Motion: `--ease-out`, durations 150/250/400ms. `prefers-reduced-motion` disables animation.

## Components
`glass`, `glass-solid`, `card`, `btn` (`primary`, `secondary`, `ghost`), `icon-btn`, `input`, `select`, `search-input`, `menu` + `menu-item`, `badge`, `stat-card`, `icon-chip` (tone variants), `progress`, `empty-state`, `toast`.

Every interactive component has hover, focus-visible, active, and disabled styling.

## Responsive breakpoints
- ≤ 1100px: dashboard grids collapse to one column.
- ≤ 900px: sidebar becomes a drawer with a scrim. Hamburger button appears.
- ≤ 640px: two-column stats, icon-only quick create, compact toasts.
