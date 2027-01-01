/**
 * Contract tests for the stats block's number logic: the parsing
 * of the display value and the formatting during the count-up animation must
 * preserve the number format (decimal separator and grouping). The animation
 * itself is DOM behavior and covered by the headless checks. Also includes
 * the accent wash from the timeline block (shared by quote).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineImport } from './_engine.mjs';
const { parseStatValue, formatStatValue } = await engineImport('blocks/stats.js');
const { accentCss } = await engineImport('blocks/timeline.js');

/** The number and the count of decimals a value reads as, on a site whose language writes decimals with the mark. */
const read = (value, decimal) => {
  const { num, decimals } = parseStatValue(value, decimal);
  return [num, decimals];
};

test('parseStatValue: plain numbers with grouping and decimals are parsed', () => {
  assert.deepEqual(read('4800'), [4800, 0]);
  assert.deepEqual(read('4 800'), [4800, 0]);
  assert.deepEqual(read('1 234,5'), [1234.5, 1]);
  assert.deepEqual(read('98.25'), [98.25, 2]);
});

test('parseStatValue: a thousands mark is told from a decimal mark, by the language where the value could be read both ways', () => {
  assert.deepEqual(read('4,800', '.'), [4800, 0], 'English thousands');
  assert.deepEqual(read('4.800', ','), [4800, 0], 'Norwegian thousands with a period');
  for (const space of [' ', '\u00a0', '\u2009', '\u202f']) assert.deepEqual(read(`4${space}800`, ','), [4800, 0], 'Norwegian thousands with a space');
  for (const decimal of ['.', ',']) {
    assert.deepEqual(read('1,234,567', decimal), [1234567, 0], 'a mark that comes twice groups');
    assert.deepEqual(read('1.234.567', decimal), [1234567, 0]);
    assert.deepEqual(read('1,234.5', decimal), [1234.5, 1], 'the last of two marks is the decimal mark');
    assert.deepEqual(read('1.234,5', decimal), [1234.5, 1]);
    assert.deepEqual(read('4,8', decimal), [4.8, 1], 'one digit after the mark is a decimal in every language');
    assert.deepEqual(read('4.8', decimal), [4.8, 1]);
    assert.deepEqual(read('0,125', decimal), [0.125, 3], 'a number under one has no thousands');
  }
  assert.deepEqual(read('4,800', ','), [4.8, 3]);
  assert.deepEqual(read('4.800', '.'), [4.8, 3]);
});

test('parseStatValue: everything that is not a plain number gives null (no animation)', () => {
  assert.equal(parseStatValue('12+'), null);
  // 'ca 40' is deliberate non-numeric input ("about 40").
  assert.equal(parseStatValue('ca 40'), null);
  assert.equal(parseStatValue('1,234,56'), null);
  assert.equal(parseStatValue(''), null);
  assert.equal(parseStatValue(undefined), null);
});

test('formatStatValue: the shape follows the target value (separator and grouping)', () => {
  const during = (n, target, decimal) => formatStatValue(n, parseStatValue(target, decimal));
  assert.equal(during(2400, '4 800'), '2 400');
  assert.equal(during(2400, '4800'), '2400');
  assert.equal(during(617.2, '1 234,5'), '617,2');
  assert.equal(during(49.12, '98.25'), '49.12');
  assert.equal(during(2400, '4,800', '.'), '2,400');
  assert.equal(during(2400, '4.800', ','), '2.400');
  assert.equal(during(1034567, '1,234,567', ','), '1,034,567');
  assert.equal(during(1017.25, '1,234.50', '.'), '1,017.25');
  for (const [target, decimal] of [['4,800', '.'], ['4.800', ','], ['1,234,567', '.'], ['1 234,5', ','], ['4,8', ','], ['4.8', '.']]) {
    const parsed = parseStatValue(target, decimal);
    assert.equal(formatStatValue(parsed.num, parsed), target, 'the count ends in the form it was typed in');
  }
});

test('accentCss: hex and theme tokens pass, everything else is rejected', () => {
  assert.equal(accentCss('#a1b2c3'), '#a1b2c3');
  assert.equal(accentCss('accent'), 'var(--urd-pick-accent, var(--urd-color-accent))');
  assert.equal(accentCss('url(x)'), null);
  assert.equal(accentCss('#zzz'), null);
  assert.equal(accentCss(null), null);
});
