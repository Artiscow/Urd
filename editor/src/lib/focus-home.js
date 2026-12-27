/** Where the focus goes when a press takes the pressed control away with it: the next step for whoever uses the keyboard. */
import { tick } from 'svelte';

/** What can be focused in a row, a card or a list. */
export const FOCUSABLE = 'input, select, textarea, button, [tabindex="0"]';

/**
 * Runs a press, and gives the focus to `home` where the pressed control is gone afterwards; focus that has moved on by itself stays.
 * @param {() => void} act
 * @param {() => HTMLElement|null|undefined} home read after the change; an element that takes no focus of its own is given it for this once
 */
export async function pressThenHome(act, home) {
  act();
  await tick();
  const at = document.activeElement;
  if (at && at !== document.body) return;
  const el = home();
  if (!el) return;
  if (!el.matches(FOCUSABLE) && !el.hasAttribute('tabindex')) el.tabIndex = -1;
  el.focus();
}
