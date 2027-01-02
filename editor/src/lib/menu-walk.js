/** The keys of a menu's rows (lib/kit/Menu.svelte): the arrows, Home and End move the focus among them, round from the last to the first. */

/** Whether a row stands in the menu itself, and not in a menu or a picker that opened from it. */
const ownRow = (list, row) => row.closest('[data-menu]') === list && row.closest('.pop') === list.closest('.pop');

/** The rows of a menu that take the focus, a field's own arrows left out. */
export const rowsOf = (list) => [...(list?.querySelectorAll('button:not(:disabled, [tabindex="-1"]), a[href]') ?? [])].filter((row) => ownRow(list, row));

/**
 * The place a key moves to among `count` rows, or null for a key that moves nothing.
 * @param {string} key
 * @param {number} at The row with the focus, -1 for none
 * @param {number} count
 */
export function menuStep(key, at, count) {
  if (!count) return null;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  if (key === 'ArrowDown') return (at + 1) % count;
  if (key === 'ArrowUp') return at <= 0 ? count - 1 : at - 1;
  return null;
}

/** Whether the last input was a key, and no press. */
let byKey = false;
globalThis.addEventListener?.('keydown', () => { byKey = true; }, true);
globalThis.addEventListener?.('pointerdown', () => { byKey = false; }, true);

/** The focus into a menu just opened: on the row in use, else the first, else its field, its line drawn only where a key opened the menu. */
export function enterMenu(list) {
  const rows = rowsOf(list);
  (rows.find((row) => row.hasAttribute('aria-current')) ?? rows[0] ?? list?.querySelector('input'))?.focus({ preventScroll: true, ...(byKey ? {} : { focusVisible: false }) });
}

/** Moves the focus among the rows of the menu the key was pressed in. */
export function walkMenu(event) {
  const list = event.currentTarget;
  if (!ownRow(list, event.target) || event.target.matches('input, textarea')) return;
  const rows = rowsOf(list);
  const to = menuStep(event.key, rows.indexOf(event.target), rows.length);
  if (to === null) return;
  event.preventDefault();
  rows[to].focus();
}
