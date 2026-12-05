/**
 * The controls' look (BACKLOG 0.7.43.5, chosen 3 December 2026 from the reading research): a field filled, with a hairline at 3:1 under it and no frame
 * until it is focused, and the parts of a segmented choice sharing the row evenly, none narrower than its word.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { THEMES, deriveTokens, tokenPairs } from '../editor/src/lib/admin-themes.js';
import { styleOf, withoutCssComments } from './_markup.mjs';

const SRC = fileURLToPath(new URL('../editor/src/', import.meta.url));
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walk(`${dir}${name}/`) : [dir + name]));

/** A sheet's rules as [selector, body], comments taken out, the panel guard left off the selector. */
function rulesOf(name) {
  const text = readFileSync(SRC + name, 'utf8');
  const style = name.endsWith('.css') ? text : styleOf(text);
  return [...withoutCssComments(style).matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, sel, body]) => [sel.trim().replace(/\s+/g, ' ').replace(/:not\(:where\([^)]*\)\)/g, ''), body]);
}
const ruleOf = (name, sel) => rulesOf(name).filter(([s]) => s.split(',').some((one) => one.trim() === sel)).map(([, b]) => b).join('\n');

/** The shared fields: the panels' text fields and text areas, the search field, the dropdown, the number field, the colour picker's numbers and the date picker's time. */
const FIELDS = [
  ['app.css', ".panel-body input[type='text']"],
  ['app.css', '.panel-body textarea'],
  ['app.css', '.panel-body .field-filled'],
  ['app.css', '.menu-search'],
  ['lib/Dropdown.svelte', '.dd-btn'],
  ['lib/StepField.svelte', '.step-field'],
  ['lib/ColorPicker.svelte', '.cp-num'],
  ['lib/DatePicker.svelte', '.dp-time input'],
];

test('a shared field stands filled, with a hairline under it at 3:1 on its fill and a frame only while it is focused', () => {
  for (const [name, sel] of FIELDS) {
    const body = ruleOf(name, sel);
    assert.match(body, /background: var\(--urd-color-fill\);/, `${name} ${sel} is filled`);
    assert.match(body, /border: 1px solid transparent;/, `${name} ${sel} draws no frame, its border kept for forced colours`);
    assert.match(body, /box-shadow: inset 0 -1px 0 var\(--urd-color-line\);/, `${name} ${sel} has its hairline, at 3:1 on the fill in every theme (tokenPairs)`);
  }
  for (const id of Object.keys(THEMES)) {
    for (const v of ['dark', 'light']) {
      for (const more of [false, true]) {
        const pair = tokenPairs(deriveTokens(THEMES[id][v], { more }), { more }).find((p) => p.name === 'a field\'s hairline on its fill');
        assert.ok(pair && pair.ratio >= pair.min, `${id} ${v}${more ? ' more' : ''}: the hairline on the fill ${pair?.ratio.toFixed(2)}:1`);
      }
    }
  }
  const framed = FIELDS.flatMap(([name, sel]) => rulesOf(name).filter(([s, b]) => s.startsWith(`${sel}:focus`) && /border(?:-bottom)?-color/.test(b)).map(([s]) => `${name} ${s}`));
  assert.deepEqual(framed, [], 'the focus ring is the frame a focused field shows');
});

test('a segmented choice shares its row evenly, and no part is narrower than its word', () => {
  assert.match(ruleOf('lib/Choice.svelte', '.choice-seg'), /display: inline-grid;\s*grid-auto-columns: 1fr;\s*grid-auto-flow: column;/, 'a choice of its own row: an even grid as wide as the widest word');
  assert.match(ruleOf('lib/Choice.svelte', '.choice.fill .choice-seg'), /display: grid;/, 'a choice that fills: the same even grid, stretched over its row (measured in tests/choice-widths.test.mjs)');
  assert.match(ruleOf('lib/Choice.svelte', '.choice.stacked .choice-seg button'), /flex: 1 1 0;\s*min-width: max-content;/, 'a choice that stacks: even parts that wrap rather than shrink');
  assert.match(ruleOf('lib/ColourSetMaker.svelte', '.sm-seg button'), /flex: 1 1 0;\s*min-width: max-content;/);
  assert.match(ruleOf('shell/LivePhone.svelte', '.lp-seg'), /display: inline-grid;\s*grid-auto-columns: 1fr;/);
  const files = walk(SRC).filter((f) => /\.(css|svelte)$/.test(f)).map((f) => f.slice(SRC.length));
  const squeezed = files.flatMap((name) => rulesOf(name).filter(([s, b]) => /(?:choice-seg|sm-seg|lp-seg)[^,]*button/.test(s) && /min-width:\s*0\b/.test(b)).map(([s]) => `${name} ${s}`));
  assert.deepEqual(squeezed, [], 'no rule lets a part shrink under its word');
});
