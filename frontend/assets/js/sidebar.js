import { NAVIGATION } from './navigation.js';
import { hydrateIcons } from './icons.js';
import { applyTranslations } from './i18n.js';

/** Builds the grouped sidebar navigation from the navigation config. */
export function buildSidebar(nav) {
  const fragment = document.createDocumentFragment();

  const indicator = document.createElement('span');
  indicator.className = 'nav-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  fragment.append(indicator);

  for (const group of NAVIGATION) {
    const section = document.createElement('div');
    section.className = 'nav-group';

    const label = document.createElement('p');
    label.className = 'nav-group-label';
    label.dataset.i18n = `nav.group.${group.id}`;
    section.append(label);

    const list = document.createElement('ul');
    list.className = 'nav-list';

    for (const item of group.items) {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'nav-link';
      link.href = `#/${item.id}`;
      link.dataset.route = item.id;

      const icon = document.createElement('span');
      icon.className = 'nav-icon';
      icon.dataset.icon = item.icon;

      const text = document.createElement('span');
      text.className = 'nav-label';
      text.dataset.i18n = `nav.${item.id}`;

      link.append(icon, text);
      if (!item.live) {
        const phase = document.createElement('span');
        phase.className = 'nav-phase';
        phase.dataset.i18nPhase = String(item.phase);
        link.append(phase);
      }
      li.append(link);
      list.append(li);
    }

    section.append(list);
    fragment.append(section);
  }

  nav.replaceChildren(fragment);
  hydrateIcons(nav);
  applyTranslations(nav);
}

/** Marks the active link and animates the indicator to it. */
export function markActive(route) {
  const nav = document.getElementById('sidebarNav');
  if (!nav) return;
  nav.querySelectorAll('.nav-link').forEach((link) => {
    if (link.dataset.route === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  moveIndicator(route);
}

export function moveIndicator(route) {
  const nav = document.getElementById('sidebarNav');
  if (!nav) return;
  const link = nav.querySelector(`.nav-link[data-route="${route}"]`);
  const indicator = nav.querySelector('.nav-indicator');
  if (!link || !indicator) return;
  indicator.style.transform = `translateY(${link.offsetTop}px)`;
  indicator.style.height = `${link.offsetHeight}px`;
  indicator.style.opacity = '1';
}
