/** A change shown on the page: lit while the pointer rests on its row in the undo list, opened and selected at a press there, and outlined a moment after an undo. */
import { tick } from 'svelte';
import { stepPlace } from '../lib/step-name.js';
import { pageState } from './page.svelte.js';
import { previewState } from './preview.svelte.js';
import { siteState } from './site.svelte.js';
import { touchState } from './touch.svelte.js';

/** Where what the pointer rests on, or a press has shown, stands; null while nothing is lit so. */
let held = null;
/** Where the change an undo or a redo has outlined for a moment stands, ahead of `held`. */
let flashed = null;
/** Where the change last brought into sight stands. */
let brought = null;

/** Lights the change on the page, where the page it was made on is the open one. */
function light() {
  const lit = flashed ?? held;
  const here = lit?.pageId === pageState.pageId ? lit : null;
  previewState.bridge?.sendLight(here?.blocks ?? [], here?.section ?? undefined);
}

/** Lights a place while the page stands still; null takes that light away and leaves an undo's outline its time. */
function hold(place) {
  held = place;
  if (place) flashed = null;
  light();
}

/** Lights the blocks or the section a change was made to; null takes the light away. */
const lightStep = (step) => hold(stepPlace(step));

/** Lights blocks or a section of the open page, as a row under the pointer stands for them; none takes the light away. */
const lightHere = (blocks, section = null) => hold(blocks.length || section ? { pageId: pageState.pageId, blocks, section } : null);

/** Brings what a change was made to into sight: one block selected, a section at work, and several blocks lit alone. */
function stand({ blocks, section }) {
  const { bridge } = previewState;
  const { sections } = pageState.store.data;
  if (blocks.length === 1 && sections.some((s) => s.blocks.some((b) => b.id === blocks[0]))) bridge?.sendSelect(blocks[0], true);
  else {
    // No block selected before stays so, its settings open beside another change.
    pageState.selectedBlock = null;
    bridge?.sendDeselect();
    if (sections.some((s) => s.id === section)) pageState.onSelectSection({ sectionId: section });
    if (pageState.activeSectionId) bridge?.sendActiveSection(pageState.activeSectionId);
    bridge?.sendShow(blocks, section ?? undefined);
  }
  light();
}

/** Shows a change where it stands, on its own page, over the phone layout's sheet; returns false for one that stands on no page of the site. */
function showStep(step) {
  const place = stepPlace(step);
  if (!place || !siteState.siteDraft.pages.some((page) => page.id === place.pageId)) return false;
  held = place;
  flashed = null;
  brought = place;
  touchState.restSheet();
  if (place.pageId !== pageState.goingTo) pageState.selectPage(place.pageId);
  previewState.onceReady(place.pageId, () => stand(place));
  return true;
}

/** How long what an undo or a redo changed stands outlined, in ms. */
const FLASH_MS = 1500;

/** How much of the page the line at its foot lies over, in the page's own px. */
function underLine() {
  const line = document.querySelector('.status-lines .stand')?.parentElement.getBoundingClientRect();
  const frame = previewState.iframeEl?.getBoundingClientRect();
  if (!line || !frame?.height) return 0;
  return Math.max(0, Math.round((frame.bottom - line.top) * (previewState.iframeEl.contentWindow.innerHeight / frame.height)));
}

/** Brings what an undo or a redo changed into sight, clear of the line that tells of it, and outlines it for a moment. */
function flashStep(step) {
  const place = stepPlace(step);
  // The light of a change shown by a press gives way; the pointer's stands again afterwards.
  if (held === brought) held = null;
  flashed = null;
  brought = place;
  if (!place) return light();
  previewState.onceReady(place.pageId, async () => {
    // The line has its height once the change is drawn.
    await tick();
    if (brought !== place) return;
    flashed = place;
    previewState.bridge?.sendShow(place.blocks, place.section ?? undefined, underLine());
    light();
    previewState.onceShown(() => setTimeout(() => {
      if (flashed !== place) return;
      flashed = null;
      light();
    }, FLASH_MS));
  });
}

export const stepShownState = { lightStep, lightHere, showStep, flashStep };
