/**
 * Follows the pointer that pressed an element, until it is lifted or the browser takes it away.
 * @param {PointerEvent} event The press
 * @param {(event: PointerEvent) => void} move
 * @param {() => void} [end] Runs once as the drag ends
 */
export function followPointer(event, move, end = () => {}) {
  const el = event.currentTarget;
  const drag = new AbortController();
  const { signal } = drag;
  const own = (act) => (e) => { if (e.pointerId === event.pointerId) act(e); };
  const stop = own(() => { drag.abort(); end(); });
  el.setPointerCapture(event.pointerId);
  el.addEventListener('pointermove', own(move), { signal });
  el.addEventListener('pointerup', stop, { signal });
  el.addEventListener('pointercancel', stop, { signal });
}
