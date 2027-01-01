/** A change in the undo list shown on the page: lit while the pointer rests on its row, and opened, selected and brought into sight when the row is pressed. */
import { stepPlace } from '../lib/step-name.js';
import { pageState } from './page.svelte.js';
import { previewState } from './preview.svelte.js';
import { siteState } from './site.svelte.js';
import { touchState } from './touch.svelte.js';

/** Where the change lit stands; null while none is. */
let lit = null;

/** Lights the change on the page, where the page it was made on is the open one. */
function light() {
  const here = lit?.pageId === pageState.pageId ? lit : null;
  previewState.bridge?.sendLight(here?.blocks ?? [], here?.section ?? undefined);
}

/** Lights the blocks or the section a change was made to while the page stands still; null takes the light away. */
function lightStep(step) {
  lit = stepPlace(step);
  light();
}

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
  lit = place;
  touchState.restSheet();
  if (place.pageId !== pageState.pageId) pageState.selectPage(place.pageId);
  previewState.onceReady(place.pageId, () => stand(place));
  return true;
}

export const stepShownState = { lightStep, showStep };
