/**
 * The admin's sizes and shadows (ADR-0038 decisions 1 and 5): text on the three sizes, the row kit's rows on «Density», the touch targets, and two shadows.
 * The row kit and the shell's frame stand on the tokens; the files still setting text sizes of their own stand on LEFT, a list that only shrinks.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENGINE_DIR } from './_engine.mjs';
import { escapeRegExp, styleOf, withoutCssComments } from './_markup.mjs';
import { CORNERS } from '../editor/src/lib/admin-themes.js';

const SRC = fileURLToPath(new URL('../editor/src/', import.meta.url));
const ENGINE = fileURLToPath(ENGINE_DIR);
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walk(`${dir}${name}/`) : [dir + name]));
const FILES = walk(SRC).filter((f) => /\.(css|svelte)$/.test(f)).map((f) => f.slice(SRC.length)).sort();
const APP = readFileSync(`${SRC}app.css`, 'utf8');
const PREVIEW = readFileSync(join(ENGINE, 'preview.css'), 'utf8');

/** The files still setting text sizes of their own, each moved to the tokens in turn; the list only shrinks. */
const LEFT = new Set(JSON.parse(readFileSync(new URL('./admin-sizes-left.json', import.meta.url), 'utf8')));
/** The admin's rules that draw the site's look in small, whose type is the site's. */
const SITE_DRAWING = /^\.(?:tpv-[\w-]+|hover-sample)\b|^\.form-prev\b/;

/** A sheet's rules as [selector, body], comments taken out. */
function rulesOf(name) {
  const text = readFileSync(SRC + name, 'utf8');
  const style = name.endsWith('.css') ? text : styleOf(text);
  return [...withoutCssComments(style).matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, sel, body]) => [sel.trim().replace(/\s+/g, ' ').replace(/:not\(:where\([^)]*\)\)/g, ''), body])
    .filter(([sel]) => !sel.startsWith('@') && !sel.split(',').every((s) => SITE_DRAWING.test(s.trim())));
}

/** What every rule for one selector says. */
const rule = (name, sel) => rulesOf(name).filter(([s]) => s.split(',').some((one) => one.trim() === sel)).map(([, body]) => body).join('\n');

/** A size of its own: anything but one of the three tokens as it stands, an em held up by the small token, or what inherits. */
function ownSize(value) {
  const v = value.replace(/\s*!important$/, '').trim();
  if (/^var\(--urd-text-(?:title|body|small)\)$/.test(v) || /^max\([\d.]+em, var\(--urd-text-small\)\)$/.test(v)) return false;
  return !/^(?:inherit|initial|unset|1em|100%)$/.test(v);
}

/** The sizes of its own a rule sets, by font-size or the font shorthand. */
function ownSizes(body) {
  const sizes = [...body.matchAll(/(?<![\w-])font-size:\s*([^;}]+)/g)].map((m) => m[1]);
  for (const [, font] of body.matchAll(/(?<![\w-])font:\s*([^;}]+)/g)) {
    if (font.trim() !== 'inherit') sizes.push(font.trim().replace(/^(?:(?:italic|normal|bold|\d{3})\s+)*/, '').split(/[\s/]/)[0]);
  }
  return sizes.filter(ownSize);
}
const sizesIn = (name) => rulesOf(name).flatMap(([sel, body]) => ownSizes(body).map((size) => `${sel}: ${size}`));

test('text stands on three sizes: 16 px for titles, 14 px for labels, values and body, and 12 px as the floor', () => {
  assert.match(APP, /--urd-text-title: 1rem;\s*--urd-text-body: 0\.875rem;\s*--urd-text-small: 0\.75rem;/);
});

test('the row kit and the shared windows set no text size of their own', () => {
  const shared = FILES.filter((f) => f.startsWith('lib/rows/') || ['lib/Choice.svelte', 'lib/CommandPalette.svelte', 'shell/ConfirmDialog.svelte', 'shell/TopBar.svelte', 'shell/PageSwitcher.svelte', 'shell/SaveState.svelte', 'shell/PersonMenu.svelte', 'shell/DestTabs.svelte'].includes(f));
  assert.deepEqual(shared.flatMap((f) => sizesIn(f).map((hit) => `${f} ${hit}`)), []);
});

test('the shell\'s frame in app.css stands on the tokens: the top bar, the rail, a destination\'s tabs, the panel and its title, and its fields', () => {
  const frame = /^(?:\.topbar|\.rail|\.dest-tab|\.device-seg|\.panel(?: h2)?$|\.panel-body (?:label|input|textarea)|\.zoom-readout)/;
  const found = rulesOf('app.css').filter(([sel]) => sel.split(',').some((s) => frame.test(s.trim()))).flatMap(([sel, body]) => ownSizes(body).map((size) => `${sel}: ${size}`));
  assert.deepEqual(found, []);
});

test('no admin file outside the list sets a text size of its own', () => {
  assert.deepEqual(FILES.filter((f) => !LEFT.has(f)).flatMap((f) => sizesIn(f).map((hit) => `${f} ${hit}`)), []);
});

test('the list of files still to move only shrinks, and names only files that still set a size of their own', () => {
  assert.ok(LEFT.size <= 49, `${LEFT.size} files on the list, which held 49 when it was made`);
  assert.deepEqual([...LEFT].filter((f) => !FILES.includes(f) || sizesIn(f).length === 0), [], 'a file moved to the tokens comes off the list');
});

test('the row kit\'s single-line rows take «Density»: a fold\'s head, a link row, a switch row and the control rows', () => {
  assert.match(rule('lib/kit/FoldRow.svelte', '.fold-row'), /min-height: var\(--urd-row\);[^}]*padding: var\(--urd-row-pad\) 8px var\(--urd-row-pad\) 12px;/);
  assert.match(rule('app.css', '.gridmenu-snap'), /min-height: var\(--urd-row\);/);
  assert.match(rule('app.css', '.ctl-row'), /min-height: var\(--urd-row\);/);
  assert.match(rule('lib/rows/PanelLinkRow.svelte', '.row-link'), /min-height: var\(--urd-row\);\s*padding: var\(--urd-row-pad\) 0\.7rem;/);
});

test('an icon button is a square of the controls\' height, 32 px, and 44 px on touch', () => {
  assert.match(APP, /--urd-control: 32px;/);
  assert.match(APP, /@media \(pointer: coarse\) \{\s*:root \{ --urd-control: 44px;/);
  assert.match(rule('lib/kit/IconButton.svelte', '.btn-icon'), /width: var\(--urd-control\);\s*height: var\(--urd-control\);/);
  const own = FILES.flatMap((f) => rulesOf(f).filter(([sel, body]) => /\.btn-icon/.test(sel) && f !== 'lib/kit/IconButton.svelte' && /(?<![-\w])(?:width|height):/.test(body)).map(([sel]) => `${f} ${sel}`));
  assert.deepEqual(own, [], 'and no rule outside the kit gives one another size');
});

test('no drop shadow is written out in the admin, whatever its blur: every floating part takes one of the two shadows, and the canvas\'s menus the admin\'s menu shadow and corner', () => {
  const drawn = /^\.frame-wrap\.mobile \.stage$|^\.lp-phone$/;
  const drops = FILES.flatMap((f) => rulesOf(f).filter(([sel]) => !drawn.test(sel)).flatMap(([sel, body]) => [...body.matchAll(/(?<![\w-])box-shadow:\s*([^;}]+)/g)]
    .map((m) => m[1]).filter((v) => /(?:^|,)\s*-?[\d.]+(?:px)?\s+-?[\d.]+(?:px)?\s+(?:0?\.\d*[1-9]|[1-9][\d.]*)px/.test(v) && !/^\s*inset/.test(v)).map((v) => `${f} ${sel}: ${v.trim()}`)));
  assert.deepEqual(drops, []);
  for (const menu of ['.urd-cp', '.urd-multi-toolbar', '.urd-preview .urd-add-block-menu', '.urd-preview .urd-abm-slim .urd-abm-pane', '.urd-preview .urd-hidden-list', '.urd-preview .urd-ctx', '.urd-preview .urd-preset-menu', '.urd-preview .urd-layout-menu']) {
    const body = [...PREVIEW.matchAll(new RegExp(`\\n${escapeRegExp(menu)} \\{([^}]*)\\}`, 'g'))].map((m) => m[1]).join('\n');
    assert.match(body, /box-shadow: var\(--urd-admin-shadow-menu, /, menu);
    assert.match(body, /border-radius: var\(--urd-admin-radius-float, 12px\);/, menu);
  }
  const shell = readFileSync(`${SRC}state/shell.svelte.js`, 'utf8');
  assert.match(shell, /'shadow-menu': cssVars\(t\)\['--urd-shadow-menu'\],\s*'radius-control': CORNERS\[adminCorners\]\.control,\s*'radius-float': CORNERS\[adminCorners\]\.float,/);
  assert.match(readFileSync(join(ENGINE, 'urd.js'), 'utf8'), /'field-line', 'shadow-menu', 'radius-control', 'radius-float'\]/);
});

test('«Corners» draws in app.css the corners the canvas is sent', () => {
  assert.match(APP, new RegExp(`:root \\{\\s*--urd-control: 32px;\\s*--urd-part: 28px;\\s*--urd-row: 40px;\\s*--urd-row-pad: 6px;\\s*--urd-radius-control: ${CORNERS.medium.control};\\s*--urd-radius-float: ${CORNERS.medium.float};`));
  for (const id of ['none', 'small', 'large', 'full']) {
    assert.match(APP, new RegExp(`:root\\[data-admin-corners="${id}"\\] \\{ --urd-radius-control: ${CORNERS[id].control}; --urd-radius-float: ${CORNERS[id].float}; \\}`));
  }
});

test('the canvas\'s bars take the admin\'s corners and menu shadow in every look, the capsules keeping their round ends', () => {
  const bars = [...PREVIEW.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, sel, body]) => [sel.trim().replace(/\s+/g, ' '), body])
    .filter(([sel]) => /urd-edit-toolbar|urd-section-toolbar|urd-bar-|urd-anchor-tag/.test(sel) && !/:focus-visible/.test(sel));
  const corners = bars.flatMap(([sel, body]) => [...body.matchAll(/border-radius:\s*([^;}]+)/g)].map((m) => [sel, m[1].trim()]))
    .filter(([, v]) => !/^(?:(?:min|max)\()?var\(--urd-admin-radius-(?:control|float), \d+px\)(?:, \d+px\))?$/.test(v) && v !== '999px' && v !== '0' && v !== '50%');
  assert.deepEqual(corners.map(([sel, v]) => `${sel}: ${v}`), []);
  const shadows = bars.flatMap(([sel, body]) => [...body.matchAll(/box-shadow:\s*([^;}]+)/g)].map((m) => [sel, m[1].trim()]))
    .filter(([, v]) => /\d+px\s+\d+px\s+\d+px\s+rgb/.test(v) && !v.startsWith('var(--urd-admin-shadow-menu,'));
  assert.deepEqual(shadows.map(([sel, v]) => `${sel}: ${v}`), []);
  assert.match(readFileSync(`${SRC}state/shell.svelte.js`, 'utf8'), /'radius-control': CORNERS\[adminCorners\]\.control,/);
});
