/**
 * Hash-based client router (#/route). Each route maps to a <section class="view">.
 * Unknown routes fall back to the dashboard. Navigation never reloads the page.
 */
import { ALL_ROUTES } from './navigation.js';
import { applyTranslations, t } from './i18n.js';
import { hydrateIcons } from './icons.js';
import { markActive } from './sidebar.js';
import { closeDrawer } from './ui.js';

export const DEFAULT_ROUTE = 'dashboard';
const ROUTE_IDS = new Set(ALL_ROUTES.map((item) => item.id));

export function parseRoute(hash = window.location.hash) {
  const id = hash.replace(/^#\/?/, '').split('?')[0];
  return ROUTE_IDS.has(id) ? id : DEFAULT_ROUTE;
}

/** Creates a placeholder screen for every route that is not yet live. */
export function renderPlaceholders(container) {
  for (const item of ALL_ROUTES) {
    if (item.live) continue;
    const section = document.createElement('section');
    section.className = 'view';
    section.dataset.view = item.id;
    section.hidden = true;
    section.setAttribute('aria-labelledby', `title-${item.id}`);
    section.innerHTML = `
      <header class="view-header">
        <div class="view-title">
          <span class="view-icon glass" data-icon="${item.icon}"></span>
          <div class="stack-sm">
            <h1 id="title-${item.id}" data-i18n="nav.${item.id}"></h1>
            <p class="muted" data-i18n="view.${item.id}.desc"></p>
          </div>
        </div>
        <span class="badge" data-i18n-phase="${item.phase}"></span>
      </header>
      <div class="card empty-state">
        <span class="empty-art" data-icon="sparkles"></span>
        <h2 data-i18n="empty.title"></h2>
        <p data-i18n="empty.desc"></p>
        <a class="btn btn-secondary" href="#/dashboard">
          <span data-i18n="empty.back"></span>
        </a>
      </div>`;
    container.append(section);
  }
  hydrateIcons(container);
  applyTranslations(container);
}

export function updateDocumentTitle() {
  const route = parseRoute();
  document.title = `${t(`nav.${route}`)} · TASKORA`;
}

export function showRoute() {
  const route = parseRoute();
  document.querySelectorAll('.view').forEach((section) => {
    section.hidden = section.dataset.view !== route;
  });
  markActive(route);
  updateDocumentTitle();
  closeDrawer();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function initRouter() {
  window.addEventListener('hashchange', showRoute);
  if (!window.location.hash) {
    history.replaceState(null, '', `#/${DEFAULT_ROUTE}`);
  }
  showRoute();
}
