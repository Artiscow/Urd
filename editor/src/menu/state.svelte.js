/**
 * The element menu's own state, shared by every copy of the menu: its form, its room, the searches, the tab and Pinned.
 */
import { readChoices, writeChoices, togglePin, NO_CHOICE } from '../lib/quick-row.js';
import { chromeZoom } from '../lib/chrome-zoom.js';
import { layoutState } from '../state/layout.svelte.js';

/** The floating menu's width with its areas in two columns (.block-menu.wide), and a small panel's with one group from a bar tool (.block-menu.small). */
export const MENU_WIDE_W = 660;
export const MENU_SMALL_W = 320;

export const menu = $state({
  /** The form it opens in: `wide` (two columns) or `narrow` beside the block, `docked` in the panel column, or `tabs` and `docked-tabs`, an area at a time. */
  formPref: 'wide',
  /** Whether it stands wide now; the button in its head switches it for the session. */
  wide: true,
  /** How folds behave: as they were `left`, `one` open at a time in an area, or `all` open. */
  foldsPref: 'left',
  /** The first setting of a fold and the changed ones with the rest added from a `menu`, or every setting `shown`. */
  extraPref: 'menu',
  /** How a look is chosen: a `row` that opens the design picker, or the designs' pictures `inline`. */
  designsPref: 'row',
  /** What stands first: the `search`, the `pinned` rows, the same rows as `tiles`, or `chips` that jump to each area. */
  shortcutsPref: 'search',
  /** How the list of what a block can take is drawn: a `list`, or `tiles` in two columns. */
  capListPref: 'list',
  /** How a capability is added: `folded` in a column of names, from the menu's `head`, or by `chips`, a `button` or `icons`. */
  capAddPref: 'folded',
  /** The area in view in a menu with tabs, for the session. */
  tab: 'content',
  /** The room for the floating menu: from the right edge of the admin's own panels to the window's edge. */
  min: 8,
  room: Infinity,
  /** The search, one for each place the menu is drawn: the floating menu's head and the Properties panel. */
  menuQuery: '',
  propsQuery: '',
  /** Where the owner dragged the floating menu, kept for the session; null = beside the block (lib/menu-place.js). */
  place: null,
  /** Whether the wide menu gives way to one column at this block, as it would cover a tenth more of it (wideFits in lib/menu-place.js). */
  cramped: false,
});

/** Whether the window leaves the floating menu room for its wide form, the room measured on screen and the menu zoomed with the chrome. */
export function roomForWide() {
  return menu.room >= MENU_WIDE_W * chromeZoom();
}

/** Whether the floating menu stands wide: chosen wide, with the room for it, and not given way to one column beside its block. */
export function menuIsWide() {
  return menu.wide && !layoutState.touchLayout && roomForWide() && !menu.cramped;
}

/** Whether the menu opens docked in the panel column rather than beside the block, as it always does in the phone and the tablet layout's sheet. */
export function menuDocked() {
  return layoutState.touchLayout || menu.formPref === 'docked' || menu.formPref === 'docked-tabs';
}

/** How the areas are laid out now: two columns while the menu stands wide, one area at a time behind tabs in the forms with tabs, else under each other. */
export function menuLayout() {
  if (menuIsWide()) return 'wide';
  return menu.formPref === 'tabs' || menu.formPref === 'docked-tabs' ? 'tabs' : 'narrow';
}

/** The room the menu has, from the preview frame's left edge to its right (the window's by default), so it never lies over the panels or a column at the right. */
export function measureMenuRoom(left, right = window.innerWidth) {
  menu.min = Math.round(left) + 8;
  menu.room = Math.min(Math.round(right), window.innerWidth) - menu.min - 8;
}

/** The three areas, in the order of the keys 1, 2 and 3. */
export const MENU_AREAS = ['content', 'style', 'placement'];

/**
 * The keys of the areas: scrolls to the area and, outside the search field, focuses its first group head or button, so the next key is still the menu's.
 */
export function chooseArea(area, root = null) {
  if (!MENU_AREAS.includes(area)) return;
  menu.tab = area;
  // In a menu with tabs the area is drawn once its tab is chosen, so it is found on the next frame.
  requestAnimationFrame(() => {
    const col = root?.querySelector(`.emenu-cols [data-area="${area}"]`);
    if (!col) return;
    col.scrollIntoView({ block: 'start' });
    if (!document.activeElement?.closest('.menu-search')) col.querySelector('summary, button:not(.btn-icon, .head-reset, [data-cap-add])')?.focus();
  });
}

/* Pinned (lib/quick-row.js): what the owner pinned or took out, kept per block type in the browser. */
const quick = $state({ choices: readChoices(localStorage) });

export function quickChoice(type) {
  return quick.choices[type] ?? NO_CHOICE;
}

export function setQuickChoice(type, choice) {
  quick.choices = { ...quick.choices, [type]: choice };
  writeChoices(localStorage, $state.snapshot(quick.choices));
}

/** The pin beside a setting: the setting joins Pinned or leaves it. */
export function pinToggle(type, id) {
  setQuickChoice(type, togglePin(type, quickChoice(type), id));
}
