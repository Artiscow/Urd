/**
 * The site's shared shortcuts (`site.shortcuts`): which of the search's commands can be pinned for everyone, and the list with one pinned or unpinned.
 */

/** How many shared shortcuts a site holds at most (the schema's maxItems). */
export const PINNED_MAX = 40;

/** The form a pinned id must have (the schema's pattern for `site.shortcuts`). */
export const PINNED_ID = /^[a-z][a-z0-9-]*(:[A-Za-z0-9_.:-]+)?$/;

/**
 * Whether a command can be pinned: its id fits the stored form, and it is not one that stands only while it applies (a section, a device, Publish).
 * @param {string} id
 * @returns {boolean}
 */
export function canPin(id) {
  if (typeof id !== 'string' || id.length > 120 || !PINNED_ID.test(id)) return false;
  return !/^(section-go|device):/.test(id) && id !== 'publish';
}

/**
 * The shared shortcuts with a command pinned or unpinned: a pin past the cap, or of an id that cannot be pinned, changes nothing.
 * @param {string[]} list
 * @param {string} id
 * @returns {string[]}
 */
export function togglePinned(list, id) {
  if (list.includes(id)) return list.filter((x) => x !== id);
  if (!canPin(id) || list.length >= PINNED_MAX) return list;
  return [...list, id];
}
