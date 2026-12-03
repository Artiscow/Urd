/**
 * The admin's type (ADR-0038 decision 5): the platform's own font named before system-ui, no text under the 12 px floor, 12 px text a little wider,
 * group labels in sentence case with no capitals drawn by the styles, no italics of the admin's own, and help text at 16 px on lines of at most about 60 characters.
 * It reads the admin's styles (app.css, each component's styles and style attributes) and the chrome the engine draws in the preview.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENGINE_DIR } from './_engine.mjs';

const SRC = fileURLToPath(new URL('../editor/src/', import.meta.url));
const ENGINE = fileURLToPath(ENGINE_DIR);
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walk(`${dir}${name}/`) : [dir + name]));
const FILES = walk(SRC).filter((f) => /\.(css|svelte)$/.test(f)).map((f) => f.slice(SRC.length)).sort();
const APP = readFileSync(`${SRC}app.css`, 'utf8');
const PREVIEW = readFileSync(join(ENGINE, 'preview.css'), 'utf8');

/** The admin's rules that draw the site's look in small (the theme's preview, a hover sample, a form's preview), whose type is the site's. */
const SITE_DRAWING = /^\.(?:tpv-[\w-]+|hover-sample)\b|^\.form-prev\b/;
/** The preview's placeholders inside a block, drawn in the site's type at the page's own scale. */
const IN_PAGE = /urd-(?:gallery-empty|audio-empty|product-adder|collection-image-adder|collection-empty)\b/;
/** Rules whose own spacing stands beside 12 px text by design: the brand's word, drawn larger, and the tab menu, whose 0.8rem stands in its own rule. */
const SPACING_OWN = new Set(['app.css .brand-word', 'app.css .rail .tab-menu-list']);

/** A sheet's rules as [selector, body], comments taken out; a component's style attributes come as rules without a selector. */
function rulesOf(name, text) {
  const style = name.endsWith('.css') ? text : (text.match(/<style\b[^>]*>([\s\S]*?)<\/style[^>]*>/i)?.[1] ?? '');
  const rules = [...style.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, sel, body]) => [sel.trim(), body])
    .filter(([sel]) => !sel.startsWith('@') && !/^(?:from|to|\d+%)/.test(sel));
  if (name.endsWith('.css')) return rules;
  const markup = text.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  return [...rules, ...[...markup.matchAll(/\bstyle(?::[\w-]+)?=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g)].map((m) => ['', m[1] ?? m[2] ?? m[3]])];
}

/** The admin's own rules, the site's drawings left out, each as [file, selector, body]. */
const ADMIN = FILES.flatMap((f) => rulesOf(f, readFileSync(SRC + f, 'utf8')).map(([sel, body]) => [f, sel, body]))
  .filter(([, sel]) => !sel.split(',').every((s) => SITE_DRAWING.test(s.trim())));
/** The chrome's rules in preview.css, the placeholders in the page left out. */
const CHROME = rulesOf('preview.css', PREVIEW).filter(([sel]) => !IN_PAGE.test(sel));

/** A declaration's value, or null. */
const valueOf = (body, prop) => body.match(new RegExp(`(?:^|[;{\\s])${prop}\\s*:\\s*([^;}]+)`))?.[1].trim() ?? null;

/** The size a rule sets, from font-size or the font shorthand. */
function sizeOf(body) {
  const size = valueOf(body, 'font-size');
  if (size) return size;
  const font = valueOf(body, 'font');
  if (!font || /^(?:inherit|initial|unset)$/.test(font)) return null;
  return font.replace(/^(?:(?:italic|oblique|normal|bold|bolder|lighter|small-caps|\d{3})\s+)*/, '').match(/^(var\([^)]*\)|calc\((?:[^()]|\([^()]*\))*\)|max\((?:[^()]|\([^()]*\))*\)|[\d.]+(?:px|rem|em))/)?.[1] ?? null;
}

/** A size under the floor: a length under 12 px or 0.75rem, an em under 1 not held up by the small token, or a min() or clamp() the test cannot weigh. */
function underFloor(size) {
  if (/^(?:min|clamp)\(/.test(size)) return true;
  const n = Number.parseFloat(size);
  if (/^[\d.]+px$/.test(size)) return n < 12;
  if (/^[\d.]+rem$/.test(size)) return n < 0.75;
  if (/^[\d.]+em$/.test(size)) return n < 1;
  const scaled = size.match(/^calc\(([\d.]+)px \* var\(--urd-chrome-scale, 1\)\)$/);
  if (scaled) return Number(scaled[1]) < 12;
  return false;
}

test('the admin names the platform\'s own font before system-ui, and its sizes and the 12 px spacing on tokens', () => {
  assert.match(APP, /--urd-font-ui: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;/);
  assert.match(APP, /--urd-font-mono: ui-monospace,/);
  assert.match(APP, /--urd-text-title: 1rem;\s*--urd-text-body: 0\.875rem;\s*--urd-text-small: 0\.75rem;/);
  assert.match(APP, /--urd-small-track: 0\.033em;\s*--urd-small-word: 0\.117em;/, 'Material\'s 0.4 px at 12 px, with word spacing at 3.5 times it');
  assert.match(APP, /--urd-leading-title: 1\.5;\s*--urd-leading-body: 1\.43;\s*--urd-leading-small: 1\.33;/, 'lines of 24, 20 and 16 px at 16, 14 and 12 px');
  assert.match(APP, /h1, h2, h3, h4, h5, h6 \{ font-family: inherit; line-height: var\(--urd-leading-title\); \}/, 'the admin\'s headings in its own font, never the site\'s heading font that base.css gives them');
  assert.match(APP, /body \{ font-family: var\(--urd-font-ui\); font-variant-numeric: tabular-nums; line-height: var\(--urd-leading-body\); \}\s*h1, h2, h3, h4, h5, h6 \{[^}]*\}\s*kbd \{ font-family: var\(--urd-font-mono\); \}\s*small \{ font-size: var\(--urd-text-small\); line-height: var\(--urd-leading-small\); letter-spacing: var\(--urd-small-track\); word-spacing: var\(--urd-small-word\); \}/, 'a <small> stands at the floor, never the browser\'s smaller');
  assert.match(PREVIEW, /\.urd-preview \{\s*--urd-chrome-font: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;/);
});

test('underFloor finds a size under 12 px in any unit, and passes the token and an em held up by it', () => {
  assert.deepEqual(['11px', '0.7rem', '0.85em', 'calc(10px * var(--urd-chrome-scale, 1))', 'min(1em, 10px)', 'clamp(10px, 1vw, 14px)'].map(underFloor), [true, true, true, true, true, true]);
  assert.equal(sizeOf('font: bold 10px/1 var(--urd-font-ui);'), '10px');
  assert.deepEqual(['12px', '0.75rem', 'var(--urd-text-small)', 'max(0.85em, var(--urd-text-small))', 'calc(12px * var(--urd-chrome-scale, 1))'].map(underFloor), [false, false, false, false, false]);
});

test('no text in the admin is smaller than 12 px', () => {
  const found = ADMIN.filter(([, , body]) => sizeOf(body) && underFloor(sizeOf(body))).map(([f, sel, body]) => `${f} ${sel}: ${sizeOf(body)}`);
  assert.deepEqual(found, []);
});

test('no chrome the engine draws in the preview is smaller than 12 px', () => {
  const found = CHROME.filter(([, body]) => sizeOf(body) && underFloor(sizeOf(body))).map(([sel, body]) => `${sel}: ${sizeOf(body)}`);
  assert.deepEqual(found, []);
});

test('12 px text in the admin stands on the small token and carries its letter and word spacing', () => {
  const literal = ADMIN.filter(([, , body]) => /^(?:12px|0\.75rem)$/.test(sizeOf(body) ?? '')).map(([f, sel]) => `${f} ${sel}`);
  assert.deepEqual(literal, [], 'a 12 px size is written as var(--urd-text-small)');
  const bare = ADMIN.filter(([, , body]) => (sizeOf(body) ?? '').includes('var(--urd-text-small)') && !sizeOf(body).startsWith('max('))
    .filter(([, , body]) => valueOf(body, 'letter-spacing') !== 'var(--urd-small-track)' || valueOf(body, 'word-spacing') !== 'var(--urd-small-word)')
    .map(([f, sel]) => `${f} ${sel}`);
  assert.deepEqual(bare, []);
});

test('12 px chrome in the preview carries the same spacing', () => {
  const bare = CHROME.filter(([, body]) => /^(?:12px|calc\(12px \* var\(--urd-chrome-scale, 1\)\))$/.test(sizeOf(body) ?? ''))
    .filter(([, body]) => valueOf(body, 'letter-spacing') !== '0.033em' || valueOf(body, 'word-spacing') !== '0.117em')
    .map(([sel]) => sel);
  assert.deepEqual(bare, []);
});

test('group labels stand in sentence case: no styles draw capitals, and the admin\'s own text has no italics', () => {
  const caps = [...ADMIN.map(([f, sel, body]) => [`${f} ${sel}`, body]), ...CHROME.map(([sel, body]) => [`preview.css ${sel}`, body])]
    .filter(([, body]) => /text-transform\s*:\s*uppercase|font-variant(?:-caps)?\s*:\s*(?:all-)?small-caps/.test(body)).map(([where]) => where);
  assert.deepEqual(caps, []);
  const italics = ADMIN.filter(([, , body]) => /font-style\s*:\s*italic/.test(body)).map(([f, sel]) => `${f} ${sel}`);
  assert.deepEqual(italics, []);
});

test('the admin and its chrome name their fonts by the tokens alone', () => {
  const named = [...ADMIN.map(([f, sel, body]) => [`${f} ${sel}`, body]), ...CHROME.map(([sel, body]) => [`preview.css ${sel}`, body])]
    .filter(([where]) => !/^(?:app\.css :root|preview\.css \.urd-preview)$/.test(where))
    .filter(([, body]) => /\b(?:system-ui|sans-serif|monospace)\b/.test(body)).map(([where]) => where);
  assert.deepEqual(named, []);
});

test('help text is 16 px on lines of 1.5, at most about 60 characters wide, and the card is placed by its drawn width', () => {
  const hint = readFileSync(join(ENGINE, 'hint.js'), 'utf8');
  const card = hint.match(/\.urd-hint-card \{([^}]*)\}/)[1];
  assert.match(card, /font: 16px\/1\.5 -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;/);
  assert.match(card, /width: min\(30em, /);
  assert.match(card, /max-height: calc\(\(100vh - 16px\) \/ var\(--urd-chrome-scale, 1\)\); overflow-y: auto;/, 'a long card scrolls inside the window');
  assert.match(hint, /const w = card\.offsetWidth \* scale;/);
  const dropdown = readFileSync(join(ENGINE, 'dropdown.js'), 'utf8');
  assert.equal((dropdown.match(/font: 12px\/1\.\d -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;\s*(?:color: inherit;)?\s*letter-spacing: 0\.033em; word-spacing: 0\.117em;/g) ?? []).length, 2);
});

test('no size comes from a style directive, and no rule takes the 12 px spacing away from 12 px text', () => {
  const directives = FILES.filter((f) => f.endsWith('.svelte') && /\bstyle:font-size=/.test(readFileSync(SRC + f, 'utf8')));
  assert.deepEqual(directives, [], 'sizes stand in the stylesheet, where the floor is held');
  const cancelled = ADMIN.filter(([f, sel]) => !SPACING_OWN.has(`${f} ${sel}`))
    .filter(([, , body]) => {
      const track = valueOf(body, 'letter-spacing');
      const word = valueOf(body, 'word-spacing');
      const own = (track && track !== 'var(--urd-small-track)') || (word && word !== 'var(--urd-small-word)');
      const size = sizeOf(body);
      return own && (!size || size.includes('var(--urd-text-small)') || /^(?:12px|0\.75rem)$/.test(size));
    }).map(([f, sel]) => `${f} ${sel}`);
  assert.deepEqual(cancelled, [], 'spacing of its own stands only beside a size above 12 px');
});

test('a component that draws emphasis draws it by weight, never in italics', () => {
  const italic = FILES.filter((f) => f.endsWith('.svelte')).filter((f) => {
    const text = readFileSync(SRC + f, 'utf8');
    const markup = text.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '');
    return /<em[\s>]/.test(markup) && !/(?:^|[\s}])em \{[^}]*font-style: normal;/.test(text);
  });
  assert.deepEqual(italic, []);
});

test('slugs, colour codes, addresses and shortcuts stand in the fixed-width font, and figures are of even width', () => {
  const body = (name, sel) => rulesOf(name, readFileSync(SRC + name, 'utf8')).filter(([s]) => s === sel).map(([, b]) => b).join('\n');
  for (const [name, sel] of [['lib/ColorPicker.svelte', '.cp-hex'], ['shell/PageSwitcher.svelte', '.page-path'], ['shell/PlaceField.svelte', '.pf-path'], ['lib/LinkDialog.svelte', '.ld-address']]) {
    assert.match(body(name, sel), /var\(--urd-font-mono\)/, `${name} ${sel}`);
  }
  const kbd = ADMIN.filter(([, sel]) => sel.split(',').some((s) => /(?:^|\s)kbd\b|\.kp-esc\b/.test(s.trim())))
    .filter(([, , b]) => /(?<![\w-])font(?:-family)?\s*:/.test(b) && !/var\(--urd-font-mono\)/.test(b)).map(([f, sel]) => `${f} ${sel}`);
  assert.deepEqual(kbd, [], 'every shortcut key stands in the fixed-width font');
  const shorthand = ADMIN.filter(([, , b]) => {
    const sizes = [...b.matchAll(/(?<![\w-])font:\s*([^;}]+)/g)].filter((m) => m[1].trim() !== 'inherit');
    if (!sizes.length) return false;
    const even = b.lastIndexOf('font-variant-numeric: tabular-nums');
    return even < sizes.at(-1).index;
  }).map(([f, sel]) => `${f} ${sel}`);
  assert.deepEqual(shorthand, [], 'a font shorthand resets the figures, so its rule sets them even again');
  const proportional = ADMIN.filter(([, , b]) => [...b.matchAll(/font-variant-numeric:\s*([^;}]+)/g)].some((m) => m[1].trim() !== 'tabular-nums')).map(([f, sel]) => `${f} ${sel}`);
  assert.deepEqual(proportional, []);
  assert.match(PREVIEW, /\.urd-preview \.urd-ctx-item kbd \{[^}]*font-family: var\(--urd-chrome-mono\);/);
  for (const readout of ['urd-edit-readout', 'urd-seam-readout', 'urd-spacer-size', 'urd-phone-num']) {
    assert.match(PREVIEW, new RegExp(`\\.${readout} \\{[^}]*font-variant-numeric: tabular-nums;`), readout);
  }
});
