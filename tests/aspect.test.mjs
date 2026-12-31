/**
 * The preview's aspect ratios (editor/src/lib/aspect.js): the heights the common ratios give, and the ratio every listed size goes by.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RATIOS, SCREEN_RATIOS, PHONE_RATIOS, ratioHeight, aspectOf, aspectText } from '../editor/src/lib/aspect.js';
import { SCREEN_SIZES } from '../editor/src/lib/own-screen.js';
import { PHONE_SIZES } from '../editor/src/lib/preview-width.js';

test('a ratio gives a screen its shorter side and an upright phone its longer', () => {
  assert.equal(ratioHeight(1600, '16:9', false), 900);
  assert.equal(ratioHeight(1440, '16:10', false), 900);
  assert.equal(ratioHeight(390, '19.5:9', true), 845);
  assert.equal(ratioHeight(412, '20:9', true), 916);
  assert.equal(ratioHeight(1600, 'nope', false), 0);
  for (const id of [...SCREEN_RATIOS, ...PHONE_RATIOS]) assert.ok(RATIOS[id], id);
});

test('every listed size goes by a common ratio', () => {
  const name = (w, h) => aspectText(aspectOf(w, h));
  assert.deepEqual(SCREEN_SIZES.map((s) => name(s.width, s.height)), ['16:10', '16:10', '16:9', '16:9']);
  assert.deepEqual(PHONE_SIZES.map((p) => name(p.width, p.height)), ['19.5:9', '19.5:9', '20:9', '19.5:9', '4:3']);
});

test('a size off the common ratios is named by its proportions, and a size without a height by none', () => {
  assert.equal(aspectText(aspectOf(1850, 1000)), '1.85:1');
  assert.equal(aspectText(aspectOf(800, 800)), '1:1');
  assert.equal(aspectOf(1280, 0), null);
  assert.equal(aspectText(null), '');
  assert.equal(aspectText([19.5, 9], (n) => String(n).replace('.', ',')), '19,5:9', 'the numbers in the format given');
});

test('every size of a view names its ratio, and the desktop and the phone offer their common ratios', () => {
  const src = readFileSync(new URL('../editor/src/shell/DeviceSizes.svelte', import.meta.url), 'utf8');
  const row = src.slice(src.indexOf('{#snippet row('), src.indexOf('{/snippet}</MenuRow>'));
  assert.match(row, /<span class="ratio">\{ratio\}<\/span>/, 'each row through one snippet');
  assert.deepEqual([...src.matchAll(/@render row\((?:'(\w+)'|(\w)\.id),/g)].map((m) => m[1] ?? m[2]), ['p', 'fill', 'window', 's']);
  assert.match(src, /@render row\(p\.id,[^\n]*ratioOf\(p\.width, p\.height\)\)/);
  assert.match(src, /@render row\(s\.id,[^\n]*ratioOf\(s\.width, s\.height\)\)/);
  assert.match(src, /<span class="ratio">\{ratioOf\(pref\.width, pref\.height\)\}<\/span>/, 'and an own size');
  assert.match(src, /\{#each phone \? PHONE_RATIOS : SCREEN_RATIOS as r \(r\)\}/);
});
