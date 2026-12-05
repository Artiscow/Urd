/**
 * The admin's focus ring (ADR-0038 decision 4): two 2 px bands, near-black inside and white outside, the outer an outline so it stays in forced colours,
 * drawn by one shared rule in the admin and one on the chrome in the preview; and in forced colours a field or card without a border of its own gets one (decision 3).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENGINE_DIR } from './_engine.mjs';
import { FOCUS, contrast, cssVars, deriveTokens, THEMES } from '../editor/src/lib/admin-themes.js';
import { styleOf, withoutCssComments } from './_markup.mjs';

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

/** The ring drawn by a rule of its own: the white outline beside the near-black band, outward or inward. */
const RING = /outline: 2px solid var\(--urd-focus-outer\);[\s\S]*box-shadow: (?:0 0 0 2px var\(--urd-focus-inner\)|var\(--urd-ring-in\));/;
/** The ring taken off a part whose frame or pill carries it instead. */
const OFF = /^\s*outline: none !important;\s*box-shadow: none !important;\s*$/;

test('the two bands are near-black and white, at least 9:1 against each other, the same in every theme, and sent to the preview', () => {
  assert.ok(contrast(FOCUS.inner, FOCUS.outer) >= 9, `${contrast(FOCUS.inner, FOCUS.outer).toFixed(1)}:1`);
  for (const id of Object.keys(THEMES)) {
    const vars = cssVars(deriveTokens(THEMES[id].light));
    assert.equal(vars['--urd-focus-inner'], FOCUS.inner);
    assert.equal(vars['--urd-focus-outer'], FOCUS.outer);
  }
  const shell = readFileSync(`${SRC}state/shell.svelte.js`, 'utf8');
  assert.match(shell, /'focus-inner': FOCUS\.inner,\s*'focus-outer': FOCUS\.outer,/);
  const boot = readFileSync(join(ENGINE, 'urd.js'), 'utf8');
  assert.match(boot, /'danger-edge-hover', 'focus-inner', 'focus-outer'/);
});

test('one rule draws the ring on everything focused by the keyboard in the admin, outward unless a part turns it inward', () => {
  assert.match(APP, /:root \{ --urd-ring-in: inset 0 0 0 4px var\(--urd-focus-inner\); \}\s*:focus-visible:not\(svg \*\) \{\s*outline: 2px solid var\(--urd-focus-outer\) !important;\s*outline-offset: var\(--urd-ring-offset, 2px\) !important;\s*box-shadow: var\(--urd-ring-shadow, 0 0 0 2px var\(--urd-focus-inner\)\) !important;\s*transition-duration: 0s !important;\s*\}/, 'both bands at once, and a drawing\'s parts in an SVG keep their own focus');
});

test('no focus rule in the admin draws a focus of its own: it draws the ring, turns it inward, or hands it to its frame', () => {
  const own = ADMIN.filter(([, sel]) => /:focus|:has\([^)]*:focus/.test(sel))
    .filter(([, sel, body]) => /(?:^|[;\s])(?:outline|outline-offset|box-shadow)\s*:/.test(body) && !RING.test(body) && !OFF.test(body))
    .filter(([f, sel]) => !(f === 'app.css' && sel === ':focus-visible:not(svg *)'))
    .map(([f, sel]) => `${f} ${sel}`);
  assert.deepEqual(own, []);
});

test('a part hands its ring away only where its frame or pill draws it, and turns it inward only while focused', () => {
  // The search in the top bar shows its focus by its box's lighter edge, with no ring.
  const NO_RING = ['shell/SearchBar.svelte .ss-field input:focus-visible'];
  const handed = ADMIN.filter(([, , body]) => OFF.test(body)).filter(([f, sel]) => !NO_RING.includes(`${f} ${sel}`));
  for (const [f, sel] of handed) {
    // The part whose ring is handed away, by its last compound: the frame's :has() names it, or its own ::before draws the ring.
    const part = sel.replace(/:focus-visible$/, '').trim().split(/\s+|>/).filter(Boolean).at(-1);
    const rules = ADMIN.filter(([g]) => g === f);
    const frame = rules.some(([, s, b]) => RING.test(b) && ((s.includes(':has(') && s.slice(s.indexOf(':has(')).includes(`${part}:focus-visible`)) || s.includes(`${part}:focus-visible::before`)));
    assert.ok(frame, `${f} ${sel}: a frame or pill that holds ${part} draws its ring`);
  }
  const turned = ADMIN.filter(([, , body]) => /--urd-ring-(?:offset|shadow)\s*:/.test(body)).map(([f, sel]) => `${f} ${sel}`)
    .filter((where) => !/:focus-visible$/.test(where.split(',').at(-1).trim()) && !where.endsWith(':root'));
  assert.deepEqual(turned, []);
});

test('the chrome in the preview draws the same ring in the colours the admin sends, and only the selection keeps an outline of its own', () => {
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
