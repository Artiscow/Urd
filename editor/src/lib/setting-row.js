/** A setting found among the rows drawn, by the words the owner reads on it, lit and given the focus. */
import { FOCUSABLE } from './focus-home.js';

/**
 * The box round the setting in `root` that has these words: its row in its fold, or what a row outside a fold stands in; null where none has them.
 * @param {Element} root
 * @param {string} words
 * @returns {HTMLElement|null}
 */
export function settingNamed(root, words) {
  const scope = root.matches('.fold') ? '.fold-rows *' : '*';
  const found = [...root.querySelectorAll(scope)].filter((el) => (!el.children.length || el.matches('.row-label')) && !el.closest('summary, .group-head') && el.textContent.trim() === words);
  const named = found.find((el) => el.closest('.row-label, .st-name, label, legend')) ?? found[0] ?? null;
  if (!named) return null;
  // A button's own words lead to the button, whatever setting it stands in.
  const button = named.closest('button, label.btn');
  if (button && !named.closest('.row-label')) return button;
  const setting = named.closest('.setting');
  if (setting) return setting;
  if (!named.closest('.fold-rows')) return named.closest('.row, button') ?? named;
  let row = named;
  while (row.parentElement && !row.parentElement.classList.contains('fold-rows')) row = row.parentElement;
  return row;
}

/**
 * Where a setting stands in a menu: its row, looked for in its group first, and the group; the group alone where the words are the group's name.
 * @param {Element} root
 * @param {{ words?: string, fold?: string, pin?: string }} want `pin`: the setting by its id in Pinned in place of its words
 * @returns {{ row: HTMLElement|null, group: HTMLElement|null }}
 */
export function settingIn(root, { words, fold = '', pin = '' }) {
  if (pin) return { row: root.querySelector(`.setting[data-pin="${CSS.escape(pin)}"]`), group: null };
  const group = fold ? root.querySelector(`[data-fold="${CSS.escape(fold)}"]`) : null;
  const inGroup = group && settingNamed(group, words);
  const isGroup = group && !group.matches('.bare') && group.querySelector(':scope > .fold-row > .name, :scope > .group-head .name')?.textContent.trim() === words;
  return { row: inGroup || (isGroup ? null : settingNamed(root, words)), group };
}

/** What takes the focus in what was gone to: its first control, but for a «?», a way back, a pin and what stands in a group's head. */
export const controlOf = (target) => [target, ...target.querySelectorAll(FOCUSABLE)].find((el) => el.matches(FOCUSABLE) && !el.closest('summary, .help-mark, .row-back, .menu-pin, .group-head'));

/** The fields a finger's press brings the keys of the screen up for. */
const TYPED = 'textarea, input:not([type="file"], [type="checkbox"], [type="radio"], [type="range"], [type="color"])';

/** Gives the focus to what was gone to: `first`, else its control; on `touch` never to a field to type in, whose row or `head` takes it. */
export function focusSetting(target, { touch = false, head = null, first = null } = {}) {
  let to = first ?? controlOf(target) ?? head ?? target;
  if (touch && to.matches(TYPED)) to = head ?? (to === target ? target.parentElement : target);
  if (!to.matches(FOCUSABLE) && to.localName !== 'summary') to.tabIndex = -1;
  to.focus({ preventScroll: true });
}

/** Lights what was gone to for a moment: a row, or the fold itself. */
export function lightRow(row) {
  row.classList.add('row-lit');
  setTimeout(() => row.classList.remove('row-lit'), 1900);
}

/** Lights a fold's head for a moment. */
export function lightFold(fold) {
  fold.classList.add('fold-lit');
  setTimeout(() => fold.classList.remove('fold-lit'), 1400);
}
