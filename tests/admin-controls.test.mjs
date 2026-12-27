/**
 * The controls' look (R10b and R11c, BACKLOG 0.7.43.5): raised to press, sunk to type, and no line along one side anywhere in the admin,
 * and the parts of a segmented choice sharing the row evenly, none narrower than its word.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { EDGE_GROUNDS, THEMES, contrast, cssVars, deriveTokens, luminance, mix, tokenPairs } from '../editor/src/lib/admin-themes.js';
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

/** What is typed in, everywhere in the admin outside the kit: the panels' fields, and the pickers' and the windows' own. */
const FIELDS = [
  ['app.css', '.panel-body input:not([type])'], ['app.css', '.drafts-window input:not([type])'],
  ['app.css', ".setup-card input:not([type='color'])"], ['app.css', '.device-own-fields .tb-num'], ['app.css', '.entry-chips'],
  ['lib/ColorPicker.svelte', '.cp-num'], ['lib/ColorPicker.svelte', '.cp-hex'], ['lib/ColorPicker.svelte', '.cp-set-name'],
  ['lib/ColourSetMaker.svelte', '.sm-field'], ['lib/ColourSetMaker.svelte', '.sm-text'], ['lib/DatePicker.svelte', '.dp-time input'],
  ['lib/RichLine.svelte', '.rich-line'], ['lib/TextToolbar.svelte', '.tb-num'],
  ['panels/collections/CollectionMenu.svelte', '.cm-input'], ['shell/RedirectsDialog.svelte', '.rd-paste textarea'], ['panels/pages/PageSettingsTable.svelte', '.pt-cell'],
];
/** What the kit does not draw yet and is pressed, with a fill of its own. */
const PRESSED = [['app.css', '.ghost'], ['panels/collections/EntryList.svelte', '.cl-row'], ['lib/DatePicker.svelte', '.dp-btn'], ['lib/GlyphPicker.svelte', '.gp-swatch'], ['app.css', '.fold-all'], ['app.css', '.mp-trigger.lbtn-mark'], ['app.css', '.mp-trigger.lrow-tile']];

test('outside the kit too, what is typed in stands sunk with an edge on all four sides, and a button and a row that opens something stand raised', () => {
  for (const [name, sel] of FIELDS) {
    const body = ruleOf(name, sel);
    assert.match(body, /background: var\(--urd-color-well\);/, `${name} ${sel} stands on the well`);
    assert.match(body, /border: 1px solid var\(--urd-color-edge\);/, `${name} ${sel} has its edge on all four sides`);
    assert.match(body, /box-shadow: var\(--urd-shadow-sunk\);/, `${name} ${sel} has the inner shadow`);
    assert.doesNotMatch(body, /border-radius: [^;]* 2px 2px;/, `${name} ${sel} has the same corners at its foot`);
  }
  for (const [name, sel] of PRESSED) {
    const body = ruleOf(name, sel);
    assert.match(body, /background: var\(--urd-color-raised\);/, `${name} ${sel} stands on the raised fill`);
    assert.match(body, /border(?:-color)?: (?:1px solid )?transparent;/, `${name} ${sel} draws no edge`);
    assert.match(body, /box-shadow: var\(--urd-shadow-raised\);/, `${name} ${sel} has the raised shadow`);
  }
  const framed = FIELDS.flatMap(([name, sel]) => rulesOf(name).filter(([s, b]) => s.startsWith(`${sel}:focus`) && /border(?:-bottom)?-color/.test(b)).map(([s]) => `${name} ${s}`));
  assert.deepEqual(framed, [], 'the focus line is the frame a focused field shows');
});

test('a segmented choice shares its row evenly, and no part is narrower than its word', () => {
  assert.match(ruleOf('lib/kit/Segments.svelte', '.choice-seg'), /display: inline-grid;\s*grid-auto-columns: 1fr;\s*grid-auto-flow: column;/, 'a choice of its own row: an even grid as wide as the widest word');
  assert.match(ruleOf('lib/kit/Segments.svelte', '.choice-seg.fill'), /display: grid;/, 'a choice that fills: the same even grid, stretched over its row (measured in tests/choice-widths.test.mjs)');
  assert.match(ruleOf('lib/kit/Segments.svelte', '.choice-seg.wrap button'), /flex: 1 1 0;\s*min-width: max-content;/, 'a choice that stacks: even parts that wrap rather than shrink');
  assert.match(ruleOf('lib/ColourSetMaker.svelte', '.sm-seg button'), /flex: 1 1 0;\s*min-width: max-content;/);
  assert.match(ruleOf('shell/LivePhone.svelte', '.lp-seg'), /display: inline-grid;\s*grid-auto-columns: 1fr;/);
  const files = walk(SRC).filter((f) => /\.(css|svelte)$/.test(f)).map((f) => f.slice(SRC.length));
  const squeezed = files.flatMap((name) => rulesOf(name).filter(([s, b]) => /(?:choice-seg|sm-seg|lp-seg)[^,]*button/.test(s) && /min-width:\s*0\b/.test(b)).map(([s]) => `${name} ${s}`));
  assert.deepEqual(squeezed, [], 'no rule lets a part shrink under its word');
});

/** What is pressed in the kit, and what is typed in or holds the parts of a choice. */
const RAISED = [['Button', '.btn'], ['IconButton', '.btn-icon'], ['Dropdown', '.dd-btn'], ['FoldRow', '.fold-row'], ['Card', '.card']];
const SUNK = [['TextField', '.text-field'], ['SearchField', '.search-field'], ['NumberField', '.step-field'], ['Tabs', '.tabs'], ['Segments', '.choice-seg']];
const kitRule = (name, sel) => ruleOf(`lib/kit/${name}.svelte`, sel);

test('in the kit, what is pressed stands raised with no drawn edge, and what is typed in and a choice\'s track stand sunk inside an edge on all four sides', () => {
  for (const [name, sel] of RAISED) {
    const body = kitRule(name, sel);
    assert.match(body, /background: var\(--urd-color-raised\);/, `${name} stands on the raised fill`);
    assert.match(body, /border: 1px solid transparent;/, `${name} draws no edge, its border kept for forced colours`);
    assert.match(body, /box-shadow: var\(--urd-shadow-raised\);/, `${name} has the raised shadow`);
  }
  for (const [name, sel] of SUNK) {
    const body = kitRule(name, sel);
    assert.match(body, /background: var\(--urd-color-well\);/, `${name} stands on the well`);
    assert.match(body, /border: 1px solid var\(--urd-color-edge\);/, `${name} has its edge on all four sides`);
    assert.match(body, /box-shadow: var\(--urd-shadow-sunk\);/, `${name} has the inner shadow`);
  }
  assert.match(rulesOf('lib/kit/Button.svelte').find(([s]) => s === '.btn:is(.btn-outlined, .btn-quiet)')?.[1] ?? '', /background: transparent;\s*box-shadow: none;/, 'an outlined button and a quiet one lie flat');
  assert.match(kitRule('Button', '.btn-outlined'), /border-color: var\(--urd-color-edge\);/);
  assert.match(kitRule('Tabs', '.tabs button.on'), /font-weight: 700;[^}]*background: var\(--urd-color-chosen\);/, 'the open tab is bold on the fill of what is chosen');
  assert.doesNotMatch(kitRule('Tabs', '.tabs button.on'), /box-shadow/, 'and has no shadow');
  assert.match(kitRule('Segments', '.choice-seg button.on::before'), /background: var\(--urd-color-accent\);\s*box-shadow: var\(--urd-shadow-raised\);/, 'the chosen part of a segmented choice stands raised on the accent');
});

/** What swaps the rows under it or the view shown, outside the kit's own tabs: the open one's rule. */
const SMALL_TABS = [['app.css', '.device-seg .seg-btn.active'], ['shell/SearchBar.svelte', '.ss-tab.on'], ['lib/LinkDialog.svelte', '.ld-kind.on']];
/** The controls drawn as small tabs, each by its component and the words that name it. */
const DRAWN_SMALL = [
  ['lib/LinkDialog.svelte', 'lbl.goesTo'], ['lib/ColorPicker.svelte', 'cp.tab.'], ['lib/MarkPicker.svelte', 'mp.images'], ['menu/families/Video.svelte', 'lbl.videoSource'],
  ['shell/LookBanner.svelte', 'drafts.lookBoth'], ['shell/LookBanner.svelte', 'look.view'],
];

test('an open tab that swaps the rows under it stands on the fill of what is chosen, or on the accent when «Small tabs» says so, and a panel\'s own tabs and a set value never change', () => {
  const onAccent = ":root[data-admin-small-tabs='accent']";
  const swapped = (name, sel) => rulesOf(name).filter(([s]) => s.replace(/:global\((:root\[[^\]]*\])\)/g, '$1') === `${onAccent} ${sel}`).map(([, b]) => b).join('\n');
  for (const [name, sel] of [['lib/kit/Tabs.svelte', '.tabs.small button.on'], ...SMALL_TABS]) {
    const grey = ruleOf(name, sel.replace('.small', ''));
    assert.match(grey, /background: var\(--urd-color-chosen\);/, `${name} ${sel} at first`);
    assert.doesNotMatch(grey, /--urd-color-accent/, `${name} ${sel} at first`);
    assert.match(swapped(name, sel), /background: var\(--urd-color-accent\);/, `${name} ${sel} on the accent`);
    assert.match(swapped(name, sel), /color: var\(--urd-color-accent-text\);/, `${name} ${sel} in the accent's own text`);
  }
  const files = walk(SRC).filter((f) => /\.(css|svelte)$/.test(f)).map((f) => f.slice(SRC.length));
  const known = ['lib/kit/Tabs.svelte', ...SMALL_TABS.map(([name]) => name)];
  assert.deepEqual(files.filter((f) => rulesOf(f).some(([s]) => s.includes('data-admin-small-tabs')) && !known.includes(f)), [], 'the setting reaches small tabs alone');
  for (const [name, words] of DRAWN_SMALL) {
    const text = readFileSync(SRC + name, 'utf8');
    const drawn = [...text.matchAll(/<(ChoiceRow|Tabs|Segments)\b[^\n]*/g)].filter(([line]) => line.includes(words));
    assert.equal(drawn.length, 1, `${name} draws ${words} once`);
    assert.match(drawn[0][0], /^<(?:ChoiceRow tabs|Tabs small) /, `${name} ${words}`);
  }
  const menu = readFileSync(`${SRC}menu/ElementMenu.svelte`, 'utf8');
  const own = menu.match(/<Tabs class="emenu-tabs"[^\n]*/)?.[0] ?? '';
  assert.ok(own && !/\bsmall\b/.test(own), 'a block\'s own tabs are no small tabs');
  assert.match(menu, /id: 'videoSource',[^\n]* tabs: true,/, 'a video\'s source is small tabs in Pinned too');
  assert.match(menu, /<ChoiceRow tabs=\{item\.tabs\} /, 'and Pinned draws it so');
  const radio = swapped('lib/LinkDialog.svelte', '.ld-kind.on input');
  assert.match(radio, /color: inherit;\s*accent-color: currentColor;/, 'the chosen kind\'s mark has the colour of its words');
  assert.match(radio, /--urd-line-in: 2px;/, 'and its focus line stands outside it');
});

/** A shadow that is a line along one side: moved one way, with neither blur nor spread. */
const ONE_SIDED = /inset\s+(?:0\s+-?[1-9][\d.]*px|-?[1-9][\d.]*px\s+0)\s+0(?![\d.])/;

test('nothing in the admin draws a line along one side of a control, and the colour such a line had is gone', () => {
  assert.ok(ONE_SIDED.test('box-shadow: inset 0 -1px 0 var(--urd-color-edge);') && ONE_SIDED.test('inset 3px 0 0 red') && !ONE_SIDED.test('box-shadow: inset 0 1px 2px rgb(0 0 0 / 55%);'));
  const files = walk(SRC).filter((f) => /\.(css|svelte|js)$/.test(f)).map((f) => f.slice(SRC.length));
  assert.ok(files.length > 100);
  /** Lines that part one row of a list from the next, and the mark on a row that is new. */
  const ROWS = ['panels/phone/PhoneOutline.svelte .pc-table .pc-group + .pc-group .pc-sec', 'panels/phone/PhoneOutline.svelte .pc-table :global(.pp-row)', 'panels/collections/ImportTable.svelte .it-r-new td:first-child'];
  const found = files.filter((f) => !f.endsWith('.js')).flatMap((f) => rulesOf(f).filter(([, body]) => ONE_SIDED.test(body)).map(([sel]) => `${f} ${sel}`));
  assert.deepEqual(found.filter((rule) => !ROWS.includes(rule)), []);
  assert.deepEqual(files.filter((f) => readFileSync(SRC + f, 'utf8').includes('--urd-color-line')), []);
  const bordered = (body) => /(?:^|[;\s])border-(?:top|right|bottom|left)(?:-color)?\s*:(?!\s*(?:0|none)\s*;)/.test(body);
  assert.ok(bordered('border-bottom: 1px solid red;'));
  const kit = readdirSync(`${SRC}lib/kit/`).flatMap((file) => rulesOf(`lib/kit/${file}`).filter(([, body]) => bordered(body)).map(([sel]) => `${file} ${sel}`));
  assert.deepEqual(kit, [], 'and no piece of the kit has a border on one side alone');
});

test('in every theme the raised fill is lighter than the panels and the well darker, a field\'s edge is told from every surface it stands on, and the shadows are the drawn ones', () => {
  for (const id of Object.keys(THEMES)) for (const v of ['dark', 'light']) for (const more of [false, true]) {
    const t = deriveTokens(THEMES[id][v], { more });
    const at = `${id} ${v}${more ? ' more' : ''}`;
    assert.ok(luminance(t.raised) > luminance(t.panel) && luminance(t.well) < luminance(t.panel), at);
    const edges = tokenPairs(t, { more }).filter(({ name }) => name.startsWith('edges'));
    assert.equal(edges.length, EDGE_GROUNDS.length, at);
    for (const { name, ratio, min } of edges) assert.ok(min === (more ? 4.5 : 3) && ratio >= min, `${at}: ${name} ${ratio.toFixed(2)}:1`);
  }
  const shadows = (v) => { const set = cssVars(deriveTokens(THEMES.grey[v])); return [set['--urd-shadow-raised'], set['--urd-shadow-sunk']]; };
  assert.deepEqual(shadows('dark'), ['0 1px 1px rgb(0 0 0 / 25%)', 'inset 0 1px 2px rgb(0 0 0 / 55%)']);
  assert.deepEqual(shadows('light'), ['0 0 0 1px rgb(0 0 0 / 11%), 0 1px 1px rgb(0 0 0 / 20%)', 'inset 0 1px 2px rgb(0 0 0 / 12%)'], 'a light theme has a faint outline within the raised shadow');
});

test('a tick box\'s mark stands in the middle of its box: the tick by its own middle, not its drawing\'s frame, and the dash by whole pixels', () => {
  const tick = kitRule('TickBox', '.tick-box::after');
  assert.match(tick, /position: absolute;\s*inset: 0;/, 'the mark lies over the whole box');
  const [, x, y, w, h] = tick.match(/viewBox='([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)'/).map(Number);
  assert.match(tick, /\) center \/ 100% 100% no-repeat;/);
  // The points of «M3.5 8.5l3 3 6-6.5».
  const [, x0, y0, dx1, dy1, dx2, dy2] = tick.match(/d='M([\d.]+) ([\d.]+)l([\d.]+) ([\d.]+) ([\d.]+)(-[\d.]+)'/).map(Number);
  const xs = [x0, x0 + dx1, x0 + dx1 + dx2];
  const ys = [y0, y0 + dy1, y0 + dy1 + dy2];
  const middle = (all) => (Math.min(...all) + Math.max(...all)) / 2;
  assert.deepEqual([middle(xs), middle(ys)], [x + w / 2, y + h / 2]);
  assert.match(kitRule('TickBox', '.tick-box:indeterminate::after'), /mask: linear-gradient\(currentColor 0 0\) center \/ 8px 2px no-repeat;/);
  assert.match(kitRule('TickBox', '.tick-box'), /width: 18px;\s*height: 18px;[^}]*border: 1px solid/, 'sixteen pixels inside the edge, which 8 and 2 stand in the middle of');
});

test('an icon button that cannot be used, a bin among them, shows its icon in every theme, fainter than one that can', () => {
  const off = rulesOf('lib/kit/IconButton.svelte').find(([sel]) => sel.includes("[aria-disabled='true']"))[1];
  const words = Number(off.match(/color: color-mix\(in srgb, var\(--urd-color-text\) (\d+)%, transparent\);/)[1]) / 100;
  assert.match(off, /background: var\(--urd-wash-1\);/);
  const wash = Number(readFileSync(`${SRC}app.css`, 'utf8').match(/--urd-wash-1: color-mix\(in srgb, var\(--urd-color-text\) (\d+)%, transparent\);/)[1]) / 100;
  for (const id of Object.keys(THEMES)) for (const v of ['dark', 'light']) {
    const t = deriveTokens(THEMES[id][v]);
    const set = cssVars(t);
    const inUse = contrast(set['--urd-color-on-danger'], set['--urd-color-danger']);
    for (const ground of EDGE_GROUNDS) {
      const fill = mix(t[ground], t.text, wash);
      const ratio = contrast(mix(fill, t.text, words), fill);
      assert.ok(ratio >= 2.6 && ratio < inUse, `${id} ${v} on ${ground}: ${ratio.toFixed(2)}:1`);
    }
  }
});

test('a press on the chosen part of a segmented choice writes nothing', () => {
  assert.match(readFileSync(`${SRC}lib/kit/Segments.svelte`, 'utf8'), /onclick=\{\(\) => \{ if \(!on\) onchange\(v\); \}\}/);
});

test('a text field of the kit takes its value and never binds it', () => {
  for (const name of ['TextField', 'TextRow']) {
    const src = readFileSync(`${SRC}lib/kit/${name}.svelte`, 'utf8');
    assert.match(src, /\bvalue = ''/, name);
    assert.doesNotMatch(src, /bind:value/, name);
  }
});
