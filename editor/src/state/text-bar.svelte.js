/** The text tools' state (lib/TextStrip.svelte, TextToolbar.svelte): the text being written (urd-text-state), the commands back, the fold and the slide. */
import { previewState } from './preview.svelte.js';

/** The block of the text being written, or null while none is. */
let blockId = $state(null);
/** Its block's box in the canvas's own px, its bar above it included. */
let rect = $state(null);
/** What the selection holds: {level, quote, marks, size, font, colour, highlight, spacing, looks, linkable, ruled, step}. */
let selection = $state(null);
/** The line the caret stands on, {top, bottom} in the canvas's px, and how far the page is scrolled. */
let caret = $state(null);
let scrolled = $state(0);
/** Whether a pointer is held down on the canvas, while which the page stays where it is. */
let pressed = $state(false);

/** «Fold text tools»: the strip folded to its tab, kept per browser. */
const FOLDED_KEY = 'urd-text-strip-folded';
let folded = $state(localStorage.getItem(FOLDED_KEY) === '1');
/** How far the page stands slid down from under the strip, in px on screen (shell/PreviewStage.svelte). */
let slide = $state(0);
/** The strip's height in its own px, as it was last drawn. */
let height = $state(0);

/** The preview's word on the text being written: its place and its selection, or none (blockId null). */
function onTextState(msg) {
  blockId = typeof msg?.blockId === 'string' ? msg.blockId : null;
  rect = blockId && msg.rect ? msg.rect : null;
  selection = blockId && msg.state ? msg.state : null;
  caret = blockId && msg.caret ? msg.caret : null;
  scrolled = Number.isFinite(msg?.scrolled) ? msg.scrolled : 0;
  pressed = msg?.pressed === true;
}

/** A command of the bar on the text's selection; `focus` hands the focus back to the text, for the owner to go on typing. */
function run(cmd, value = null, focus = false) {
  previewState.bridge?.sendTextCommand(cmd, value, focus);
}

/** The writing ended from the editor: a press outside the bar. */
function end() {
  if (!blockId) return;
  previewState.bridge?.sendTextEnd();
  reset();
}

/** No text written: a new canvas, or another page. */
function reset() {
  blockId = null;
  rect = null;
  selection = null;
  caret = null;
  scrolled = 0;
  pressed = false;
}

/** The strip folded or shown; a browser that keeps nothing keeps it until the admin is loaded again. */
function setFolded(on) {
  folded = Boolean(on);
  try {
    if (folded) localStorage.setItem(FOLDED_KEY, '1');
    else localStorage.removeItem(FOLDED_KEY);
  } catch (error) {
    console.warn('Urd: the text strip\'s fold is kept until the admin is loaded again', error);
  }
}

export const textBarState = {
  get blockId() { return blockId; },
  get rect() { return rect; },
  get selection() { return selection; },
  get caret() { return caret; },
  get scrolled() { return scrolled; },
  get pressed() { return pressed; },
  get folded() { return folded; },
  setFolded,
  get slide() { return slide; },
  set slide(px) { slide = px; },
  get height() { return height; },
  set height(px) { height = px; },
  onTextState,
  run,
  end,
  reset,
};
