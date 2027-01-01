/** The keys of a menu's rows (lib/kit/Menu.svelte): the arrows, Home and End move the focus among them, round from the last to the first. */

/** The rows of a menu that take the focus, those of a menu beside it left out. */
export const rowsOf = (list) => [...(list?.querySelectorAll('button:not(:disabled), a[href]') ?? [])].filter((row) => row.closest('[data-menu]') === list);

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

/** Moves the focus among the rows of the menu the key was pressed in. */
export function walkMenu(event) {
  const list = event.currentTarget;
  if (event.target.closest('[data-menu]') !== list || event.target.matches('input, textarea')) return;
  const rows = rowsOf(list);
  const to = menuStep(event.key, rows.indexOf(event.target), rows.length);
  if (to === null) return;
  event.preventDefault();
  rows[to].focus();
}
