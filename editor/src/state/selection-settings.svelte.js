/**
 * Where the settings of what is selected stand (ADR-0016 decision 3, settingsPlace in lib/layout.js): «The selection's settings», the fold, and the panel's place.
 */
import { tick, untrack } from 'svelte';
import { ta } from '$engine/i18n.js';
import { pressThenHome } from '../lib/focus-home.js';
import { holdFocus } from '../lib/keep-focus.js';
import { settingsPlace } from '../lib/layout.js';
import { blocksState } from './blocks.svelte.js';
import { layoutState } from './layout.svelte.js';
import { pageState } from './page.svelte.js';
import { shellState } from './shell.svelte.js';

/** «The selection's settings»: a `card` in a narrow window by default, or always `docked`; kept per browser. */
const PLACE_KEY = 'urd-selection-place';
let choice = $state(localStorage.getItem(PLACE_KEY) === 'docked' ? 'docked' : 'card');

function setSelectionPlace(v) {
  choice = v === 'docked' ? 'docked' : 'card';
  if (choice === 'card') localStorage.removeItem(PLACE_KEY);
  else localStorage.setItem(PLACE_KEY, 'docked');
}

const SELECTION_PLACE_OPTIONS = $derived([['card', ta('opt.selectionPlace.card')], ['docked', ta('opt.selectionPlace.docked')]]);

/** Whether the column at the right is folded to its slim tab; kept per browser. */
const FOLD_KEY = 'urd-selection-fold';
let folded = $state(localStorage.getItem(FOLD_KEY) === 'folded');

function foldSettings(on) {
  folded = on;
  if (on) localStorage.setItem(FOLD_KEY, 'folded');
  else localStorage.removeItem(FOLD_KEY);
}

/** Whether a panel opened since has the place back from the settings of what is selected, and the section whose settings were asked for. */
let steppedAside = $state(false);
let sectionAsked = $state(null);

const place = $derived(settingsPlace({
  touch: layoutState.touchLayout, width: layoutState.readW, always: choice === 'docked', panel: Boolean(shellState.activePanel) && shellState.panelPinned,
}));

/** Whether the settings stand in the open panel's place: a selected block's at once, a section's once they are asked for. */
const inPanel = $derived(place === 'panel' && !steppedAside
  && Boolean(pageState.selectedBlock || (sectionAsked && sectionAsked === pageState.activeSectionId)));

/** Whether the settings stand drawn beside the page or in the sheet, whatever is selected. */
const standing = $derived(place === 'sheet' ? shellState.activePanel === 'properties' : place === 'column' ? !folded : inPanel);

/** Something was selected on the page, or nothing: the settings may take the panel's place again. */
function selected(blockId) {
  steppedAside = false;
  if (blockId) sectionAsked = null;
}

/** A panel was opened: it has its own place while this selection stands. */
function stepAside() {
  steppedAside = true;
}

/** Opens the settings of what is selected where they stand; false where they stand in a card, which the caller places beside the selection. */
function openSettings() {
  if (place === 'card') return false;
  if (place === 'sheet') shellState.activePanel = 'properties';
  else if (place === 'column') foldSettings(false);
  else {
    steppedAside = false;
    sectionAsked = pageState.selectedBlock ? null : pageState.activeSectionId;
  }
  return true;
}

/** «Fold» on the settings: the column to its slim tab, which opens it again, and in the panel's place the panel with them, so the page has the room. */
function foldAway() {
  if (place === 'panel') {
    const dest = shellState.activeDestination ?? 'settings';
    pressThenHome(shellState.closePanel, () => document.querySelector(`[data-opens-sheet="${dest}"]`));
    return;
  }
  foldSettings(true);
  // The column, with the focus on its «Fold», stays drawn while it slides away.
  tick().then(() => document.querySelector('.settings-tab')?.focus());
}

/** The slim tab's press: the column again, with the focus on its «Fold». */
function unfold() {
  pressThenHome(() => foldSettings(false), () => document.querySelector('.settings-place .column-fold'));
}

/** The effects of this module, run once by the shell at its start. */
export function effects() {
  // Settings open in a card, or with the focus in them, stand on in the place another width of the window gives them, with the text half typed.
  let stood = { place: untrack(() => place), width: layoutState.readW };
  $effect.pre(() => {
    const now = { place, width: layoutState.readW };
    const was = stood;
    stood = now;
    if (now.place === was.place || [now.place, was.place].includes('sheet')) return;
    untrack(() => {
      const card = Boolean(pageState.blockMenu && !pageState.blockMenu.only);
      // A panel opened, or the choice changed, gives the settings another place with the window as it was: no card stands on beside it.
      if (now.width === was.width) {
        if (card) pageState.blockMenu = null;
        return;
      }
      const held = Boolean(document.activeElement?.closest?.('[data-selection-settings]'));
      if (!card && !held) return;
      const focus = held ? holdFocus() : null;
      if (now.place === 'card') pageState.openSelection({ held });
      else {
        pageState.blockMenu = null;
        openSettings();
      }
      tick().then(() => focus?.back());
    });
  });

  // The focus that stood in a panel goes to the settings that take its place.
  $effect.pre(() => {
    if (!inPanel) return;
    untrack(() => {
      if (!shellState.panelEl?.contains(document.activeElement)) return;
      tick().then(() => document.querySelector('.settings-place')?.focus({ preventScroll: true }));
    });
  });
}

/** What the other parts read and write through. */
export const selectionSettings = {
  /** `sheet`, `column`, `panel` or `card`. */
  get settingsPlace() { return place; },
  get settingsInPanel() { return inPanel; },
  get settingsStanding() { return standing; },
  get settingsFolded() { return folded; },
  /** The name over the settings: the block's kind, the section's, or the settings' own with nothing selected. */
  get settingsName() {
    if (pageState.selectedBlock) return blocksState.BLOCK_LABELS[pageState.selectedBlock.type] ?? pageState.selectedBlock.type;
    return pageState.activeSectionId ? ta('lbl.section') : ta('panel.properties');
  },
  /** What the settings are of, the key their scroll is kept under in every form; null with nothing selected. */
  get settingsOf() { return pageState.selectedBlock ? `menu:${pageState.selectedBlock.blockId}` : pageState.activeSectionId ? `menu:section:${pageState.activeSectionId}` : null; },
  get selectionPlace() { return choice; },
  setSelectionPlace,
  get SELECTION_PLACE_OPTIONS() { return SELECTION_PLACE_OPTIONS; },
  selected,
  stepAside,
  openSettings,
  foldAway,
  unfold,
  effects,
};
