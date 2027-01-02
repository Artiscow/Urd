/**
 * Words pressed to be written in the phone view (block-words.js): the line over the page that says those every screen shares change everywhere.
 */

/** How long the line stands after a press, in ms. */
const STANDS_MS = 6000;

/** The block whose shared words were pressed, while the line stands, else null. */
let blockId = $state(null);
let timer = 0;

/** A press in words: on shared ones the line comes, or stands on for its time anew; on others it goes. */
function onWordsPressed(msg) {
  clearTimeout(timer);
  blockId = msg?.shared === true && typeof msg.blockId === 'string' ? msg.blockId : null;
  if (blockId) timer = setTimeout(() => { blockId = null; }, STANDS_MS);
}

export const sharedWordsState = {
  get blockId() { return blockId; },
  onWordsPressed,
};
