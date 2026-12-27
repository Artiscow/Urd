/**
 * The admin's colour themes (lib/admin-themes.js, ADR-0038): every theme, dark and light, reaches the floors of decision 3, with and without more contrast.
 * The admin's root and the canvas take their colours from the module, and a filled accent carries the accent's own text.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ENGINE_DIR, engineImport } from './_engine.mjs';
import { THEMES, THEME_IDS, FOCUS_GROUNDS, FOCUS_EDGES, deriveTokens, tokenPairs, fiveFor, cssVars, contrast, SELECTION_BLUE, SYSTEM_SHOWS_LIGHT, CUSTOM_OFFERED } from '../editor/src/lib/admin-themes.js';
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
  assert.match(SHELL, /cssVars\(tokens, \{ selection: selectionColour \}\)/, 'the tokens are written as CSS variables');
  assert.match(SHELL, /'accent-text': t\.onAccent/, 'the canvas gets the theme\'s own text on its accent');
  assert.match(SHELL, /select: selectionColour === 'accent' \? t\.accent : SELECTION_BLUE/, 'and the selection\'s colour');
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
  const keep = adminRules().find((rule) => rule.file === 'app.css' && /^:is\([^)]*\):hover:not\(:disabled\)/.test(rule.selector));
  assert.ok(keep, 'the rule stands in app.css');
  for (const cls of ['.primary', '.emenu-chip.on', '.chrome-restore', '.cm-primary', '.ic-primary', '.sp-add', '.cap-add-head']) assert.ok(keep.selector.includes(cls), `${cls} keeps to the accent`);
  assert.match(keep.body, /background: var\(--urd-color-accent-hover\);/);
  assert.doesNotMatch(keep.body, /box-shadow|outline/, 'the step is the fill\'s, with no line drawn');
  for (const id of THEME_IDS) for (const v of ['dark', 'light']) {
    const t = deriveTokens(THEMES[id][v]);
    assert.ok(contrast(t.accentHover, t.accent) >= 1.24, `${id} ${v}: the step is seen, ${contrast(t.accentHover, t.accent).toFixed(2)}:1`);
    assert.ok(contrast(t.onAccent, t.accentHover) >= contrast(t.onAccent, t.accent), `${id} ${v}: the words read no worse`);
  }
  const count = adminRules().find((rule) => rule.file === 'app.css' && rule.selector === '.publish-count');
  assert.doesNotMatch(count.body, /background/, 'the count stands on the accent itself, ringed in the words\' colour');
  assert.match(count.body, /box-shadow: inset 0 0 0 1\.5px currentColor;/);
  assert.match(readFileSync(new URL('preview.css', ENGINE_DIR), 'utf8'), /background: var\(--urd-admin-accent, #5f6a75\);\s*color: var\(--urd-admin-accent-text, #fff\);/, 'the canvas\'s pin badge draws its pin in the accent\'s text colour');
});

test('the focus line stands at 3:1 or more on every surface it stands on, in every theme: the text\'s colour, or pure white or black where the text\'s falls short', () => {
  assert.deepEqual(FOCUS_GROUNDS, ['panel', 'bg', 'fill', 'fillHover', 'chosen', 'well']);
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


test('«Custom»\'s pairs: the five colours\' own, then the focus line on the fill of what is chosen, and the weakest status colour for them all', async () => {
  const { weakestStatus } = await import('../editor/src/lib/admin-themes.js');
  assert.deepEqual(tokenPairs(deriveTokens(THEMES.grey.dark)).slice(0, 6).map((p) => p.name), ['text', 'quiet text', 'edges', 'accent', 'text on accent', 'the focus line']);
  const grey = deriveTokens(THEMES.grey.dark);
  assert.equal(tokenPairs(grey)[5].bg, grey.chosen);
  // A light Background with dark Panels: the six pass, while the status colours, set by the Background, fail on the Panels.
  const mixed = deriveTokens(['#f0f0f0', '#1a1a1a', '#eeeeee', '#7aa2f7', '#000000']);
  assert.ok(tokenPairs(mixed).slice(0, 6).every((p) => p.ratio >= p.min), 'the six pass');
  const weak = weakestStatus(tokenPairs(mixed));
  assert.ok(weak.ratio < weak.min, `the status colours are flagged: ${weak.name} at ${weak.ratio.toFixed(2)}:1`);
});

test('«Custom» tells how its pairs stand on one row, «Contrast», closed at first: «All pass» with a tick, or how many fail with the warning mark', async () => {
  const custom = readFileSync(new URL('../editor/src/settings/CustomTheme.svelte', import.meta.url), 'utf8');
  assert.match(custom, /const PAIRS = \['customPair\.text', 'customPair\.quiet', 'customPair\.edge', 'customPair\.accent', 'customPair\.onAccent', 'customPair\.focus'\];/);
  assert.match(custom, /\[\.\.\.all\.slice\(0, 6\)\.map\([^\n]*, \{ \.\.\.weakestStatus\(all\), name: ta\('customPair\.status'\) \}\]/, 'the status colours last');
  assert.match(custom, /let open = \$state\(false\);/);
  assert.match(custom, /aria-expanded=\{open\}/);
  assert.match(custom, /\{@html failing \? ICONS\.warn : ICONS\.check\}/);
  assert.match(custom, /failing \? ta\(`customPair\.failing\$\{failing === 1 \? '\.one' : ''\}`, \{ n: failing \}\) : ta\('customPair\.allPass'\)/);
  const en = (await engineImport('locales/admin/en-GB.js')).default.strings;
  assert.deepEqual(['row', 'allPass', 'failing.one', 'failing', 'focus'].map((k) => en[`customPair.${k}`]), ['Contrast', 'All pass', '{n} fails', '{n} fail', 'Focus line']);
});

test('«Custom» takes a colour without its opacity, and the chips weigh more contrast when it is in force', () => {
  assert.match(SHELL, /function setCustomColour\(index, colour\) \{\n {2}const hex = String\(colour \?\? ''\)\.slice\(0, 7\);/, 'an opacity is left out');
  const custom = readFileSync(new URL('../editor/src/settings/CustomTheme.svelte', import.meta.url), 'utf8');
  assert.match(custom, /tokenPairs\(tokens, \{ more \}\)/);
  assert.match(custom, /newSets=\{false\} opaque/, 'the picker makes no site colour sets and shows no opacity');
});

test('«Density» sets rows of 40 or 32 px, 48 or 44 on touch, and «Corners» the corners of controls and of what floats, Medium at 7 and 12 px', () => {
  const css = CSS;
  assert.match(css, /:root \{\s*--urd-row: 40px;\s*--urd-row-pad: 6px;\s*--urd-radius-control: 7px;\s*--urd-radius-float: 12px;\s*\}/);
  assert.match(css, /:root\[data-admin-density="compact"\] \{ --urd-row: 32px; --urd-row-pad: 2px; \}/);
  for (const [corner, control, float] of [['none', '0px', '0px'], ['small', '4px', '8px'], ['large', '12px', '18px'], ['full', '999px', '24px']]) {
    assert.match(css, new RegExp(`:root\\[data-admin-corners="${corner}"\\] \\{ --urd-radius-control: ${control}; --urd-radius-float: ${float}; \\}`));
  }
  assert.match(SHELL, /root\.dataset\.adminDensity = adminDensity;\s*root\.dataset\.adminCorners = adminCorners;/, 'the shell writes both on the root');
  const radii = [...css.matchAll(/border-radius: ([^;]+);/g)].map((m) => m[1]);
  const fixed = radii.filter((value) => value.split(/\s+(?![^(]*\))/).some((part) => /^(?:[4-9]|1[0-4])px$/.test(part)));
  assert.deepEqual(fixed, ['9px', '7px', '8px'], 'the shell\'s corners stand on the tokens, every value of a corner, apart from the site\'s own preview and the plain phone\'s page');
  assert.match(css, /@media \(pointer: coarse\) \{\s*:root \{ --urd-row: 48px; --urd-row-pad: 8px; \}\s*:root\[data-admin-density="compact"\] \{ --urd-row: 44px; --urd-row-pad: 6px; \}/, 'touch rows of 48 px, or 44 px when Compact, after the densities');
  const body = readFileSync(new URL('../editor/src/settings/SettingsBody.svelte', import.meta.url), 'utf8');
  assert.match(body, /\.st-row \{[^}]*min-height: var\(--urd-row\);[^}]*padding: var\(--urd-row-pad\) 0;/, 'Urd settings\' rows take the density');
  assert.match(body, /\.compact \.st-row \{[^}]*padding: var\(--urd-row-pad\) 0;/, 'the docked settings\' rows take it too');
});

test('the scrollbars follow the theme: the scheme on the root for the browser\'s own, and a slim thumb at 3:1 on the panels and the Background', () => {
  assert.match(SHELL, /root\.style\.colorScheme = tokens\.scheme;/, 'the browser\'s scrollbars and controls take the theme\'s light or dark');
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
  assert.match(readFileSync(new URL('urd.js', ENGINE_DIR), 'utf8'), /'quiet', 'edge', 'thumb', 'select'/);
});

test('«The phone view» draws the phone Plain, in its Outline (the default) or with its island, the page standing under the status bar', () => {
  assert.match(SHELL, /const PHONE_VIEWS = \['plain', 'outline', 'island'\];/);
  assert.match(SHELL, /let phoneView = \$state\(storedChoice\('urd-admin-phone-view', PHONE_VIEWS, 'outline'\)\);/);
  assert.match(SHELL, /keepChoice\('urd-admin-phone-view', phoneView, 'outline'\);/, 'kept per browser, only where it differs from the default');
  const preview = readFileSync(new URL('../editor/src/state/preview.svelte.js', import.meta.url), 'utf8');
  assert.match(preview, /const STATUS_H = 50;\s*let statusH = \$derived\(viewMode === 'mobile' && shellState\.phoneView === 'island' \? STATUS_H : 0\);/);
  assert.match(preview, /let iframeH = \$derived\(\(targetH > 0 \? targetH : \(scale > 0 \? frameH \/ scale : frameH\)\) - statusH\);/, 'the page is the status bar shorter');
  const stage = readFileSync(new URL('../editor/src/shell/PreviewStage.svelte', import.meta.url), 'utf8');
  assert.match(stage, /data-phone=\{ed\.phoneView\}/);
  assert.match(stage, /margin-top:\{ed\.statusH \* ed\.scale\}px/, 'and stands under it');
  assert.match(stage, /\{#if ed\.statusH\}[\s\S]*class="phone-status" aria-hidden="true"[\s\S]*class="phone-island" aria-hidden="true"[\s\S]*class="phone-home" aria-hidden="true"/);
  assert.match(CSS, /\.frame-wrap\.mobile\[data-phone="plain"\] \.stage \{\s*border-radius: calc\(8px \* var\(--stage-scale, 1\)\);/);
  assert.match(CSS, /\.frame-wrap\.mobile \.phone-island \{/);
});
