/** The look the page is drawn in: a colour theme, dark or light, the density, and the colour of small tabs. It stands in the address, so a reload or a link draws the same one. */
import { THEME_IDS, DEFAULT_THEME } from '../src/lib/admin-themes.js';

export const SCHEMES = ['light', 'dark'];
export const DENSITIES = ['comfortable', 'compact'];
export const SMALL_TABS = ['grey', 'accent'];

/**
 * The look an address asks for; what it leaves out, or names wrongly, is the admin's default, and the scheme the computer's.
 * @param {string} search
 * @param {{light?: boolean}} [computer]
 */
export function lookFrom(search, { light = false } = {}) {
  const asked = new URLSearchParams(search);
  const one = (key, ids, fallback) => (ids.includes(asked.get(key)) ? asked.get(key) : fallback);
  return {
    theme: one('theme', THEME_IDS, DEFAULT_THEME),
    scheme: one('scheme', SCHEMES, light ? 'light' : 'dark'),
    density: one('density', DENSITIES, 'comfortable'),
    tabs: one('tabs', SMALL_TABS, 'grey'),
  };
}

/** The part of the address that asks for a look. */
export const addressOf = ({ theme, scheme, density, tabs }) => `?${new URLSearchParams({ theme, scheme, density, tabs })}`;
