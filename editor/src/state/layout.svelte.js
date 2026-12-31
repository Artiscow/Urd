/**
 * The admin's layout, read from its window (ADR-0041, lib/layout.js), and whether its targets stand at touch sizes.
 */
import { barsSlide, countAlone, fitsComputer, layoutOf, opensBeside } from '../lib/layout.js';

const fingerQuery = globalThis.matchMedia?.('(pointer: coarse)');

/** The window's own size, which a pinch on a touch screen leaves as it is, and the main pointer it is read with. */
const readWindow = () => {
  const page = globalThis.document?.documentElement;
  return { width: page?.clientWidth, height: page?.clientHeight, finger: Boolean(fingerQuery?.matches) };
};

/** A change of the pointer alone leaves the layout as it is: the pointer is read with the window. */
let win = $state.raw(readWindow());
let finger = $state(Boolean(fingerQuery?.matches));
fingerQuery?.addEventListener?.('change', (e) => { finger = e.matches; });

const layout = $derived(layoutOf(win));
const touchLayout = $derived(layout !== 'computer');

/** Reads the window again. */
function read() {
  win = readWindow();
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
  /** `phone`, `tablet` or `computer`. */
  get layout() { return layout; },
  get phoneLayout() { return layout === 'phone'; },
  get tabletLayout() { return layout === 'tablet'; },
  /** The phone's or the tablet's, where what opens lies over the page and a tap on a block opens its settings. */
  get touchLayout() { return touchLayout; },
  /** The window's size, in px. */
  get windowW() { return win.width; },
  get windowH() { return win.height; },
  /** Whether the window has room for the page beside its phone form («Both»). */
  get fitsBoth() { return layout === 'computer' || fitsComputer(win); },
  /** In the phone layout: whether what opens stands beside the page at full height, not as a sheet over its lower half. */
  get opensBeside() { return layout === 'phone' && opensBeside(win); },
  /** In the phone layout: whether the bars slide away while the page is scrolled down. */
  get barsSlide() { return layout === 'phone' && barsSlide(win); },
  /** In the phone layout: whether Publish shows its count alone. */
  get countAlone() { return layout === 'phone' && countAlone(win); },
  /** Whether targets stand at touch sizes: where the main pointer is a finger, and in the phone and the tablet layout whatever it is. */
  get touch() { return finger || touchLayout; },
  read,
  effects,
};
