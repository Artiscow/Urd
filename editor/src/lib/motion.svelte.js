/**
 * The admin's motion for what a block of markup opens and closes, a pop-up kept drawn through its fade, and the dialogs' fade.
 * Reduced motion makes each instant.
 */
import { flip } from 'svelte/animate';
import { fade, fly, slide } from 'svelte/transition';
import { cubicOut } from 'svelte/easing';

/** The motion tokens of app.css (ADR-0038 decision 5) in milliseconds: a change of state, and what opens and closes. */
export const MOTION = { state: 150, open: 240 };

/** How long a pop-up in the top layer takes to fade out (app.css); its content stays drawn that long. */
export const POP_OUT_MS = MOTION.open;

const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A card's fold in a list (lib/kit/CardList.svelte): its height grows from nothing and shrinks back, its content clipped, so the cards under it move with it. */
export function cardFold(node) {
  const height = node.offsetHeight;
  return { duration: still() ? 0 : MOTION.open, easing: cubicOut, css: (t) => `height: ${t * height}px; overflow: clip;` };
}

/** A menu or a pop-up a block draws: it slides down a little and fades in, and back out. */
export function menuMotion(node, params = {}) {
  const { duration, ...rest } = params;
  return fly(node, { y: -6, duration: still() ? 0 : (duration ?? MOTION.open), ...rest });
}

/** A panel lying over the page (App.svelte): it slides out from the rail and back; a pinned panel stands at once, as the page beside it moves. */
export function panelMotion(node, { over = true } = {}) {
  return fly(node, { x: -8, duration: still() || !over ? 0 : MOTION.open });
}

/** A sheet of the phone layout (lib/kit/Sheet.svelte): in from the window's edge it stands at and back out over it; one a finger holds stands at once. */
export function sheetMotion(node, { from = 'bottom', held = false } = {}) {
  const [x, y] = { bottom: [0, 100], top: [0, -100], left: [-100, 0], right: [100, 0] }[from];
  return { duration: still() || held ? 0 : MOTION.open, easing: cubicOut, css: (t, u) => `transform: translate(${x * u}%, ${y * u}%)` };
}

/** A column at the stage's edge (panels/phone/PhoneDock.svelte): its width grows from nothing to its own and shrinks back, its content clipped to it. */
export function dockMotion(node, params = {}) {
  return slide(node, { axis: 'x', duration: still() ? 0 : MOTION.open, ...params });
}

/** A row that opens in a list: its body grows from nothing to its height, and shrinks back. */
export function rowMotion(node, params = {}) {
  return slide(node, { duration: still() ? 0 : MOTION.open, ...params });
}

/** A line at the foot of the page (shell/StatusLines.svelte): it rises a little and fades in, and sinks and fades out. */
export function lineMotion(node) {
  return fly(node, { y: 10, duration: still() ? 0 : MOTION.open });
}

/** What floats over the page for a moment (shell/LayoutButton.svelte): it fades in and out. */
export const floatMotion = (node) => fade(node, { duration: still() ? 0 : MOTION.open });

/** The line left standing falls down, or moves up for a new one, into its place. */
export function lineShift(node, boxes) {
  return flip(node, boxes, { duration: still() ? 0 : MOTION.open, easing: cubicOut });
}

/**
 * A top-layer pop-up's content, kept drawn through its fade: `shown` is true while it is open and for POP_OUT_MS after.
 * Called while a component is set up.
 * @param {() => boolean} isOpen
 * @returns {{readonly shown: boolean}}
 */
export function lingering(isOpen) {
  let shown = $state(false);
  $effect(() => {
    if (isOpen()) {
      shown = true;
      return;
    }
    const timer = setTimeout(() => { shown = false; }, POP_OUT_MS);
    return () => clearTimeout(timer);
  });
  return { get shown() { return shown; } };
}

/** How long a closing dialog's fade takes, read from its own transition (app.css `dialog.dx.dx-closing`); none under reduced motion. */
function fadeMs(node) {
  if (still()) return 0;
  const style = getComputedStyle(node);
  if (style.transitionProperty === 'none') return 0;
  const ms = style.transitionDuration.split(',').map((d) => Number.parseFloat(d) * (d.trim().endsWith('ms') ? 1 : 1000));
  return Math.max(0, ...ms.filter(Number.isFinite));
}

/**
 * An admin dialog (`class="dx"`) whose close(), and Escape, fade it and its backdrop out first; what follows waits in its `close` event.
 * @param {HTMLDialogElement} node
 */
export function fadingDialog(node) {
  const close = HTMLDialogElement.prototype.close;
  let timer = 0;
  node.close = (value) => {
    if (!node.open || node.classList.contains('dx-closing')) return;
    node.classList.add('dx-closing');
    const finish = () => {
      close.call(node, value);
      node.classList.remove('dx-closing');
    };
    const ms = fadeMs(node);
    if (ms) timer = setTimeout(finish, ms);
    else finish();
  };
  const onCancel = (event) => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    node.close();
  };
  let gone = false;
  queueMicrotask(() => { if (!gone) node.addEventListener('cancel', onCancel); });
  return {
    destroy() {
      gone = true;
      clearTimeout(timer);
      node.removeEventListener('cancel', onCancel);
      delete node.close;
    },
  };
}

/**
 * A dialog a block takes away while it is open: it fades out with its backdrop, as its close() does, two frames longer.
 */
export function dialogOut(node) {
  if (!node.open) return { duration: 0 };
  node.classList.add('dx-closing');
  const ms = fadeMs(node);
  if (!ms) {
    node.classList.remove('dx-closing');
    return { duration: 0 };
  }
  return { duration: ms + 40, tick: (t) => node.classList.toggle('dx-closing', t < 1) };
}
