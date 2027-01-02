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

/** The rules outside the kit that draw the raised or the sunk look, each with what it draws: no button and no field. */
const OUTSIDE = [
  ['panels/AccessPanel.svelte', '.who', 'a login that can publish, or the repository\'s owner, on a card that is read'],
  ['panels/ThemeSummary.svelte', '.site-look', 'the site\'s look on a card in the site\'s own colours, whose parts are pressed'],
  ['panels/collections/EntryList.svelte', '.cl-row', 'an entry in its list, a row with a grip, a tick box and a picture'],
  ['panels/collections/EntryList.svelte', '.cl-row:hover', 'the same row under the pointer'],
  ['lib/LinkDialog.svelte', ":global(:root[data-admin-small-tabs='accent']) .ld-kind.on", 'the open small tab, on the accent when «Small tabs» says so'],
  ['shell/UndoButtons.svelte', '.undo-parts', 'the one raised button that undo, redo and their arrow are the quiet parts of'],
];

test('outside the kit no button and no field is drawn raised or sunk: the kit draws them, and what else has the look is named here', () => {
  const drawn = walk(SRC).filter((f) => /\.(css|svelte)$/.test(f)).map((f) => f.slice(SRC.length)).filter((f) => !f.startsWith('lib/kit/'))
    .flatMap((name) => rulesOf(name).filter(([s, b]) => s !== ':root' && /var\(--urd-(?:color-raised(?:-hover)?|shadow-raised|shadow-(?:sunk|track))\)/.test(b)).map(([s]) => `${name} ${s}`));
  assert.deepEqual(drawn.sort(), OUTSIDE.map(([name, sel]) => `${name} ${sel}`).sort());
  const row = ruleOf('panels/collections/EntryList.svelte', '.cl-row');
  assert.match(row, /background: var\(--urd-color-raised\);\s*border: 1px solid transparent;[^}]*box-shadow: var\(--urd-shadow-raised\);/, 'an entry stands raised as a closed card of the kit does');
});

test('a segmented choice shares its row evenly, and no part is narrower than its word', () => {
  assert.match(ruleOf('lib/kit/Segments.svelte', '.choice-seg'), /display: inline-grid;\s*grid-auto-columns: 1fr;\s*grid-auto-flow: column;/, 'a choice of its own row: an even grid as wide as the widest word');
  assert.match(ruleOf('lib/kit/Segments.svelte', '.choice-seg.fill'), /display: grid;/, 'a choice that fills: the same even grid, stretched over its row (measured in tests/choice-widths.test.mjs)');
  assert.match(ruleOf('lib/kit/Segments.svelte', '.choice-seg.wrap button'), /flex: 1 1 0;\s*min-width: max-content;/, 'a choice that stacks: even parts that wrap rather than shrink');
  const files = walk(SRC).filter((f) => /\.(css|svelte)$/.test(f)).map((f) => f.slice(SRC.length));
  const squeezed = files.flatMap((name) => rulesOf(name).filter(([s, b]) => /choice-seg[^,]*button/.test(s) && /min-width:\s*0\b/.test(b)).map(([s]) => `${name} ${s}`));
  assert.deepEqual(squeezed, [], 'no rule lets a part shrink under its word');
});

/** What is pressed in the kit, and what is typed in or holds the parts of a choice. */
const RAISED = [['Button', '.btn'], ['IconButton', '.btn-icon'], ['Dropdown', '.dd-btn'], ['FoldRow', '.fold-row'], ['Card', '.card'], ['Tile', '.icontile'], ['Row', '.row.raised'], ['DatePicker', '.dp-btn'], ['GlyphPicker', '.gp-swatch']];
const SUNK = [['TextField', '.text-field'], ['SearchField', '.search-field'], ['NumberField', '.step-field'], ['Tabs', '.tabs'], ['Segments', '.choice-seg'], ['RichLine', '.rich-line'], ['WordsField', '.words-field'], ['EmptyState', '.empty.boxed']];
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
    assert.match(body, /border: 1px solid var\(--urd-sunk-edge\);/, `${name} has its edge on all four sides`);
    assert.match(body, /box-shadow: var\(--urd-shadow-sunk\);/, `${name} has the inner shadow`);
  }
  assert.match(readFileSync(`${SRC}app.css`, 'utf8'), /:root \{ --urd-sunk-edge: var\(--urd-wash-3\); \}\s*:root\[data-admin-contrast="more"\] \{ --urd-sunk-edge: var\(--urd-color-edge\); \}/, 'an edge that is faint, and clear under more contrast');
  for (const [name, sel] of [['TickBox', '.tick-box'], ['Switch', '.switch']]) assert.match(kitRule(name, sel), /border: 1px solid var\(--urd-color-edge\);/, `${name} keeps the clear edge`);
  const place = kitRule('Button', '.btn-field');
  assert.match(place, /background: var\(--urd-color-well\);\s*border-color: var\(--urd-sunk-edge\);\s*box-shadow: var\(--urd-shadow-sunk\);/, 'the search\'s place in a bar stands sunk as the search does');
  const framed = SUNK.flatMap(([name, sel]) => rulesOf(`lib/kit/${name}.svelte`).filter(([one, b]) => one.startsWith(`${sel}:focus`) && /border(?:-bottom)?-color/.test(b)).map(([one]) => `${name} ${one}`));
  assert.deepEqual(framed, [], 'the focus line is the frame a focused field shows');
  assert.match(rulesOf('lib/kit/Button.svelte').find(([s]) => s === '.btn:is(.btn-outlined, .btn-quiet)')?.[1] ?? '', /background: transparent;\s*box-shadow: none;/, 'an outlined button and a quiet one lie flat');
  assert.match(kitRule('Button', '.btn-outlined'), /border-color: var\(--urd-color-edge\);/);
  assert.match(kitRule('Tabs', '.tabs button.on'), /font-weight: 700;[^}]*background: var\(--urd-color-chosen\);/, 'the open tab is bold on the fill of what is chosen');
  assert.doesNotMatch(kitRule('Tabs', '.tabs button.on'), /box-shadow/, 'and has no shadow');
  assert.match(kitRule('Segments', '.choice-seg button.on::before'), /background: var\(--urd-color-accent\);\s*box-shadow: var\(--urd-shadow-raised\);/, 'the chosen part of a segmented choice stands raised on the accent');
});

/** What swaps the rows under it or the view shown, outside the kit's own tabs: the open one's rule. */
const SMALL_TABS = [['lib/LinkDialog.svelte', '.ld-kind.on']];
/** The controls drawn as small tabs, each by its component and the words that name it. */
const DRAWN_SMALL = [
  ['lib/kit/ColorPicker.svelte', 'cp.tab.'], ['lib/kit/MarkPicker.svelte', 'mp.images'], ['menu/families/Video.svelte', 'lbl.videoSource'],
  ['shell/LookBanner.svelte', 'drafts.lookBoth'], ['shell/LookBanner.svelte', 'look.view'], ['lib/kit/SearchList.svelte', 'search.tabs'], ['shell/DraftsWindow.svelte', 'drafts.tab'],
];

test('an open tab that swaps the rows under it stands on the fill of what is chosen, or on the accent when «Small tabs» says so, and a panel\'s own tabs and a set value never change', () => {
  const onAccent = ":root[data-admin-small-tabs='accent']";
  const swapped = (name, sel) => rulesOf(name).filter(([s]) => s.replace(/:global\((:root\[[^\]]*\])\)/g, '$1').split(', ').includes(`${onAccent} ${sel}`)).map(([, b]) => b).join('\n');
  for (const [name, sel] of [['lib/kit/Tabs.svelte', '.tabs.small button.on'], ['lib/kit/Tabs.svelte', '.tabs.views button.on'], ...SMALL_TABS]) {
    const grey = ruleOf(name, sel.replace(/\.small|\.views/, ''));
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
  const own = readFileSync(`${SRC}menu/AreaTabs.svelte`, 'utf8').match(/<Tabs class="emenu-tabs"[^\n]*/)?.[0] ?? '';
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
  const ROWS = ['panels/phone/PhoneOutline.svelte .pc-group + .pc-group .pc-sec', 'panels/phone/PhoneOutline.svelte .pc-rows :global(.pp-row)', 'panels/collections/ImportTable.svelte .it-r-new td:first-child'];
  const found = files.filter((f) => !f.endsWith('.js')).flatMap((f) => rulesOf(f).filter(([, body]) => ONE_SIDED.test(body)).map(([sel]) => `${f} ${sel}`));
  assert.deepEqual(found.filter((rule) => !ROWS.includes(rule)), []);
  assert.deepEqual(files.filter((f) => readFileSync(SRC + f, 'utf8').includes('--urd-color-line')), []);
  const bordered = (body) => /(?:^|[;\s])border-(?:top|right|bottom|left)(?:-color)?\s*:(?!\s*(?:0|none)\s*;)/.test(body);
  assert.ok(bordered('border-bottom: 1px solid red;'));
  /** The lines that part two parts of a frame: a folded column from the page, a panel's rows from its foot, the search's field from its list, and the head of a window over the whole screen, or one as high as a bar, from its rows. */
  const PARTS = ['FoldTab.svelte .fold-tab', 'Panel.svelte footer', 'PanelHead.svelte .column-head.bar', 'SearchList.svelte .open:not(.within) > .field', 'Window.svelte .full > .float-head'];
  const kit = readdirSync(`${SRC}lib/kit/`).flatMap((file) => rulesOf(`lib/kit/${file}`).filter(([, body]) => bordered(body)).map(([sel]) => `${file} ${sel}`));
  assert.deepEqual(kit, PARTS, 'and no control or row of the kit has a border on one side alone');
});

test('in every theme the raised fill is lighter than the panels and the well darker, the clear edge is told from every surface it stands on, and the shadows are the drawn ones', () => {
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

test('a tick box and a switch of the kit draw the value they are given and keep none of their own', () => {
  for (const name of ['TickBox', 'Switch']) {
    const src = readFileSync(`${SRC}lib/kit/${name}.svelte`, 'utf8');
    assert.match(src, /<input type="checkbox"[^>]* \{checked\} /, name);
    assert.doesNotMatch(src, /bind:checked|checked = \$bindable/, name);
  }
});

test('Enter in a menu\'s or a panel\'s search goes to the first thing Tab would reach after it, never to its own cross', () => {
  assert.match(readFileSync(`${SRC}menu/MenuSearch.svelte`, 'utf8'), /\.find\(\(el\) => el\.tabIndex >= 0 && el !== field/);
  assert.match(readFileSync(`${SRC}lib/kit/SearchField.svelte`, 'utf8'), /<IconButton quiet class="empties" tabindex="-1"/);
});

test('a rule that sets the place of a piece of the kit names more than the class it was given, so the kit\'s own rule does not win over it', () => {
  const bare = walk(SRC).filter((f) => f.endsWith('.svelte')).map((f) => f.slice(SRC.length)).flatMap((name) => rulesOf(name).filter(([sel]) => sel.split(',').some((one) => /^:global\(\.[\w-]+\)$/.test(one.trim()))).map(([sel]) => `${name} ${sel}`));
  assert.deepEqual(bare, []);
});

test('a text field of the kit takes its value and never binds it', () => {
  for (const name of ['TextField', 'TextRow']) {
    const src = readFileSync(`${SRC}lib/kit/${name}.svelte`, 'utf8');
    assert.match(src, /\bvalue = ''/, name);
    assert.doesNotMatch(src, /bind:value/, name);
  }
});

test('every button that chooses a file is reached with Tab: the field of the kit\'s own can have the focus, and one that is out of sight has a button that opens it', () => {
  const HIDES = /display:\s*none|visibility:\s*hidden/;
  const markup = walk(SRC).filter((f) => f.endsWith('.svelte')).map((f) => [f.slice(SRC.length), readFileSync(f, 'utf8')]);
  const fields = markup.flatMap(([name, text]) => [...text.matchAll(/<input\b(?:=>|[^>])*?type="file"(?:=>|[^>])*>/g)].map(([tag]) => [name, tag]));
  assert.ok(fields.length >= 5);
  const own = fields.filter(([, tag]) => !/\shidden\b|tabindex="-1"/.test(tag)).map(([name]) => name);
  assert.deepEqual(own.sort(), ['lib/kit/Button.svelte', 'lib/kit/Tile.svelte']);
  for (const [name, tag] of fields.filter(([one]) => own.includes(one))) assert.match(tag, / title=""/, `${name}: the browser's own tooltip stays away`);
  for (const name of own) assert.deepEqual(rulesOf(name).filter(([sel, body]) => /\binput\b/.test(sel) && HIDES.test(body)), [], `${name}: a field that is not drawn is passed over by Tab`);
  for (const [name] of fields.filter(([one]) => !own.includes(one))) {
    assert.match(markup.find(([one]) => one === name)[1], /onclick=\{[^\n]*\.click\(\)/, `${name}: a button opens the field that is out of sight`);
  }
  assert.deepEqual(rulesOf('app.css').filter(([sel, body]) => /\binput(?![\w-])(?!\[type='(?:checkbox|radio)'\])/.test(sel) && HIDES.test(body)), [], 'app.css takes no field out of the page');
});

test('a row of tabs too narrow for its words wraps, where a panel would otherwise slide sideways, and the views in a bar stand on one line', () => {
  assert.match(ruleOf('lib/kit/Tabs.svelte', '.tabs'), /flex-wrap: wrap;/);
  assert.match(ruleOf('lib/kit/Tabs.svelte', '.tabs button'), /min-width: max-content;/);
  assert.match(ruleOf('lib/kit/Tabs.svelte', '.tabs.views'), /flex-wrap: nowrap;/);
});

/** A class or an attribute that marks an item as the current or the chosen one; a new name for such a class goes in here. */
const CURRENT = /\.(?:on|active|current|chosen|selected|sel|picked|ticked|today|pp-selected|pc-at)(?![\w-])|\[aria-(?:current|pressed|selected|checked)(?:=(?!["']?false)[^\]]*)?\]/;
/** What the chosen tick marks in place of a fill, each with the file that draws the tick. */
const TICKED = {
  'app.css .page-template-card.picked': 'panels/PagesPanel.svelte',
  'app.css .rs-card.on': 'section/SectionMenu.svelte',
  'app.css .po-card.on': 'section/PhoneSectionRows.svelte',
  'app.css .theme-preset.sel': 'panels/ThemePanel.svelte',
  'lib/PictureEditor.svelte .pe-look.on': 'lib/PictureEditor.svelte',
  'lib/ShapeWindow.svelte .sw-tile.on': 'lib/ShapeWindow.svelte',
  'lib/kit/ColorPicker.svelte .cp-tile.active': 'lib/kit/ColorPicker.svelte',
  'lib/kit/ColorPicker.svelte .cp-cell.active': 'lib/kit/ColorPicker.svelte',
  'lib/kit/DesignPicker.svelte .dp-tile.on': 'lib/kit/DesignPicker.svelte',
  'lib/kit/LookChoice.svelte .look.on': 'lib/kit/LookChoice.svelte',
  'lib/kit/MenuRow.svelte .menu-line.chosen': 'lib/kit/MenuRow.svelte',
};
/** What stands without a fill of its own and without the tick, each with what it is. */
const NO_FILL = {
  'app.css .tab-dest.active': 'the open destination in the phone\'s tab bar, bold in the text\'s colour',
  'app.css .gp-cell.picked': 'the cell the arrow keys stand on, which shows the focus',
  'app.css .mp-cell.picked': 'the same in the mark picker',
  'app.css .pp-row.pp-selected': 'the selected block\'s row, filled in PhoneOutline.svelte',
  'lib/kit/DatePicker.svelte .dp-day.today': 'today, which is no chosen day: bold and underlined',
  'shell/ConfirmDialog.svelte .on': 'the mark of a choice that is filled by .dest-choice.on',
  'app.css .menu-pin.on': 'a pin, filled in its drawing',
  'lib/kit/SearchList.svelte .pin.on': 'a pin, filled in its drawing',
  'panels/pages/HideButton.svelte .hide-btn.on': 'the eye of a hidden page, crossed out in its drawing',
  'panels/collections/CollectionsTable.svelte .ct-open[aria-current=\'true\']': 'an entry\'s name, whose row stands on the fill',
  'panels/pages/PageSettingsTable.svelte .pt-open[aria-current=\'true\']': 'a page\'s name, whose row stands on the fill',
  'shell/LivePhone.svelte .lp-ring.picked': 'the selection on the page',
};

/** The items a sheet marks as current, each under its class and mark, with whether a rule at rest fills the item itself, its cells or a box over the whole of it. */
function currentItems(rules) {
  const items = new Map();
  for (const [sel, body] of rules) {
    if (/(?:CanvasText|Highlight)/.test(body)) continue;
    const fills = /(?:^|[;\s])background(?:-color)?:(?!\s*(?:transparent|none|inherit|[^;]*gradient))/.test(body);
    const spread = sel.replace(/([\w.-]+):is\(([^()]*)\)/g, (all, item, marks) => marks.split(',').map((m) => item + m.trim()).join(', '));
    const plain = spread.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '').replace(/:global\(|\)/g, ' ').replace(/:(?:is|where|has)\(/g, ' ');
    for (const one of plain.split(',')) {
      const parts = one.trim().split(/[\s>+~]+/).filter(Boolean);
      parts.forEach((part, i) => {
        const mark = CURRENT.exec(part);
        if (!mark) return;
        const name = `${/(?:\.[\w-]+|\w*)$/.exec(part.slice(0, mark.index))[0]}${mark[0]}`;
        const own = !/:(?:hover|active|focus)/.test(one) && parts.slice(i + 1).every((after) => after === 'td') && (!/::(?:before|after)/.test(one) || /inset: 0;/.test(body));
        items.set(name, Boolean(items.get(name)) || (fills && own));
      });
    }
  }
  return items;
}

test('what is current stands on a fill or has the chosen tick, and is never told by a line or a colour alone', () => {
  const told = (css) => [...currentItems([...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, s, b]) => [s, b]))];
  assert.deepEqual(told('.row.on { border-left: 3px solid red; } .tab.on { background: red; } .tab.on b { color: blue; }'), [['.row.on', false], ['.tab.on', true]]);
  assert.deepEqual(told('.a.current:hover { background: red; } .b.on .dot { background: red; } .c[aria-current="page"] { color: red; } tr.selected td { background: red; } .d.on::before { left: 0; width: 3px; background: red; } .e.on { background: inherit; }').map(([, filled]) => filled), [false, false, false, true, false, false]);
  const sheets = walk(SRC).filter((f) => /\.(css|svelte)$/.test(f)).map((f) => f.slice(SRC.length));
  const bare = sheets.flatMap((name) => [...currentItems(rulesOf(name))].filter(([, filled]) => !filled).map(([item]) => `${name} ${item}`));
  assert.deepEqual(bare.sort(), [...Object.keys(TICKED), ...Object.keys(NO_FILL)].sort());
  for (const [item, file] of Object.entries(TICKED)) assert.match(readFileSync(SRC + file, 'utf8'), /<ChosenTick\b|\{#if chosen\}\{@html ICONS\.check\}/, item);
});

test('the count of parts still to fill in reads in every theme, on the open page\'s fill too', () => {
  assert.match(ruleOf('panels/PagesPanel.svelte', '.page-fills'), /background: color-mix\(in srgb, var\(--urd-color-mark\) 14%, var\(--urd-color-surface\)\);\s*color: var\(--urd-color-mark\);/);
  for (const id of Object.keys(THEMES)) for (const v of ['dark', 'light']) {
    const set = cssVars(deriveTokens(THEMES[id][v]));
    const ratio = contrast(set['--urd-color-mark'], mix(set['--urd-color-surface'], set['--urd-color-mark'], 0.14));
    assert.ok(ratio >= 4.5, `${id} ${v}: ${ratio.toFixed(2)}:1`);
  }
});
