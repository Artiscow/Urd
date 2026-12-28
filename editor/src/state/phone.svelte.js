/**
 * The phone layout's own state (ADR-0041): what its sheet shows and how high it stands, its bars as the page scrolls, and the ways back.
 */
import { tick, untrack } from 'svelte';
import { barsAfterScroll, pullEnd, sheetHeight, swipeEnd } from '../lib/layout.js';
import { chromeZoom } from '../lib/chrome-zoom.js';
import { menuDocked } from '../menu/state.svelte.js';
import { draftsState } from './drafts.svelte.js';
import { layoutState } from './layout.svelte.js';
import { pageState } from './page.svelte.js';
import { previewState } from './preview.svelte.js';
import { searchState } from './search.svelte.js';
import { shellState } from './shell.svelte.js';

/** What «More» opens inside the sheet, each with «More» as the way back over its name. */
export const MORE_VIEWS = ['steps', 'help', 'person'];

/** What the sheet shows besides the panels: `publish`, `more` or one of MORE_VIEWS. */
let view = $state(null);
/** The row of «More» the inner view was opened from, which the way back gives the focus to. */
let cameFrom = '';

const sheetView = $derived(layoutState.phoneLayout && !shellState.activePanel ? view : null);

/** The part of the admin the sheet belongs to, which its button in a bar marks: a destination, `publish` or `more`; null while none is open. */
const sheetOf = $derived.by(() => {
  if (!layoutState.phoneLayout) return null;
  if (shellState.activePanel) return shellState.activePanel === 'properties' ? 'design' : (shellState.activeDestination ?? 'more');
  if (!sheetView) return null;
  return sheetView === 'publish' ? 'publish' : 'more';
});

/** The part whose sheet has been pulled up to its full height. */
let tallFor = $state(null);
const tall = $derived(sheetOf !== null && tallFor === sheetOf);

/** How far a finger holds the sheet from where it stands, in its own px: down is above zero. Null while no finger holds it. */
let pull = $state(null);

/** The sheet's height and how far down it is held, in its own px, drawn at «Text size». */
const sheetBox = $derived.by(() => {
  const zoom = shellState.adminTextSize && chromeZoom();
  const settings = shellState.activePanel === 'properties';
  return { height: sheetHeight({ room: previewState.frameH / zoom, tall, settings, pull: pull ?? 0 }), down: Math.max(0, pull ?? 0) };
});

/** Opens a view in the sheet, or closes the sheet with the view that stands open. */
function toggleView(id) {
  if (sheetView === id || (id === 'more' && MORE_VIEWS.includes(sheetView))) {
    closeSheet();
    return;
  }
  openView(id);
}

/** Opens a destination in the sheet on the tab it was left on, or closes the sheet it stands open in. */
function toggleDestination(id) {
  if (sheetOf === id) {
    closeSheet();
    return;
  }
  searchState.searchOpen = false;
  shellState.openDestination(id);
}

function openView(id) {
  shellState.closePanel();
  shellState.toolMenu = null;
  searchState.searchOpen = false;
  view = id;
}

/** One of «More»'s rows opened inside the sheet. */
function openInside(id) {
  cameFrom = id;
  openView(id);
  focusIn('.column-back');
}

/** «More» over an inner view's name: back to its rows, the row it was opened from in focus. */
function backToMore() {
  view = 'more';
  focusIn(`[data-more="${cameFrom}"] .press`);
}

function focusIn(selector) {
  tick().then(() => shellState.panelEl?.querySelector(selector)?.focus({ preventScroll: true }));
}

/** Closes the sheet; the focus, where it stood in it, goes back to the button that opens it. */
function closeSheet() {
  const of = sheetOf;
  if (shellState.panelEl?.contains(document.activeElement)) document.querySelector(`[data-opens-sheet="${of}"]`)?.focus({ preventScroll: true });
  view = null;
  if (shellState.activePanel) shellState.closePanel();
}

/** The sheet follows the finger on its tip. */
function pullSheet(by) {
  pull = by / chromeZoom();
}

/** Where the pull leaves the sheet; a tap on the tip changes between its two heights. */
function endPull(by) {
  const end = pullEnd({ by: by / chromeZoom(), tall });
  if (end === 'closed') {
    closeSheet();
    return;
  }
  pull = null;
  tallFor = end === 'tall' ? sheetOf : null;
}

/** The height a swipe's sheet opens at, in its own px, and 0 while no swipe draws one. */
let swiped = 0;

/** A swipe up from the tab bar opens a sheet, still under the window's edge. */
function startSwipe(open) {
  open();
  swiped = sheetBox.height;
  pull = swiped;
}

/** The sheet follows the finger, `up` px above the tab bar. */
function swipeSheet(up) {
  pull = swiped - up / chromeZoom();
}

/** Where the swipe leaves the sheet. */
function endSwipe(up) {
  const zoom = chromeZoom();
  const end = swipeEnd({ up: up / zoom, room: previewState.frameH / zoom });
  swiped = 0;
  if (end === 'closed') {
    closeSheet();
    return;
  }
  pull = null;
  tallFor = end === 'tall' ? sheetOf : null;
}

/** The bars over the page's scroll (lib/layout.js barsAfterScroll). */
let bars = $state.raw({ away: false, top: 0, max: 0, up: 0 });
/** Whether the bars have slid away: never under an open sheet or search. */
const barsAway = $derived(layoutState.barsSlide && bars.away && sheetOf === null && !searchState.searchOpen);

/** The page in the canvas was scrolled. */
function pageScrolled(now) {
  bars = barsAfterScroll(bars, now);
}

/** Brings the bars back, as the focus comes into one or another page opens. */
function showBars() {
  if (bars.away) bars = { ...bars, away: false, up: 0 };
}

/** Whether a sheet, the search or what fills the screen lies over the status line. */
const statusCovered = $derived(layoutState.phoneLayout && (searchState.searchOpen || draftsState.draftsOpen || shellState.settingsOpen || (sheetOf !== null && (!layoutState.opensBeside || sheetOf === 'publish'))));

/** What the canvas is told of the layout: it draws its bars and menus itself in the phone's, with room to scroll its last part above an open sheet. */
const canvasLayout = $derived.by(() => {
  const settings = shellState.activePanel === 'properties';
  const zoom = shellState.adminTextSize && chromeZoom();
  const covered = sheetOf === null || layoutState.opensBeside ? 0 : zoom * sheetHeight({ room: previewState.frameH / zoom, settings });
  return { phone: layoutState.phoneLayout, covered: Math.round(covered / (previewState.scale || 1)), settings };
});

/**
 * A tap on the page (urd-page-tap): on a block it opens its settings, and the next one closes them, as one on a bare spot or in a text and «More» do.
 * @param {{blockId: string|null, again?: boolean, writing?: boolean, menu?: boolean}} msg
 */
function pageTapped({ blockId, again = false, writing = false, menu = false }) {
  if (!layoutState.phoneLayout) return;
  const open = shellState.activePanel === 'properties';
  // A menu needs the room a sheet covers, and what stands beside the page covers none of it.
  if (menu && layoutState.opensBeside) return;
  if (menu || writing || !blockId || (again && open)) {
    if (open || menu) closeSheet();
    return;
  }
  if (!open) shellState.activePanel = 'properties';
}

/** What stands open over the page, as steps back to it: 1 for a sheet, the search or a window that fills the screen, 2 for a view inside «More». */
const level = $derived.by(() => {
  if (!layoutState.phoneLayout) return 0;
  if (MORE_VIEWS.includes(sheetView)) return 2;
  return sheetOf !== null || searchState.searchOpen || draftsState.draftsOpen || shellState.settingsOpen ? 1 : 0;
});

/** One step back: out of a view inside «More», else what stands open closes. */
function stepBack() {
  if (searchState.searchOpen) searchState.searchOpen = false;
  else if (shellState.settingsOpen) shellState.settingsOpen = false;
  else if (draftsState.draftsOpen) draftsState.closeDrafts();
  else if (MORE_VIEWS.includes(sheetView)) backToMore();
  else closeSheet();
}

/** The effects of this module, run once by the shell at its start. */
export function effects() {
  // A panel opened from anywhere takes the sheet, and the computer layout has no views of its own.
  $effect(() => {
    if (shellState.activePanel || !layoutState.phoneLayout) view = null;
  });

  // The search comes down over the page alone.
  $effect(() => {
    if (searchState.searchOpen && sheetOf !== null) untrack(closeSheet);
  });

  // Another sheet, or a sheet opened anew, stands at the height it opens at; one that closes goes from where the finger left it.
  $effect.pre(() => {
    const of = sheetOf;
    untrack(() => {
      if (tallFor !== of) tallFor = null;
      if (of !== null && !swiped) pull = null;
      if (of !== null) showBars();
    });
  });

  // While a saved draft is looked at no panel stands over it.
  $effect(() => {
    if (layoutState.phoneLayout && previewState.looking && shellState.activePanel) untrack(closeSheet);
  });

  // A window that becomes a phone's takes the open menu into the sheet, and one that becomes a computer's leaves the sheet's settings to the menu's own place.
  let wasPhone = layoutState.phoneLayout;
  $effect(() => {
    const phone = layoutState.phoneLayout;
    const floating = phone && pageState.blockMenu;
    untrack(() => {
      if (floating) {
        pageState.blockMenu = null;
        shellState.activePanel = 'properties';
      }
      if (wasPhone && !phone && shellState.activePanel === 'properties' && !menuDocked()) shellState.closePanel();
    });
    wasPhone = phone;
  });

  // The settings' sheet goes with what they were of.
  $effect(() => {
    if (layoutState.phoneLayout && shellState.activePanel === 'properties' && !pageState.selectedBlock && !pageState.activeSectionId) untrack(closeSheet);
  });

  // Another page starts at its top, with the bars over it.
  $effect(() => {
    void pageState.pageId;
    bars = { away: false, top: 0, max: 0, up: 0 };
  });

  $effect(() => {
    previewState.bridge?.sendAdminLayout(canvasLayout);
  });

  /* The phone's Back closes what stands open, one step at a time: each step has an entry in the browser's history, and a step closed any other way leaves its entry. */
  $effect(() => {
    const onBack = (event) => {
      const to = event.state?.urdSheet ?? 0;
      for (let steps = 0; level > to && steps < 4; steps += 1) stepBack();
      pageState.keepAddress();
    };
    window.addEventListener('popstate', onBack);
    return () => window.removeEventListener('popstate', onBack);
  });
  $effect(() => {
    for (let at = (history.state?.urdSheet ?? 0) + 1; at <= level; at += 1) history.pushState({ ...history.state, urdSheet: at }, '');
  });

  // Escape takes one step back, unless something over the sheet answers it first.
  $effect(() => {
    if (sheetOf === null) return;
    const onKey = (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented || shellState.confirmBox || pageState.blockMenu || searchState.searchOpen || draftsState.draftsOpen) return;
      if (event.target instanceof Element && event.target.closest('dialog') || shellState.panelEl?.querySelector(':popover-open')) return;
      event.preventDefault();
      stepBack();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });
}

/** What the other parts read and write through, and the effects the shell runs once. */
export const phoneState = {
  get sheetView() { return sheetView; },
  get sheetOf() { return sheetOf; },
  get sheetTall() { return tall; },
  get sheetBox() { return sheetBox; },
  /** Whether a finger holds the sheet, which then follows it at once; one let go to close slides out from where it stands. */
  get sheetHeld() { return pull !== null && sheetOf !== null; },
  toggleView,
  toggleDestination,
  openInside,
  backToMore,
  closeSheet,
  pullSheet,
  endPull,
  startSwipe,
  swipeSheet,
  endSwipe,
  get barsAway() { return barsAway; },
  pageScrolled,
  showBars,
  pageTapped,
  get canvasLayout() { return canvasLayout; },
  get statusCovered() { return statusCovered; },
  effects,
};
