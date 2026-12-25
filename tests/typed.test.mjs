/**
 * What a visitor has typed survives a redraw (typed.js): a form or a checkout drawn again takes the values of the one before it, out of the open page alone.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { engineImport, ENGINE_DIR } from './_engine.mjs';

const { carryTyped, emptyTyped, valueOf } = await engineImport('typed.js');

const text = (value = '') => ({ type: 'text', value });
const box = (checked = false) => ({ type: 'checkbox', checked, value: 'on' });
/** A native select: a value none of its options has leaves it without a choice, as in a browser. */
const select = (options) => ({
  type: 'select-one', options: ['', ...options], selectedIndex: 0,
  get value() { return this.options[this.selectedIndex] ?? ''; },
  set value(to) { this.selectedIndex = this.options.indexOf(to); },
});
const group = (options) => {
  const inputs = options.map((value) => ({ type: 'radio', value, checked: false }));
  return { type: 'fieldset', inputs, querySelectorAll: () => inputs, querySelector: () => inputs.find((i) => i.checked) ?? null };
};
const form = () => ({ resets: 0, reset() { this.resets += 1; } });

test('a form drawn again holds the text, the tick and the choices of the one before it', () => {
  const first = { name: text(), news: box(), day: select(['Monday', 'Friday']), size: group(['S', 'M']) };
  carryTyped('a', form(), first, () => {});
  first.name.value = 'Kari';
  first.news.checked = true;
  first.day.value = 'Friday';
  first.size.inputs[1].checked = true;
  const second = { name: text(), news: box(), day: select(['Monday', 'Friday']), size: group(['S', 'M']) };
  carryTyped('a', form(), second, () => {});
  assert.deepEqual(Object.values(second).map(valueOf), ['Kari', true, 'Friday', 'M']);
  const other = { name: text(), news: box() };
  carryTyped('b', form(), other, () => {});
  assert.deepEqual(Object.values(other).map(valueOf), ['', false], 'another block\'s form takes nothing');
});

test('a field that is gone, new or of another kind in the form drawn next takes no value it has no place for', () => {
  const first = { gone: text('x'), was: box(true), day: select(['Monday']), size: group(['S']) };
  carryTyped('c', form(), first, () => {});
  first.day.value = 'Monday';
  first.size.inputs[0].checked = true;
  const next = { fresh: text(), was: text(), day: select(['Friday']), size: group(['M']) };
  carryTyped('c', form(), next, () => {});
  assert.deepEqual(Object.values(next).map(valueOf), ['', '', '', '']);
});

test('a form that is sent is emptied, and so is the one drawn in its place while it was on its way', () => {
  const [sent, shown] = [form(), form()];
  carryTyped('d', sent, { name: text('Kari') }, () => {});
  carryTyped('d', shown, { name: text() }, () => {});
  emptyTyped('d', sent);
  assert.deepEqual([sent.resets, shown.resets], [1, 1]);
  const loose = form();
  carryTyped(undefined, loose, { name: text('Kari') }, () => {});
  emptyTyped(undefined, loose);
  assert.equal(loose.resets, 1, 'a form with no block to go by is emptied all the same');
});

test('how a sending goes is said on the form that stands by then, and repeated on one drawn later', () => {
  const said = (log) => (state, again = false) => log.push([state.text ?? (state.busy ? 'busy' : ''), again]);
  const [first, second, third] = [[], [], []];
  const tell = carryTyped('e', form(), {}, said(first));
  assert.deepEqual(first, [], 'a form with nothing before it says nothing');
  tell({ busy: true });
  carryTyped('e', form(), {}, said(second));
  assert.deepEqual(second, [['busy', true]], 'the form drawn meanwhile is held too');
  tell({ text: 'Sent' });
  assert.deepEqual([first, second], [[['busy', false]], [['busy', true], ['Sent', false]]], 'the answer stands on the form that stands');
  carryTyped('e', form(), {}, said(third));
  assert.deepEqual(third, [['Sent', true]]);
  const loose = [];
  carryTyped(undefined, form(), {}, said(loose))({ text: 'Sent' });
  assert.deepEqual(loose, [['Sent', false]], 'a form with no block to go by says it itself');
});

test('the form and the checkout carry a visitor\'s words by the block\'s id, and the editor\'s canvas none', () => {
  for (const file of ['blocks/form.js', 'blocks/checkout.js']) {
    const src = readFileSync(new URL(file, ENGINE_DIR), 'utf8');
    assert.match(src, /ctx\.preview \? undefined : el\.dataset\.blockId/, file);
    assert.match(src, /const tell = carryTyped\(key, form, controls, \(/, file);
    assert.doesNotMatch(src, /form\.reset\(\)/, `${file} empties a sent form through emptyTyped`);
  }
  assert.doesNotMatch(readFileSync(new URL('typed.js', ENGINE_DIR), 'utf8'), /localStorage|sessionStorage|indexedDB/, 'nothing is kept beyond the open page (ADR-0029)');
});
