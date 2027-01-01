/**
 * What is in focus in the admin as its layout changes, found again in the new layout's form with the text half typed in it and its caret.
 */
import { nodeAt, pathTo } from '$engine/caret-path.js';

/** What holds the search's field, and a panel's own fields, in each layout: the panel's or the sheet's content, the small window's, and Urd settings' window. */
const SEARCH = '.search-list';
const BODY = `#dest-panel, .block-menu-body, .st-card, .st-two, ${SEARCH}`;
/** What holds the settings of what is selected in every place they stand, whatever panel stands beside them. */
const SETTINGS = '[data-selection-settings]';
/** How many frames a panel is waited for. */
const FRAMES = 30;

const nameOf = (el) => el.getAttribute('aria-label') || el.labels?.[0]?.textContent.trim() || el.getAttribute('placeholder') || (el.isContentEditable ? '' : el.textContent.trim());
const alike = (body, el) => [...body.querySelectorAll(el.localName)].filter((other) => other.type === el.type);

/** The field that tells of its text when it is left: one whose text was written by `putText`, which the browser does not tell of. */
let owes = null;

/** The text half typed in a field and its caret; null for what takes no text. */
function textOf(el) {
  if (el.isContentEditable) {
    const range = getSelection()?.rangeCount ? getSelection().getRangeAt(0) : null;
    const inside = range && el.contains(range.startContainer) && el.contains(range.endContainer);
    return { html: el.innerHTML, caret: inside ? [pathTo(el, range.startContainer), range.startOffset, pathTo(el, range.endContainer), range.endOffset] : null };
  }
  if (el.localName !== 'textarea' && el.localName !== 'input') return null;
  return { value: el.value, caret: el.selectionStart === null ? null : [el.selectionStart, el.selectionEnd, el.selectionDirection], owed: owes === el };
}

/** Writes the text half typed into the field drawn anew, which tells of it when it is left, as the browser does of what is typed. */
function putText(el, { html, value, caret, owed }) {
  if (html !== undefined) {
    if (el.innerHTML !== html) {
      el.innerHTML = html;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const [start, end] = caret ? [nodeAt(el, caret[0]), nodeAt(el, caret[2])] : [];
    if (start && end) getSelection().setBaseAndExtent(start, caret[1], end, caret[3]);
    return;
  }
  // A text still owed is told of anew though the field shows it: a panel that closes drops what was typed in it.
  if (owed || (el.value !== value && el.type !== 'checkbox' && el.type !== 'radio')) {
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    owes = el;
    el.addEventListener('change', () => { if (owes === el) owes = null; }, { once: true });
    el.addEventListener('blur', () => { if (owes === el) el.dispatchEvent(new Event('change', { bubbles: true })); }, { once: true });
  }
  if (caret) el.setSelectionRange(...caret);
}

/**
 * Holds what is in focus outside the canvas; `back` gives the focus to its like in the new form, else to where `landing` says.
 * @returns {{back: (opened: string|null) => void}|null} null with nothing in focus, or the canvas
 */
export function holdFocus() {
  const el = document.activeElement;
  if (!el || el === document.body || el.localName === 'iframe') return null;
  const kind = el.closest(SETTINGS) ? SETTINGS : BODY;
  const body = el.closest(kind);
  const at = body ? alike(body, el).indexOf(el) : -1;
  const name = nameOf(el);
  const setting = el.closest('[data-st-row]');
  const inSetting = setting ? alike(setting, el).indexOf(el) : -1;
  const text = textOf(el);
  // A field taken away by the new layout is not left: the one drawn in its place tells of the text.
  owes = null;
  const search = body?.matches(SEARCH) ?? false;
  /** The same setting's control; else the field with the same name in what is drawn anew: at the same place in it, else the first. */
  const again = () => {
    const drawn = [...document.querySelectorAll(kind)].find((other) => other !== body && other.matches(SEARCH) === search && !other.closest('[inert]'));
    const row = setting && drawn?.querySelector(`[data-st-row="${setting.dataset.stRow}"]`);
    if (row) return alike(row, el)[inSetting] ?? row.querySelector('button, input');
    const all = drawn ? alike(drawn, el) : [];
    return nameOf(all[at] ?? document.body) === name ? all[at] : all.find((other) => nameOf(other) === name);
  };
  /** Where the focus lands with no like of the field: in the window that stands over the rest, else on the button that opens `opened`, or «More». */
  const landing = (opened) => ['dialog:modal :is(input, button)', ...[search ? 'search' : opened, 'more'].map((id) => `[data-opens-sheet="${id}"]`), '[data-opens-sheet]']
    .map((selector) => document.querySelector(selector)).find(Boolean);
  const back = (opened) => {
    let frames = 0;
    const put = () => {
      const now = document.activeElement;
      // The element stands on in the new layout, or the owner has gone on to another.
      if (now && now !== document.body && !now.closest('[inert]')) {
        if (now === el && text?.owed) owes = el;
        return;
      }
      const next = body && again();
      if (body && !next && ++frames < FRAMES) {
        requestAnimationFrame(put);
        return;
      }
      if (next) {
        next.focus({ preventScroll: true });
        if (text) putText(next, text);
        // One that is not drawn takes no focus.
        if (document.activeElement === next) return;
      }
      landing(opened)?.focus({ preventScroll: true });
    };
    put();
  };
  return { back };
}
