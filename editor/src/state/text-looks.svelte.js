/** How the site draws each level in the selected text (urd-text-looks), measured on the page for the settings of the whole text. */
import { previewState } from './preview.svelte.js';

let blockId = $state(null);
/** Each level's {font, size, weight, style, caps, transform, line, tracking}, by 'p' and 'h1' to 'h6'. */
let looks = $state.raw({});

/** How long after a change the page is asked once more, when a new width or a new theme has been drawn. */
const SETTLED_MS = 300;

/** The page's answer; one that says the same changes nothing. */
function onTextLooks(msg) {
  if (typeof msg?.blockId !== 'string' || !msg.looks || typeof msg.looks !== 'object') return;
  if (msg.blockId === blockId && JSON.stringify(msg.looks) === JSON.stringify(looks)) return;
  blockId = msg.blockId;
  looks = msg.looks;
}

/** Asks the page for a text's levels now and once it has settled; the function handed back takes the second asking away. */
function ask(id) {
  previewState.bridge?.sendAskLooks(id);
  const again = setTimeout(() => previewState.bridge?.sendAskLooks(id), SETTLED_MS);
  return () => clearTimeout(again);
}

export const textLooksState = {
  onTextLooks,
  ask,
  /** A block's levels as last measured, none until the page has answered for it. */
  of: (id) => (id === blockId ? looks : {}),
};
