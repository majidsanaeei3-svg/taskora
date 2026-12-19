/**
 * DOM-level smoke test: loads the real index.html into jsdom and boots the
 * actual frontend modules (i18n, theme, router, sidebar, settings, search).
 */
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const here = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.resolve(here, '../../frontend/index.html'), 'utf8');

const dom = new JSDOM(html, { url: 'http://localhost:3000/', pretendToBeVisual: true });
const { window } = dom;
const { document } = window;

// Browser APIs jsdom does not provide.
window.matchMedia = (query) => ({
  matches: false,
  media: query,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
});
window.scrollTo = () => {};

Object.assign(globalThis, {
  window,
  document,
  localStorage: window.localStorage,
  history: window.history,
  location: window.location,
  CustomEvent: window.CustomEvent,
  requestAnimationFrame: (cb) => setTimeout(cb, 0),
});

// Timers created by the app must not keep the test process alive.
const realSetInterval = globalThis.setInterval;
const realSetTimeout = globalThis.setTimeout;
globalThis.setInterval = (...args) => realSetInterval(...args).unref();
globalThis.setTimeout = (...args) => realSetTimeout(...args).unref();

after(() => window.close());

const { getLang, setLanguage, t } = await import('../../frontend/assets/js/i18n.js');
const { setThemePreference, resolveTheme } = await import('../../frontend/assets/js/theme.js');
await import('../../frontend/assets/js/app.js');

test('boot renders the sidebar with every navigation route', () => {
  const links = document.querySelectorAll('#sidebarNav .nav-link');
  assert.equal(links.length, 15);
  for (const link of links) {
    assert.ok(link.textContent.trim().length > 0, 'nav link without label');
  }
});

test('default language is Persian with RTL direction', () => {
  assert.equal(getLang(), 'fa');
  assert.equal(document.documentElement.lang, 'fa-IR');
  assert.equal(document.documentElement.dir, 'rtl');
  assert.equal(document.querySelector('[data-i18n="nav.dashboard"]').textContent, 'داشبورد');
});

test('dashboard is the default visible view with zero stats', () => {
  assert.equal(document.querySelector('[data-view="dashboard"]').hidden, false);
  assert.equal(document.querySelector('[data-view="settings"]').hidden, true);
  assert.equal(document.querySelector('[data-stat="total"]').textContent, '۰');
});

test('hash navigation shows the matching view and marks the active link', () => {
  window.location.hash = '#/my-tasks';
  window.dispatchEvent(new window.HashChangeEvent('hashchange'));
  assert.equal(document.querySelector('[data-view="my-tasks"]').hidden, false);
  assert.equal(document.querySelector('[data-view="dashboard"]').hidden, true);
  assert.equal(document.querySelector('.nav-link[aria-current="page"]').dataset.route, 'my-tasks');
});

test('unknown routes fall back to the dashboard', () => {
  window.location.hash = '#/does-not-exist';
  window.dispatchEvent(new window.HashChangeEvent('hashchange'));
  assert.equal(document.querySelector('[data-view="dashboard"]').hidden, false);
});

test('placeholder screens carry an honest phase badge', () => {
  const badge = document.querySelector('[data-view="kanban"] .badge');
  assert.equal(badge.textContent, 'فاز ۴');
});

test('switching to English updates direction and labels without reload', () => {
  setLanguage('en');
  assert.equal(document.documentElement.dir, 'ltr');
  assert.equal(document.documentElement.lang, 'en-US');
  assert.equal(document.querySelector('[data-i18n="nav.dashboard"]').textContent, 'Dashboard');
  assert.equal(t('nav.kanban'), 'Kanban Board');
  setLanguage('fa');
});

test('theme preference toggles the data-theme attribute', () => {
  setThemePreference('light');
  assert.equal(document.documentElement.dataset.theme, 'light');
  setThemePreference('dark');
  assert.equal(document.documentElement.dataset.theme, 'dark');
  assert.equal(resolveTheme('dark'), 'dark');
});

test('settings language select drives the language', () => {
  window.location.hash = '#/settings';
  window.dispatchEvent(new window.HashChangeEvent('hashchange'));
  const select = document.getElementById('langSelect');
  select.value = 'en';
  select.dispatchEvent(new window.Event('change'));
  assert.equal(document.documentElement.dir, 'ltr');
  select.value = 'fa';
  select.dispatchEvent(new window.Event('change'));
  assert.equal(document.documentElement.dir, 'rtl');
});

test('global search finds routes and shows an empty message when nothing matches', () => {
  const input = document.getElementById('globalSearch');
  const results = document.getElementById('searchResults');
  input.value = 'kanban';
  input.dispatchEvent(new window.Event('input'));
  assert.equal(results.hidden, false);
  assert.equal(results.querySelectorAll('.search-result').length, 1);

  input.value = 'zzqqxx';
  input.dispatchEvent(new window.Event('input'));
  assert.ok(results.querySelector('.search-empty'));
});

test('quick-create menu opens and closes with the trigger and Escape', () => {
  const btn = document.getElementById('quickCreateBtn');
  const menu = document.getElementById('quickMenu');
  btn.click();
  assert.equal(menu.hidden, false);
  assert.equal(btn.getAttribute('aria-expanded'), 'true');
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(menu.hidden, true);
});

test('sidebar collapse toggles the layout class and persists the choice', () => {
  const shell = document.getElementById('appShell');
  document.getElementById('sidebarToggle').click();
  assert.equal(shell.classList.contains('is-collapsed'), true);
  assert.equal(window.localStorage.getItem('taskora.sidebarCollapsed'), '1');
  document.getElementById('sidebarToggle').click();
  assert.equal(shell.classList.contains('is-collapsed'), false);
});

test('clicking a search result navigates, clears the input, and closes the dropdown', () => {
  const input = document.getElementById('globalSearch');
  const results = document.getElementById('searchResults');
  input.value = 'notes';
  input.dispatchEvent(new window.Event('input'));
  const link = results.querySelector('.search-result');
  assert.ok(link, 'expected a result');
  link.click();
  assert.equal(input.value, '');
  assert.equal(results.hidden, true);
});

test('hero card keeps its own gradient background class', () => {
  assert.ok(document.querySelector('.hero.glass'));
});
