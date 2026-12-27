/**
 * The admin's keyboard focus (ADR-0038 decision 4): one line on the control's own edge, drawn by one shared rule, never a ring round it and never the pointer's look;
 * what is chosen is marked by a fill, or by the accent's frame and a tick on a picture, and by a state a screen reader reads; and in forced colours the line is the system's highlight.
 * The chrome drawn inside the preview keeps its ring of two bands.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENGINE_DIR } from './_engine.mjs';
import { FOCUS, contrast } from '../editor/src/lib/admin-themes.js';
import { styleOf, withoutCssComments } from './_markup.mjs';

const { parse } = await import(new URL('../editor/node_modules/svelte/src/compiler/index.js', import.meta.url).href);

const SRC = fileURLToPath(new URL('../editor/src/', import.meta.url));
const ENGINE = fileURLToPath(ENGINE_DIR);
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walk(`${dir}${name}/`) : [dir + name]));
const FILES = walk(SRC).filter((f) => /\.(css|svelte)$/.test(f)).map((f) => f.slice(SRC.length)).sort();
const APP = readFileSync(`${SRC}app.css`, 'utf8');
const PREVIEW = readFileSync(join(ENGINE, 'preview.css'), 'utf8');

/** A sheet's rules as [selector, body], comments taken out. */
function rulesOf(name, text) {
  const style = name.endsWith('.css') ? text : styleOf(text);
  return [...withoutCssComments(style).matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, sel, body]) => [sel.trim().replace(/\s+/g, ' '), body])
    .filter(([sel]) => !sel.startsWith('@'));
}
const ADMIN = FILES.flatMap((f) => rulesOf(f, readFileSync(SRC + f, 'utf8')).map(([sel, body]) => [f, sel, body]));

/** A rule's selector without the guard that keeps the shared sheet out of the lib components. */
const plain = (sel) => sel.replace(/:not\(:where\(\.dd [^)]*\)\)/g, '');
const FOCUSED = ADMIN.map(([f, sel, body]) => [f, plain(sel), body]).filter(([, sel]) => /:focus/.test(sel));
const SHARED = ':where(:focus-visible, [data-focus-shown]:focus):where(:not(svg *))';

/** The parts that draw no line on themselves, each with the rule that shows their focus instead. */
const HANDED = {
  'app.css .field-frame :is(input, textarea):focus-visible': '.field-frame:has(:is(input, textarea):focus-visible)',
  "app.css label > input[type='checkbox']:focus-visible": "label:has(> input[type='checkbox']:focus-visible)",
  "app.css .pin-line:has(> .menu-pin) > label:has(> input[type='checkbox']:focus-visible)": ".pin-line:has(> .menu-pin) > label > input[type='checkbox']:focus-visible",
  'app.css .pic:focus-visible, :is(button, a):has(.pic):focus-visible': '.pic:focus-visible::before, :is(button, a):focus-visible .pic::before',
  'app.css .frame-wrap .stage .stage-handle:focus-visible': '.stage-handle:focus-visible::before',
  'lib/ColorPicker.svelte :is(.cp-hue, .cp-alpha):focus-visible': ':is(.cp-hue, .cp-alpha):focus-visible::-webkit-slider-thumb',
  'lib/rows/Slider.svelte .slider:focus-visible': '.slider:focus-visible::-webkit-slider-thumb',
  'panels/phone/PhoneOutline.svelte .pc-sec > .pc-name:focus-visible': '.pc-sec:has(> .pc-name:focus-visible)',
};
/** The only lines that stand outside a box: round a row that holds only a switch or a tick box, and round a box alone. */
const OUTSIDE = ["app.css label:has(> input[type='checkbox']:focus-visible)"];

test('the canvas\'s two bands are near-black and white, at least 9:1 against each other, and sent to the preview', () => {
  assert.ok(contrast(FOCUS.inner, FOCUS.outer) >= 9, `${contrast(FOCUS.inner, FOCUS.outer).toFixed(1)}:1`);
  const shell = readFileSync(`${SRC}state/shell.svelte.js`, 'utf8');
  assert.match(shell, /'focus-inner': FOCUS\.inner,\s*'focus-outer': FOCUS\.outer,/);
  const boot = readFileSync(join(ENGINE, 'urd.js'), 'utf8');
  assert.match(boot, /'danger-edge-hover', 'focus-inner', 'focus-outer'/);
});

test('one rule draws the focus line on everything the keyboard reaches: 2 px on the control\'s own edge, at once, and a faint control at full strength', () => {
  const shared = FOCUSED.find(([f, sel]) => f === 'app.css' && sel === SHARED)?.[2] ?? '';
  assert.match(shared, /outline: var\(--urd-line-w, 2px\) solid var\(--urd-line, var\(--urd-color-focus\)\) !important;/);
  assert.match(shared, /outline-offset: var\(--urd-line-in, calc\(var\(--urd-line-w, 2px\) \* -1\)\) !important;/, 'drawn inward, so nothing cuts it');
  assert.match(shared, /transition-duration: 0s !important;/);
  assert.match(APP, /:where\(:focus-visible, \[data-focus-shown\]:focus\):where\(:not\(svg \*, \[type='file'\]\)\) \{ opacity: 1 !important; \}/);
});

test('there is no ring anywhere in the admin: a focused control has the line on its edge, or hands it to the part that shows it', () => {
  const wrong = [];
  for (const [f, sel, body] of ADMIN) if (/--urd-ring|--urd-focus-(?:inner|outer)/.test(body)) wrong.push(`${f} ${sel}: draws with the ring's colours`);
  for (const [f, sel, body] of FOCUSED) {
    const where = `${f} ${sel}`;
    if (f === 'app.css' && sel === SHARED) continue;
    const thumb = /::(?:-webkit-slider-thumb|-moz-range-thumb)$/.test(sel);
    if (/(?:^|[;\s])box-shadow\s*:/.test(body) && !thumb) wrong.push(`${where}: a shadow round it`);
    const outline = body.match(/(?:^|[;\s])outline\s*:\s*([^;]+)/)?.[1].trim();
    if (!outline) continue;
    if (/^none\b/.test(outline)) {
      const shows = HANDED[where];
      if (!shows) wrong.push(`${where}: takes its line away and names nothing that shows the focus`);
      else if (!FOCUSED.some(([g, other]) => g === f && other === shows)) wrong.push(`${where}: ${shows} is gone`);
      continue;
    }
    if (!/var\(--urd-color-focus\)/.test(outline) && !/::before$/.test(sel)) wrong.push(`${where}: a line in ${outline}`);
    const offset = body.match(/outline-offset\s*:\s*([^;]+)/)?.[1].trim() ?? '';
    if (/^\d/.test(offset) && offset !== '0' && !OUTSIDE.includes(where)) wrong.push(`${where}: a line ${offset} outside the edge`);
  }
  assert.deepEqual(wrong, []);
  for (const where of Object.keys(HANDED)) assert.ok(FOCUSED.some(([f, sel]) => `${f} ${sel}` === where), `${where} has left the list`);
});

test('the pointer and the focus never share a look: a rule that names both only brings a part into view', () => {
  const shared = FOCUSED.filter(([, sel]) => /:hover/.test(sel))
    .filter(([, , body]) => body.split(';').map((line) => line.trim()).filter(Boolean).some((line) => !/^(?:display|visibility|opacity)\s*:/.test(line)))
    .map(([f, sel]) => `${f} ${sel}`);
  assert.deepEqual(shared, []);
});

test('a field takes the line at 1 px, 2 px under more contrast, in the error\'s colour while it holds an error, and a frame round it takes the line in its place', () => {
  assert.match(APP, /:root \{ --urd-field-line: 1px; \}\s*:root\[data-admin-contrast="more"\] \{ --urd-field-line: 2px; \}/);
  const shell = readFileSync(`${SRC}state/shell.svelte.js`, 'utf8');
  assert.match(shell, /root\.dataset\.adminContrast = adminMore \? 'more' : 'normal';/);
  assert.match(APP, /:is\(input:not\(\[type='checkbox'\], \[type='radio'\], \[type='range'\], \[type='file'\]\), textarea, \[contenteditable='true'\]\) \{\s*--urd-line-w: var\(--urd-field-line\);\s*\}/);
  assert.match(APP, /\[aria-invalid='true'\] \{\s*--urd-line: var\(--urd-color-error\);\s*--urd-line-w: calc\(var\(--urd-field-line\) \+ 1px\);\s*\}/);
  assert.match(APP, /\.field-frame:has\(:is\(input, textarea\):focus-visible\) \{\s*outline: var\(--frame-line, var\(--urd-field-line\)\) solid var\(--urd-color-focus\);/);
});

/** What is filled with the accent, the mark or the removal's red and takes no focus: marks, dots, badges, meters and the parts of a drawing. */
const MARKS = ['chosen-tick', 'badge', 'rail-mark', 'update-dot', 'dest-mark', 'row-drag-line', 'po-btn', 'hover-pill', 'cw-fill', 'fp-btn', 'seg-count', 'legal-need-dot', 'legal-dot',
  'dp-mark', 'pe-meter', 'saved-diff-line', 'hw-add', 'st-mark', 'page-dot', 'save-mark', 'unpub-band'];

/** A list of selectors split at its own commas, not those inside brackets. */
const listed = (sel) => sel.split(/,(?![^(]*\))/).map((one) => one.trim()).filter(Boolean);
/** A selector with each :is() written out, one selector for each of its choices. */
function spread(sel) {
  const at = sel.match(/:is\(([^()]*(?:\([^()]*\)[^()]*)*)\)/);
  return at ? listed(at[1]).flatMap((one) => spread(sel.slice(0, at.index) + one + sel.slice(at.index + at[0].length))) : [sel];
}
/** What a selector asks of an element and of what holds it: the names, states and attributes of its last part, and all of them. */
function asks(sel) {
  const words = (part) => part.match(/\.[\w-]+|::?[a-z-]+(?:\([^()]*\))?|\[[^\]]*\]|^[a-z]+/g) ?? [];
  const parts = sel.replace(/::before$/, '').split(/\s*[>+~]\s*|\s+/).filter(Boolean);
  return { last: words(parts.at(-1) ?? ''), all: parts.flatMap(words) };
}
const within = (some, all) => some.every((word) => all.includes(word));

test('a control filled with the accent, the mark or the removal\'s red takes the line 2 px inside its edge, in the colour of its own words', () => {
  const inside = ADMIN.filter(([, , body]) => /--urd-line: currentColor;\s*--urd-line-in: -[34]px;/.test(body))
    .flatMap(([f, sel]) => listed(plain(sel)).flatMap(spread).map((one) => [f, asks(one)]));
  assert.ok(inside.length > 10, `${inside.length} controls turn the line inside`);
  const wrong = [];
  for (const [f, raw, body] of ADMIN) {
    if (!/(?:^|[;\s])background(?:-color)?\s*:\s*var\(--urd-color-(?:accent|danger|mark)\)/.test(body) || /--urd-line:/.test(body)) continue;
    for (const one of listed(plain(raw)).flatMap(spread)) {
      const { last, all } = asks(one);
      if (last.some((word) => /type='checkbox'/.test(word) || MARKS.includes(word.slice(1))) || all.some((word) => word === '.pe-meter' || word === '.saved-diff-line')) continue;
      // The rule that turns the line holds wherever the fill does only when it asks for nothing more than the fill's own rule
      if (!inside.some(([g, turn]) => (g === f || g === 'app.css') && within(turn.last, last) && within(turn.all, all))) wrong.push(`${f} ${one}`);
    }
  }
  assert.deepEqual(wrong, []);
});

/** Every button and link in the admin's markup: its file, its node and the text of what it is asked for. */
function buttons() {
  const out = [];
  for (const file of FILES.filter((f) => f.endsWith('.svelte'))) {
    const source = readFileSync(SRC + file, 'utf8');
    const words = (node) => (node ? source.slice(node.start, node.end) : '');
    const visit = (node) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) { node.forEach(visit); return; }
      if (node.type === 'RegularElement' && ['button', 'a'].includes(node.name)) out.push({ file, node, words, attr: (name) => words(node.attributes.find((a) => a.type === 'Attribute' && a.name === name)) });
      for (const [key, value] of Object.entries(node)) if (!['metadata', 'loc', 'attributes', 'parent'].includes(key) && value && typeof value === 'object') visit(value);
    };
    visit(parse(source, { modern: true }).fragment);
  }
  return out;
}

test('a button drawn in a colour of its own or filled by a picture is a picture (.pic), whose line shows on any colour', () => {
  const filled = buttons().filter(({ node, attr }) => /background/.test(attr('style')) || node.fragment.nodes.some((child) => child.type === 'RegularElement' && child.name === 'img'));
  assert.ok(filled.length > 8, `${filled.length} found`);
  assert.deepEqual(filled.filter(({ attr }) => !/["\s]pic["\s]/.test(attr('class'))).map(({ file, attr }) => `${file}: ${attr('class')}`), []);
});

test('a control that shows by a class that it is chosen says so in a state too, which a screen reader reads and forced colours draw', () => {
  const chosen = buttons().map((one) => ({ ...one, by: one.node.attributes.find((a) => a.type === 'ClassDirective' && ['on', 'active', 'selected', 'sel', 'current'].includes(a.name)) }))
    .filter(({ by, attr }) => by && !attr('aria-hidden'));
  assert.ok(chosen.length > 60, `${chosen.length} found`);
  const silent = chosen.filter(({ node }) => !node.attributes.some((a) => /^aria-(?:pressed|checked|selected|current|expanded)$/.test(a.name ?? '')));
  assert.deepEqual(silent.map(({ file, by, words }) => `${file}: ${words(by)}`), []);
});

test('a row that holds only a switch or a tick box is framed whole, and beside a pin the line hugs the box alone', () => {
  assert.match(APP, /label:has\(> input\[type='checkbox'\]:focus-visible\) \{\s*border-radius: var\(--urd-radius-control\);\s*outline: 2px solid var\(--urd-color-focus\);/);
  assert.match(APP, /\.pin-line:has\(> \.menu-pin\) > label:has\(> input\[type='checkbox'\]:focus-visible\) \{ outline: none; \}/);
  assert.match(APP, /input\[type='checkbox'\] \{ --urd-line-in: 3px; \}/, 'a gap, so the line stands apart from the accent a box is filled with');
});

test('a slider\'s thumb grows while the keyboard is on it, which neither the pointer nor a drag makes it do', () => {
  for (const [file, thumb] of [['lib/rows/Slider.svelte', '.slider'], ['lib/ColorPicker.svelte', ':is(.cp-hue, .cp-alpha)']]) {
    const rules = rulesOf(file, readFileSync(SRC + file, 'utf8'));
    const grown = rules.filter(([sel, body]) => /slider-thumb|range-thumb/.test(sel) && /transform: scale\(1\.\d+\)/.test(body)).map(([sel]) => sel);
    assert.deepEqual(grown, [`${thumb}:focus-visible::-webkit-slider-thumb`, `${thumb}:focus-visible::-moz-range-thumb`], file);
  }
});

test('every tick of what is chosen stands in a picture (.pic), which draws the accent\'s frame round it', () => {
  assert.match(APP, /\.pic:has\(> \.chosen-tick\) \{\s*box-shadow: 0 0 0 2px var\(--urd-color-surface\), 0 0 0 4px var\(--urd-color-accent\);\s*\}/);
  let ticks = 0;
  const loose = [];
  for (const file of FILES.filter((f) => f.endsWith('.svelte'))) {
    const source = readFileSync(SRC + file, 'utf8');
    if (!source.includes('<ChosenTick')) continue;
    const visit = (node, holder) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) { for (const n of node) visit(n, holder); return; }
      let next = holder;
      if (node.type === 'RegularElement') {
        const cls = node.attributes.find((a) => a.type === 'Attribute' && a.name === 'class');
        next = cls ? source.slice(cls.start, cls.end) : '';
      }
      if (node.type === 'Component' && node.name === 'ChosenTick') {
        ticks += 1;
        if (!/["\s]pic["\s]/.test(holder)) loose.push(`${file}: in ${holder || 'nothing'}`);
      }
      for (const [key, value] of Object.entries(node)) if (!['metadata', 'loc', 'attributes', 'parent'].includes(key) && value && typeof value === 'object') visit(value, next);
    };
    visit(parse(source, { modern: true }).fragment, '');
  }
  assert.ok(ticks > 15, `${ticks} ticks found`);
  assert.deepEqual(loose, []);
});

test('a question shows its first focus however it was opened, until the focus moves on', async () => {
  const dialog = readFileSync(`${SRC}shell/ConfirmDialog.svelte`, 'utf8');
  assert.match(dialog, /dialogEl\.showModal\(\);\s*showFocus\(document\.activeElement\);/);
  const { showFocus } = await import('../editor/src/lib/shown-focus.js');
  class Part { dataset = {}; heard = {}; addEventListener(type, fn, { once }) { assert.ok(once); this.heard[type] = fn; } }
  const before = [globalThis.HTMLElement, globalThis.document];
  const body = new Part();
  Object.assign(globalThis, { HTMLElement: Part, document: { body } });
  try {
    const button = new Part();
    showFocus(button);
    assert.ok('focusShown' in button.dataset, 'the line is shown');
    button.heard.blur();
    assert.ok(!('focusShown' in button.dataset), 'and goes with the focus');
    showFocus(body);
    showFocus(null);
    assert.ok(!('focusShown' in body.dataset), 'the page itself takes no line');
  } finally {
    Object.assign(globalThis, { HTMLElement: before[0], document: before[1] });
  }
});

test('the chrome in the preview draws its ring in the colours the admin sends, and only the selection keeps an outline of its own', () => {
  assert.match(PREVIEW, /\.urd-preview :is\(\.urd-edit-toolbar, [^)]+\) :focus-visible,\s*\.urd-preview \.urd-hint-chip:focus-visible \{\s*outline: 2px solid var\(--urd-admin-focus-outer, #ffffff\) !important;\s*outline-offset: var\(--urd-ring-offset, 2px\) !important;\s*box-shadow: var\(--urd-ring-shadow, 0 0 0 2px var\(--urd-admin-focus-inner, #151515\)\) !important;/);
  const own = rulesOf('preview.css', PREVIEW).filter(([sel]) => /:focus/.test(sel))
    .filter(([sel, body]) => /(?:^|[;\s])outline\s*:/.test(body) && !/\.urd-block/.test(sel) && !/!important/.test(body))
    .map(([sel]) => sel);
  assert.deepEqual(own, []);
});

test('in forced colours a field drawn by its fill keeps a border, and every part drawn with a shadow has a border of its own or gets one there', () => {
  assert.match(APP, /@media \(forced-colors: active\) \{\s*\.panel-body \.field-filled,\s*\.nav-item\.open \{ border: 1px solid CanvasText; \}/);
  const forced = APP.match(/@media \(forced-colors: active\) \{([^{]*)\{/)[1].split(',').map((sel) => sel.trim());
  const bare = ADMIN.filter(([, , body]) => /box-shadow:[^;]*var\(--urd-shadow-(?:menu|window)\)/.test(body))
    .filter(([, , body]) => !/(?:^|[;\s])border(?:-width)?\s*:\s*(?!0|none)\S/.test(body))
    .filter(([f, sel]) => !(f === 'app.css' && forced.includes(sel)))
    .map(([f, sel]) => `${f} ${sel}`);
  assert.deepEqual(bare, []);
});

test('in forced colours the focus is an outline in the system\'s highlight, and what is chosen has a thicker border with a tick', () => {
  const block = APP.slice(APP.indexOf('@media (forced-colors: active)'), APP.indexOf('--urd-tick: url('));
  assert.match(block, /:root \{ --urd-color-focus: Highlight !important; \}/, 'every line drawn in the focus line\'s own colour');
  assert.match(block, /:where\(:focus-visible, \[data-focus-shown\]:focus\):where\(:not\(svg \*\)\) \{ outline-color: Highlight !important; \}/, 'and one drawn in the colour of a button\'s words');
  assert.match(block, /:is\(button, a\)\[aria-expanded='true'\],\s*details\[open\] > summary,\s*:is\(button, a, \[role='option'\]\):is\(\[aria-pressed='true'\], \[aria-checked='true'\], \[aria-selected='true'\], \[aria-current='true'\]\):not\(\[role='switch'\], \.ss-row, \.pic, :has\(\.pic\)\) \{ border: 2px solid CanvasText !important; \}/);
  assert.match(block, /mask: var\(--urd-tick\) center \/ contain no-repeat;/, 'a worded button\'s tick before its words');
  assert.match(block, /\.pic \{ forced-color-adjust: none; border-color: CanvasText; \}\s*\.pic:has\(> \.chosen-tick\) \{ box-shadow: 0 0 0 2px Canvas, 0 0 0 4px CanvasText; \}/, 'a picture keeps its colours, with the system\'s frame');
});
