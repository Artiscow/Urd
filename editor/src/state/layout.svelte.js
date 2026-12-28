/**
 * The admin's layout, read from its window (ADR-0041, lib/layout.js), and whether its targets stand at touch sizes.
 */
import { barsSlide, countAlone, layoutOf, opensBeside } from '../lib/layout.js';

/** The window's own size, which a pinch on a touch screen leaves as it is. */
const windowSize = () => {
  const page = globalThis.document?.documentElement;
  return { width: page?.clientWidth, height: page?.clientHeight };
};

let win = $state.raw(windowSize());
const fingerQuery = globalThis.matchMedia?.('(pointer: coarse)');
let finger = $state(Boolean(fingerQuery?.matches));
fingerQuery?.addEventListener?.('change', (e) => { finger = e.matches; });

const layout = $derived(layoutOf(win));

/** Reads the window's size again. */
function read() {
  win = windowSize();
}

/** The effects of this module, run once by the shell at its start. */
export function effects() {
  $effect(() => {
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  });
}

/** What the other parts read. */
export const layoutState = {
  /** `phone` or `computer`. */
  get layout() { return layout; },
  get phoneLayout() { return layout === 'phone'; },
  /** In the phone layout: whether what opens stands beside the page at full height, not as a sheet over its lower half. */
  get opensBeside() { return layout === 'phone' && opensBeside(win); },
  /** In the phone layout: whether the bars slide away while the page is scrolled down. */
  get barsSlide() { return layout === 'phone' && barsSlide(win); },
  /** In the phone layout: whether Publish shows its count alone. */
  get countAlone() { return layout === 'phone' && countAlone(win); },
  /** Whether targets stand at touch sizes: where the main pointer is a finger, and in the phone layout whatever it is. */
  get touch() { return finger || layout === 'phone'; },
  read,
  effects,
};
