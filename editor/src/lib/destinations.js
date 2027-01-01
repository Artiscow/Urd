/**
 * The shell's destinations on the rail: each with its drawing and its panels as word tabs, the first its default tab.
 */

export const DESTINATIONS = [
  { id: 'pages', icon: 'destPages', tabs: ['pages'] },
  { id: 'add', icon: 'destAdd', tabs: ['sections', 'blocks'] },
  { id: 'design', icon: 'destDesign', tabs: ['theme', 'nav', 'footer', 'phone'] },
  { id: 'content', icon: 'destContent', tabs: ['collections'] },
  { id: 'site', icon: 'destSite', tabs: ['site', 'legal', 'plugins', 'access'] },
];

/** The panels the rail's destinations hold, in the rail's order. */
export const DESTINATION_PANELS = DESTINATIONS.flatMap((d) => d.tabs);

/** The panels that stand in no destination, opened from elsewhere: the list of publishes and the updates. */
export const LOOSE_PANELS = ['history', 'update'];

/**
 * The destination a panel stands in.
 * @param {string|null} panel
 * @returns {string|null}
 */
export function destinationOf(panel) {
  return DESTINATIONS.find((d) => d.tabs.includes(panel))?.id ?? null;
}

/**
 * Where a panel stands, in words: its destination, and its own tab where the destination has several, as «Site › Legal».
 * @param {string} panel
 * @param {(key: string) => string} ta
 * @param {string} [at] The name of a place inside it, in its tab's place
 * @returns {string}
 */
export function placeWords(panel, ta, at = '') {
  const dest = DESTINATIONS.find((d) => d.tabs.includes(panel));
  if (!dest) return ta(`panel.${panel}`);
  return [ta(`shell.${dest.id}`), at || (dest.tabs.length > 1 ? ta(`panel.${panel}`) : '')].filter(Boolean).join(' › ');
}

/**
 * The tab a destination opens on: the one it was left on, else its first.
 * @param {string} dest
 * @param {Record<string, string>} left The tab each destination was left on
 * @returns {string|null}
 */
export function tabOf(dest, left = {}) {
  const tabs = DESTINATIONS.find((d) => d.id === dest)?.tabs ?? [];
  return tabs.includes(left[dest]) ? left[dest] : (tabs[0] ?? null);
}

/**
 * The tab the arrow keys, Home and End move to along a destination's row of tabs (the APG tabs pattern).
 * @param {string[]} tabs
 * @param {string} at
 * @param {string} key
 * @returns {string|null} Null for a key that moves nothing
 */
export function tabStep(tabs, at, key) {
  const i = tabs.indexOf(at);
  if (i < 0 || !tabs.length) return null;
  if (key === 'Home') return tabs[0];
  if (key === 'End') return tabs[tabs.length - 1];
  if (key === 'ArrowRight' || key === 'ArrowDown') return tabs[(i + 1) % tabs.length];
  if (key === 'ArrowLeft' || key === 'ArrowUp') return tabs[(i - 1 + tabs.length) % tabs.length];
  return null;
}
