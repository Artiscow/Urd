/**
 * What the admin shows when loaded again («Open panel»): the panel last open, no panel, or always the same panel, each pinned beside the page.
 */

/** The choices, the first the default. */
export const PANELS_PREFS = ['remember', 'reset', 'fixed'];

/** The panel «Always the same panel» opens until another is chosen. */
export const PANELS_START_DEFAULT = 'pages';

/** The stored choice, or the default for anything else. */
export function panelsPrefOf(raw) {
  return PANELS_PREFS.includes(raw) ? raw : 'remember';
}

/**
 * The panel the admin starts with, pinned beside the page.
 * A stored id that names no panel opens none, or the default panel for the chosen one.
 * @param {{pref: string|null, panels: string[], stored: string|null, start: string|null}} o
 * @returns {string|null}
 */
export function startPanel({ pref, panels, stored, start }) {
  const known = (id) => (panels.includes(id) ? id : null);
  switch (panelsPrefOf(pref)) {
    case 'reset':
      return null;
    case 'fixed':
      return known(start) ?? known(PANELS_START_DEFAULT);
    default:
      return known(stored);
  }
}
