/**
 * The form a choice of designs takes, which its number alone decides (ADR-0016 decision 3), and how the arrow keys step through the pictures.
 */

/** Up to this many designs stand in place, every one a picture. */
export const LOOKS_FEW = 6;

/** Up to this many open as a panel of groups beside the settings; more open the full gallery. */
export const LOOKS_PANEL = 30;

/** How many pictures stand before «See all». */
export const LOOKS_SHOWN = 5;

/**
 * The form for a number of designs: `none`, `all` in place, `some` with «See all», or `gallery`, the one in use with «See all».
 * @param {number} count
 * @returns {'none'|'all'|'some'|'gallery'}
 */
export function lookForm(count) {
  if (count <= 1) return 'none';
  if (count <= LOOKS_FEW) return 'all';
  return count <= LOOKS_PANEL ? 'some' : 'gallery';
}

/**
 * The designs a form draws in place: the first five, or the one in use and the first four. The five in `kept` stay while it is among them.
 * @template {{ id: string }} T
 * @param {T[]} items The choice's designs in the picker's order
 * @param {string|null} current The design in use
 * @param {string[]|null} [kept] The ids drawn before
 * @returns {T[]}
 */
export function looksShown(items, current, kept = null) {
  const form = lookForm(items.length);
  const inUse = items.find((d) => d.id === current);
  if (form === 'none') return [];
  if (form === 'all') return items;
  if (form === 'gallery') return inUse ? [inUse] : [];
  const before = kept?.map((id) => items.find((d) => d.id === id)) ?? [];
  if (before.length === LOOKS_SHOWN && before.every(Boolean) && (!inUse || before.includes(inUse))) return before;
  const first = items.slice(0, LOOKS_SHOWN);
  return !inUse || first.includes(inUse) ? first : [inUse, ...first.slice(0, LOOKS_SHOWN - 1)];
}

const STEPS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']);

/**
 * Where a key steps to among pictures as they stand on screen, or -1: along the line, to the nearest in the line over or under, or to an end.
 * @param {string} key
 * @param {number} at The picture the key was pressed on
 * @param {Array<{ left: number, top: number, width: number, bottom: number }>} boxes
 * @returns {number}
 */
export function stepTo(key, at, boxes) {
  if (!STEPS.has(key) || at < 0) return -1;
  if (key === 'ArrowLeft') return at - 1;
  if (key === 'ArrowRight') return at + 1 < boxes.length ? at + 1 : -1;
  if (key === 'Home' || key === 'End') {
    const to = key === 'Home' ? 0 : boxes.length - 1;
    return to === at ? -1 : to;
  }
  const from = boxes[at];
  const middle = (box) => box.left + box.width / 2;
  const down = key === 'ArrowDown';
  const beyond = boxes.flatMap((box, i) => ((down ? box.top > from.bottom - 2 : box.bottom < from.top + 2) ? [i] : []));
  if (!beyond.length) return -1;
  // The next line is the nearest one, though names of one line and of two make the pictures in it unlike in height.
  const line = (down ? Math.min : Math.max)(...beyond.map((i) => boxes[i].top));
  const inLine = beyond.filter((i) => Math.abs(boxes[i].top - line) < 4);
  return inLine.reduce((best, i) => (Math.abs(middle(boxes[i]) - middle(from)) < Math.abs(middle(boxes[best]) - middle(from)) ? i : best));
}

/**
 * Takes an arrow key, Home or End on a picture: the one it steps to takes the focus and is handed to `pick` by its id.
 * @param {KeyboardEvent} event
 * @param {(id: string) => void} pick
 */
export function stepLooks(event, pick) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const tile = event.currentTarget;
  const tiles = [...(tile.closest('[data-looks]')?.querySelectorAll('[data-look]') ?? [])];
  const to = stepTo(event.key, tiles.indexOf(tile), tiles.map((t) => t.getBoundingClientRect()));
  if (to < 0) return;
  event.preventDefault();
  event.stopPropagation();
  tiles[to].focus({ preventScroll: true });
  tiles[to].scrollIntoView({ block: 'nearest' });
  pick(tiles[to].dataset.look);
}
