/**
 * The admin's one set of icons (ADR-0038 decision 5, the engine's admin-icons.js): every icon of the admin and of the canvas's bars drawn on the 16 px grid,
 * shown at 16 or 20 px through `--urd-icon` in a line 1.5 px wide at both (`--urd-icon-line`); the pictures that are no icon (a design, a shape, the site's own look) and the badges stand named below.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CANVAS_MODULES, ENGINE_DIR, engineImport } from './_engine.mjs';
import { styleOf, withoutCssComments } from './_markup.mjs';

const SRC = fileURLToPath(new URL('../editor/src/', import.meta.url));
const ENGINE = fileURLToPath(ENGINE_DIR);
const { adminIcon, ICON_LINES, ICON_NAMES, ICON_SIZES } = await engineImport('admin-icons.js');
const SET = readFileSync(join(ENGINE, 'admin-icons.js'), 'utf8');
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walk(`${dir}${name}/`) : [dir + name]));
const FILES = walk(SRC).filter((f) => /\.(js|svelte|css)$/.test(f)).map((f) => f.slice(SRC.length)).sort();
/** The canvas's chrome in the engine: the editing layer, its bars and menus, the pickers it opens, and the add menu's kinds. */
const CHROME = [...CANVAS_MODULES, 'bar-tools.js', 'block-palette.js', 'color-picker.js', 'dropdown.js', 'hint.js', 'tip.js'];
const sourceOf = (where) => (where.startsWith('engine/') ? readFileSync(join(ENGINE, where.slice(7)), 'utf8') : readFileSync(SRC + where, 'utf8'));
const SOURCES = [...FILES.filter((f) => !f.endsWith('.css')), ...CHROME.map((f) => `engine/${f}`)];

/** The drawings that are pictures, not icons, with how many each file draws: a design or a look, a shape, the site's own marks, the cover, the brand. */
const PICTURES = {
  'lib/ShapeWindow.svelte': 2, // the shape and its steps, as the shape window edits them
  'lib/canvas-cover.js': 2, // the canvas cover's looks
  'lib/settings-pictures.js': 2, // the pictures of Urd settings' choices
  'menu/options.js': 1, // the band's separators, as the site draws them
  'panels/nav/NavColours.svelte': 1, // the menu's border looks
  'panels/nav/NavItems.svelte': 1, // the submenu's looks
  'panels/nav/NavLauncher.svelte': 2, // the launcher's views, and its dots as the site draws them
  'panels/nav/NavLayout.svelte': 1, // the menu's layouts
  'panels/nav/NavMobile.svelte': 1, // the site's burger tiles
  'panels/site/SiteToTop.svelte': 1, // the back-to-top button's shape
  'section/PhoneSectionRows.svelte': 1, // the phone's row layouts
  'section/section-pictures.js': 3, // a section's themes and its edges, an edge's shape a drawing in the drawing
  'shell/PreviewStage.svelte': 1, // the phone view's status bar
  'engine/preview-edit.js': 1, // the drag's measures on the page
};

/** The badges whose mark is smaller than an icon, by the size each sets: the tick of what is chosen, the warning on a design hard to read, a swatch's bin, and a block's pin, phone words and pinning on the canvas. */
const BADGES = {
  'app.css .chosen-tick': '12px',
  'lib/kit/Pill.svelte .pill': '12px',
  'app.css .chosen-tick.small': '9px',
  'lib/kit/LookTile.svelte .hard': '12px',
  'lib/kit/ColorPicker.svelte .cp-cell-del': '7px',
  'lib/kit/ColorPicker.svelte .cp-del': '9px',
  'engine/preview.css .urd-cp-del': '9px',
  'engine/preview.css .urd-preview .urd-mobile-pin': 'calc(8px * var(--urd-chrome-scale, 1))',
  'engine/preview.css .urd-preview .urd-phone-words': 'calc(8px * var(--urd-chrome-scale, 1))',
  'engine/preview.css .urd-preview .urd-sticky-badge': 'calc(11px * var(--urd-chrome-scale, 1))',
};

/** The rules that size a picture's drawing to its box, by sheet and selector. */
const PICTURE_RULES = [
  'app.css .footer-soc-preview svg, .footer-soc-preview img',
  'app.css .page-template-thumb svg',
  'app.css .frame-wrap.mobile .phone-status svg',
  'lib/CoverArt.svelte .cc-art :global(svg)',
  'lib/kit/GlyphPicker.svelte .gp-svg :global(svg)',
  'lib/kit/LookTile.svelte .look-picture > img, .look-picture > :global(svg)',
  'lib/kit/MarkPicker.svelte :is(.mp-mark, .mp-svg) :global(svg)',
  'lib/SavedRows.svelte .saved-pic :global(svg)',
  'lib/ShapeWindow.svelte .sw-canvas > svg',
  'panels/SectionsPanel.svelte .section-pic :global(svg)',
  'shell/DraftsWindow.svelte .dw-pic :global(svg)',
  'engine/preview.css .urd-preview .urd-layout-thumb svg',
  'engine/preview.css .urd-preview .urd-template-thumb svg',
  'engine/preview.css .urd-preview .urd-preset-thumb svg',
];

/** Every point a drawing's path reaches, its handles included, in absolute coordinates. */
function pathPoints(d) {
  const out = [];
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  for (const [, c, args] of d.matchAll(/([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)/g)) {
    const n = [];
    const re = /-?(?:\d+\.?\d*|\.\d+)/g;
    let m;
    const arc = /[Aa]/.test(c);
    let rest = args;
    // An arc's two flags may be written as single digits run together.
    while (arc && rest.trim()) {
      const parts = [];
      for (let k = 0; k < 7; k++) {
        rest = rest.replace(/^[\s,]+/, '');
        const r = k === 3 || k === 4 ? /^[01]/.exec(rest) : /^-?(?:\d+\.?\d*|\.\d+)/.exec(rest);
        if (!r) break;
        parts.push(Number(r[0]));
        rest = rest.slice(r[0].length);
      }
      n.push(...parts);
      if (parts.length < 7) break;
    }
    if (!arc) while ((m = re.exec(args))) n.push(Number(m[0]));
    const rel = c === c.toLowerCase();
    const C = c.toUpperCase();
    const step = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 }[C];
    if (C === 'Z') { x = sx; y = sy; continue; }
    for (let i = 0; i < n.length; i += step) {
      const ox = rel ? x : 0;
      const oy = rel ? y : 0;
      if (C === 'H') { x = ox + n[i]; out.push([x, y]); continue; }
      if (C === 'V') { y = oy + n[i]; out.push([x, y]); continue; }
      if (C === 'A') { x = ox + n[i + 5]; y = oy + n[i + 6]; out.push([x, y]); continue; }
      for (let k = 0; k < step; k += 2) out.push([ox + n[i + k], oy + n[i + k + 1]]);
      x = ox + n[i + step - 2];
      y = oy + n[i + step - 1];
      if (C === 'M' && i === 0) { sx = x; sy = y; }
    }
  }
  return out;
}

/** Every point a drawing's shapes reach: its paths' points, and its rectangles', circles' and lines' edges. */
function reach(markup) {
  const num = (tag, a) => Number((tag.match(new RegExp(`\\s${a}="([^"]*)"`)) ?? [, 0])[1]);
  const pts = [];
  for (const [tag, el] of markup.matchAll(/<(\w+)\b[^>]*>/g)) {
    if (el === 'path') pts.push(...pathPoints(tag.match(/\sd="([^"]*)"/)[1]));
    if (el === 'rect') pts.push([num(tag, 'x'), num(tag, 'y')], [num(tag, 'x') + num(tag, 'width'), num(tag, 'y') + num(tag, 'height')]);
    if (el === 'circle') pts.push([num(tag, 'cx') - num(tag, 'r'), num(tag, 'cy') - num(tag, 'r')], [num(tag, 'cx') + num(tag, 'r'), num(tag, 'cy') + num(tag, 'r')]);
    if (el === 'ellipse') pts.push([num(tag, 'cx') - num(tag, 'rx'), num(tag, 'cy') - num(tag, 'ry')], [num(tag, 'cx') + num(tag, 'rx'), num(tag, 'cy') + num(tag, 'ry')]);
    if (el === 'line') pts.push([num(tag, 'x1'), num(tag, 'y1')], [num(tag, 'x2'), num(tag, 'y2')]);
  }
  return pts;
}

/** A sheet's rules as [selector, body], comments taken out. */
function rulesOf(where) {
  const text = where.startsWith('engine/') ? readFileSync(join(ENGINE, where.slice(7)), 'utf8') : readFileSync(SRC + where, 'utf8');
  const style = /\.(css)$/.test(where) ? text
    : where.endsWith('.js') ? [...text.matchAll(/_CSS = `([\s\S]*?)`;/g)].map((m) => m[1]).join('\n')
      : styleOf(text);
  return [...withoutCssComments(style).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, sel, body]) => [sel.trim().replace(/\s+/g, ' '), body]);
}
const SHEETS = [...FILES.filter((f) => /\.(css|svelte)$/.test(f)), 'engine/preview.css', 'engine/dropdown.js', 'engine/color-picker.js', 'engine/hint.js'];

test('every icon of the set is drawn on the 16 px grid, inside its box, in one stroke, and shown at 16 or 20 px', () => {
  assert.deepEqual([...ICON_SIZES], [16, 20]);
  assert.ok(ICON_NAMES.length > 150, 'the set holds the admin\'s icons');
  for (const name of ICON_NAMES) {
    const svg = adminIcon(name);
    assert.match(svg, /^<svg class="urd-i" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1\.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">/, name);
    const body = svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
    const out = reach(body).filter(([x, y]) => !(x >= 0 && x <= 16 && y >= 0 && y <= 16));
    assert.deepEqual(out, [], `${name} stays inside the 16 px box`);
    assert.doesNotMatch(body, /<text\b|font-size/, `${name} is drawn, never typed`);
  }
  assert.match(adminIcon('bin', 20), /width="20" height="20" viewBox="0 0 16 16"/);
  assert.match(adminIcon('bin', 18), /width="16" height="16"/, 'no third size');
  assert.equal(adminIcon('no such icon'), '');
});

test('every name the admin and the canvas ask the set for is in it', () => {
  const asked = SOURCES.flatMap((where) => {
    const text = sourceOf(where);
    const direct = [...text.matchAll(/adminIcon\('([^']+)'/g)].map((m) => m[1]);
    const mapped = where === 'lib/icons.js' ? [...text.matchAll(/:\s*'([A-Za-z]+)'/g)].map((m) => m[1]) : [];
    const keys = where === 'lib/ShortcutSheet.svelte' ? [...text.matchAll(/KEY_ICONS = \{([^}]*)\}/g)].flatMap((m) => [...m[1].matchAll(/'([A-Za-z]+)'/g)].map((k) => k[1])) : [];
    return [...direct, ...mapped, ...keys].map((name) => [where, name]);
  });
  assert.ok(asked.length > 200, 'the names are found');
  assert.deepEqual(asked.filter(([, name]) => !ICON_NAMES.includes(name)).map(([where, name]) => `${where}: ${name}`), []);
});

test('no drawing in the admin or on the canvas\'s chrome stands outside the set, but the pictures named here', () => {
  const found = {};
  for (const where of SOURCES) {
    const count = [...sourceOf(where).matchAll(/<svg[\s>]/g)].length;
    if (count) found[where] = count;
  }
  assert.deepEqual(found, PICTURES, 'an icon is drawn from the set (adminIcon); a picture is named here with what it draws');
  assert.ok(!/<svg[\s>]/.test(SET.slice(0, SET.indexOf('export function adminIcon'))), 'the set holds its drawings without a box of their own');
});

test('no rule sizes an icon but through --urd-icon, at 16 or 20 px, and a badge\'s mark at the size it is named with', () => {
  const sized = [];
  const tokens = [];
  for (const where of SHEETS) {
    for (const [sel, body] of rulesOf(where)) {
      if (sel.startsWith('@')) continue;
      if (/(?:^|[\s>+~(,])svg\b|\.urd-i\b/.test(sel) && /(?<![\w-])(?:max-)?(?:width|height)\s*:/.test(body)) sized.push(`${where} ${sel}`);
      for (const [, value] of body.matchAll(/--urd-icon:\s*([^;]+);/g)) tokens.push([`${where} ${sel}`, value.trim()]);
    }
  }
  const base = ['app.css .urd-i', 'engine/preview.css .urd-preview .urd-i', 'engine/dropdown.js .urd-dd-caret .urd-i', 'engine/hint.js .urd-hint-chip .urd-i'];
  assert.deepEqual(sized.filter((rule) => !base.includes(rule) && !PICTURE_RULES.includes(rule)), [], 'an icon\'s size is the set\'s; a picture\'s rule is named');
  for (const rule of base) assert.ok(sized.includes(rule), `${rule} sizes the icon by its token`);
  assert.deepEqual(PICTURE_RULES.filter((rule) => !sized.includes(rule)), [], 'a picture\'s rule no longer in the code comes off the list');
  const odd = tokens.filter(([where, value]) => !['16px', '20px'].includes(value) && BADGES[where] !== value);
  assert.deepEqual(odd, [], 'an icon stands at 16 or 20 px; a badge at its named size');
  assert.deepEqual(Object.keys(BADGES).filter((where) => !tokens.some(([w]) => w === where)), [], 'a badge no longer in the code comes off the list');
});

test('an icon\'s line is 1.5 px wide at 16 and at 20 px: every part that shows one at 20 px sets the line of that size beside it', () => {
  for (const size of ICON_SIZES) assert.equal(ICON_LINES[size] * (size / 16), 1.5, `${size} px`);
  assert.match(adminIcon('bin', 20), / stroke-width="1\.2" /);
  for (const [where, sel] of [['app.css', '.urd-i'], ['engine/preview.css', '.urd-preview .urd-i']]) {
    assert.match(rulesOf(where).find(([one]) => one === sel)[1], /stroke-width: var\(--urd-icon-line, 1\.5\);/, `${where} draws the line its part asks for`);
  }
  const wrong = SHEETS.flatMap((where) => rulesOf(where)
    .filter(([, body]) => /--urd-icon:\s*20px;/.test(body) !== /--urd-icon-line:\s*1\.2;/.test(body))
    .map(([sel]) => `${where} ${sel}`));
  assert.deepEqual(wrong, [], 'the size and its line are set together');
});

test('a search\'s glass is one drawing with a thick handle, and «not in search» is the same glass struck through', () => {
  const [on, off] = ['search', 'searchOff'].map((name) => adminIcon(name));
  const handle = '<path d="M11.25 11.25 13.75 13.75" stroke-width="2.75"/>';
  assert.ok(on.includes(handle) && off.includes(handle));
});

test('the parts that show icons at 20 px: the rail\'s icons and the phone layout\'s two bars, the first of them the tablet layout\'s too, the large bars on the canvas, and the kit\'s tile, its icon button and its status line on touch', () => {
  const at20 = SHEETS.flatMap((where) => rulesOf(where).filter(([, body]) => /--urd-icon:\s*20px;/.test(body)).map(([sel]) => `${where} ${sel}`));
  assert.deepEqual(at20.sort(), [
    'app.css .phone-bar, .tablet-bar',
    'app.css .rail',
    'app.css .tab-bar',
    'engine/preview.css .urd-preview .urd-edit-toolbar:is(.urd-bar-large, .urd-bar-large-capsule)',
    'lib/kit/BarTool.svelte :global([data-admin-touch=\'on\']) .bar-tool',
    'lib/kit/IconButton.svelte .btn-icon.floats',
    'lib/kit/IconButton.svelte :global([data-admin-touch=\'on\']) .btn-icon',
    'lib/kit/StatusLine.svelte :global([data-admin-touch=\'on\']) .status-line',
    'lib/kit/Tile.svelte .icontile',
  ]);
});

test('help is a row with words in a block\'s and a section\'s menu, and everywhere else a «?», the set\'s drawn mark and never a typed question mark', () => {
  assert.match(readFileSync(join(ENGINE, 'preview-edit.js'), 'utf8'), /if \(help\) add\.item\(ta\('canvas\.ctx\.help'\), '', \(\) => openHintCard\(el, help,/);
  const hint = readFileSync(join(ENGINE, 'hint.js'), 'utf8');
  assert.match(hint, /chip\.innerHTML = adminIcon\('help'\);\s*chip\.dataset\.tip = ta\('hint\.how', \{ title \}\);\s*chip\.setAttribute\('aria-label', chip\.dataset\.tip\);/, 'named for a screen reader by its tooltip');
  assert.doesNotMatch(hint, /textContent = '\?'/);
  const typed = FILES.filter((f) => f.endsWith('.svelte')).filter((f) => /<button\b[^>]*>\s*\?\s*<\/button>/.test(readFileSync(SRC + f, 'utf8')));
  assert.deepEqual(typed, [], 'a chip draws the set\'s «?»; a key\'s «?» stands in <kbd>');
  assert.match(readFileSync(SRC + 'lib/kit/HelpMark.svelte', 'utf8'), /icon=\{adminIcon\('destHelp'\)\} label=\{ta\('hint\.how', \{ title \}\)\}/, 'the admin has one «?», the kit\'s');
  const own = FILES.filter((f) => f.endsWith('.svelte') && /toggleHintCard|openHintCard/.test(readFileSync(SRC + f, 'utf8')));
  assert.deepEqual(own, ['lib/kit/HelpMark.svelte'], 'which alone opens the help card');
});
