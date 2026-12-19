/**
 * Theme preference: 'system' | 'dark' | 'light'.
 * Only the UI preference is stored (localStorage). No auth data is stored here.
 */
const STORAGE_KEY = 'taskora.theme';
const MODES = ['system', 'dark', 'light'];
const systemQuery = window.matchMedia('(prefers-color-scheme: light)');

let preference = 'system';

export function getThemePreference() {
  return preference;
}

export function resolveTheme(pref = preference) {
  if (pref === 'system') return systemQuery.matches ? 'light' : 'dark';
  return pref;
}

function applyTheme() {
  document.documentElement.dataset.theme = resolveTheme();
  document.documentElement.dataset.themePreference = preference;
}

export function setThemePreference(pref) {
  if (!MODES.includes(pref)) return;
  preference = pref;
  try {
    localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    /* session-only preference */
  }
  applyTheme();
  document.dispatchEvent(
    new CustomEvent('taskora:themechange', { detail: { theme: resolveTheme(), preference } }),
  );
}

export function initTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (MODES.includes(stored)) preference = stored;
  } catch {
    /* ignore */
  }
  systemQuery.addEventListener('change', () => {
    if (preference === 'system') {
      applyTheme();
      document.dispatchEvent(
        new CustomEvent('taskora:themechange', { detail: { theme: resolveTheme(), preference } }),
      );
    }
  });
  applyTheme();
}
