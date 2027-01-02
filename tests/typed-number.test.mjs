/**
 * A number typed in one of the admin's number fields (editor/src/lib/typed-number.js), which the kit's number field reads on Enter, on an arrow and when it is left.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { typedNumber } = await import(new URL('../editor/src/lib/typed-number.js', import.meta.url).href);

test('a number is read with a comma or a full stop, a sign and its unit', () => {
  assert.equal(typedNumber('12'), 12);
  assert.equal(typedNumber('1,5'), 1.5);
  assert.equal(typedNumber(' 24 px'), 24);
  assert.equal(typedNumber('-15°'), -15);
  assert.equal(typedNumber('0'), 0);
});

test('a field left empty, or with no number in it, gives none, so the setting keeps its value', () => {
  for (const text of ['', '  ', 'px', '-', '1.2.3', null, undefined]) assert.equal(typedNumber(text), null, `«${text}»`);
});

test('Enter keeps the number typed, also in a field nobody hears Enter from', () => {
  const source = readFileSync(new URL('../editor/src/lib/kit/NumberField.svelte', import.meta.url), 'utf8');
  const start = source.indexOf('  function onKey(');
  for (const onenter of [undefined, () => {}]) {
    let kept = 0;
    const onKey = new Function('commitTyped', 'stepBy', 'onenter', `${source.slice(start, source.indexOf('\n  }\n', start) + 4)}\nreturn onKey;`)(() => { kept += 1; return true; }, () => {}, onenter);
    onKey({ key: 'Enter', preventDefault() {} });
    assert.equal(kept, 1);
  }
});
