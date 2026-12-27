/**
 * The focus line on an element that takes the focus from code, however the owner opened what holds it, until the focus leaves.
 */
export function showFocus(el) {
  if (!(el instanceof HTMLElement) || el === document.body) return;
  el.dataset.focusShown = '';
  el.addEventListener('blur', () => delete el.dataset.focusShown, { once: true });
}
