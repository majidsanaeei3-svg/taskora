/**
 * Navigation configuration (pure data, no DOM).
 * live: true  -> fully implemented in the current phase.
 * live: false -> placeholder screen with an honest "planned for phase N" badge.
 */
export const NAVIGATION = [
  {
    id: 'workspace',
    items: [
      { id: 'dashboard', icon: 'layout-dashboard', phase: 1, live: true },
      { id: 'my-tasks', icon: 'list-checks', phase: 3, live: false },
      { id: 'inbox', icon: 'inbox', phase: 3, live: false },
      { id: 'today', icon: 'sun', phase: 3, live: false },
      { id: 'upcoming', icon: 'calendar-days', phase: 3, live: false },
    ],
  },
  {
    id: 'planning',
    items: [
      { id: 'calendar', icon: 'calendar', phase: 4, live: false },
      { id: 'projects', icon: 'folder', phase: 3, live: false },
      { id: 'kanban', icon: 'kanban', phase: 4, live: false },
    ],
  },
  {
    id: 'focus',
    items: [
      { id: 'focus', icon: 'timer', phase: 4, live: false },
      { id: 'time-tracker', icon: 'clock', phase: 4, live: false },
      { id: 'analytics', icon: 'bar-chart', phase: 5, live: false },
      { id: 'notes', icon: 'notebook', phase: 4, live: false },
    ],
  },
  {
    id: 'library',
    items: [
      { id: 'archive', icon: 'archive', phase: 3, live: false },
      { id: 'trash', icon: 'trash', phase: 3, live: false },
    ],
  },
  {
    id: 'system',
    items: [{ id: 'settings', icon: 'settings', phase: 1, live: true }],
  },
];

export const ALL_ROUTES = NAVIGATION.flatMap((group) => group.items);
