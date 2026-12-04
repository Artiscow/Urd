/**
 * Whether a new Urd is marked in the admin: the yellow mark on «Urd settings» (`site.admin.updateNotice`), a stored «pill» read as the mark.
 */

/** The choices the setting offers: the mark, or none. */
export const UPDATE_NOTICES = ['dot', 'none'];

/**
 * The mark to draw now: a newer Urd, or security headers that can be brought up to date, unless the site turned the mark off.
 * @param {boolean} available A newer Urd is out
 * @param {string|undefined} pref `site.admin.updateNotice`; `none` draws no mark, any other the mark
 * @param {boolean} [headers] The site's `_headers` can be brought up to date
 * @returns {'dot'|null} null while nothing is out or the mark is off
 */
export function updateNoticeForm(available, pref, headers = false) {
  if (pref === 'none') return null;
  return available || headers ? 'dot' : null;
}
