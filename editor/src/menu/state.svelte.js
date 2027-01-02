/**
 * The element menu's own state, shared by every copy of the menu: its room, its search, its tab and Pinned.
 */
import { partsOf } from './parts.js';
import { readChoices, writeChoices, togglePin, NO_CHOICE } from '../lib/quick-row.js';

/** The card's width with the settings of what is selected (.block-menu), and a small window's with one group from a bar tool (.block-menu.small). */
export const MENU_CARD_W = 360;
export const MENU_SMALL_W = 320;

export const menu = $state({
  /** How folds behave: as they were `left`, `one` open at a time in an area, or `all` open. */
  foldsPref: 'left',
  /** The first setting of a fold and the changed ones with the rest added from a `menu`, or every setting `shown`. */
  extraPref: 'menu',
  /** How a look is chosen: a `row` that opens the design picker, or the designs' pictures `inline`. */
  designsPref: 'row',
  /** What stands first: the `search`, or the `pinned` rows over the tabs, or the same rows as `tiles`. */
  shortcutsPref: 'search',
  /** How the list of what a block can take is drawn: a `list`, or `tiles` in two columns. */
  capListPref: 'list',
  /** How a capability is added: `folded` in a column of names, from the menu's `head`, or by `chips`, a `button` or `icons`. */
  capAddPref: 'folded',
  /** The tab chosen, for the session, so another block opens at the same one. */
  tab: 'content',
  /** The block whose phone settings stand open in place of its tabs, by its id, or null. */
  phoneFor: null,
  /** The part of a block whose settings stand in place of its tabs, as { blockId, id, focus }, or null. */
  partFor: null,
  /** The left edge the admin's own panels leave free for the floating menu. */
  min: 8,
  /** What stands in the settings' search. */
  query: '',
  /** Where the owner dragged the floating menu, kept for the session; null = beside the block (lib/menu-place.js). */
  place: null,
});

/** Whether a block's phone settings stand open. */
export function phoneOpen(block) {
  return menu.phoneFor !== null && menu.phoneFor === block?.blockId;
}

/** The part of this block whose settings stand open (menu/parts.js), or null. */
export function partOpen(block) {
  const at = menu.partFor;
  return at && at.blockId === block?.blockId ? partsOf(block).find((part) => part.id === at.id) ?? null : null;
}

/** Opens a part of a block in place of its tabs, Design the tab under it; `focus` gives its first setting the focus. */
export function openPart(blockId, id, { focus = false } = {}) {
  menu.phoneFor = null;
  menu.query = '';
  menu.tab = 'style';
  menu.partFor = { blockId, id, focus };
}

/** Back to the tabs, from the phone's settings or from a part. */
export function showTabs() {
  menu.phoneFor = null;
  menu.partFor = null;
}

/** The room the menu has from the preview frame's left edge, so it never lies over the panels. */
export function measureMenuRoom(left) {
  menu.min = Math.round(left) + 8;
}

/** The three areas, in the order of the keys 1, 2 and 3. */
export const MENU_AREAS = ['content', 'style', 'placement'];

/**
 * The keys of the areas: scrolls to the area and, outside the search field, focuses its first group head or button, so the next key is still the menu's.
 */
export function chooseArea(area, root = null) {
  if (!MENU_AREAS.includes(area)) return;
  showTabs();
  menu.tab = area;
  // The area is drawn once its tab is chosen, so it is found on the next frame.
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
