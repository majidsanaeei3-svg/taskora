/**
 * Localization: Persian (fa, default, RTL) and English (en, LTR).
 * Switching language updates <html lang/dir> and every [data-i18n] node in place,
 * so no page reload is needed.
 */
import fa from './locales/fa.js';
import en from './locales/en.js';

const DICTIONARIES = { fa, en };
const LOCALE_TAGS = { fa: 'fa-IR', en: 'en-US' };
const STORAGE_KEY = 'taskora.lang';
export const DEFAULT_LANG = 'fa';

let current = DEFAULT_LANG;

export function getLang() {
  return current;
}

export function isSupportedLang(lang) {
  return Object.prototype.hasOwnProperty.call(DICTIONARIES, lang);
}

/** Translates a key in a specific language (used for cross-language search). */
export function translateFor(lang, key, params = {}) {
  const dict = DICTIONARIES[lang] ?? DICTIONARIES[DEFAULT_LANG];
  const raw = dict[key] ?? DICTIONARIES[DEFAULT_LANG][key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
  );
}

export function t(key, params = {}) {
  return translateFor(current, key, params);
}

export function formatNumber(value) {
  return new Intl.NumberFormat(LOCALE_TAGS[current]).format(value);
}

/** Persian uses the Jalali (Persian) calendar; English uses Gregorian. */
export function formatDate(date, options = { dateStyle: 'full' }) {
  const tag = current === 'fa' ? 'fa-IR-u-ca-persian' : 'en-US';
  return new Intl.DateTimeFormat(tag, options).format(date);
}

export function formatTime(date) {
  return new Intl.DateTimeFormat(LOCALE_TAGS[current], {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/** Applies translations to every element carrying an i18n data attribute. */
export function applyTranslations(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
  });
  root.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.setAttribute('title', t(el.dataset.i18nTitle));
  });
  root.querySelectorAll('[data-i18n-phase]').forEach((el) => {
    el.textContent = t('badge.phase', { n: formatNumber(el.dataset.i18nPhase) });
  });
}

export function setLanguage(lang, { persist = true } = {}) {
  if (!isSupportedLang(lang)) return;
  current = lang;
  const html = document.documentElement;
  html.lang = LOCALE_TAGS[lang];
  html.dir = lang === 'fa' ? 'rtl' : 'ltr';
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* storage unavailable (private mode); preference is session-only */
    }
  }
  applyTranslations();
  document.dispatchEvent(new CustomEvent('taskora:langchange', { detail: { lang } }));
}

export function initI18n() {
  let stored = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    stored = null;
  }
  setLanguage(isSupportedLang(stored) ? stored : DEFAULT_LANG, { persist: false });
}
