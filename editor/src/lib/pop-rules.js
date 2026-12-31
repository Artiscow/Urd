/** What a press or a key does to what opens at a control (lib/kit/PopUp.svelte), and to the marked row of a list of rows found. */

const CONTROLS = 'button, input, textarea, a[href]';

/** Whether a press in `pop` is kept from a label around the pop-up, which would pass it on to its control; a label inside keeps its presses. */
export function keptFromLabel(target, pop) {
  const label = target.closest('label');
  return Boolean(label) && !pop.contains(label) && !target.closest(CONTROLS);
}

/** Whether a key closes a pop-up: Escape, where nothing else has answered it and no other pop-up is open in this one. */
export const closesPop = (event, inner) => event.key === 'Escape' && !event.defaultPrevented && !inner;

/** Whether a press on a submenu's row goes into it: one that is closed, or that the mouse's rest opened. */
export const goesIn = (open, byMouse) => !open || byMouse;

/** Which way a key in the search's field walks its tabs: Tab and the right arrow on, Shift+Tab and the left arrow back, else 0. */
export function tabStep({ key, shiftKey, ctrlKey, altKey, metaKey }) {
  if (key === 'Tab') return shiftKey ? -1 : 1;
  if (shiftKey || ctrlKey || altKey || metaKey) return 0;
  return key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0;
}

/**
 * Where the marked row stands among `places`: at its own place, where the row went when it left it, or first.
 * @param {[string, string][]} places Each row's group and id
 * @param {[string, string] | null} mark
 */
export function markAt(places, mark) {
  const at = places.findIndex(([group, row]) => group === mark?.[0] && row === mark?.[1]);
  return Math.max(0, at < 0 ? places.findIndex(([, row]) => row === mark?.[1]) : at);
}
