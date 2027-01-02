/**
 * The admin's drawn tooltip (ADR-0038 decision 6, the engine's tip.js): no browser title text over the admin or the canvas's chrome, a frame's title apart,
 * the timing and the ways to close it, and the tips still longer than a name held to a list that only shrinks.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CANVAS_MODULES, ENGINE_DIR, engineImport } from './_engine.mjs';

const SRC = fileURLToPath(new URL('../editor/src/', import.meta.url));
const ENGINE = fileURLToPath(ENGINE_DIR);
const { parse } = await import(new URL('../editor/node_modules/svelte/src/compiler/index.js', import.meta.url).href);
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walk(`${dir}${name}/`) : [dir + name]));
const FILES = walk(SRC).map((f) => f.slice(SRC.length));
const TIP = readFileSync(join(ENGINE, 'tip.js'), 'utf8');
/** The objects whose title is data, not a tooltip: the site's, a page's entry and its meta, and a frame, whose title is its name. */
const DATA = new Set(['site', 'entry', 'meta', 'frame']);
/** The chrome the engine draws in the preview, whose tools name themselves in the tooltip. */
const CHROME = [...CANVAS_MODULES, 'color-picker.js', 'dropdown.js', 'hint.js'];
const WORDS = (await engineImport('locales/admin/en-GB.js')).default.strings;
/** The tips still longer than a name, each made a name or moved behind a «?» as its panel's stage rebuilds it; the list only shrinks. */
const LEFT = new Set(JSON.parse(readFileSync(new URL('./admin-tips-left.json', import.meta.url), 'utf8')));

/** The elements in a component's markup that carry a title, a frame's apart, and an empty one, which keeps the browser's own tooltip off a field for a file. */
function titled(source) {
  const found = [];
  const visit = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(visit);
    if ((node.type === 'RegularElement' || node.type === 'SvelteElement') && node.name !== 'iframe'
      && node.attributes?.some((a) => a.type === 'Attribute' && a.name === 'title' && !(Array.isArray(a.value) && a.value.every((part) => part.type === 'Text' && !part.data)))) found.push(`<${node.name}> line ${source.slice(0, node.start).split('\n').length}`);
    for (const [key, value] of Object.entries(node)) if (key !== 'metadata' && key !== 'loc' && value && typeof value === 'object') visit(value);
  };
  visit(parse(source, { modern: true }).fragment);
  return found;
}

test('no element in the admin carries the browser\'s title text, a frame\'s title, its name to a screen reader, apart', () => {
  assert.deepEqual(titled('<button title="x">a</button><iframe title="y"></iframe><input type="file" title="" />'), ['<button> line 1']);
  const found = FILES.filter((f) => f.endsWith('.svelte')).flatMap((f) => titled(readFileSync(SRC + f, 'utf8')).map((at) => `${f} ${at}`));
  assert.deepEqual(found, []);
});

test('no script in the admin or the canvas\'s chrome sets a title, a frame\'s apart', () => {
  const scripts = [...FILES.filter((f) => /\.(js|svelte)$/.test(f)).map((f) => [f, readFileSync(SRC + f, 'utf8')]), ...CHROME.map((f) => [`engine/${f}`, readFileSync(join(ENGINE, f), 'utf8')])];
  const found = scripts.flatMap(([name, text]) => [...text.matchAll(/(?<![\w?])([a-zA-Z_]\w*)\.title\s*=(?!=)|setAttribute\('title'/g)]
    .filter((m) => !DATA.has(m[1])).map((m) => `${name}: ${m[0]}`));
  assert.deepEqual(found, [], 'a frame keeps its title as its name; every other part names itself in data-tip');
});

test('the tooltip shows after 500 ms of rest, after 100 ms from another and on keyboard focus, for the mouse alone, and closes with Escape, never on a timer', () => {
  assert.match(TIP, /const FIRST_MS = 500;\s*const NEXT_MS = 100;/);
  assert.match(TIP, /if \(event\.pointerType !== 'mouse'\) return;/, 'a touch is no hover');
  assert.match(TIP, /if \(event\.buttons\) \{\s*if \(shown \|\| pending\) hide\(\);\s*return;\s*\}/, 'a drag shows no tooltip');
  assert.match(TIP, /if \(!holder \|\| !byKeys \|\| holder\.hasAttribute\('data-tip-rest'\) \|\| !target\.matches\(':focus-visible'\)\) return;/, 'a keyboard focus shows it, a field focused by a click and a row walked through with the arrows do not');
  assert.match(TIP, /timer = win\.setTimeout\(\(\) => \{ if \(holder\.contains\(doc\.activeElement\)\) show\(holder\); \}\);/, 'at once, though never while a closing pop-up gives the focus back');
  assert.match(TIP, /byKeys = true;\s*hide\(\);\s*\}, true\);/, 'a key typed or moving on closes it');
  assert.match(TIP, /addEventListener\('pointerdown', \(event\) => \{\s*byKeys = false;/);
  assert.match(TIP, /if \(event\.key === 'Escape'\) \{\s*if \(!shown\) return;\s*hide\(\);\s*event\.preventDefault\(\);\s*event\.stopPropagation\(\);/, 'Escape closes the tooltip alone');
  assert.doesNotMatch(TIP, /setTimeout\(\s*hide|setTimeout\(\(\) => hide/, 'nothing closes it on a timer');
  assert.match(TIP, /if \(crossing\(event\)\) return;/, 'the pointer crosses the gap to the tooltip');
  assert.match(TIP, /tip\.addEventListener\('pointerleave'[\s\S]*?if \(!shown \|\| \(to && shown\.contains\(to\)\) \|\| crossing\(event\)\) return;\s*hide\(\);/, 'the pointer can rest on it and go back');
  assert.match(TIP, /if \(\(shown \|\| pending\) && event\.relatedTarget instanceof win\.HTMLIFrameElement\) hide\(\);/, 'a pointer gone onto the canvas leaves no tooltip behind');
  assert.match(TIP, /words\.observe\(holder, \{ attributes: true, attributeFilter: \['data-tip'\] \}\);/, 'the tooltip follows its control\'s words');
  assert.match(TIP, /tip\.setAttribute\('role', 'tooltip'\);/);
  assert.match(TIP, /if \(hasPopover\(\)\) tip\.popover = 'manual';/, 'in the top layer, over an open dialog, where the browser has the Popover API');
  assert.match(TIP, /max-width: 40ch;/, 'at most about 40 characters wide');
  assert.match(TIP, /white-space: pre-line;/, 'a tooltip of two lines keeps them');
  assert.match(TIP, /border-radius: min\(var\(--urd-admin-radius-control, 7px\), 8px\);/, 'a corner that stays a corner at «Corners» Full');
  assert.match(TIP, /transform: scale\(var\(--urd-chrome-scale, 1\)\)/, 'at the admin\'s «Text size», and at its own size over the canvas');
});

test('the gap between a control and its tooltip is crossed: below or above, where their spans meet, and nowhere else', async () => {
  const { inGap } = await engineImport('tip.js');
  const button = { left: 100, right: 124, top: 10, bottom: 34 };
  const below = { left: 80, right: 150, top: 40, bottom: 58 };
  assert.ok(inGap(button, below, 110, 37), 'in the gap under the control');
  assert.ok(!inGap(button, below, 140, 37), 'beside the control, over its neighbour, is no gap');
  assert.ok(!inGap(button, below, 110, 70), 'below the tooltip');
  const above = { left: 80, right: 150, top: -12, bottom: 4 };
  assert.ok(inGap(button, above, 110, 7), 'in the gap above the control');
  const row = { left: 0, right: 300, top: 10, bottom: 50 };
  assert.ok(inGap(row, { left: 120, right: 180, top: 56, bottom: 72 }, 150, 53), 'from a wide row, under the tooltip\'s own span');
});

test('a shortcut last in brackets, or alone, is drawn after the words with a space between its keys, and every other bracket stays in the words', async () => {
  const { tipParts } = await engineImport('tip.js');
  assert.deepEqual(tipParts('Undo (Ctrl+Z)'), { words: 'Undo', keys: 'Ctrl Z' });
  assert.deepEqual(tipParts('Til bakerst (Ctrl+Shift+Ned)'), { words: 'Til bakerst', keys: 'Ctrl Shift Ned' });
  assert.deepEqual(tipParts('Clear the selection (Esc)'), { words: 'Clear the selection', keys: 'Esc' });
  assert.deepEqual(tipParts('Zoom in (Ctrl++)'), { words: 'Zoom in', keys: 'Ctrl +' });
  assert.deepEqual(tipParts('Ctrl+S'), { words: '', keys: 'Ctrl S' });
  for (const words of ['Delete the page (Ctrl+Z undoes)', 'Page (3)', 'Drag to rotate (15° steps; Shift = free)', 'Entry', 'Alternatives']) assert.deepEqual(tipParts(words), { words, keys: '' });
  assert.match(TIP, /tip\.textContent = keys && name \? `\$\{name\} ` : name;/, 'a screen reader reads a space between the words and the keys');
});

test('the admin and the canvas\'s editing layer install the tooltip, the admin with the row rules as its filter', () => {
  assert.match(readFileSync(`${SRC}main.js`, 'utf8'), /installTips\(document, \{ shows: rowTipShows \}\);/);
  assert.match(readFileSync(join(ENGINE, 'preview-edit.js'), 'utf8'), /\ninstallTips\(document\);\n/);
});

test('the shared parts name their controls in a tooltip of a name\'s length: the kit, the shell\'s frame and the canvas\'s bars', () => {
  const shared = FILES.filter((f) => /^lib\/(?:kit|rows)\/|^shell\/(?:TopBar|PanelTab|PageSwitcher|UndoButtons|StepsList|PublishMenu|PhoneBar|TabBar|TabletBar|MoreRows|DeviceSizes|ZoomRows)\.svelte$/.test(f));
  const long = shared.flatMap((f) => [...readFileSync(SRC + f, 'utf8').matchAll(/ta\('([\w.-]+)'/g)].filter((m) => LEFT.has(m[1])).map((m) => `${f}: ${m[1]}`));
  assert.deepEqual(long, []);
  const bars = readFileSync(join(ENGINE, 'bar-tools.js'), 'utf8');
  const barLong = [...bars.matchAll(/tipKey:\s*'([\w.-]+)'/g)].map((m) => m[1]).filter((k) => (WORDS[k] ?? '').length > 40);
  assert.deepEqual(barLong, []);
  // The editing layer's own tools, handles and menus, and the colour picker on the canvas, by the keys their tooltips are set from.
  const chrome = [...CANVAS_MODULES, 'color-picker.js'].map((f) => readFileSync(join(ENGINE, f), 'utf8')).join('\n');
  const keys = new Set([...chrome.matchAll(/(?:dataset\.tip = |\? |: )ta\('([\w.-]+)'/g)].map((m) => m[1]));
  for (const m of chrome.matchAll(/dataset\.tip = ta\([\w.]+ \? '([\w.-]+)' : '([\w.-]+)'\)/g)) keys.add(m[1]).add(m[2]);
  // The bars', the handles' and the grip's modules hand a tool its tooltip as the key alone.
  for (const f of CANVAS_MODULES.slice(1)) {
    for (const m of readFileSync(join(ENGINE, f), 'utf8').matchAll(/(?<!\bta\()'((?:canvas|calendar)\.[\w.]+)'/g)) keys.add(m[1]);
  }
  assert.ok(keys.size > 40, 'the chrome\'s tooltips are found');
  // The tips of the canvas's bars and handles still longer than a name; the list only shrinks.
  const left = ['canvas.addBlockPhone', 'canvas.dragPhoneHeight', 'canvas.dragPhoneWidth', 'canvas.duplicateSection', 'canvas.saveGroup', 'canvas.stickyGroup'];
  assert.deepEqual([...keys].filter((k) => (WORDS[k] ?? '').length > 40).sort(), left);
});

test('the list of long tips only shrinks, and names only tips still longer than a name', () => {
  assert.ok(LEFT.size <= 729, `${LEFT.size} tips on the list, which held 729 when it was made`);
  const done = [...LEFT].filter((k) => (WORDS[k] ?? '').length <= 40);
  assert.deepEqual(done, [], 'a tip made a name, or gone, comes off the list');
  const fresh = Object.entries(WORDS).filter(([k, v]) => k.startsWith('tip.') && v.length > 40 && !LEFT.has(k)).map(([k]) => k);
  assert.deepEqual(fresh, [], 'a new tip is a name, its explanation behind a «?»');
});

test('no module of the engine sets the browser\'s title text in the admin\'s words, the site\'s blocks while they are edited included', () => {
  const walkEngine = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walkEngine(`${dir}${name}/`) : [dir + name]));
  const found = walkEngine(ENGINE).filter((f) => f.endsWith('.js') && !f.includes('/locales/'))
    .flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/\.title\s*=\s*ta\(|setAttribute\('title',\s*ta\(/g)].map(() => f.slice(ENGINE.length)));
  assert.deepEqual(found, [], 'an edit-time hint stands in data-tip, which the editing layer\'s tooltip draws');
});

test('every icon-only button on the canvas\'s chrome is named for a screen reader, its name the tooltip\'s words', () => {
  const unnamed = [];
  for (const file of [...CANVAS_MODULES, 'color-picker.js']) {
    const lines = readFileSync(join(ENGINE, file), 'utf8').split('\n');
    lines.forEach((line, i) => {
      const m = line.match(/^\s*(\w+)\.innerHTML = (?:\w+_SVG|adminIcon\(|BAR_ICONS\.|html|svg|icon\b)/);
      if (!m) return;
      const near = lines.slice(Math.max(0, i - 8), i + 12).join('\n');
      // A badge or a mark inside a worded control is no button of its own.
      if (new RegExp(`const ${m[1]} = document\\.createElement\\('(?:div|span)'\\)`).test(near)) return;
      if (!new RegExp(`${m[1]}\\.setAttribute\\('aria-label'`).test(near)) unnamed.push(`${file}:${i + 1} ${m[1]}`);
    });
  }
  // The bars' buttons are drawn by barButton, which names each from its `label`, so a button with a drawing is given one.
  const bars = CANVAS_MODULES.map((file) => [file, readFileSync(join(ENGINE, file), 'utf8')]);
  const draws = bars.find(([file]) => file === 'canvas-bar.js')[1];
  assert.match(draws.slice(draws.indexOf('export function barButton(')), /^[^\n]*\n(?: {2}[^\n]*\n)*? {2}if \(label\) btn\.setAttribute\('aria-label', label\);\n/);
  /** What a call hands over, from its first brace to the one that closes it. */
  const handed = (src, from) => {
    let depth = 0;
    for (let i = src.indexOf('{', from); i < src.length; i++) {
      if (src[i] === '{') depth += 1;
      else if (src[i] === '}' && (depth -= 1) === 0) return src.slice(from, i + 1);
    }
    return src.slice(from);
  };
  const drawn = bars.flatMap(([file, src]) => [...src.matchAll(/(?<!function )\b(?:barButton|armedButton)\(\{/g)].map((m) => [file, handed(src, m.index)])).filter(([, call]) => /\bicon:/.test(call));
  assert.ok(drawn.length > 7, 'the bars\' buttons are found');
  for (const [file, call] of drawn) if (!/\blabel(?::|,)/.test(call)) unnamed.push(`${file} ${call.slice(0, 80)}`);
  assert.deepEqual(unnamed, []);
});
