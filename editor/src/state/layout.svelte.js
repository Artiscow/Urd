/**
 * The admin's layout, read from its window in the admin's own px (ADR-0041, lib/layout.js), and «Text size».
 */
import { untrack } from 'svelte';
import { ta } from '$engine/i18n.js';
import { LAYOUTS, TEXT_SIZE, barsSlide, countAlone, fitsComputer, layoutOf, layoutWaits, layoutsFor, opensBeside, settingsBeside, textSizeIn, textSizeMost } from '../lib/layout.js';

const fingerQuery = globalThis.matchMedia?.('(pointer: coarse)');

/** Whether the browser draws «Text size»; without CSS zoom the chrome and the page keep their own size. */
const zooms = typeof CSS === 'undefined' || CSS.supports?.('zoom', '2') !== false;

/** The window's own size, which a pinch on a touch screen leaves as it is; a common computer's outside a browser. */
const windowNow = () => {
  const page = globalThis.document?.documentElement;
  return { width: page?.clientWidth ?? 1440, height: page?.clientHeight ?? 900 };
};

/** «Text size» as the owner chose it, in per cent; a narrow window draws a smaller one and leaves the choice as it is. */
const TEXT_SIZE_KEY = 'urd-admin-text-size';
let chosenSize = $state((() => {
  const n = Number(globalThis.localStorage?.getItem(TEXT_SIZE_KEY));
  return n >= TEXT_SIZE.min && n <= TEXT_SIZE.max && n % TEXT_SIZE.step === 0 ? n : TEXT_SIZE.min;
})());

/** The window as it stands. */
let win = $state.raw(windowNow());
let finger = $state(Boolean(fingerQuery?.matches));
fingerQuery?.addEventListener?.('change', (e) => {
  finger = e.matches;
  pressedWith = finger ? 'touch' : 'mouse';
  showLayoutButton();
});

/** What the last press came from, a finger (`touch`) or a mouse; the main pointer until there is one. */
let pressedWith = untrack(() => (finger ? 'touch' : 'mouse'));

/** A press from a finger after a mouse, or the other way, brings the layout button up and leaves the layout. */
function pressedBy(kind) {
  if ((kind !== 'touch' && kind !== 'mouse') || kind === pressedWith) return;
  pressedWith = kind;
  showLayoutButton();
}

/** «Layout» as the owner chose it in this browser, null while the window decides. */
const LAYOUT_KEY = 'urd-admin-layout';
let choice = $state((() => {
  const kept = globalThis.localStorage?.getItem(LAYOUT_KEY);
  return LAYOUTS.includes(kept) ? kept : null;
})());

const textSize = $derived(textSizeIn(chosenSize, win.width));
/** The size the window is counted by, in per cent. */
const counts = $derived(zooms ? textSize : 100);
/** How much larger than its own px the chrome is drawn. */
const chrome = $derived(counts / 100);
/** The window in the admin's px. */
const counted = $derived({ width: win.width / chrome, height: win.height / chrome });

/** The window, the pointer and the size, as they stand. */
function asItStands() {
  return { ...win, finger, textSize: counts, choice };
}

/** The window the layout was last read from: a change of the pointer or of «Text size» alone leaves it as it is. */
let was = $state.raw(untrack(asItStands));

const layout = $derived(layoutOf(was));
const touchLayout = $derived(layout !== 'computer');

/** Reads the layout from the window as it stands. */
function read() {
  waits = false;
  was = asItStands();
}

/** Whether a change of the window waits to be read, and whether a pointer is held down in the admin or on the canvas. */
let waits = false;
let held = false;

/** The kinds of input that take no typing, and bring no keys up. */
const NOT_TYPED = ['checkbox', 'radio', 'range', 'color', 'button', 'submit', 'reset', 'file', 'image'];

/** Whether a text is being written, in the admin or on the canvas. */
function writing() {
  let el = globalThis.document?.activeElement;
  if (el?.tagName === 'IFRAME') el = el.contentDocument?.activeElement;
  return Boolean(el && (el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !NOT_TYPED.includes(el.type))));
}

/** The window changed: the layout is read, or waits for the end of a drag or of the writing. */
function windowChanged() {
  win = windowNow();
  finger = Boolean(fingerQuery?.matches);
  waits = layoutWaits({ dragging: held, writing: writing(), finger, widened: win.width !== was.width });
  if (waits) return;
  const changed = win.width !== was.width || win.height !== was.height;
  read();
  if (changed) showLayoutButton();
}

/** The layouts the window has room for. */
const room = $derived(layoutsFor(counted));

/** How many times the layout button has come up, and whether it has left since. */
let came = $state(1);
let left = $state(false);

/** The layout button comes up, or stands anew: the window, the main pointer or what a press comes from changed. */
function showLayoutButton() {
  came += 1;
  left = false;
}

/** The layout button is pressed: a main pointer swapped since the layout was read now counts. */
function pressLayoutButton() {
  if (finger !== was.finger) read();
}

/** How long after the writing ends the on-screen keys have gone down, in ms. */
const KEYS_DOWN_MS = 400;
let ended = 0;

/** What held the layout may have ended: a change that waits is read once the keys are down. */
function mayRead() {
  if (!waits) return;
  clearTimeout(ended);
  ended = setTimeout(() => { if (waits) windowChanged(); }, KEYS_DOWN_MS);
}

/** Follows the writing, what a press comes from and the presses that can drag, the main button's, in a window: the admin's own, and each document of the canvas. */
function followHand(target) {
  held = false;
  const down = (event) => {
    if (event.button === 0) held = true;
    pressedBy(event.pointerType);
  };
  const up = () => { held = false; mayRead(); };
  target.addEventListener('pointerdown', down, true);
  target.addEventListener('pointerup', up, true);
  target.addEventListener('pointercancel', up, true);
  target.addEventListener('focusout', mayRead, true);
  return () => {
    target.removeEventListener('pointerdown', down, true);
    target.removeEventListener('pointerup', up, true);
    target.removeEventListener('pointercancel', up, true);
    target.removeEventListener('focusout', mayRead, true);
  };
}

/** Urd settings closed: a «Text size» set in them now counts. */
function settingsClosed() {
  if (counts !== was.textSize) read();
}

/** The effects of this module, run once by the shell at its start. */
export function effects() {
  $effect(() => {
    window.addEventListener('resize', windowChanged);
    const unfollow = followHand(window);
    return () => {
      window.removeEventListener('resize', windowChanged);
      unfollow();
      clearTimeout(ended);
    };
  });
}

const named = (id) => [id, ta(`layout.${id}`)];

/** What the other parts read. */
export const layoutState = {
  /** `phone`, `tablet` or `computer`. */
  get layout() { return layout; },
  get phoneLayout() { return layout === 'phone'; },
  get tabletLayout() { return layout === 'tablet'; },
  /** The phone's or the tablet's: targets stand at touch sizes, what opens lies over the page and a tap on a block opens its settings. */
  get touchLayout() { return touchLayout; },
  /** The choice «Layout» as the settings and the layout button read and write it: a layout by name, or `window`. */
  get layoutChoice() { return choice ?? 'window'; },
  set layoutChoice(v) {
    const next = LAYOUTS.includes(v) ? v : null;
    if (next === choice) return;
    choice = next;
    read();
  },
  /** Keeps the choice; «By the window» is kept as no entry. */
  keepLayout() {
    if (choice) localStorage.setItem(LAYOUT_KEY, choice);
    else localStorage.removeItem(LAYOUT_KEY);
  },
  /** The layouts the window has room for, each with its name, and the same after «By the window», the one chosen among them always. */
  get LAYOUTS_HERE() { return room.map(named); },
  get LAYOUT_OPTIONS() { return ['window', ...LAYOUTS.filter((id) => room.includes(id) || id === choice)].map(named); },
  /** Whether the layout button stands, and how many times it has come up. */
  get layoutButton() { return !left && room.length > 1; },
  get layoutButtonCame() { return came; },
  layoutButtonLeft() { left = true; },
  pressLayoutButton,
  /** The window's size, in the admin's px. */
  get windowW() { return counted.width; },
  get windowH() { return counted.height; },
  /** The window's width as the layout was last read from it, in the admin's px: a «Text size» being set leaves it as it is. */
  get readW() { return (was.width * 100) / was.textSize; },
  /** The width the page has in the window: as last read, so a page being written on keeps its form. */
  get pageW() { return was.width / chrome; },
  /** «Text size», in per cent: the one drawn, whose choice is kept, and the largest the window takes. */
  get adminTextSize() { return textSize; },
  set adminTextSize(v) { chosenSize = Math.min(TEXT_SIZE.max, Math.max(TEXT_SIZE.min, Math.round(Number(v) / TEXT_SIZE.step) * TEXT_SIZE.step)) || TEXT_SIZE.min; },
  /** «Text size» as chosen, also where the window draws a smaller one. */
  get adminTextSizeChosen() { return chosenSize; },
  get adminTextSizeMost() { return textSizeMost(win.width); },
  /** Keeps the choice; the smallest is kept as no entry. */
  keepTextSize() {
    if (chosenSize === TEXT_SIZE.min) localStorage.removeItem(TEXT_SIZE_KEY);
    else localStorage.setItem(TEXT_SIZE_KEY, String(chosenSize));
  },
  /** How much larger than its own px the chrome is drawn, and the page at 100 %. */
  get chrome() { return chrome; },
  /** Whether the window has room for the page beside its phone form («Both»). */
  get fitsBoth() { return layout === 'computer' || fitsComputer(counted); },
  /** In the phone layout: whether what opens stands beside the page at full height, not as a sheet over its lower half. */
  get opensBeside() { return layout === 'phone' && opensBeside(counted); },
  /** In the tablet layout: whether Urd settings show their list beside the open group's page, and not one in the other's place. */
  get settingsBeside() { return layout === 'tablet' && settingsBeside(counted); },
  /** In the phone layout: whether the bars slide away while the page is scrolled down. */
  get barsSlide() { return layout === 'phone' && barsSlide(counted); },
  /** In the phone layout: whether Publish shows its count alone. */
  get countAlone() { return layout === 'phone' && countAlone(counted); },
  windowChanged,
  followHand,
  settingsClosed,
  effects,
};
