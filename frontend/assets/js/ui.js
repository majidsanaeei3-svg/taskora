/** Shared UI helpers: toasts, menus/popovers, mobile drawer. */
import { iconSvg } from './icons.js';

const MOBILE_QUERY = window.matchMedia('(max-width: 900px)');
const menus = [];

export function toast(message, { type = 'success', timeout = 3200 } = {}) {
  const region = document.getElementById('toasts');
  if (!region) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.setAttribute('role', 'status');
  el.textContent = message;
  region.append(el);
  requestAnimationFrame(() => el.classList.add('is-visible'));
  setTimeout(() => {
    el.classList.remove('is-visible');
    setTimeout(() => el.remove(), 450);
  }, timeout);
}

/** Connects a trigger button with a popover panel (click toggle, Esc, outside click). */
export function registerMenu(trigger, panel) {
  menus.push({ trigger, panel });
  trigger.addEventListener('click', (event) => {
    event.stopPropagation();
    const willOpen = panel.hidden;
    closeMenus(panel);
    panel.hidden = !willOpen;
    trigger.setAttribute('aria-expanded', String(willOpen));
    if (willOpen) panel.querySelector('a, button, input')?.focus();
  });
}

export function closeMenus(except = null) {
  for (const { trigger, panel } of menus) {
    if (panel !== except && !panel.hidden) {
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    }
  }
}

export function setIcon(el, name) {
  el.dataset.icon = name;
  el.innerHTML = iconSvg(name);
}

export function isMobile() {
  return MOBILE_QUERY.matches;
}

/** A closed mobile drawer is off-screen, so it must also be removed from focus order. */
export function syncDrawerInert() {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;
  sidebar.inert = isMobile() && !sidebar.classList.contains('is-open');
}

export function openDrawer() {
  const sidebar = document.getElementById('sidebar');
  const scrim = document.getElementById('scrim');
  const menuBtn = document.getElementById('menuBtn');
  if (!sidebar || !isMobile()) return;
  sidebar.classList.add('is-open');
  sidebar.inert = false;
  scrim.classList.add('is-visible');
  menuBtn.setAttribute('aria-expanded', 'true');
  sidebar.querySelector('.nav-link')?.focus({ preventScroll: true });
}

export function closeDrawer({ returnFocus = false } = {}) {
  const sidebar = document.getElementById('sidebar');
  const scrim = document.getElementById('scrim');
  const menuBtn = document.getElementById('menuBtn');
  if (!sidebar || !sidebar.classList.contains('is-open')) return;
  sidebar.classList.remove('is-open');
  sidebar.inert = isMobile();
  scrim.classList.remove('is-visible');
  menuBtn.setAttribute('aria-expanded', 'false');
  if (returnFocus) menuBtn.focus({ preventScroll: true });
}

export function isDrawerOpen() {
  return document.getElementById('sidebar')?.classList.contains('is-open') ?? false;
}

export function bindGlobalDismissal() {
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.menu-wrap')) closeMenus();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenus();
      if (isDrawerOpen()) closeDrawer({ returnFocus: true });
    }
  });
  MOBILE_QUERY.addEventListener('change', () => {
    if (!isMobile()) closeDrawer();
    syncDrawerInert();
  });
  syncDrawerInert();
}
