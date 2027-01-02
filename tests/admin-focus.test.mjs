/**
 * The admin's keyboard focus (ADR-0038 decision 4): one line on the control's own edge, drawn by one shared rule, never a ring round it and never the pointer's look;
 * what is chosen is marked by a fill, or by the accent's frame and a tick on a picture, and by a state a screen reader reads; and in forced colours the line is the system's highlight.
 * The bars and menus the engine draws over the page take the same line, and a handle over a picture or beside the page turns white in its near-black casing and grows.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENGINE_DIR } from './_engine.mjs';
import { HANDLE, THEMES, THEME_IDS, canvasColours, contrast, cssVars, deriveTokens, fiveFor } from '../editor/src/lib/admin-themes.js';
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
  'app.css .pic:focus-visible, :is(button, a):has(.pic):focus-visible': '.pic:focus-visible::before, :is(button, a):focus-visible .pic::before',
  'lib/PictureEditor.svelte .pe-stage:focus-visible': '.pe-stage:focus-visible::after',
  'lib/kit/ColorPicker.svelte :is(.cp-hue, .cp-alpha):focus-visible': ':is(.cp-hue, .cp-alpha):focus-visible::-webkit-slider-thumb',
  'lib/kit/Handle.svelte :global(:has(> .handle):focus-visible)': ':global(:focus-visible) > .handle',
  'lib/kit/SwitchRow.svelte :global(.row-switch input:focus-visible)': ':global(.row-switch:has(input:focus-visible))',
  'lib/kit/SwitchRow.svelte :global(.pin-line:has(> .menu-pin) > .row-switch:has(input:focus-visible))': ':global(.pin-line:has(> .menu-pin) > .row-switch input:focus-visible)',
  'lib/kit/Slider.svelte .slider:focus-visible': '.slider:focus-visible::-webkit-slider-thumb',
  'panels/phone/PhoneOutline.svelte .pc-sec > .pc-name:focus-visible': '.pc-sec:has(> .pc-name:focus-visible)',
};
test('the canvas is sent the focus line\'s colour and a field\'s line, so its bars and menus draw the admin\'s own', () => {
  const t = deriveTokens(THEMES.grey.dark);
  assert.deepEqual([canvasColours(t).focus, canvasColours(t)['field-line'], canvasColours(t, { more: true })['field-line']], [t.focus, '1px', '2px']);
  const boot = readFileSync(join(ENGINE, 'urd.js'), 'utf8');
  assert.match(boot, /'danger-edge-hover', 'focus', 'field-line'/);
});

test('a handle has two colours, near-black and white, at least 9:1 against each other and the same in every theme', () => {
  assert.ok(contrast(HANDLE.light, HANDLE.dark) >= 9, `${contrast(HANDLE.light, HANDLE.dark).toFixed(1)}:1`);
  for (const id of THEME_IDS) {
    for (const scheme of ['dark', 'light']) {
      const vars = cssVars(deriveTokens(fiveFor({ theme: id, scheme })));
      assert.deepEqual([vars['--urd-handle-light'], vars['--urd-handle-dark']], [HANDLE.light, HANDLE.dark], `${id} ${scheme}`);
    }
  }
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
    const shadow = body.match(/(?:^|[;\s])box-shadow\s*:\s*([^;]+)/)?.[1] ?? '';
    const cased = shadow.split(/,\s*(?![^(]*\))/).every((band) => /^inset 0 0 0 [\d.]+px var\(--urd-handle-(?:light|dark)\)$/.test(band.trim()));
    if (shadow && !thumb && !cased) wrong.push(`${where}: a shadow round it`);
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
    if (/^\d/.test(offset) && offset !== '0') wrong.push(`${where}: a line ${offset} outside the edge`);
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
  const themes = readFileSync(`${SRC}lib/admin-themes.js`, 'utf8');
  assert.match(themes, /root\.dataset\.adminContrast = more \? 'more' : 'normal';/);
  assert.match(APP, /:is\(input:not\(\[type='checkbox'\], \[type='radio'\], \[type='range'\], \[type='file'\]\), textarea, \[contenteditable='true'\]\) \{\s*--urd-line-w: var\(--urd-field-line\);\s*\}/);
  assert.match(APP, /\[aria-invalid='true'\] \{\s*--urd-line: var\(--urd-color-error\);\s*--urd-line-w: calc\(var\(--urd-field-line\) \+ 1px\);\s*\}/);
  assert.match(APP, /\.field-frame:has\(:is\(input, textarea\):focus-visible\) \{\s*outline: var\(--frame-line, var\(--urd-field-line\)\) solid var\(--urd-color-focus\);/);
});

/** What is filled with the accent, the mark or the removal's red and takes no focus: marks, dots, badges, meters and the parts of a drawing. */
const MARKS = ['chosen-tick', 'badge', 'rail-mark', 'update-dot', 'dest-mark', 'row-drag-line', 'po-btn', 'hover-pill', 'cw-fill', 'fp-btn', 'seg-count', 'need', 'dot', 'legal-dot',
  'dp-mark', 'pe-meter', 'saved-diff-line', 'hw-add', 'st-mark', 'page-dot', 'unpub-band'];

/** The kit's switch and tick box, whose line stands a gap outside the box (`input[type='checkbox']` in app.css). */
const BOXES = ['.switch', '.tick-box'];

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
      if (last.some((word) => /type='checkbox'/.test(word) || BOXES.includes(word) || MARKS.includes(word.slice(1))) || all.some((word) => word === '.pe-meter' || word === '.saved-diff-line')) continue;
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
  assert.ok(chosen.length > 30, `${chosen.length} found`);
  const silent = chosen.filter(({ node }) => !node.attributes.some((a) => /^aria-(?:pressed|checked|selected|current|expanded)$/.test(a.name ?? '')));
  assert.deepEqual(silent.map(({ file, by, words }) => `${file}: ${words(by)}`), []);
});

test('a switch\'s row is framed whole, and beside a pin the line hugs the switch alone', () => {
  const row = readFileSync(`${SRC}lib/kit/SwitchRow.svelte`, 'utf8');
  assert.match(row, /:global\(\.row-switch:has\(input:focus-visible\)\) \{\s*outline: 2px solid var\(--urd-color-focus\);\s*outline-offset: -2px;/);
  assert.match(row, /:global\(\.pin-line:has\(> \.menu-pin\) > \.row-switch:has\(input:focus-visible\)\) \{\s*outline: none;/);
  assert.match(APP, /input\[type='checkbox'\] \{ --urd-line-in: 3px; \}/, 'round a box alone, a gap, so the line stands apart from the accent a box is filled with');
});

test('a slider\'s thumb grows while the keyboard is on it, which neither the pointer nor a drag makes it do', () => {
  for (const [file, thumb] of [['lib/kit/Slider.svelte', '.slider'], ['lib/kit/ColorPicker.svelte', ':is(.cp-hue, .cp-alpha)']]) {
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
        next = `${cls ? source.slice(cls.start, cls.end) : ''}${node.attributes.some((a) => a.type === 'ClassDirective' && a.name === 'pic') ? ' pic ' : ''}`;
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

/** The preview's sheet and the chip's own, as rules. */
const CANVAS = [...rulesOf('preview.css', PREVIEW), ...rulesOf('hint.css', readFileSync(join(ENGINE, 'hint.js'), 'utf8').match(/const HINT_CSS = `([^`]*)`/)[1])];
/** The site's own words being written, a block taken hold of, and the seam brought into view: no control of the chrome's. */
const ON_THE_PAGE = /contenteditable|\.urd-block(?:\.[\w-]+)*:focus$|\.urd-phone-seam:focus-within|\.urd-seam-grip:not\(/;

test('one rule draws the same line on the bars and menus over the page, on the control\'s own edge, and nothing there draws a ring', () => {
  assert.match(PREVIEW, /\.urd-preview :is\(\.urd-edit-toolbar, [^)]+\) :focus-visible,\s*\.urd-preview \.urd-hint-chip:focus-visible \{\s*outline: var\(--urd-line-w, 2px\) solid var\(--urd-line-system, var\(--urd-line, var\(--urd-admin-focus, #e8e8e8\)\)\) !important;\s*outline-offset: var\(--urd-line-in, calc\(var\(--urd-line-w, 2px\) \* -1\)\) !important;\s*opacity: 1 !important;\s*transition-duration: 0s !important;\s*\}/);
  const wrong = CANVAS.filter(([sel]) => /:focus/.test(sel) && !ON_THE_PAGE.test(sel)).filter(([, body]) => /(?:^|[;\s])(?:box-shadow|background(?:-color|-image)?|border-color)\s*:/.test(body)).map(([sel]) => sel);
  assert.deepEqual(wrong, [], 'the focus is the line alone, the fill kept');
  assert.doesNotMatch(PREVIEW, /--urd-ring/);
});

test('no rule on the canvas gives the pointer and the focus the same look, in one rule or in two', () => {
  const looks = (body) => body.split(';').map((line) => line.trim()).filter((line) => line && !/^(?:display|visibility|opacity|pointer-events)\s*:/.test(line));
  const both = CANVAS.filter(([sel, body]) => /:hover/.test(sel) && /:focus/.test(sel) && looks(body).length).map(([sel]) => sel);
  assert.deepEqual(both, []);
  const bare = (sel, state) => listed(sel).flatMap(spread).filter((one) => state.test(one)).map((one) => one.replace(/:(?:hover|focus-visible|focus)/g, ''));
  const pointed = CANVAS.filter(([sel]) => /:hover/.test(sel)).flatMap(([sel, body]) => bare(sel, /:hover/).map((one) => [one, looks(body)]));
  const twice = CANVAS.filter(([sel]) => /:focus/.test(sel) && !ON_THE_PAGE.test(sel))
    .flatMap(([sel, body]) => bare(sel, /:focus/).filter((one) => pointed.some(([other, lines]) => other === one && looks(body).some((line) => lines.includes(line)))));
  assert.deepEqual(twice, []);
});

/** What is filled with the accent or the mark's yellow on the canvas and takes no focus. */
const CANVAS_MARKS = ['.urd-phone-num', '.urd-phone-num-own', '.urd-phone-words', '.urd-mobile-pin', '.urd-sticky-badge', '.urd-edit-rotate', '.urd-handoff-mark', '.urd-sketch-btn'];

test('a button on the canvas filled with the accent, the mark\'s yellow or the removal\'s red takes the line 2 px inside its edge, in the colour of its own words', () => {
  const inside = CANVAS.filter(([, body]) => /--urd-line-in: -[34]px;/.test(body)).flatMap(([sel]) => listed(sel).flatMap(spread)).map(asks);
  const words = CANVAS.filter(([, body]) => /--urd-line: currentColor;/.test(body)).flatMap(([sel]) => listed(sel).flatMap(spread)).map(asks);
  const filled = CANVAS.filter(([, body]) => /(?:^|[;\s])background(?:-color)?\s*:\s*(?:#e2b84a|var\(--urd-(?:admin-(?:accent|danger)|color-accent)(?:, #\w+)?\))/.test(body))
    .flatMap(([sel]) => listed(sel).flatMap(spread))
    .filter((one) => !/::before$/.test(one) && !CANVAS_MARKS.some((mark) => asks(one).last.includes(mark)));
  assert.ok(filled.length > 20, `${filled.length} filled buttons found`);
  const holds = (turns, one) => turns.some((turn) => within(turn.last, one.last) && within(turn.all, one.all));
  const wrong = filled.filter((sel) => !holds(inside, asks(sel)) || !holds(words, asks(sel)));
  assert.deepEqual(wrong, []);
});

test('the block bar\'s look \"By area\" gives each area a shade its icons and the focus line show on at 3:1 or more, in every theme', () => {
  const share = (area) => Number(CANVAS.find(([sel]) => sel === `.urd-preview .urd-bar-areas .urd-bar-${area} button`)[1].match(/background: color-mix\(in srgb, var\(--urd-admin-accent, #\w+\) (\d+)%, #(?:fff|000)\);/)[1]) / 100;
  const mixed = (hex, part, toward) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * part + toward * (1 - part)).toString(16).padStart(2, '0')).join('')}`;
  for (const id of THEME_IDS) {
    for (const scheme of ['dark', 'light']) {
      const { accent, onAccent } = deriveTokens(fiveFor({ theme: id, scheme }));
      assert.ok(contrast(onAccent, mixed(accent, share('content'), 255)) >= 3, `Content, ${id} ${scheme}`);
      assert.ok(contrast('#ffffff', mixed(accent, share('placement'), 0)) >= 3, `Placement, ${id} ${scheme}`);
    }
  }
});

test('the bar on a seam between two sections shows while the keyboard is on a button in it', () => {
  const shown = CANVAS.find(([sel]) => listed(sel).includes('.urd-preview .urd-add-section:has(:focus-visible)'));
  assert.match(shown?.[1] ?? '', /opacity: 1;/);
});

test('the help chip on a section\'s bar takes the line on its edge, though the round one on a block takes it inside its unseen bridge', () => {
  assert.match(CANVAS.find(([sel]) => sel === '.urd-section-toolbar > .urd-hint-chip')?.[1] ?? '', /--urd-line-in: -2px;/);
});

test('a typed field on the canvas takes the thinner line the admin sends, a search on the frame round it', () => {
  assert.match(CANVAS.find(([one]) => one === '.urd-cp-fields input')[1], /--urd-line-w: var\(--urd-admin-field-line, 1px\);/);
  assert.match(PREVIEW, /:is\(\.urd-block-search, \.urd-preset-search\):has\(input:focus-visible\) \{\s*outline: var\(--urd-admin-field-line, 1px\) solid var\(--urd-admin-focus, #e8e8e8\);/);
  assert.match(PREVIEW, /:is\(\.urd-add-block-menu \.urd-block-search, \.urd-preset-menu \.urd-preset-search\) input:focus-visible \{\s*outline: none !important;/);
});

test('a field on the canvas has the clear edge under more contrast, and the soft one the admin sends without', () => {
  for (const id of THEME_IDS) {
    for (const scheme of ['dark', 'light']) {
      for (const more of [false, true]) {
        const t = deriveTokens(fiveFor({ theme: id, scheme }), { more });
        assert.equal(canvasColours(t, { more })['field-edge'], more ? t.edge : `color-mix(in srgb, ${t.text} 20%, transparent)`, `${id} ${scheme}`);
      }
    }
  }
  assert.match(readFileSync(join(ENGINE, 'urd.js'), 'utf8'), /'field-line', 'field-edge'/);
  for (const field of ['.urd-cp-fields input', '.urd-preview :is(.urd-block-search, .urd-preset-search)']) {
    assert.match(CANVAS.find(([one]) => one === field)[1], /border: 1px solid var\(--urd-admin-field-edge, color-mix\(in srgb, var\([^)]*\) 20%, transparent\)\);/, field);
  }
});

test('the block menu\'s walked row is framed as the focus, never filled, and one row at a time', () => {
  const walked = CANVAS.filter(([sel]) => /\.urd-pick-active/.test(sel));
  assert.equal(walked.length, 1);
  assert.match(walked[0][1], /outline: 2px solid var\(--urd-line-system, var\(--urd-line, var\(--urd-admin-focus, #e8e8e8\)\)\);\s*outline-offset: var\(--urd-line-in, -2px\);/);
  assert.doesNotMatch(walked[0][1], /background|border/);
  const edit = readFileSync(join(ENGINE, 'preview-edit.js'), 'utf8');
  assert.match(edit, /el\.classList\.toggle\('urd-pick-active', framed\);/);
  assert.match(edit, /setPick\(tab, event\.detail === 0\);/, 'a press with the pointer marks the row without framing it');
  assert.match(edit, /menu\.addEventListener\('focusin', \(event\) => \{\s*if \(event\.target !== searchInput\) clearPick\(\);/);
});

test('the canvas\'s colour picker shows its focus as the admin\'s: a slider by a thumb that grows, a swatch by the line with a hairline inside', () => {
  const grown = CANVAS.filter(([sel, body]) => /slider-thumb|range-thumb/.test(sel) && /transform: scale\(1\.\d+\)/.test(body)).map(([sel]) => sel);
  assert.deepEqual(grown, ['-webkit-slider', '-moz-range'].map((kind) => `.urd-cp :is(.urd-cp-hue, .urd-cp-alpha):focus-visible::${kind}-thumb`));
  assert.match(PREVIEW, /\.urd-cp-token:focus-visible::before \{[^}]*border: 2px solid var\(--urd-admin-focus, #e8e8e8\);[^}]*outline: 1px solid var\(--urd-admin-surface, #151a23\);\s*outline-offset: -3px;/);
});

test('in forced colours the canvas\'s line is the system\'s highlight, what is chosen has a thicker border, a row out of use is grey, and what shows a colour keeps it', () => {
  const block = PREVIEW.slice(PREVIEW.indexOf('@media (forced-colors: active)'));
  assert.match(block, /^@media \(forced-colors: active\) \{\s*\.urd-preview \{\s*--urd-admin-focus: Highlight;\s*--urd-line-system: Highlight;\s*\}/);
  assert.match(block, /\.urd-abm-tab\.on, \.urd-preset-rail button\.on, [^{]*\{\s*border: 2px solid CanvasText !important;/);
  assert.match(block, /\.urd-cp :is\(\.urd-cp-token, \.urd-cp-area, \.urd-cp-hue, \.urd-cp-alpha\) \{\s*forced-color-adjust: none;/);
  assert.match(block, /\.urd-ctx-item\[aria-disabled='true'\] \{\s*color: GrayText !important;/);
  assert.match(readFileSync(join(ENGINE, 'color-picker.js'), 'utf8'), /probe\.style\.forcedColorAdjust = 'none';/, 'the theme\'s colours are read as they are, not as the system draws them');
});

test('a handle over a picture or beside the page is near-black with a white line at rest, and white and larger with the keyboard on it', () => {
  const look = (sel) => ADMIN.filter(([f, one]) => f === 'lib/kit/Handle.svelte' && plain(one) === sel).map(([, , body]) => body).join('\n');
  assert.match(look('.handle'), /background: var\(--urd-handle-dark\);\s*box-shadow: inset 0 0 0 var\(--line\) var\(--urd-handle-light\), 0 0 0 1\.5px var\(--urd-handle-dark\);/);
  assert.match(look(':global(:focus-visible) > .handle'), /background: var\(--urd-handle-light\);/);
  assert.match(look(':global(:focus-visible) > .point'), /background: .*var\(--urd-handle-light\)[^;]*;\s*transform: scale\(1\.5\d*\);/);
  const px = (body, what) => Number(body.match(new RegExp(`${what}: (\\d+)px`))[1]);
  const [pill, lit] = [look('.pill'), look(':global(:focus-visible) > .pill')];
  assert.ok(px(lit, 'width') >= px(pill, 'width') * 1.5 && px(lit, 'height') > px(pill, 'height'));
  assert.match(readFileSync(`${SRC}lib/kit/Handle.svelte`, 'utf8'), /@media \(forced-colors: active\) \{[^@]*:global\(:focus-visible\) > \.handle \{\s*border: 2px solid Highlight;/, 'in forced colours the focus is an edge in the system\'s highlight');
  assert.match(look('.selected'), /background: var\(--urd-color-stage-accent\);/, 'a selected point is filled with the accent');
  assert.deepEqual(ADMIN.filter(([f, , body]) => /background:[^;]*var\(--urd-handle-/.test(body) && f !== 'lib/kit/Handle.svelte').map(([f, sel]) => `${f} ${sel}`), [], 'filled in those colours by the kit alone');
  for (const [file, mark] of [
    ['shell/PreviewStage.svelte', /<button type="button" class="stage-handle"[^]*?><Handle kind="pill" held=\{dragging\} \/><\/button>/],
    ['lib/ShapeWindow.svelte', /<span class="sw-point-at"[^]*?><Handle selected=\{all \|\| i === sel\} \/><\/span>/],
    ['lib/PictureEditor.svelte', /<span class="pe-handle [^]*?><Handle kind=\{corner \? 'point' : 'edge'\} upright=\{Boolean\(handle\.x\)\} \/><\/span>/],
  ]) assert.match(readFileSync(SRC + file, 'utf8'), mark, `${file} holds the kit's mark in what is pressed`);
  assert.match(APP, /\n {2}\.stage-handle:not\([^{]*\{[^}]*touch-action: none;/, 'a finger drags the one beside the page, and the browser does not take it for a scroll');
  const picture = readFileSync(`${SRC}lib/PictureEditor.svelte`, 'utf8');
  assert.match(picture, /tabindex=\{corner \? 0 : undefined\} role=\{corner \? 'button' : undefined\} aria-label=\{corner \? cornerName\(handle\) : undefined\}/, 'the image editor\'s corners are reached with Tab');
  assert.match(picture, /onkeydown=\{corner \? \(e\) => onCornerKey\(e, handle\) : undefined\}/, 'and moved with the arrow keys');
});

test('every part drawn with a shadow has a border of its own, which forced colours draw', () => {
  const bare = ADMIN.filter(([, , body]) => /box-shadow:[^;]*var\(--urd-shadow-(?:menu|window)\)/.test(body))
    .filter(([, , body]) => !/(?:^|[;\s])border(?:-width)?\s*:\s*(?!0|none)\S/.test(body))
    .map(([f, sel]) => `${f} ${sel}`);
  assert.deepEqual(bare, []);
});

test('in forced colours the focus is an outline in the system\'s highlight, and what is chosen has a thicker border with a tick', () => {
  const block = APP.slice(APP.indexOf('@media (forced-colors: active)'), APP.indexOf('--urd-tick: url('));
  assert.match(block, /:root \{ --urd-color-focus: Highlight !important; \}/, 'every line drawn in the focus line\'s own colour');
  assert.match(block, /:where\(:focus-visible, \[data-focus-shown\]:focus\):where\(:not\(svg \*\)\) \{ outline-color: Highlight !important; \}/, 'and one drawn in the colour of a button\'s words');
  assert.match(block, /:is\(button, a\)\[aria-expanded='true'\],\s*details\[open\] > summary,\s*:is\(button, a, \[role='option'\]\):is\(\[aria-pressed='true'\], \[aria-checked='true'\], \[aria-selected='true'\], \[aria-current='true'\]\):not\(\[role='switch'\], \.found-row, \.pic, :has\(\.pic\)\) \{ border: 2px solid CanvasText !important; \}/);
  assert.match(block, /\[aria-disabled='true'\] \{ color: GrayText !important; \}/, 'what is out of use is told by the system\'s grey');
  assert.match(block, /mask: var\(--urd-tick\) center \/ contain no-repeat;/, 'a worded button\'s tick before its words');
  assert.match(block, /\.pic \{ forced-color-adjust: none; border-color: CanvasText; \}\s*\.pic:has\(> \.chosen-tick\) \{ box-shadow: 0 0 0 2px Canvas, 0 0 0 4px CanvasText; \}/, 'a picture keeps its colours, with the system\'s frame');
});
