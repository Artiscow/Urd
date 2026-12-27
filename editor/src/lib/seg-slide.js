/**
 * The segment controls' slide: the chosen button's pill (`::before`) starts where the old one stood and slides its edges into place; at once with reduced motion.
 */

import { zoomOf } from './chrome-zoom.js';
import { MOTION } from './motion.svelte.js';

const round = (n) => Math.round(n * 10) / 10;

/**
 * The insets that draw a pill laid out over the box `to` where the box `from` stands; null when the boxes match.
 * @param {{left: number, top: number, width: number, height: number}} from
 * @param {{left: number, top: number, width: number, height: number}} to
 * @param {number} [zoom] The zoom the pill is drawn at: the boxes are on screen and the insets in its own px
 * @returns {{left: string, top: string, right: string, bottom: string}|null}
 */
export function slideFrom(from, to, zoom = 1) {
  const left = (from.left - to.left) / zoom;
  const top = (from.top - to.top) / zoom;
  const right = ((to.left + to.width) - (from.left + from.width)) / zoom;
  const bottom = ((to.top + to.height) - (from.top + from.height)) / zoom;
  if ([left, top, right, bottom].every((n) => Math.abs(n) < 0.5)) return null;
  return { left: `${round(left)}px`, top: `${round(top)}px`, right: `${round(right)}px`, bottom: `${round(bottom)}px` };
}

const CHOSEN = ':scope > button.on, :scope > .pair > button.on';

/** The segment control a click landed in, or null; four parts that may wrap stand in it two and two (lib/kit/Segments.svelte). */
function segOf(target) {
  const button = target instanceof Element ? target.closest('button') : null;
  const row = button?.parentElement;
  const seg = row?.matches('.pair') ? row.parentElement : row;
  return seg?.matches('.seg, .choice-seg') ? seg : null;
}

/**
 * Lets the pill slide in every segment control under `root`.
 * The listener runs in the capture phase, so it reads the old choice before the click changes it.
 * @param {Document|HTMLElement} [root]
 */
export function installSegSlide(root = document) {
  // Without animations of a pseudo-element the whole button would move, words and all, so the pill then stands in its place at once.
  if (typeof KeyframeEffect === 'undefined' || !('pseudoElement' in KeyframeEffect.prototype)) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  root.addEventListener('click', (event) => {
    if (still.matches) return;
    const seg = segOf(event.target);
    const before = seg?.querySelector(CHOSEN);
    if (!before) return;
    const from = before.getBoundingClientRect();
    requestAnimationFrame(() => {
      const now = seg.querySelector(CHOSEN);
      if (!now || now === before || !now.isConnected) return;
      const move = slideFrom(from, now.getBoundingClientRect(), zoomOf(now));
      if (!move) return;
      now.animate([move, { left: '0px', top: '0px', right: '0px', bottom: '0px' }], { duration: MOTION.state, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', pseudoElement: '::before' });
    });
  }, true);
}
