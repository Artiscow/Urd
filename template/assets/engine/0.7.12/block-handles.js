/** The handles on a block: those that size it, with the size they give, and the one that turns it. */
import { ta } from './i18n.js';
import { adminIcon } from './admin-icons.js';

/**
 * Draws the handles that size a block, the bottom right corner first; with `sides` that corner, the left and the right alone.
 * @param {HTMLElement} el The block element
 * @param {{flows?: boolean, sides?: boolean, ratio?: boolean}} [of] `flows`: it stands in the phone's order; `sides`: its height follows its content; `ratio`: Shift keeps its ratio
 * @returns {HTMLElement[]}
 */
export function drawSizeHandles(el, { flows = false, sides = false, ratio = false } = {}) {
  const corner = flows ? 'canvas.dragPhoneSize' : sides ? 'canvas.dragResizeWidth' : ratio ? 'canvas.dragResizeRatio' : 'canvas.dragResize';
  // An edge moves one axis, so it says nothing of the ratio Shift keeps on a corner; in the phone's order each says what it sets there.
  const across = flows ? 'canvas.dragPhoneWidth' : sides ? corner : 'canvas.dragResize';
  const down = flows ? 'canvas.dragPhoneHeight' : 'canvas.dragResize';
  return (sides ? ['se', 'e', 'w'] : ['se', 'n', 's', 'e', 'w', 'ne', 'sw', 'nw']).map((edge) => {
    const handle = document.createElement('div');
    handle.className = 'urd-edit-resize';
    handle.dataset.edge = edge;
    handle.dataset.tip = ta(edge.length === 2 ? corner : 'ew'.includes(edge) ? across : down);
    return el.appendChild(handle);
  });
}

/** The way a size handle pulls, as x and y: -1 for the left and the top, 1 for the right and the bottom, 0 for the axis it leaves. */
export const pullOf = ({ dataset: { edge } }) => ({
  x: edge.includes('w') ? -1 : edge.includes('e') ? 1 : 0,
  y: edge.includes('n') ? -1 : edge.includes('s') ? 1 : 0,
});

/** Draws the handle that turns a block. */
export function drawTurnHandle(el) {
  const handle = document.createElement('div');
  handle.className = 'urd-edit-rotate';
  handle.innerHTML = adminIcon('rotateRight');
  handle.dataset.tip = ta('canvas.dragRotate');
  return el.appendChild(handle);
}

/**
 * The size readout beside the resize handle in a drag: the width in percent of the content surface and the height in px (ADR-0025 decision 7).
 * @param {HTMLElement} el The block element
 * @returns {{show(w: number, h: number): void, remove(): void}}
 */
export function sizeReadout(el) {
  const chip = document.createElement('div');
  chip.className = 'urd-edit-readout';
  chip.hidden = true;
  el.appendChild(chip);
  return {
    show(w, h) {
      chip.hidden = false;
      chip.textContent = `${Math.round(w * 10) / 10} % × ${Math.round(h)} px`;
    },
    remove() {
      chip.remove();
    },
  };
}
