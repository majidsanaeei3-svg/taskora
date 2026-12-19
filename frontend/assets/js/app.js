/**
 * TASKORA frontend bootstrap (Phase 1: shell, design system, navigation, i18n, theme).
 * Business data is loaded from the backend in later phases; until then the
 * dashboard reflects an honest empty state.
 */
import { initI18n, applyTranslations, t, translateFor, formatNumber, formatDate, formatTime, setLanguage, getLang, isSupportedLang } from './i18n.js';
import { initTheme, setThemePreference, getThemePreference, resolveTheme } from './theme.js';
import { buildSidebar, moveIndicator } from './sidebar.js';
import { renderPlaceholders, initRouter, updateDocumentTitle, parseRoute } from './router.js';
import { hydrateIcons } from './icons.js';
import { ALL_ROUTES } from './navigation.js';
import { registerMenu, toast, setIcon, openDrawer, closeDrawer, closeMenus, bindGlobalDismissal, isDrawerOpen } from './ui.js';

const SIDEBAR_KEY = 'taskora.sidebarCollapsed';

/* Task statistics. No task data source exists until Phase 3, so every value is zero. */
const STATS = { total: 0, completed: 0, pending: 0, inProgress: 0, overdue: 0, upcoming: 0 };

function renderStats() {
  for (const [key, value] of Object.entries(STATS)) {
    const el = document.querySelector(`[data-stat="${key}"]`);
    if (el) el.textContent = formatNumber(value);
  }
  const pct = STATS.total > 0 ? Math.round((STATS.completed / STATS.total) * 100) : 0;
  const bar = document.getElementById('completionBar');
  const pctEl = document.getElementById('completionPct');
  if (bar) bar.style.width = `${pct}%`;
  if (pctEl) pctEl.textContent = formatNumber(pct) + '%';
}

function greetingKey(hour) {
  if (hour < 5) return 'greeting.night';
  if (hour < 12) return 'greeting.morning';
  if (hour < 17) return 'greeting.afternoon';
  if (hour < 21) return 'greeting.evening';
  return 'greeting.night';
}

function renderClock() {
  const now = new Date();
  const greeting = document.getElementById('greeting');
  const dateEl = document.getElementById('clockDate');
  const timeEl = document.getElementById('clockTime');
  if (greeting) greeting.textContent = t(greetingKey(now.getHours()));
  if (dateEl) dateEl.textContent = formatDate(now, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  if (timeEl) timeEl.textContent = formatTime(now);
}

function bindSidebar() {
  const shell = document.getElementById('appShell');
  const toggle = document.getElementById('sidebarToggle');
  const menuBtn = document.getElementById('menuBtn');
  const scrim = document.getElementById('scrim');
  const nav = document.getElementById('sidebarNav');

  const syncToggle = (collapsed) => {
    shell.classList.toggle('is-collapsed', collapsed);
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.dataset.i18nAriaLabel = collapsed ? 'nav.expand' : 'nav.collapse';
    toggle.setAttribute('aria-label', t(toggle.dataset.i18nAriaLabel));
  };
  syncToggle(localStorage.getItem(SIDEBAR_KEY) === '1');

  toggle.addEventListener('click', () => {
    const next = !shell.classList.contains('is-collapsed');
    syncToggle(next);
    try {
      localStorage.setItem(SIDEBAR_KEY, next ? '1' : '0');
    } catch {
      /* session-only */
    }
    requestAnimationFrame(() => moveIndicator(parseRoute()));
  });

  menuBtn.addEventListener('click', () => (isDrawerOpen() ? closeDrawer({ returnFocus: true }) : openDrawer()));
  scrim.addEventListener('click', () => closeDrawer({ returnFocus: true }));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('.nav-link')) closeMenus();
  });
}

function bindTopbar() {
  registerMenu(document.getElementById('quickCreateBtn'), document.getElementById('quickMenu'));
  registerMenu(document.getElementById('notifBtn'), document.getElementById('notifPanel'));

  const langBtn = document.getElementById('langBtn');
  langBtn.addEventListener('click', () => {
    const next = getLang() === 'fa' ? 'en' : 'fa';
    setLanguage(next);
    toast(t('toast.language', { lang: t(`lang.${next}`) }));
  });

  const themeBtn = document.getElementById('themeBtn');
  themeBtn.addEventListener('click', () => {
    setThemePreference(resolveTheme() === 'dark' ? 'light' : 'dark');
    toast(t('toast.theme'));
  });
}

function syncThemeIcon() {
  setIcon(document.getElementById('themeIcon'), resolveTheme() === 'dark' ? 'moon' : 'sun2');
}

function bindSettings() {
  const langSelect = document.getElementById('langSelect');
  const themeSelect = document.getElementById('themeSelect');

  langSelect.value = getLang();
  themeSelect.value = getThemePreference();

  langSelect.addEventListener('change', () => {
    if (!isSupportedLang(langSelect.value)) return;
    setLanguage(langSelect.value);
    toast(t('toast.language', { lang: t(`lang.${langSelect.value}`) }));
  });

  themeSelect.addEventListener('change', () => {
    setThemePreference(themeSelect.value);
    toast(t('toast.theme'));
  });
}

function bindSearch() {
  const input = document.getElementById('globalSearch');
  const results = document.getElementById('searchResults');

  const render = () => {
    const query = input.value.trim().toLowerCase();
    results.replaceChildren();
    if (!query) {
      results.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      return;
    }
    // Match across both languages and the route slug, so 'kanban' finds the board in either UI language.
    const matches = ALL_ROUTES.filter((item) => {
      const haystack = ['fa', 'en']
        .flatMap((lang) => [translateFor(lang, `nav.${item.id}`), translateFor(lang, `view.${item.id}.desc`)])
        .concat(item.id)
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
    if (matches.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.dataset.i18n = 'search.empty';
      results.append(empty);
      applyTranslations(results);
    } else {
      for (const item of matches) {
        const link = document.createElement('a');
        link.className = 'search-result';
        link.href = `#/${item.id}`;
        link.addEventListener('click', () => {
          input.value = '';
          render();
        });
        const icon = document.createElement('span');
        icon.dataset.icon = item.icon;
        const label = document.createElement('span');
        label.dataset.i18n = `nav.${item.id}`;
        link.append(icon, label);
        if (!item.live) {
          const phase = document.createElement('small');
          phase.dataset.i18nPhase = String(item.phase);
          link.append(phase);
        }
        results.append(link);
      }
      hydrateIcons(results);
      applyTranslations(results);
    }
    results.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  };

  input.addEventListener('input', render);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      const first = results.querySelector('a');
      if (first) {
        window.location.hash = first.getAttribute('href');
        input.value = '';
        render();
        input.blur();
      }
    }
    if (event.key === 'Escape') {
      input.value = '';
      render();
      input.blur();
    }
    if (event.key === 'ArrowDown') {
      const first = results.querySelector('a');
      if (first) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('#searchWrap')) {
      results.hidden = true;
      input.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', (event) => {
    const typing = /^(input|textarea|select)$/i.test(event.target.tagName) || event.target.isContentEditable;
    if (event.key === '/' && !typing) {
      event.preventDefault();
      input.focus();
    }
  });
}

function boot() {
  initTheme();
  initI18n();
  bindGlobalDismissal();

  buildSidebar(document.getElementById('sidebarNav'));
  renderPlaceholders(document.getElementById('viewRoot'));
  hydrateIcons(document);
  applyTranslations(document);

  bindSidebar();
  bindTopbar();
  bindSettings();
  bindSearch();
  renderStats();
  renderClock();
  setInterval(renderClock, 30_000);
  initRouter();
  syncThemeIcon();

  document.addEventListener('taskora:langchange', () => {
    renderClock();
    renderStats();
    syncThemeIcon();
    document.getElementById('langSelect').value = getLang();
    updateDocumentTitle();
    requestAnimationFrame(() => moveIndicator(parseRoute()));
  });
  document.addEventListener('taskora:themechange', () => {
    syncThemeIcon();
    document.getElementById('themeSelect').value = getThemePreference();
  });
}

boot();
