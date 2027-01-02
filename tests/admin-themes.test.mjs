/**
 * The admin's colour themes (lib/admin-themes.js, ADR-0038): every theme, dark and light, reaches the floors of decision 3, with and without more contrast.
 * The admin's root and the canvas take their colours from the module, and a filled accent carries the accent's own text.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ENGINE_DIR, engineImport } from './_engine.mjs';
import { THEMES, THEME_IDS, FOCUS_GROUNDS, FOCUS_EDGES, QUIET_GROUNDS, mix, deriveTokens, tokenPairs, customRows, easierColour, fiveFor, cssVars, canvasColours, drawLook, contrast, SELECTION_BLUE, SYSTEM_SHOWS_LIGHT, CUSTOM_OFFERED } from '../editor/src/lib/admin-themes.js';
import { styleOf, withoutCssComments } from './_markup.mjs';

const CSS = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const SHELL = readFileSync(new URL('../editor/src/state/shell.svelte.js', import.meta.url), 'utf8');

test('eight themes, each with five colours in a dark and a light version', () => {
  assert.deepEqual(THEME_IDS, ['grey', 'purple', 'well', 'gold', 'aurora', 'dusk', 'ember', 'heather']);
  for (const id of THEME_IDS) for (const v of ['dark', 'light']) assert.equal(THEMES[id][v].length, 5, `${id} ${v}`);
});

test('every theme, dark and light, reaches the floors of ADR-0038 decision 3, and more so under more contrast', () => {
  const wrong = [];
  for (const id of THEME_IDS) for (const v of ['dark', 'light']) for (const more of [false, true]) {
    const t = deriveTokens(THEMES[id][v], { more });
    assert.equal(t.scheme, v, `${id}'s ${v} version reads as ${v}`);
    for (const p of tokenPairs(t, { more })) if (p.ratio < p.min) wrong.push(`${id} ${v}${more ? ' more' : ''}: ${p.name} ${p.ratio.toFixed(2)}:1 under ${p.min}:1`);
  }
  assert.deepEqual(wrong, []);
});

test('quiet text sits under the main text, and more contrast makes the text pure', () => {
  const dark = deriveTokens(THEMES.grey.dark);
  assert.ok(contrast(dark.quiet, dark.panel) < contrast(dark.text, dark.panel), 'quiet text is quieter than the text');
  assert.equal(deriveTokens(THEMES.grey.dark, { more: true }).text, '#ffffff');
  assert.equal(deriveTokens(THEMES.grey.light, { more: true }).text, '#000000');
});

test('quiet text reads on every ground it stands on: 4.5:1 in a light theme and 7:1 in a dark one, a step further from the panel on each', () => {
  assert.deepEqual(QUIET_GROUNDS, { quiet: ['panel'], quietField: ['bg', 'fill', 'well', 'raised', 'fillHover'], quietChosen: ['raisedHover', 'chosen', 'bgHover'] });
  const wrong = [];
  for (const id of THEME_IDS) for (const v of ['dark', 'light']) for (const more of [false, true]) {
    const t = deriveTokens(THEMES[id][v], { more });
    const floor = (v === 'light' ? 4.5 : 7) + (more ? (v === 'light' ? 2.5 : 2) : 0);
    for (const [token, grounds] of Object.entries(QUIET_GROUNDS)) for (const ground of grounds) {
      const ratio = contrast(t[token], t[ground]);
      if (ratio < floor) wrong.push(`${id} ${v}${more ? ' more' : ''}: ${token} on ${ground} ${ratio.toFixed(2)}:1 under ${floor}:1`);
    }
    const steps = [t.quiet, t.quietField, t.quietChosen, t.text].map((colour) => contrast(colour, t.panel));
    assert.deepEqual(steps, [...steps].sort((a, b) => a - b), `${id} ${v}: the panel's, the field's, the chosen's, the text`);
    assert.ok(contrast(t.chosen, t.panel) > contrast(t.fillHover, t.panel), `${id} ${v}: what is chosen stands out from the row under the pointer`);
    const vars = cssVars(t);
    assert.deepEqual(['', '-field', '-chosen'].map((part) => vars[`--urd-color-quiet${part}`]), [t.quiet, t.quietField, t.quietChosen]);
  }
  assert.deepEqual(wrong, []);
});

test('what is chosen is filled 16 % toward the text, and less where the text itself falls under quiet text\'s floor: «Northern lights»', () => {
  assert.equal(deriveTokens(THEMES.aurora.dark).chosen, '#494e57');
  assert.equal(deriveTokens(THEMES.grey.dark).chosen, mix(THEMES.grey.dark[1], THEMES.grey.dark[2], 0.16));
});

test('System follows the computer, Light and Dark keep one, and Custom shows its own five whatever the computer is set to', () => {
  assert.deepEqual(fiveFor({ theme: 'well', scheme: 'system', systemDark: true }), THEMES.well.dark);
  assert.deepEqual(fiveFor({ theme: 'well', scheme: 'system', systemDark: false }), SYSTEM_SHOWS_LIGHT ? THEMES.well.light : THEMES.well.dark, 'System shows light once the admin can draw it');
  assert.deepEqual(fiveFor({ theme: 'well', scheme: 'light', systemDark: true }), THEMES.well.light);
  assert.deepEqual(fiveFor({ theme: 'well', scheme: 'dark', systemDark: false }), THEMES.well.dark);
  const own = ['#101010', '#202020', '#eeeeee', '#88aaff', '#000000'];
  assert.deepEqual(fiveFor({ theme: 'custom', scheme: 'dark', custom: own, systemDark: false }), CUSTOM_OFFERED ? own : THEMES.grey.dark, 'Custom shows its own five once it is offered');
  assert.deepEqual(fiveFor({ theme: 'custom', scheme: 'system', custom: null, systemDark: true }), THEMES.grey.dark, 'Custom without colours falls back');
  assert.deepEqual(fiveFor({ theme: 'gone', scheme: 'system', systemDark: true }), THEMES.grey.dark, 'an id no longer offered is left unread');
});

test('the selection is one blue in every theme, or the theme\'s accent when chosen', () => {
  const t = deriveTokens(THEMES.ember.dark);
  assert.equal(cssVars(t)['--urd-color-select'], SELECTION_BLUE);
  assert.equal(cssVars(t, { selection: 'accent' })['--urd-color-select'], t.accent);
});

test('app.css holds no theme of its own, and the admin writes the module\'s tokens on its root and sends them to the canvas', () => {
  assert.doesNotMatch(CSS, /data-admin-theme/, 'no theme blocks are left in app.css');
  assert.match(SHELL, /drawLook\(document\.documentElement, tokens, \{ selection: selectionColour, smallTabs, density: adminDensity, corners: adminCorners, more: adminMore, textSize: layoutState\.adminTextSize, touch: layoutState\.touchLayout \}\);/, 'the root is drawn with the tokens and every choice of look');
  const t = deriveTokens(THEMES.ember.dark);
  assert.equal(canvasColours(t)['accent-text'], t.onAccent, 'the canvas gets the theme\'s own text on its accent');
  assert.deepEqual([canvasColours(t).select, canvasColours(t, { selection: 'accent' }).select], [SELECTION_BLUE, t.accent], 'and the selection\'s colour');
  const urd = readFileSync(new URL('urd.js', ENGINE_DIR), 'utf8');
  assert.match(urd, /for \(const key of \[[^\]]*'select'[^\]]*\]\)/, 'the canvas takes the selection\'s colour');
});

/** The admin's style rules, app.css's and every Svelte component's, each with where it stands. */
function adminRules() {
  const src = fileURLToPath(new URL('../editor/src/', import.meta.url));
  const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walk(`${dir}${name}/`) : [dir + name]));
  const sheets = [['app.css', CSS]];
  for (const file of walk(src).filter((f) => f.endsWith('.svelte'))) {
    const style = styleOf(readFileSync(file, 'utf8'));
    if (style) sheets.push([file.slice(src.length), withoutCssComments(style)]);
  }
  return sheets.flatMap(([file, css]) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ file, selector: selector.trim().replace(/\s+/g, ' '), body })));
}
const FILLS_ACCENT = /background(?:-color)?:\s*var\(--urd-(?:color|admin)-accent(?:,[^)]*)?\)/;
const COLOUR = /(?<![-\w])color:\s*([^;]+);/;
const ACCENT_TEXT = /^var\(--urd-(?:color|admin)-accent-text(?:,[^)]*)?\)$/;

test('a button filled with the accent moves its fill one step under the pointer, away from its words, and stays on the accent', () => {
  for (const [name, cls] of [['Button', '.btn.btn-accent'], ['IconButton', '.btn-icon.btn-icon.accent']]) {
    const keep = adminRules().find((rule) => rule.file === `lib/kit/${name}.svelte` && rule.selector.startsWith(`${cls}:is(:hover`));
    assert.match(keep?.body ?? '', /background: var\(--urd-color-accent-hover\);/, `${name} keeps to the accent`);
    assert.doesNotMatch(keep.body, /box-shadow|outline/, 'the step is the fill\'s, with no line drawn');
  }
  for (const id of THEME_IDS) for (const v of ['dark', 'light']) {
    const t = deriveTokens(THEMES[id][v]);
    assert.ok(contrast(t.accentHover, t.accent) >= 1.24, `${id} ${v}: the step is seen, ${contrast(t.accentHover, t.accent).toFixed(2)}:1`);
    assert.ok(contrast(t.onAccent, t.accentHover) >= contrast(t.onAccent, t.accent), `${id} ${v}: the words read no worse`);
  }
  const count = adminRules().find((rule) => rule.file === 'lib/kit/Button.svelte' && rule.selector === '.btn-accent .count');
  assert.match(count.body, /color: var\(--urd-color-accent\);\s*background: var\(--urd-color-accent-text\);/, 'the count is the accent on a disc in the words\' colour');
  assert.match(readFileSync(new URL('preview.css', ENGINE_DIR), 'utf8'), /background: var\(--urd-admin-accent, #5f6a75\);\s*color: var\(--urd-admin-accent-text, #fff\);/, 'the canvas\'s pin badge draws its pin in the accent\'s text colour');
});

test('the focus line stands at 3:1 or more on every surface it stands on, in every theme: the text\'s colour, or pure white or black where the text\'s falls short', () => {
  assert.deepEqual(FOCUS_GROUNDS, ['panel', 'bg', 'fill', 'fillHover', 'raised', 'raisedHover', 'chosen', 'well']);
  for (const id of THEME_IDS) for (const v of ['dark', 'light']) for (const more of [false, true]) {
    const t = deriveTokens(THEMES[id][v], { more });
    assert.ok([t.text, '#ffffff', '#000000'].includes(t.focus), `${id} ${v}: ${t.focus}`);
    for (const ground of more ? FOCUS_GROUNDS : [...FOCUS_GROUNDS, ...FOCUS_EDGES]) {
      assert.ok(contrast(t.focus, t[ground]) >= 3, `${id} ${v}${more ? ' more' : ''}: ${contrast(t.focus, t[ground]).toFixed(2)}:1 on ${ground}`);
    }
    assert.equal(cssVars(t)['--urd-color-focus'], t.focus);
  }
  // A «Custom» whose own text is faint on its panels still gets a line that is seen.
  assert.equal(deriveTokens(['#101010', '#1c1c1c', '#7a7a7a', '#7aa2f7', '#000000']).focus, '#ffffff');
  assert.equal(deriveTokens(['#ffffff', '#f4f4f4', '#8a8a8a', '#1a4fc4', '#ffffff']).focus, '#000000');
});

test('every admin rule that writes on the accent takes the accent\'s text colour, the pill drawn under a chosen button\'s words too', () => {
  const rules = adminRules();
  assert.ok(rules.length > 1000, `${rules.length} admin rules read`);
  const wrong = [];
  for (const { file, selector, body } of rules) {
    if (!FILLS_ACCENT.test(body)) continue;
    const colour = body.match(COLOUR)?.[1].trim();
    if (colour && !ACCENT_TEXT.test(colour)) wrong.push(`${file}: «${selector}» writes in ${colour} on the accent`);
    if (/::before$/.test(selector)) {
      const words = selector.replace(/::before$/, '');
      const own = rules.find((rule) => rule.file === file && rule.selector === words && COLOUR.test(rule.body));
      const ink = own?.body.match(COLOUR)[1].trim();
      if (own && !ACCENT_TEXT.test(ink)) wrong.push(`${file}: «${words}» writes in ${ink} on the accent its ::before draws`);
    }
  }
  assert.deepEqual(wrong, []);
});


/** A «Custom» of each kind: sound, its Background and Panels apart, a grey Background, dark on light, and one colour that alone is off. */
const REST = ['#16b89a', '#04211b'];
const CUSTOMS = {
  sound: ['#0b1220', '#141c2e', '#e6e9ef', ...REST],
  apart: ['#f0f0f0', '#1a1a1a', '#eeeeee', ...REST],
  grey: ['#808080', '#1c1c1c', '#e8e8e8', ...REST],
  reversed: ['#101216', '#f4f5f7', '#16181d', '#2563eb', '#ffffff'],
  faintText: ['#0b1220', '#141c2e', '#6b7280', ...REST],
  faintOnAccent: ['#0b1220', '#141c2e', '#e6e9ef', '#16b89a', '#8fe0d0'],
};
const rowsOf = (five, more = false) => customRows(deriveTokens(five, { more }), { more });
const hardIn = (five, more) => rowsOf(five, more).filter((p) => p.hard).map((p) => p.row);

test('«Custom» has a row for each part, and a part the Background makes hard to see is named after it', () => {
  assert.deepEqual(rowsOf(CUSTOMS.sound).map((p) => p.row), ['text', 'quiet', 'edge', 'accent', 'onAccent', 'focus', 'status']);
  assert.deepEqual(hardIn(CUSTOMS.sound), []);
  assert.deepEqual(hardIn(CUSTOMS.apart), ['textOnBg', 'quietOnBg', 'focusOnBg', 'status']);
  assert.deepEqual(hardIn(CUSTOMS.apart, true), ['textOnBg', 'quietOnBg', 'edgeOnBg', 'focusOnBg', 'status'], 'the edges too under more contrast');
  assert.deepEqual(hardIn(CUSTOMS.grey), ['textOnBg', 'quietOnBg', 'focusOnEdge', 'status'], 'the focus line over the edges it is drawn on');
  assert.deepEqual(hardIn(CUSTOMS.faintOnAccent), ['onAccent']);
  const [faint] = rowsOf(CUSTOMS.faintText);
  assert.deepEqual([faint.row, faint.bg], ['text', CUSTOMS.faintText[1]], 'hard to see on the panels too, a part keeps its own name and its weakest pair');
  const [text] = rowsOf(CUSTOMS.apart);
  assert.deepEqual([text.fg, text.bg], ['#eeeeee', '#f0f0f0'], 'the row\'s sample stands in the two colours that are hard to tell apart');
});

test('every theme Urd ships has all «Custom»\'s rows easy to see', () => {
  for (const id of THEME_IDS) for (const v of ['dark', 'light']) for (const more of [false, true]) assert.deepEqual(hardIn(THEMES[id][v], more), [], `${id} ${v}${more ? ' more' : ''}`);
});

test('the colour «Custom» offers makes every row easy to see, by the smallest change of one colour', () => {
  const offered = Object.fromEntries(Object.entries(CUSTOMS).filter(([id]) => id !== 'sound').map(([id, five]) => [id, easierColour(five)]));
  assert.deepEqual(Object.fromEntries(Object.entries(offered).map(([id, { index }]) => [id, index])), { apart: 0, grey: 0, reversed: 0, faintText: 2, faintOnAccent: 4 });
  for (const [id, five] of Object.entries(CUSTOMS)) for (const more of [false, true]) {
    if (!hardIn(five, more).length) continue;
    const { index, hex } = easierColour(five, { more });
    assert.deepEqual(hardIn(five.with(index, hex), more), [], `${id}${more ? ' more' : ''}: all easy with ${hex}`);
    assert.ok(hardIn(five.with(index, mix(five[index], hex, 0.9)), more).length, `${id}${more ? ' more' : ''}: a tenth less is not enough`);
  }
  assert.equal(easierColour(['#ffffff', '#1a1a1a', '#333333', '#222222', '#333333']), null, 'nothing is offered where no single colour is enough');
});

test('«Custom» says on one row, «Contrast», closed at first, how many parts are hard to see, and «Adjust background» sets the offered colour with «Undo»', async () => {
  const custom = readFileSync(new URL('../editor/src/settings/CustomTheme.svelte', import.meta.url), 'utf8');
  assert.match(custom, /let open = \$state\(false\);/);
  assert.match(custom, /aria-expanded=\{open\}/);
  assert.match(custom, /\[\['hard', hard\], \['easy', [^\n]*\]\]\.filter/, 'what is hard to see stands first, and an empty group is left out');
  assert.match(custom, /if \(!open \|\| !someHard\) \{/, 'a colour is looked for only while the list is open');
  assert.match(custom, /atOnce \? 0 : REST_MS\)/, 'and again only once the colours have rested');
  assert.match(custom, /rowEl\.focus\(\);/, 'the focus lands on the row as the button goes');
  assert.doesNotMatch(custom, /color-error|ICONS\.warn/, 'a help, not a warning');
  for (const lang of ['en-GB', 'nb', 'tr']) {
    const words = (await engineImport(`locales/admin/${lang}.js`)).default.strings;
    for (const { row } of Object.values(CUSTOMS).flatMap((five) => [...rowsOf(five), ...rowsOf(five, true)])) assert.ok(words[`customPair.${row}`], `${lang} ${row}`);
    for (const colour of ['bg', 'panel', 'text', 'accent', 'onAccent']) assert.ok(words[`customAdjust.${colour}`] && words[`customAdjust.done.${colour}`], `${lang} ${colour}`);
  }
  const en = (await engineImport('locales/admin/en-GB.js')).default.strings;
  assert.deepEqual(['customPair.row', 'customPair.allEasy', 'customPair.someHard', 'customPair.hard', 'customAdjust.bg', 'customAdjust.done.bg'].map((k) => en[k]), ['Contrast', 'All easy to see', '{n} hard to see', 'Hard to see', 'Adjust background', 'Background adjusted']);
});

test('«Custom» takes a colour without its opacity, and the rows weigh more contrast when it is in force', () => {
  assert.match(SHELL, /function setCustomColour\(index, colour\) \{\n {2}const hex = String\(colour \?\? ''\)\.slice\(0, 7\);/, 'an opacity is left out');
  const custom = readFileSync(new URL('../editor/src/settings/CustomTheme.svelte', import.meta.url), 'utf8');
  assert.match(custom, /customRows\(tokens, \{ more \}\)/);
  assert.match(custom, /newSets=\{false\} opaque/, 'the picker makes no site colour sets and shows no opacity');
});

test('drawLook writes every token on the root as a CSS variable, with the scheme the browser\'s own controls follow and the choices app.css reads', () => {
  const root = { dataset: {}, style: { set: {}, setProperty(name, value) { this.set[name] = value; } } };
  const tokens = deriveTokens(THEMES.ember.light);
  drawLook(root, tokens);
  for (const [name, value] of Object.entries(cssVars(tokens))) assert.equal(root.style.set[name], value, name);
  assert.equal(root.style.colorScheme, 'light');
  assert.deepEqual(root.dataset, { adminScheme: 'light', adminSmallTabs: 'grey', adminDensity: 'comfortable', adminCorners: 'medium', adminContrast: 'normal', adminTouch: 'off' });
  assert.equal(root.style.set['--urd-text-size'], '1');
  const dark = deriveTokens(THEMES.ember.dark, { more: true });
  drawLook(root, dark, { selection: 'accent', smallTabs: 'accent', density: 'compact', corners: 'full', more: true, textSize: 120, touch: true });
  assert.equal(root.style.set['--urd-color-select'], dark.accent);
  assert.equal(root.style.colorScheme, 'dark');
  assert.deepEqual(root.dataset, { adminScheme: 'dark', adminSmallTabs: 'accent', adminDensity: 'compact', adminCorners: 'full', adminContrast: 'more', adminTouch: 'on' });
  assert.equal(root.style.set['--urd-text-size'], '1.2');
});

test('«Density» sets rows of 40 or 32 px, 48 or 44 on touch, and «Corners» the corners of controls and of what floats, Medium at 7 and 12 px', () => {
  const css = CSS;
  assert.match(css, /:root \{\s*--urd-control: 32px;\s*--urd-part: 28px;\s*--urd-row: 40px;\s*--urd-row-pad: 6px;\s*--urd-radius-control: 7px;\s*--urd-radius-float: 12px;\s*\}/);
  assert.match(css, /:root\[data-admin-density="compact"\] \{ --urd-part: 24px; --urd-row: 32px; --urd-row-pad: 2px; \}/);
  for (const [corner, control, float] of [['none', '0px', '0px'], ['small', '4px', '8px'], ['large', '12px', '18px'], ['full', '999px', '24px']]) {
    assert.match(css, new RegExp(`:root\\[data-admin-corners="${corner}"\\] \\{ --urd-radius-control: ${control}; --urd-radius-float: ${float}; \\}`));
  }
  const radii = [...css.matchAll(/border-radius: ([^;]+);/g)].map((m) => m[1]);
  const fixed = radii.filter((value) => value.split(/\s+(?![^(]*\))/).some((part) => /^(?:[4-9]|1[0-4])px$/.test(part)));
  assert.deepEqual(fixed, ['9px', '7px', '8px'], 'the shell\'s corners stand on the tokens, every value of a corner, apart from the site\'s own preview and the plain phone\'s page');
  assert.match(css, /:root\[data-admin-touch="on"\] \{ --urd-control: 44px; --urd-part: 44px; --urd-row: 48px; --urd-row-pad: 8px; \}\s*:root\[data-admin-touch="on"\]\[data-admin-density="compact"\] \{ --urd-row: 44px; --urd-row-pad: 6px; \}/, 'touch controls of 44 px, and rows of 48 px, or 44 px when Compact, after the densities');
});

test('the scrollbars follow the theme: a slim thumb at 3:1 on the panels and the Background', () => {
  assert.match(CSS, /\* \{\s*scrollbar-width: thin;\s*scrollbar-color: var\(--urd-color-thumb\) transparent;\s*\}/);
  for (const id of THEME_IDS) for (const v of ['dark', 'light']) {
    const names = tokenPairs(deriveTokens(THEMES[id][v])).map((p) => p.name);
    assert.ok(names.includes('the scrollbar on the panels') && names.includes('the scrollbar on the Background'), `${id} ${v} weighs its thumb`);
  }
  const src = fileURLToPath(new URL('../editor/src/', import.meta.url));
  const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walk(`${dir}${name}/`) : [dir + name]));
  for (const f of walk(src).filter((name) => /\.(css|svelte)$/.test(name))) {
    const text = readFileSync(f, 'utf8');
    assert.doesNotMatch(text, /::-webkit-scrollbar/, `${f.slice(src.length)} styles the scrollbar the standard way only`);
    for (const [, value] of text.matchAll(/scrollbar-color:\s*([^;}]+)/g)) assert.equal(value.trim(), 'var(--urd-color-thumb) transparent', f.slice(src.length));
  }
  const preview = readFileSync(new URL('preview.css', ENGINE_DIR), 'utf8');
  assert.equal((preview.match(/scrollbar-width: thin;\s*scrollbar-color: var\(--urd-admin-thumb, #6b7280\) transparent;/g) ?? []).length, 2, 'the chrome\'s lists on the canvas too');
  assert.match(readFileSync(new URL('urd.js', ENGINE_DIR), 'utf8'), /'quiet', 'quiet-field', 'quiet-chosen', 'chosen', 'coming', 'edge', 'raised', 'thumb', 'select'/);
});

test('«The phone view» draws the phone Plain, in its Outline (the default) or with its island, the page standing under the status bar', () => {
  assert.match(SHELL, /const PHONE_VIEWS = \['plain', 'outline', 'island'\];/);
  assert.match(SHELL, /let phoneView = \$state\(storedChoice\('urd-admin-phone-view', PHONE_VIEWS, 'outline'\)\);/);
  assert.match(SHELL, /keepChoice\('urd-admin-phone-view', phoneView, 'outline'\);/, 'kept per browser, only where it differs from the default');
  const preview = readFileSync(new URL('../editor/src/state/preview.svelte.js', import.meta.url), 'utf8');
  assert.match(preview, /const STATUS_H = 50;\s*let statusH = \$derived\(phoneFrame && shellState\.phoneView === 'island' \? STATUS_H : 0\);/);
  assert.match(preview, /let iframeH = \$derived\(\(targetH > 0 \? targetH : \(scale > 0 \? frameH \/ scale : frameH\)\) - statusH\);/, 'the page is the status bar shorter');
  const stage = readFileSync(new URL('../editor/src/shell/PreviewStage.svelte', import.meta.url), 'utf8');
  assert.match(stage, /data-phone=\{ed\.phoneView\}/);
  assert.match(stage, /margin-top:\{ed\.statusH \* ed\.scale\}px/, 'and stands under it');
  assert.match(stage, /\{#if ed\.statusH\}[\s\S]*class="phone-status" aria-hidden="true"[\s\S]*class="phone-island" aria-hidden="true"[\s\S]*class="phone-home" aria-hidden="true"/);
  assert.match(CSS, /\.frame-wrap\.mobile\[data-phone="plain"\] \.stage \{\s*border-radius: calc\(8px \* var\(--stage-scale, 1\)\);/);
  assert.match(CSS, /\.frame-wrap\.mobile \.phone-island \{/);
});

/** A rule's selector without its :not(:where(...)) parts. */
const plain = (selector) => selector.replace(/:not\(:where\([^)]*\)\)/g, '');

test('words are made quiet by their colour, never by opacity: a rule that fades is a sign\'s, a picture\'s, a disabled control\'s or a drag\'s', () => {
  const SIGN = /(?:-(?:grip|chev|caret|mark|icon|ico|sign|dot|arrow|handle|gear)|\bsvg\)?)(?::hover)?$/;
  /** What fades with no such name: icon buttons and icons, pictures, a line, a wash, a drag, what cannot be used, and the button left on the page while the tools are hidden. */
  const FADES = new Set(['.chrome-restore', '.page-row-sw > :global(.btn-icon:not(:hover))', '.pp-flag',
    '.ip-d-missing', '.ip-d-same', '.rs-line', '.pc-sec:has(> .pc-name:hover)::before', '.footer-soc-preview', '.po-row-shapes > button',
    '.ct-thumb.empty', '.cl-thumb.empty', '.cl-next', '.palcells.autopal .palcol > :not(.palcap, .palhex)', '[data-row-dragging]', '.row-drag-slot > *', '.cap-opt-taken .cap-tile',
    '.step-field.off', '.search-field.off', '.row.off', '.row-slider.off', '.cm-off', '.later .dw-pic.drawn', '.panel-body.locked', 'from']);
  const wrong = [];
  for (const { file, selector, body } of adminRules()) {
    const faded = /(?<![-\w])opacity:\s*(?:0?\.\d+|[1-9]\d?%)/.test(body);
    const thin = /(?<![-\w])color:\s*color-mix\(in srgb, (?:currentColor|var\(--urd-color-text\))[^;]*, transparent\)/.test(body);
    if (!faded && !thin) continue;
    const own = plain(selector);
    if (/(?::disabled|\[aria-disabled='true'\])$/.test(own) || SIGN.test(own) || FADES.has(own)) continue;
    wrong.push(`${file}: ${own}`);
  }
  assert.deepEqual(wrong, []);
});

test('a ground in one of the theme\'s fills names its step of quiet text beside it, and an example in a field takes the field\'s', () => {
  assert.match(CSS, /:where\(input, textarea\) \{ --urd-color-quiet: var\(--urd-color-quiet-field\); \}/);
  assert.match(CSS, /(?:^|\s)::placeholder \{ color: var\(--urd-color-quiet\); opacity: 1; \}/);
  const STEPS = { chosen: 'chosen', bg: 'field', fill: 'field', well: 'field', raised: 'field', 'raised-hover': 'chosen', 'fill-hover': '(?:field|chosen)' };
  /** A field typed in has the shared rule's step. */
  const FIELD = /(?:^|\s)(?:input|textarea|\.cm-input|\.pt-cell)(?=$|[:[])/;
  /** Pictures, a switch and a tick box, and grounds that hold only words at full strength. */
  const NO_QUIET = ['.row-picture', '.look-picture', '.row-drag-line::before', '.saved-pic.drawn', '.dw-pic.drawn', '.section-tile', '.section-tile:hover', '.rich-line', '.switch', '.tick-box'];
  const wrong = [];
  for (const { file, selector, body } of adminRules()) {
    const ground = body.match(/background(?:-color)?:\s*var\(--urd-color-(chosen|bg|fill-hover|fill|well|raised-hover|raised)\)/)?.[1];
    if (!ground) continue;
    const own = plain(selector);
    if (own.split(',').every((part) => FIELD.test(part.trim())) || NO_QUIET.includes(own)) continue;
    if (!new RegExp(`--urd-color-quiet: var\\(--urd-color-quiet-${STEPS[ground]}\\);`).test(body)) wrong.push(`${file}: ${own} on ${ground}`);
  }
  assert.deepEqual(wrong, []);
});

test('a step of quiet text named beside a fill, a wash or a mix holds on it over the panel, in every theme', () => {
  const MIX = /^color-mix\(in srgb, (var\([^)]*\)|#[0-9a-f]{3,6}|black|currentColor) (\d+)%, (transparent|var\([^)]*\))\)$/;
  const defined = Object.fromEntries([...CSS.matchAll(/(--urd-(?:wash|shade)-\d): ([^;]+);/g)].map(([, name, value]) => [name, value]));
  /** The colour a fill paints over the panel; null for one this test does not read, such as a gradient. */
  const painted = (value, vars, panel) => {
    if (value === 'black') return '#000000';
    const shade = value.match(/^rgb\(0 0 0 \/ (\d+)%\)$/)?.[1];
    if (shade) return mix(panel, '#000000', shade / 100);
    if (value === 'currentColor') return vars['--urd-color-text'];
    if (/^#/.test(value)) return value.length === 4 ? value.replace(/[0-9a-f]/g, '$&$&') : value;
    const name = value.match(/^var\((--urd-[\w-]+)\)$/)?.[1];
    if (name) return vars[name] ?? defined[name] ? painted(vars[name] ?? defined[name], vars, panel) : null;
    const [, top, share, base] = value.match(MIX) ?? [];
    if (!top) return null;
    const [over, under] = [painted(top, vars, panel), base === 'transparent' ? panel : painted(base, vars, panel)];
    return over && under ? mix(under, over, share / 100) : null;
  };
  const wrong = [];
  let read = 0;
  for (const { file, selector, body } of adminRules()) {
    const fill = body.match(/background(?:-color)?:\s*([^;]+);/)?.[1];
    const step = body.match(/--urd-color-quiet: var\((--urd-color-quiet-(?:field|chosen))\);/)?.[1];
    if (!fill || !step) continue;
    for (const id of THEME_IDS) for (const v of ['dark', 'light']) {
      const t = deriveTokens(THEMES[id][v]);
      const ground = painted(fill, cssVars(t), t.panel);
      if (!ground) continue;
      read += 1;
      const quiet = cssVars(t)[step];
      const ratio = contrast(quiet, ground);
      if (ratio < (v === 'light' ? 4.5 : 7) && quiet !== t.text) wrong.push(`${file}: ${plain(selector)} ${ratio.toFixed(2)}:1 in ${id} ${v}`);
    }
  }
  assert.ok(read > 1000, `${read} fills computed`);
  assert.deepEqual(wrong, []);
});

test('on the removal\'s red and in a row that cannot be used, a quiet word takes the row\'s own colour', () => {
  const rule = (file, selector) => adminRules().find((r) => r.file === file && r.selector === selector)?.body;
  assert.match(rule('panels/collections/CollectionMenu.svelte', '.cm-card > .cm-danger .cm-val'), /color: inherit;/);
  assert.match(rule('lib/kit/MenuRow.svelte', ".menu-line:disabled, .menu-line[aria-disabled='true']"), /--urd-color-quiet: currentColor;/);
});

test('the canvas\'s own bars and menus write their quiet words in the admin\'s quiet colour', () => {
  const preview = withoutCssComments(readFileSync(new URL('preview.css', ENGINE_DIR), 'utf8'));
  for (const selector of ['.urd-multi-count', '.urd-preview .urd-ctx-item > :is(kbd, small, svg:last-child)', '.urd-cp-label']) {
    const body = preview.slice(preview.indexOf(`${selector} {`)).match(/\{([^}]*)\}/)[1];
    assert.match(body, /(?<![-\w])color: var\(--urd-admin-quiet, #[0-9a-f]{6}\);/, selector);
    assert.doesNotMatch(body, /(?<![-\w])opacity:/, selector);
  }
  assert.match(preview, /\.urd-ctx-item:is\(\.urd-ctx-danger, \[aria-disabled='true'\]\) > :is\(kbd, small\) \{\s*color: inherit;/, 'on red, on what is off and on what comes later, the words at the right take their row\'s colour');
  assert.match(preview, /\.urd-ctx-item:is\(:hover, \[aria-expanded='true'\]\) > :is\(kbd, svg:last-child\) \{\s*color: var\(--urd-admin-quiet-chosen, #[0-9a-f]{6}\);/, 'and on the chosen fill and the pointer\'s the quiet colour that stands on them');
  // The menus for a new block and a new section stand on the panel and on the Background, so they take the field's step.
  assert.match(preview, /\.urd-preview \.urd-add-block,\s*\.urd-preview \.urd-add-section \{[^}]*--urd-color-quiet: var\(--urd-admin-quiet-field, #[0-9a-f]{6}\);/);
  const t = deriveTokens(THEMES.ember.dark);
  assert.equal(canvasColours(t)['quiet-field'], t.quietField, 'the admin sends it');
  for (const selector of ['.urd-add-block-group', '.urd-block-hits .urd-search-empty', '.urd-template-empty', ':is(.urd-block-search, .urd-preset-search) input::placeholder']) {
    assert.match(preview, new RegExp(`\\.urd-preview ${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{[^}]*(?<![-\\w])color: var\\(--urd-color-quiet\\);`), selector);
  }
});
