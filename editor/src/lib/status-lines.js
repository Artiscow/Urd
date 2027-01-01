/** The lines at the foot of the page that say what happens (shell/StatusLines.svelte), and how long they and the layout button stand. */

/** How many lines stand at a time; the next waits until there is room. */
const AT_ONCE = 2;

/** How long a line stands, in ms: without a button, with one, and at least so long for each letter, for a long message to be read. */
export const STANDS = { plain: 6000, action: 10000, letter: 70 };

/** How long a line stands before it leaves by itself; one that `stays` is not timed. */
export const standsFor = ({ words, action }) => Math.max(action ? STANDS.action : STANDS.plain, words.length * STANDS.letter);

/** Whether a line waits for what lies over it to go: one with a button, or one that tells of a fault. */
export const waitsUnder = ({ kind, action }) => Boolean(action) || kind === 'error' || kind === 'warn';

/**
 * The lines after one more is said, the oldest first: said anew in the place of one with its words or about the same, or of the work under way (`busy`) it ends.
 * @param {Array<{id: number, words: string, kind: string, about: string}>} lines
 * @param {{id: number, words: string, kind: string, about: string}} line
 */
export function said(lines, line) {
  const taken = (l) => l.words === line.words || (l.about === line.about && Boolean(line.about || l.kind === 'busy'));
  const first = lines.find(taken);
  if (!first) return [...lines, line];
  return lines.flatMap((l) => (l === first ? [{ ...line, id: first.id }] : taken(l) ? [] : [l]));
}

/** The lines that stand, the newest last; the others wait. */
export const standing = (lines) => lines.slice(0, AT_ONCE);

/**
 * A line leaves after its time (`standFor`), which waits for what lies over the line where the line does.
 * @param {HTMLElement} node
 * @param {{words: string, kind: string, action: object|null, stays?: boolean}} line
 * @param {{sheet: boolean, leave: () => void, focusFrom: (from: Element|null) => void}} on `sheet`: a sheet lies over it; `focusFrom`: where a focus came from
 * @returns {() => void} what ends the watch
 */
export const standLine = (node, line, on) => standFor(node, { ...on, ms: line.stays ? Infinity : standsFor(line), under: waitsUnder(line) });

/**
 * What stands over the page for a time, which starts anew once the mouse and the focus have left it, what lay over it is gone and the tab is looked at.
 * @param {HTMLElement} node
 * @param {{ms: number, under: boolean, sheet: boolean, leave: () => void, focusFrom?: (from: Element|null) => void, focused?: () => boolean}} on
 *   `under`: whether it waits for what lies over it; `focused`: whether a focus holds it, any inside it without one
 * @returns {() => void} what ends the watch
 */
export function standFor(node, { ms, under, sheet, leave, focusFrom = () => {}, focused = () => node.contains(document.activeElement) }) {
  let over = matchMedia('(hover: hover)').matches && node.matches(':hover');
  let timer = 0;
  const held = () => over || (under && sheet) || focused() || document.visibilityState === 'hidden';
  const dialog = () => under && document.querySelector('dialog:modal') !== null;
  const wait = () => {
    clearTimeout(timer);
    if (ms < Infinity && !held()) timer = setTimeout(() => (dialog() ? wait() : held() || leave()), ms);
  };
  const pointer = (e) => {
    if (e.pointerType !== 'mouse') return;
    over = e.type === 'pointerenter';
    wait();
  };
  const focus = (e) => {
    if (e.type === 'focusin' && !node.contains(e.relatedTarget)) focusFrom(e.relatedTarget);
    // The focus has moved once the event is over.
    queueMicrotask(wait);
  };
  const stop = new AbortController();
  const { signal } = stop;
  for (const name of ['pointerenter', 'pointerleave']) node.addEventListener(name, pointer, { signal });
  for (const name of ['focusin', 'focusout']) node.addEventListener(name, focus, { signal });
  // A dialog's close reaches the document in the capture phase alone.
  document.addEventListener('close', wait, { signal, capture: true });
  document.addEventListener('visibilitychange', wait, { signal });
  wait();
  return () => {
    clearTimeout(timer);
    stop.abort();
  };
}
