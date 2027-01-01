/**
 * The phone and the tablet layout's state (ADR-0041): what the sheet and the pop-ups show, how high a sheet stands, the phone's bars, and the ways back.
 */
import { tick, untrack } from 'svelte';
import { BARS, barsAfterScroll, leftOpen, openOver, pullEnd, sheetHeight, swipeEnd } from '../lib/layout.js';
import { folds } from '../lib/folds.svelte.js';
import { holdFocus } from '../lib/keep-focus.js';
import { groupOfRow } from '../lib/settings-model.js';
import { draftsState } from './drafts.svelte.js';
import { layoutState } from './layout.svelte.js';
import { pageState } from './page.svelte.js';
import { previewState } from './preview.svelte.js';
import { searchState } from './search.svelte.js';
import { selectionSettings } from './selection-settings.svelte.js';
import { shellState } from './shell.svelte.js';

/** The views opened inside another, each by the one it is opened from, which is the way back over its name. */
const OPENED_FROM = { steps: 'more', zoom: 'more', help: 'more', person: 'more', sizes: 'views' };

/** The views both layouts have. */
const SHARED = ['publish', 'more', 'steps', 'help', 'person'];

/** The layouts' own view that stands open: `publish`, `more`, the tablet layout's `views`, or one of OPENED_FROM. */
let view = $state(null);
/** The row the inner view was opened from, which the way back gives the focus to. */
let cameFrom = '';

/** The view the phone layout's sheet shows in a panel's place, and the one a pop-up of the tablet layout shows, beside whatever panel is open. */
const sheetView = $derived(layoutState.phoneLayout && !shellState.activePanel ? view : null);
const popView = $derived(layoutState.tabletLayout ? view : null);
const openedFrom = $derived(OPENED_FROM[sheetView ?? popView] ?? null);
/** The button in the tablet layout's bar whose pop-up is open: `publish`, `more` or `views`. */
const popOf = $derived(popView && (openedFrom ?? popView));

/** Whether what lies over the page holds the settings of the selection. */
const ofSelection = $derived(shellState.activePanel === 'properties');

/** The part of the admin that what lies over the page belongs to, which its button marks: a destination, `publish` or `more`; null while nothing does. */
const sheetOf = $derived.by(() => {
  if (!layoutState.touchLayout) return null;
  if (shellState.activePanel) return ofSelection ? 'design' : (shellState.activeDestination ?? 'more');
  return sheetView && (openedFrom ?? sheetView);
});

/** The part whose sheet has been pulled up to its full height. */
let tallFor = $state(null);
const tall = $derived(sheetOf !== null && tallFor === sheetOf);

/** How far a finger holds the sheet from where it stands, in its own px: down is above zero. Null while no finger holds it. */
let pull = $state(null);

/** What the sheet has to stand in, in its own px, drawn at «Text size»: the height between the phone layout's bars, or under the tablet layout's. */
const sheetIn = $derived.by(() => {
  if (layoutState.tabletLayout) return { room: layoutState.windowH - BARS.top, as: 'tablet' };
  return { room: previewState.frameH / layoutState.chrome, as: ofSelection ? 'settings' : 'other' };
});

/** The sheet's height and how far down it is held, in its own px. */
const sheetBox = $derived({ height: sheetHeight({ ...sheetIn, tall, pull: pull ?? 0 }), down: Math.max(0, pull ?? 0) });

/** Opens a view, or closes the one that stands open, from inside it too. */
function toggleView(id) {
  if ((openedFrom ?? sheetView ?? popView) === id) closeView();
  else openView(id);
}

/** Closes the view that stands open: the phone layout's sheet, or the tablet layout's pop-up alone. */
function closeView() {
  if (layoutState.phoneLayout) closeSheet();
  else view = null;
}

/** A pop-up of the tablet layout's bar was opened or closed, by its button or by a press elsewhere. */
function popToggled(id, on) {
  if (on) openView(id);
  else if (popOf === id) view = null;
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
  if (layoutState.phoneLayout) shellState.closePanel();
  shellState.toolMenu = null;
  searchState.searchOpen = false;
  view = id;
}

/** A row that opens its view inside the one it stands in. */
function openInside(id) {
  cameFrom = id;
  openView(id);
  focusIn('.column-back');
}

/** The way back over an inner view's name: the view it was opened from, with its row in focus. */
function stepOut() {
  view = openedFrom;
  focusIn(`[data-inside="${cameFrom}"] button`);
}

/** The open pop-up's content, in the tablet layout's bar. */
let popEl = $state(null);

function focusIn(selector) {
  tick().then(() => (popView ? popEl : shellState.panelEl)?.querySelector(selector)?.focus({ preventScroll: true }));
}

/** Closes the sheet, and a pop-up over it unless `keepPopUp`; the focus, where it stood in the sheet, goes back to the button that opens it. */
function closeSheet({ keepPopUp = false } = {}) {
  const of = sheetOf;
  if (shellState.panelEl?.contains(document.activeElement)) document.querySelector(`[data-opens-sheet="${of}"]`)?.focus({ preventScroll: true });
  if (!keepPopUp || layoutState.phoneLayout) view = null;
  if (shellState.activePanel) shellState.closePanel();
}

/** Whether Urd settings lie over the page in the tablet layout, but in Preview, and whether over the whole window. */
const settingsOver = $derived(layoutState.tabletLayout && shellState.settingsOpen && previewState.chromeVisible);
const settingsAlone = $derived(settingsOver && !layoutState.settingsBeside);

/** Closes Urd settings; the focus, where it stood in them, goes back to what they were opened from, or to the button that opens them. */
function closeSettings() {
  const inside = settingsOver && shellState.panelEl?.contains(document.activeElement);
  shellState.settingsOpen = false;
  if (inside) tick().then(() => shellState.settingsHome()?.focus({ preventScroll: true }));
}

/** The sheet back at the height it opens at, so the page is seen over it. */
function restSheet() {
  pull = null;
  tallFor = null;
}

/** The sheet follows the finger on its tip. */
function pullSheet(by) {
  pull = by / layoutState.chrome;
}

/** Where the pull leaves the sheet; a tap on the tip changes between its two heights. */
function endPull(by) {
  const end = pullEnd({ by: by / layoutState.chrome, tall });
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
  pull = swiped - up / layoutState.chrome;
}

/** Where the swipe leaves the sheet. */
function endSwipe(up) {
  const end = swipeEnd({ up: up / layoutState.chrome, room: sheetIn.room });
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

/** Whether what is open lies over the status line: in the tablet layout the selection's sheet pulled up alone, which it stands on otherwise. */
const statusCovered = $derived.by(() => {
  if (layoutState.tabletLayout) return ofSelection && tall;
  return layoutState.phoneLayout && (searchState.searchOpen || draftsState.draftsOpen || shellState.settingsOpen || (sheetOf !== null && (!layoutState.opensBeside || sheetOf === 'publish')));
});

/** The ground under the page in the tablet layout, in px on screen, as app.css draws it. */
const UNDER_PAGE = 12;

/** What the canvas is told of the layout: how its bars and menus stand and a tap is read, and the room to scroll its last part above an open sheet. */
const canvasLayout = $derived.by(() => {
  const { phoneLayout: phone, tabletLayout: tablet, touchLayout: touch } = layoutState;
  const over = tablet ? ofSelection : sheetOf !== null && !layoutState.opensBeside;
  const covered = over ? layoutState.chrome * sheetHeight(sheetIn) - (tablet ? UNDER_PAGE : 0) : 0;
  return { touch, phone, covered: Math.round(covered / (previewState.scale || 1)), settings: ofSelection };
});

/**
 * A tap on the page (urd-page-tap): on a block it opens its settings, and the next one closes them, as one on a bare spot or in a text and «More» do.
 * @param {{blockId: string|null, again?: boolean, writing?: boolean, menu?: boolean}} msg
 */
function pageTapped({ blockId, again = false, writing = false, menu = false }) {
  if (!layoutState.touchLayout) return;
  const open = ofSelection;
  // A menu needs the room a sheet covers, and what stands beside the page covers none of it.
  if (menu && layoutState.opensBeside) return;
  if (menu || writing || !blockId || (again && open)) {
    if (open || (menu && layoutState.phoneLayout)) closeSheet();
    return;
  }
  if (!open) shellState.activePanel = 'properties';
}

/** Whether the Drafts window stands over the page, and not pinned there. */
const draftsOver = $derived(draftsState.draftsOpen && !draftsState.draftsPinned);

/** What stands open over the page, uppermost first, each a step back to it. */
const over = $derived(!layoutState.touchLayout ? [] : openOver({
  search: searchState.searchOpen,
  drafts: draftsOver,
  inner: openedFrom !== null,
  popUp: popOf !== null,
  settingsPage: settingsAlone && shellState.settingsInside,
  settings: shellState.settingsOpen,
  sheet: sheetOf !== null,
}));

/** How each closes, a view opened inside another by going back out of it. */
const CLOSES = {
  search: () => { searchState.searchOpen = false; },
  drafts: () => draftsState.closeDrafts(),
  inner: stepOut,
  popUp: closeView,
  settingsPage: () => shellState.leaveSettingsPage(),
  settings: closeSettings,
  sheet: closeSheet,
};

/** One step back: what stands uppermost closes. */
function stepBack() {
  CLOSES[over[0]]?.();
}

/** The group of Urd settings the focus stood in as the layout changed. */
let groupHeld = null;

/** Whether the focus stood in the settings of what is selected as the layout changed. */
let settingsHeld = false;

/** The group what is in focus stands in: a setting's, an open fold's or the tablet layout's page; null outside Urd settings. */
function groupInFocus() {
  const within = (what) => document.activeElement?.closest?.(what);
  const row = within('[data-st-row]');
  if (row) return groupOfRow(row.dataset.stRow)?.id ?? null;
  return within('.st-groups [data-fold]')?.dataset.fold ?? (within('.st-page') ? shellState.settingsGroup : null);
}

/**
 * Urd settings and Updates in the layout's form: a panel, a phone's window or sheet, or a tablet's pages, which any other panel takes the place of.
 */
function carrySettings(layout, before) {
  const { settingsOpen, activePanel } = shellState;
  if (layout === 'tablet') {
    if (activePanel === 'update') untrack(() => shellState.openSettingsPage('update'));
    else if (activePanel === 'settings') untrack(() => shellState.showSettings(true));
    else if (settingsOpen && (activePanel || searchState.searchOpen)) shellState.settingsOpen = false;
    if (groupHeld) untrack(() => shellState.openSettingsPage(groupHeld));
    return;
  }
  untrack(() => {
    const page = groupHeld ?? (before === 'tablet' && settingsOpen && shellState.settingsInside ? shellState.settingsGroup : null);
    if (page === 'update') {
      shellState.settingsOpen = false;
      Object.assign(shellState, { activePanel: 'update', panelPinned: true });
      return;
    }
    if (page) folds.set('settings', page, true);
    if (layout === 'computer' ? settingsOpen : activePanel === 'settings') {
      Object.assign(shellState, { settingsOpen: false, activePanel: null });
      shellState.showSettings(true);
    }
  });
}

/** The effects of this module, run once by the shell at its start. */
export function effects() {
  // What is in focus is found again in the form another layout gives it, before the one it stood in goes.
  let drawnAs = layoutState.layout;
  $effect.pre(() => {
    const { layout } = layoutState;
    if (layout === drawnAs) return;
    drawnAs = layout;
    const focus = holdFocus();
    groupHeld = untrack(groupInFocus);
    settingsHeld = Boolean(document.activeElement?.closest?.('[data-selection-settings]'));
    if (focus) tick().then(() => focus.back(untrack(() => sheetOf ?? (settingsOver ? 'settings' : shellState.activeDestination))));
  });

  // The person's view goes back to «More» as the sign-in ends under it.
  $effect(() => {
    if (view !== 'person' || shellState.auth?.loggedIn || shellState.authLocal) return;
    const inside = (popView ? popEl : shellState.panelEl)?.contains(document.activeElement);
    view = 'more';
    if (inside) focusIn('.row button');
  });

  // A panel opened from anywhere takes the phone layout's sheet; a view the phone's and the tablet's layout share goes with a change between them.
  let stands = layoutState.layout;
  $effect(() => {
    const { layout } = layoutState;
    const changed = layout !== stands;
    if ((changed && (layout === 'computer' || !SHARED.includes(untrack(() => view)))) || (layout === 'phone' && shellState.activePanel)) view = null;
    if (changed) shellState.toolMenu = null;
    carrySettings(layout, stands);
    groupHeld = null;
    stands = layout;
  });

  // In the phone layout the search comes down over the page alone.
  $effect(() => {
    if (layoutState.phoneLayout && searchState.searchOpen && sheetOf !== null) untrack(closeSheet);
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
    if (layoutState.touchLayout && previewState.looking && shellState.activePanel) untrack(closeSheet);
  });
  $effect(() => {
    if (previewState.looking && settingsOver) untrack(closeSettings);
  });

  // The selection's open settings follow the layout into the sheet, unless a panel stands beside them, and out of it where the focus stood in them.
  let wasTouch = layoutState.touchLayout;
  let stood = false;
  $effect(() => {
    const touch = layoutState.touchLayout;
    const open = touch ? Boolean(pageState.blockMenu) || (!wasTouch && stood)
      : selectionSettings.settingsStanding && Boolean(pageState.selectedBlock) && (selectionSettings.settingsInPanel || !shellState.activePanel);
    untrack(() => {
      if (touch && (open || (!wasTouch && settingsHeld))) {
        pageState.blockMenu = null;
        shellState.activePanel = 'properties';
      }
      if (wasTouch && !touch && ofSelection) {
        shellState.closePanel();
        if (settingsHeld) pageState.openSelection({ held: true });
      }
    });
    if (touch !== wasTouch) settingsHeld = false;
    wasTouch = touch;
    stood = open;
  });

  // The settings' sheet goes with what they were of; the tablet layout's pop-up stands.
  $effect(() => {
    if (layoutState.touchLayout && ofSelection && !pageState.selectedBlock && !pageState.activeSectionId) untrack(() => closeSheet({ keepPopUp: true }));
  });

  // Another page starts at its top, with the bars over it.
  $effect(() => {
    void pageState.pageId;
    bars = { away: false, top: 0, max: 0, up: 0 };
  });

  $effect(() => {
    previewState.bridge?.sendAdminLayout(canvasLayout);
  });

  /* The device's Back closes what stands open, one step at a time: each has an entry in the browser's history, and one closed any other way leaves its entry. */
  let entry = 0;
  $effect(() => {
    entry = history.state?.urdSheet ?? 0;
    const onBack = (event) => {
      const to = event.state?.urdSheet ?? 0;
      const left = leftOpen({ open: over.length, from: entry, to });
      entry = to;
      for (let steps = 0; over.length > left && steps < 6; steps += 1) stepBack();
      pageState.keepAddress();
    };
    window.addEventListener('popstate', onBack);
    return () => window.removeEventListener('popstate', onBack);
  });
  $effect(() => {
    for (let at = (history.state?.urdSheet ?? 0) + 1; at <= over.length; at += 1) {
      history.pushState({ ...history.state, urdSheet: at }, '');
      entry = at;
    }
  });

  // Escape takes one step back, unless something over the sheet or the tablet layout's Urd settings answers it first.
  $effect(() => {
    if (sheetOf === null && !settingsOver) return;
    const onKey = (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented || shellState.confirmBox || pageState.blockMenu || searchState.searchOpen || draftsOver) return;
      if (event.target instanceof Element && event.target.closest('dialog, .drafts-window') || shellState.panelEl?.querySelector(':popover-open')) return;
      event.preventDefault();
      stepBack();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });
}

/** What the other parts read and write through, and the effects the shell runs once. */
export const touchState = {
  get sheetView() { return sheetView; },
  get popView() { return popView; },
  get popOf() { return popOf; },
  get openedFrom() { return openedFrom; },
  get popEl() { return popEl; },
  set popEl(v) { popEl = v; },
  get sheetOf() { return sheetOf; },
  get settingsOver() { return settingsOver; },
  get settingsAlone() { return settingsAlone; },
  closeSettings,
  get sheetTall() { return tall; },
  get sheetBox() { return sheetBox; },
  /** Whether a finger holds the sheet, which then follows it at once; one let go to close slides out from where it stands. */
  get sheetHeld() { return pull !== null && sheetOf !== null; },
  toggleView,
  toggleDestination,
  closeView,
  popToggled,
  openInside,
  stepOut,
  closeSheet,
  restSheet,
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
  /** How high over the foot of the page's room the tablet layout's status line stands, in its own px: on the selection's sheet. */
  get statusOver() { return layoutState.tabletLayout && ofSelection && !tall ? sheetBox.height : 0; },
  effects,
};
