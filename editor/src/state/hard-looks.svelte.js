/** Which of the selected block's designs are hard to read where it stands (urd-hard-designs), measured on the page for the choice of its design. */
import { previewState } from './preview.svelte.js';

let blockId = $state(null);
let ids = $state.raw([]);

/** How long after a change the page is asked once more, when a new theme or a new background has been drawn. */
const SETTLED_MS = 300;

/** The page's answer; one that says the same changes nothing. */
function onHardDesigns(msg) {
  if (typeof msg?.blockId !== 'string' || !Array.isArray(msg.ids)) return;
  if (msg.blockId === blockId && msg.ids.join() === ids.join()) return;
  blockId = msg.blockId;
  ids = msg.ids.filter((id) => typeof id === 'string');
}

/** Asks the page for a block's designs now and once it has settled; the function handed back takes the second asking away. */
function ask(id) {
  previewState.bridge?.sendAskHard(id);
  const again = setTimeout(() => previewState.bridge?.sendAskHard(id), SETTLED_MS);
  return () => clearTimeout(again);
}

export const hardLooksState = {
  onHardDesigns,
  ask,
  /** A block's designs that are hard to read, none until the page has answered for it. */
  of: (id) => (id === blockId ? ids : []),
};
