/**
 * What is in focus as the admin's layout changes (editor/src/lib/keep-focus.js) is found again in the panel drawn anew, with the text half typed in it and its caret,
 * and the focus lands on the button that opens the panel where the field has no like there.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { readFileSync } from 'node:fs';
import { ENGINE_DIR } from './_engine.mjs';

const { holdFocus } = await import('../editor/src/lib/keep-focus.js');

const SETTINGS = '[data-selection-settings]';
/** A field that takes text, in a panel's content. */
function field(label, value = '', type = 'text') {
  const heard = {};
  return {
    localName: 'input', type, value, selectionStart: value.length, selectionEnd: value.length, selectionDirection: 'none', told: [], textContent: '',
    getAttribute: (name) => (name === 'aria-label' ? label : null),
    closest(what) { return what === '[inert]' ? null : what === '[data-st-row]' ? this.row ?? null : what === SETTINGS && !this.body?.settings ? null : this.body; },
    focus() { document.activeElement = this; },
    setSelectionRange(...caret) { this.caret = caret; },
    addEventListener(type, run) { heard[type] = run; },
    dispatchEvent(event) { this.told.push(event.type); heard[event.type]?.(event); },
  };
}
const panel = (fields, search = false) => {
  const body = { matches: () => search, closest: () => null, querySelectorAll: () => fields };
  for (const one of fields) one.body = body;
  return body;
};
const page = (drawn, openers = {}) => {
  globalThis.document = { body: {}, activeElement: null, querySelectorAll: (selector) => (selector === SETTINGS ? drawn.filter((one) => one.settings) : drawn), querySelector: (selector) => openers[selector] ?? null };
};
globalThis.requestAnimationFrame = (run) => run();

test('the field at the same place gets the focus, the half typed text and the caret, and tells of the text when it is left', () => {
  const [name, other] = [field('Name', 'half'), field('Name', 'x')];
  const drawn = [panel([other, name])];
  page(drawn);
  name.focus();
  Object.assign(name, { selectionStart: 2, selectionEnd: 3 });
  const held = holdFocus();
  const [first, again] = [field('Name', 'x'), field('Name', '')];
  drawn.push(panel([first, again]));
  document.activeElement = document.body;
  held.back('pages');
  assert.equal(document.activeElement, again);
  assert.deepEqual([again.value, again.caret, again.told], ['half', [2, 3, 'none'], ['input']]);
  again.dispatchEvent(new Event('blur'));
  assert.deepEqual(again.told, ['input', 'blur', 'change'], 'as the browser tells of a text that was typed');
});

test('a setting\'s control is found in the same setting, whatever it says now, also where a row of its menu had the focus', () => {
  const settingsWith = (...controls) => {
    const row = { dataset: { stRow: 'layout' }, querySelectorAll: () => controls, querySelector: () => controls[0] };
    for (const one of controls) one.row = row;
    return Object.assign(panel([field('Find a setting'), ...controls]), { querySelector: (selector) => (selector === '[data-st-row="layout"]' ? row : null) });
  };
  for (const inFocus of [0, 1]) {
    const old = [field('By the window'), field('Tablet layout')];
    const drawn = [settingsWith(...old)];
    page(drawn);
    old[inFocus].focus();
    const held = holdFocus();
    const now = field('Tablet layout, chosen');
    drawn.push(settingsWith(now));
    document.activeElement = document.body;
    held.back('settings');
    assert.equal(document.activeElement, now);
  }
});

test('a field that stands elsewhere in the new form is found by its name, and one that is gone gives the focus to the panel\'s button', () => {
  const title = field('Title', 'ab');
  const drawn = [panel([title])];
  const opener = { focus() { document.activeElement = this; } };
  page(drawn, { '[data-opens-sheet="design"]': opener });
  title.focus();
  const held = holdFocus();
  const moved = field('Title', 'ab');
  drawn[1] = panel([field('Size', ''), moved]);
  document.activeElement = document.body;
  held.back('design');
  assert.equal(document.activeElement, moved);
  assert.deepEqual(moved.told, [], 'a text that is the same is no change');
  drawn[1] = panel([field('Size', '')]);
  document.activeElement = document.body;
  held.back('design');
  assert.equal(document.activeElement, opener);
});

test('a field of the selection\'s settings is found in the settings drawn anew, whatever panel stands open before them in the page', () => {
  const settings = (...fields) => Object.assign(panel(fields), { settings: true });
  const pages = panel([field('Find a page')]);
  const search = field('Find a setting', 'vi');
  const drawn = [pages, settings(search)];
  page(drawn);
  search.focus();
  const held = holdFocus();
  const again = field('Find a setting', '');
  drawn.push(settings(again));
  document.activeElement = document.body;
  held.back('pages');
  assert.equal(document.activeElement, again);
  assert.deepEqual([again.value, again.caret], ['vi', [2, 2, 'none']]);
});

test('a text half typed through two changes of layout is told of once, as the last field is left', () => {
  const first = field('Address', 'Q7om');
  const drawn = [panel([first])];
  page(drawn);
  first.focus();
  let held = holdFocus();
  const second = field('Address', 'om');
  drawn[0] = panel([second]);
  document.activeElement = document.body;
  held.back('pages');
  second.selectionStart = second.selectionEnd = 2;
  held = holdFocus();
  second.dispatchEvent(new Event('blur'));
  assert.deepEqual(second.told, ['input', 'blur'], 'taken away, not left');
  const third = field('Address', 'Q7om');
  drawn[0] = panel([third]);
  document.activeElement = document.body;
  held.back('pages');
  assert.deepEqual([third.caret, third.told], [[2, 2, 'none'], ['input']], 'typed still, for a panel that dropped it as it closed');
  third.dispatchEvent(new Event('blur'));
  assert.deepEqual(third.told, ['input', 'blur', 'change']);
});

test('a field that stands on through a change of layout still tells of its text', () => {
  const drawn = [panel([field('Address', 'Q7')])];
  page(drawn);
  drawn[0].querySelectorAll()[0].focus();
  const held = holdFocus();
  const next = field('Address', '');
  drawn[0] = panel([next]);
  document.activeElement = document.body;
  held.back('pages');
  holdFocus().back('pages');
  next.dispatchEvent(new Event('blur'));
  assert.deepEqual(next.told, ['input', 'blur', 'change']);
});

test('the focus lands in the window that stands over the rest, and on the button where the field found takes no focus', () => {
  const lands = () => ({ focus() { document.activeElement = this; } });
  const [modal, opener] = [lands(), lands()];
  const gone = field('Find', 'a');
  gone.body = null;
  page([], { 'dialog:modal :is(input, button)': modal, '[data-opens-sheet="more"]': opener });
  gone.focus();
  const held = holdFocus();
  document.activeElement = document.body;
  held.back(null);
  assert.equal(document.activeElement, modal);

  const width = field('Width', '50');
  const drawn = [panel([width])];
  page(drawn, { '[data-opens-sheet="design"]': opener });
  width.focus();
  const again = holdFocus();
  const folded = field('Width', '50');
  folded.focus = () => {};
  drawn[0] = panel([folded]);
  document.activeElement = document.body;
  again.back('design');
  assert.equal(document.activeElement, opener);
});

test('what stands on in the new layout keeps the focus, and nothing is held for the canvas', () => {
  const name = field('Name', 'ab');
  page([panel([name])]);
  name.focus();
  const held = holdFocus();
  const dialog = field('Search');
  dialog.body = null;
  dialog.focus();
  held.back('pages');
  assert.equal(document.activeElement, dialog);
  document.activeElement = { localName: 'iframe' };
  assert.equal(holdFocus(), null);
  document.activeElement = document.body;
  assert.equal(holdFocus(), null);
});

test('the canvas keeps a text being written as its form changes', () => {
  const urd = readFileSync(new URL('urd.js', ENGINE_DIR), 'utf8');
  const change = urd.slice(urd.indexOf("msg?.type === 'urd-viewport' && (msg.mode"));
  assert.match(change.slice(0, change.indexOf('} else if')), /typing\(\(\) => renderPage\(state\.page, state\.site, root, vp\(\)\)\);/);
});
