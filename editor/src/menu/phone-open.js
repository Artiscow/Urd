/** The phone's settings opened from their row, in the tabs' place. */
import { tick } from 'svelte';
import { controlOf } from '../lib/setting-row.js';
import { menu } from './state.svelte.js';

/**
 * They are read from the top, the focus on their first setting.
 * @param {string} of Whose they are, as `menu.phoneFor` has it
 * @param {HTMLElement|null} root The settings' `.emenu-root`
 */
export async function openPhoneOf(of, root) {
  menu.partFor = null;
  menu.phoneFor = of;
  menu.query = '';
  await tick();
  const scroller = root?.querySelector('.settings-scroll');
  if (scroller) scroller.scrollTop = 0;
  const settings = root?.querySelector('.emenu-phone');
  if (settings) controlOf(settings)?.focus({ preventScroll: true });
}
