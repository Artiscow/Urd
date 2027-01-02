/**
 * The words of a block written on the page (ctx.write in render.js): loaded in the editor's preview alone, never for a visitor.
 */
import { ta } from './i18n.js';
import { PHONE_WORDS } from './push-model.js';

/** What a longer text can hold without words, and so is not empty. */
const HOLDS = 'img, table, hr, li';

const post = (msg) => window.parent?.postMessage(msg, location.origin);

/** Opens a node for plain text, where the browser has that mode, else for text it can format. */
function plainText(node) {
  try {
    node.contentEditable = 'plaintext-only';
  } catch {
    node.contentEditable = 'true';
  }
}

/** The editable texts typed in since they took the focus: their own undo is the browser's, which holds that typing (preview-edit.js). */
export const typedIn = new WeakSet();

/** Takes the line breaks pasted into one-line words out of them, the caret at their end; true where there were any. */
function oneLine(node) {
  if (!node.textContent.includes('\n')) return false;
  node.textContent = node.textContent.replace(/\s*\n\s*/g, ' ');
  const selection = document.getSelection();
  selection?.selectAllChildren(node);
  selection?.collapseToEnd();
  return true;
}

/**
 * Words inside a button cannot be written in, so a box drawn as the button stands in its place, and a press on it works the button, hidden beside it.
 * @param {HTMLButtonElement} button
 * @returns {HTMLElement} The button's words
 */
function drawnButton(button) {
  const box = document.createElement('span');
  box.className = button.className;
  box.setAttribute('role', 'button');
  box.tabIndex = 0;
  const words = document.createElement('span');
  words.textContent = button.textContent;
  box.appendChild(words);
  button.hidden = true;
  button.after(box);
  box.addEventListener('click', (event) => {
    if (!event.defaultPrevented) button.click();
  });
  box.addEventListener('keydown', (event) => {
    if (event.target !== box || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    button.click();
  });
  return words;
}

/**
 * A field of a block's words.
 * @typedef {object} Words
 * @property {HTMLElement} node
 * @property {string} key The prop the words belong to
 * @property {string} [hint] The dictionary key of the faint words the field shows emptied
 * @property {string} [name] What the editor asks for the field by (wordsNamed), else its prop
 * @property {boolean} [long] Takes line breaks
 * @property {boolean} [rich] Formatted text
 * @property {() => string} [empty] The words the field gets when it is left emptied
 * @property {() => unknown} [read] The prop's value, else the node's words
 */

/**
 * Opens a block's words for writing on the page, each change posted as the prop it belongs to (urd-edit `words`).
 * @param {HTMLElement} el The block element
 * @param {object} ctx The render context
 * @param {Words[]} fields
 */
export function writeWords(el, ctx, fields) {
  const type = ctx.section?.blocks?.find((b) => b.id === el.dataset.blockId)?.type;
  const onPhone = ctx.viewport === 'mobile';
  for (const { node: given, key, hint, name = key, long = false, rich = false, empty = null, read = null } of fields) {
    const node = given instanceof HTMLButtonElement ? drawnButton(given) : given;
    // Words the phone can have of its own are its own in the phone view (ADR-0033), every other word is shared.
    const phone = onPhone && Boolean(PHONE_WORDS[type]?.includes(key));
    const send = () => post({
      type: 'urd-edit',
      sectionId: ctx.section.id,
      blockId: el.dataset.blockId,
      words: { [key]: read ? read() : node.textContent ?? '' },
      ...(phone ? { phone: true } : {}),
    });
    if (rich) node.contentEditable = 'true';
    else plainText(node);
    node.dataset.words = name;
    if (hint || empty) node.dataset.hint = empty ? empty() : ta(hint);
    const line = !long && !rich;
    let rewritten = false;
    node.addEventListener('focus', () => { rewritten = false; });
    node.addEventListener('input', (event) => {
      if (line && oneLine(node)) rewritten = true;
      // Emptied of its words the node is emptied whole, so its hint shows (preview.css); a formatted text keeps a line just given a level.
      const bare = !node.textContent.trim() && !(rich && node.querySelector(HOLDS));
      if (bare && (!rich || event.inputType?.startsWith('delete'))) {
        node.replaceChildren();
        rewritten = true;
      }
      // The browser's undo does not hold what is rewritten here, so Ctrl+Z goes to the editor until the field is left.
      if (rewritten) typedIn.delete(node);
      send();
    });
    if (line) {
      node.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.isComposing) event.preventDefault();
      });
    }
    if (empty) {
      // Once the page stands still: a field drawn anew, as by an undo, has left the page and posts nothing.
      node.addEventListener('blur', () => setTimeout(() => {
        if (!node.isConnected || node.textContent.trim()) return;
        node.textContent = empty();
        send();
      }));
    }
    // A press that puts the caret here never works the link, the button or the label the words stand in.
    node.addEventListener('click', (event) => {
      if (node.isContentEditable) event.preventDefault();
    });
    if (onPhone) {
      const told = () => post({ type: 'urd-words-pressed', blockId: el.dataset.blockId, shared: !phone });
      node.addEventListener('focusin', told);
      // Each press tells it, also in words already being written.
      node.addEventListener('pointerup', () => {
        if (document.activeElement === node) told();
      });
    }
  }
}

/**
 * The words a block's settings lead to: the first field by its name, in a question unfolded for it.
 * @param {HTMLElement|null} el The block element
 * @param {string} name
 * @returns {HTMLElement|null}
 */
export function wordsNamed(el, name) {
  const node = el?.querySelector(`[data-words="${CSS.escape(name)}"]`) ?? null;
  const fold = node?.closest('details');
  if (fold) fold.open = true;
  return node;
}
