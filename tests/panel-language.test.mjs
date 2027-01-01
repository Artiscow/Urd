/**
 * The row language (ADR-0016): every row in the admin comes from the UI kit in editor/src/lib/kit/ (ADR-0039),
 * so the same kind of setting looks and behaves the same in every panel.
 * Outside the kit this test finds the hand-made rows the kit replaces: a raw segment (`.seg`, where Segments.svelte
 * is the kit's), a plain fold (`<details>`, where Fold.svelte is), a raw slider, a checkbox in
 * a label (on and off, which SwitchRow.svelte draws), prose in a panel (`.panel-hint`, where the empty state
 * and the error line stand), the old sub-heading classes (`.group-sub`, `.panel-strong`), a square icon button
 * drawn by hand (`.row-tool`, `.coll-btn`, a setting's reset or pin, where IconButton.svelte gives every one the same size),
 * and a row drag built by hand (`draggable` or a dragstart handler, where row-drag.svelte.js gives every list the same drag).
 * The files not yet moved stand on RATCHET with what each still holds. The list only shrinks: a file that no longer
 * holds a pattern fails the test until the pattern leaves its entry, and a new file is built from the kit.
 * The files are read through Svelte's own parser, so the markup is walked as a tree, never scanned as text.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { engineImport, readStyles } from './_engine.mjs';

const ROOT = new URL('../editor/src/', import.meta.url).pathname;
const { parse } = await import(new URL('../editor/node_modules/svelte/src/compiler/index.js', import.meta.url).href);

function svelteFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...svelteFiles(p));
    else if (name.endsWith('.svelte')) out.push(p);
  }
  return out;
}

/** The static words of an element's class attribute, and the names of its class: directives. */
function classesOf(node) {
  const words = new Set();
  for (const a of node.attributes) {
    if (a.type === 'ClassDirective') words.add(a.name);
    if (a.type !== 'Attribute' || a.name !== 'class' || !Array.isArray(a.value)) continue;
    for (const part of a.value) if (part.type === 'Text') for (const w of part.data.split(/\s+/)) if (w) words.add(w);
  }
  return words;
}

/** An attribute's static value, or null when it has none or is an expression. */
function attr(node, name) {
  const a = node.attributes.find((x) => x.type === 'Attribute' && x.name === name);
  if (!a || !Array.isArray(a.value) || a.value.some((p) => p.type !== 'Text')) return null;
  return a.value.map((p) => p.data).join('');
}

/** The hand-made rows in `source`, as the sorted names of the patterns it holds. */
function patternsIn(source) {
  const found = new Set();
  const root = parse(source, { modern: true });
  const visit = (node, parent) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { for (const n of node) visit(n, parent); return; }
    let next = parent;
    if (node.type === 'RegularElement') {
      const cls = classesOf(node);
      if (cls.has('seg')) found.add('segment');
      if (node.name === 'details') found.add('fold');
      if (node.name === 'input' && attr(node, 'type') === 'range') found.add('slider');
      if (node.name === 'input' && attr(node, 'type') === 'checkbox' && parent?.name === 'label') found.add('switch');
      if (cls.has('panel-hint')) found.add('hint');
      if (cls.has('group-sub') || cls.has('panel-strong')) found.add('subheading');
      if (node.name === 'button' && (cls.has('row-tool') || cls.has('coll-btn') || cls.has('setting-reset') || cls.has('menu-pin'))) found.add('iconbutton');
      // A picture kept from being dragged (draggable="false") is no drag of its own
      if (node.attributes.some((a) => a.type === 'Attribute' && a.name === 'ondragstart') || (node.attributes.some((a) => a.name === 'draggable') && attr(node, 'draggable') !== 'false')) found.add('drag');
      next = node;
    } else if (node.type === 'Component' || node.type === 'SvelteElement') {
      next = node;
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === 'metadata' || key === 'loc' || key === 'attributes') continue;
      if (value && typeof value === 'object') visit(value, next);
    }
  };
  visit(root.fragment, null);
  return [...found].sort();
}

/** Widgets whose own inner controls are not rows: the colour picker's hue and alpha sliders. */
const ALLOWED = {
  'lib/kit/ColorPicker.svelte': ['slider'],
};

/** Every file outside the kit with the patterns it holds. */
function findings() {
  const out = {};
  for (const file of svelteFiles(ROOT)) {
    const rel = file.slice(ROOT.length);
    if (/^lib\/(?:kit|rows)\//.test(rel)) continue;
    const allowed = new Set(ALLOWED[rel] ?? []);
    const held = patternsIn(readFileSync(file, 'utf8')).filter((p) => !allowed.has(p));
    if (held.length) out[rel] = held;
  }
  return out;
}

/** The files not yet moved to the kit, with the patterns each still holds: none since 0.7.33.5, so only a new file holding one can fail the test. */
const RATCHET = {};

test('patternsIn: each hand-made row is found, and the kit and its look-alikes are not', () => {
  const held = patternsIn([
    '<span class="seg"><button class:on={a}>A</button></span>',
    '<details class="group"><summary>S</summary></details>',
    '<input type="range" min="0" max="9" />',
    '<label class="gridmenu-snap">{#if a}<input type="checkbox" />{/if} On</label>',
    '<p class="panel-hint">Text</p>',
    '<span class="mini-label group-sub">Part</span>',
    '<div draggable={on ? "true" : undefined} ondragstart={f}>Row</div>',
  ].join('\n'));
  assert.deepEqual(held, ['drag', 'fold', 'hint', 'segment', 'slider', 'subheading', 'switch']);
  const clean = patternsIn([
    '<Fold id="a" title="A" value="B">x</Fold>',
    '<SwitchRow label="On" checked={true} onchange={f} />',
    '<input type="checkbox" class="tick-box" aria-label="Pick" />',
    '<td><input type="checkbox" aria-label="Shown" /></td>',
    '<div class="choice-seg"></div>',
    '<img src="a.png" alt="" draggable="false" />',
    '<span class="row-list-grip" {@attach drag.handle(i)}></span>',
  ].join('\n'));
  assert.deepEqual(clean, []);
});

test('every file outside the kit holds only what its entry on the list names, and a moved file has left the list', () => {
  const found = findings();
  const drift = Object.entries(found)
    .filter(([file, held]) => JSON.stringify(held) !== JSON.stringify(RATCHET[file] ?? []))
    .map(([file, held]) => `${file} holds ${held.join(', ')}; the list names ${(RATCHET[file] ?? []).join(', ') || 'nothing'}: build it from the kit (editor/src/lib/kit/), or bring its entry to what it still holds`);
  const moved = Object.keys(RATCHET).filter((file) => !found[file]).map((file) => `${file} holds none of ${RATCHET[file].join(', ')}; take it off the list`);
  assert.deepEqual([...drift, ...moved], []);
});

test('each widget allowed its own inner controls still has them', () => {
  for (const [file, patterns] of Object.entries(ALLOWED)) {
    const held = patternsIn(readFileSync(join(ROOT, file), 'utf8'));
    for (const p of patterns) assert.ok(held.includes(p), `${file} no longer holds ${p}; take it off ALLOWED`);
  }
});

/** Words that name a removal on a button that removes nothing itself: the fold foot's chip that opens the list of added settings, the hint a greyed submenu row gives, «Discard drafts», which goes back to the published version, and the text bar's «Remove highlighting», a mark taken off the words as bold is. */
const NOT_A_DELETION = new Set(['menu.removeSetting', 'tip.collections.deleteSelectedNone', 'tt.hlNone']);
/** What stands on the red and is no deletion of its own, by file and drawing: the way back to the published version, a publish taken back, a setting's default put back, and the question's own answer, which draws the bin where it deletes. */
const RED_WITHOUT_BIN = new Set(['panels/HistoryPanel.svelte: ICONS.restore', 'panels/HistoryPanel.svelte: ICONS.undo', 'lib/kit/ResetTwice.svelte: ICONS.reset', "shell/ConfirmDialog.svelte: box.removes ? ICONS.bin : ''", 'shell/StepsList.svelte: ICONS.restore']);
/** The admin's English words, so a button is read by what it says, a text that begins with Remove or Delete, as well as by its key's name. */
const EN_WORDS = (await engineImport('locales/admin/en-GB.js')).default.strings;

test('every deletion draws a bin on the removal\'s red, in the admin and on the canvas, never the cross that closes things', () => {
  // In the admin: every button whose words name a removal or a deletion, an icon alone, words with it or a menu's row, draws ICONS.bin and is marked as a deletion (`danger`, or a class that names it); the action rows' deletions alike.
  const wrong = [];
  const keysIn = (text) => [...text.matchAll(/ta\('([\w.-]+)'/g)].map((m) => m[1]);
  const names = (key) => !NOT_A_DELETION.has(key) && (/delete|remove/i.test(key) || /^(remove|delete)\b/i.test(EN_WORDS[key] ?? ''));
  for (const file of svelteFiles(ROOT)) {
    const source = readFileSync(file, 'utf8');
    const where = file.slice(ROOT.length);
    if (where.endsWith('ActionRow.svelte')) continue;
    const textOf = (a) => (a?.value?.expression ? source.slice(a.value.expression.start, a.value.expression.end) : '');
    const walk = (node) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) return node.forEach(walk);
      if (node.type === 'Component' && node.name === 'IconButton') {
        const icon = textOf(node.attributes.find((a) => a.name === 'icon'));
        const danger = node.attributes.some((a) => a.name === 'danger');
        const deletes = keysIn(textOf(node.attributes.find((a) => a.name === 'label'))).some(names);
        if ((danger || deletes) && !(icon === 'ICONS.bin' && danger)) wrong.push(`${where}: ${icon || 'no icon'}${danger ? '' : ', not marked as a deletion'}`);
      }
      if (node.type === 'Component' && node.name === 'Button') {
        const kind = node.attributes.find((a) => a.name === 'kind');
        const danger = /danger/.test(kind ? source.slice(kind.start, kind.end) : '');
        const icon = textOf(node.attributes.find((a) => a.name === 'icon'));
        const deletes = keysIn(source.slice(node.start, node.end)).some(names);
        if (danger && !deletes && RED_WITHOUT_BIN.has(`${where}: ${icon}`)) return;
        if ((danger || deletes) && !(icon === 'ICONS.bin' && danger)) wrong.push(`${where}: a button with ${icon || 'no icon'}${danger ? '' : ', not marked as a deletion'}`);
      }
      if (node.type === 'RegularElement' && node.name === 'button') {
        const whole = source.slice(node.start, node.end);
        if (keysIn(whole).some(names)) {
          const drawn = [...whole.matchAll(/\{@html ([^}]+)\}/g)].map((m) => m[1].trim());
          const cls = node.attributes.find((a) => a.name === 'class');
          const marked = /danger/.test(cls ? source.slice(cls.start, cls.end) : '');
          if (!drawn.includes('ICONS.bin') || !marked) wrong.push(`${where}: a deletion drawn as ${drawn.join(', ') || 'words alone'}${marked ? '' : ', not marked as a deletion'}`);
        }
      }
      for (const key of Object.keys(node)) if (key !== 'parent' && node[key] && typeof node[key] === 'object') walk(node[key]);
    };
    walk(parse(source, { modern: true }).fragment);
    for (const m of source.matchAll(/\{ id: 'delete', icon: (ICONS\.\w+)(, danger: true)?/g)) if (m[1] !== 'ICONS.bin' || !m[2]) wrong.push(`${where}: an action row's delete draws ${m[1]}${m[2] ? '' : ', not marked as a deletion'}`);
  }
  assert.deepEqual(wrong, []);
  // A deletion stands on the removal's red, under the pointer as well, above the buttons' own hover.
  const icon = readFileSync(new URL('../editor/src/lib/kit/IconButton.svelte', import.meta.url), 'utf8');
  const worded = readFileSync(new URL('../editor/src/lib/kit/Button.svelte', import.meta.url), 'utf8');
  for (const [name, sheet, danger] of [['an icon button', icon, '\\.btn-icon\\.danger'], ['the kit\'s button', worded, '\\.btn-danger']]) {
    assert.match(sheet, new RegExp(`${danger}(?::not\\([^{]*)? \\{[^}]*color: var\\(--urd-color-on-danger\\);\\s*background: var\\(--urd-color-danger\\);`), name);
    assert.match(sheet, new RegExp(`${danger}:hover[^{]*\\{\\s*background: var\\(--urd-color-danger-hover\\);`), `${name} under the pointer`);
  }
  // On the canvas: the block's, the section's, the selection's and a template's deletions draw the same bin.
  const ENGINE = JSON.parse(readFileSync(new URL('../template/urd.json', import.meta.url), 'utf8')).engine;
  const engineText = (file) => readFileSync(new URL(`../template/assets/engine/${ENGINE}/${file}`, import.meta.url), 'utf8');
  assert.match(engineText('block-bar.js'), /tool\('bin', 'canvas\.deleteBlock', 'delete', act\.remove,/, 'the block\'s bar');
  assert.match(engineText('section-bar.js'), /armedButton\(\{ icon: adminIcon\('bin'\), label: ta\('canvas\.deleteSection'\)/, 'the section\'s bar');
  assert.match(engineText('set-bar.js'), /tool\('bin', 'canvas\.deleteSelected', act\.remove,/, 'the selection\'s bar');
  assert.match(engineText('preview-edit.js'), /del\.className = 'urd-template-delete';\s*del\.innerHTML = BIN_SVG;/, 'a section template');
  assert.match(engineText('canvas-menu.js'), /if \(opts\.danger\) b\.insertAdjacentHTML\('beforeend', adminIcon\('bin'\)\);/, 'the right-click menu\'s deletions');
  assert.match(readFileSync(new URL(`../template/assets/engine/${ENGINE}/color-picker.js`, import.meta.url), 'utf8'), /del\.innerHTML = BIN_SVG;/, 'a saved colour on the canvas');
  const base = readStyles();
  assert.match(base, /\.urd-preview \.urd-ctx-danger \{\s*color: var\(--urd-admin-on-danger, #ffd4d4\);\s*background: var\(--urd-admin-danger, #5e1c22\);/);
  // The phone view's bar and menus the editor draws for the canvas (CanvasBar.svelte): the block's bin and a menu's removal on the removal's red, the menu's drawing the bin.
  const canvasBar = readFileSync(new URL('../editor/src/lib/CanvasBar.svelte', import.meta.url), 'utf8');
  assert.match(canvasBar, /\.cb-tool\.danger \{[^}]*color: var\(--urd-color-on-danger\);\s*background: var\(--urd-color-danger\);/, 'the bin on the bar beside the phone');
  assert.match(canvasBar, /\.cm-row\.danger \{[^}]*color: var\(--urd-color-on-danger\);\s*background: var\(--urd-color-danger\);/, 'a removal in the menu beside the phone');
  assert.match(canvasBar, /\{#if row\.danger\}\{@html ICONS\.bin\}\{\/if\}/, 'the menu\'s removal draws the bin');
  assert.match(base, /\.urd-cp-del \{[^}]*background: var\(--urd-admin-danger, #5e1c22\);/);
});

test('a menu\'s rows answer the pointer at once, a submenu\'s row included, and a picture\'s thumbnail stands as tall as its picker', () => {
  const css = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8');
  assert.match(css, /:root :is\(\.tool-pop, \.rail-menu, \.search-list, \.cm-card, \.cm-sub, \.cap-pop\) :is\(button, a\):not\(:disabled\) \{\s*transition: none;/, 'no fade on a menu\'s rows');
  const menu = readFileSync(new URL('../editor/src/panels/collections/CollectionMenu.svelte', import.meta.url), 'utf8');
  assert.match(menu, /\.cm-card:has\(> button:hover:not\(:disabled\)\) > \.cm-sub-on:not\(:hover\),\s*\.cm-sub:has\(> button:hover:not\(:disabled\)\) > \.cm-sub-on:not\(:hover\) \{\s*background: transparent;/);
  // The menu's logo and the footer's brand: the thumbnail square at its column's height.
  for (const file of ['panels/nav/NavLogo.svelte', 'panels/FooterPanel.svelte']) {
    assert.match(readFileSync(join(ROOT, file), 'utf8'), /<span class="logo-thumb" \{@attach squareBeside\}>/, file);
  }
  const square = readFileSync(join(ROOT, 'lib/square-beside.js'), 'utf8');
  assert.match(square, /const column = node\.nextElementSibling;/);
  assert.match(square, /new ResizeObserver\(fit\);\s*watch\.observe\(column\);/);
});

test('a value of its own is taken back by the arrow in its row: a setting\'s first row holds it, and a colour that may be empty has one of its own', () => {
  const setting = readFileSync(join(ROOT, 'lib/kit/Setting.svelte'), 'utf8');
  assert.match(setting, /first: \(\) => rows\[0\] === row, own: \(\) => own && !inHead, back, tip,/, 'the first row in a setting');
  const row = readFileSync(join(ROOT, 'lib/kit/Row.svelte'), 'utf8');
  assert.match(row, /const goBack = \$derived\(!wayBack \? null : setting\?\.first\(\) \? \(setting\.own\(\) \? setting\.back : null\) : back\);/, 'and a row outside one its own');
  assert.match(row, /\{#if goBack\}<IconButton quiet class="row-back" icon=\{ICONS\.undo\}/);
  const colour = readFileSync(join(ROOT, 'lib/kit/ColourRow.svelte'), 'utf8');
  assert.match(colour, /back=\{allowClear && value \? \(\) => historyState\.asOwnStep\(\(\) => onchange\(''\)\) : undefined\}/);
  const number = readFileSync(join(ROOT, 'lib/kit/NumberRow.svelte'), 'utf8');
  assert.match(number, /const back = \$derived\(field\.empty && [^\n]*historyState\.asOwnStep\(\(\) => field\.onchange\(null\)\)/, 'and a number that may be left out');
});

test('a fold the owner opens, a «+ Add a setting» list and a group just added are followed into view as they open', () => {
  const follow = readFileSync(join(ROOT, 'lib/follow-open.js'), 'utf8');
  assert.match(follow, /const by = Math\.min\(box\.bottom - \(view\.bottom - EDGE\), box\.top - \(view\.top \+ top\)\);/, 'as far as its foot needs, no further than its top allows');
  assert.match(follow, /const OWNER = \['wheel', 'touchstart', 'pointerdown', 'keydown'\];/, 'the owner\'s own scroll or press stops it');
  const fold = readFileSync(join(ROOT, 'lib/kit/Fold.svelte'), 'utf8');
  assert.match(fold, /<FoldRow data-tip=\{tip\} value=\{isOpen \? note : value\} onclick=\{\(e\) => \{ const fold = e\.currentTarget\.parentElement; if \(!fold\.open && !fold\.closest\('\.emenu-search'\)\) followOpen\(fold\); \}\} /, 'a fold opened by its heading, not by a choice or a tool');
  assert.equal((fold.match(/followOpen\(extraPop\?\.closest\('\.foot'\)\)/g) ?? []).length, 2, 'the list opened by a press and by a resting mouse');
  const group = readFileSync(join(ROOT, 'lib/kit/AddedGroup.svelte'), 'utf8');
  assert.match(group, /followOpen\(groupEl\);/, 'a group just added');
});

test('the guard that keeps a control\'s rule out of the lib components stands inside :not(:where()) wherever it stands, so it adds no specificity', () => {
  /** Each place a lib component's descendants are named, and the two functions it stands in. */
  const LIB = /\.(?:dd|cp|gp|mp|choice-seg|step-field|kit) \*/g;
  const wrong = [];
  let guards = 0;
  for (const path of [join(ROOT, 'app.css'), ...svelteFiles(ROOT)]) {
    const text = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of text.matchAll(LIB)) {
      guards += 1;
      let depth = 0;
      let open = m.index;
      for (; open >= 0; open--) {
        if (text[open] === ')') depth += 1;
        else if (text[open] === '(' && depth-- === 0) break;
      }
      if (text.slice(open - 11, open) !== ':not(:where') {
        const line = text.slice(text.lastIndexOf('\n', m.index) + 1, text.indexOf('\n', m.index));
        wrong.push(`${path.slice(ROOT.length)}: ${line.trim()}`);
      }
    }
  }
  assert.ok(guards > 300, `the guard is found (${guards})`);
  assert.deepEqual([...new Set(wrong)], []);
});

/** The short choices that stand as a dropdown, by their file and the key of their name: the design canvas draws them so, and the calendar's five kinds are too wide for one row. */
const DROPDOWNS = new Set([
  'menu/BoxStyle.svelte lbl.border', 'menu/Placement.svelte lbl.stickyMode', 'menu/families/Calendar.svelte lbl.view', 'section/BackgroundEditor.svelte lbl.photoSource',
  'section/BackgroundEditor.svelte lbl.folderOrder', 'section/BackgroundEditor.svelte lbl.motion', 'section/BackgroundEditor.svelte lbl.galleryRepeat', 'section/SectionMenu.svelte lbl.pattern',
]);

test('a row whose two to five choices are written where it stands is buttons side by side (ADR-0016), but for the dropdowns named here', () => {
  const short = [];
  for (const file of svelteFiles(ROOT)) {
    const rel = file.slice(ROOT.length);
    if (rel.startsWith('lib/kit/')) continue;
    const visit = (node) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) { node.forEach(visit); return; }
      if (node.type === 'Component' && node.name === 'DropdownRow') {
        const given = (name) => node.attributes.find((a) => a.name === name)?.value?.expression;
        const key = given('label')?.arguments?.[0]?.value;
        const lists = [given('options')].flatMap((e) => (e?.type === 'ConditionalExpression' ? [e.consequent, e.alternate] : [e]));
        if (key && lists.every((l) => l?.type === 'ArrayExpression' && l.elements.length <= 5 && l.elements.every((o) => o.type === 'ArrayExpression'))) short.push(`${rel} ${key}`);
      }
      for (const [name, value] of Object.entries(node)) if (name !== 'metadata' && name !== 'loc') visit(value);
    };
    visit(parse(readFileSync(file, 'utf8'), { modern: true }).fragment);
  }
  assert.deepEqual(short.sort(), [...DROPDOWNS].sort());
});

test('a frame of the kit is no .kit part itself, only its head and its foot, so contents that are not the kit\'s yet keep the look app.css gives them', () => {
  const of = (name) => readFileSync(join(ROOT, `lib/kit/${name}.svelte`), 'utf8');
  for (const [name, frame] of [['Window', 'float-window'], ['Dialog', 'dx modal'], ['Panel', 'column'], ['ScrollArea', 'scroll-area'], ['PopUp', 'pop']]) {
    assert.match(of(name), new RegExp(`class="${frame}[ "]`), `${name}: its frame`);
    assert.doesNotMatch(of(name), new RegExp(`class="kit ${frame}`), `${name}: not marked as the kit's`);
  }
  assert.match(of('Window'), /<div class="kit float-head"/);
  assert.match(of('Dialog'), /<header class="kit">[\s\S]*<footer class="kit">/);
});

test('of the resets only the one that sets a whole back stands on the removal\'s red at rest, in its words and without the bin', () => {
  const red = svelteFiles(ROOT).flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/<ResetTwice\b(?:=>|[^>])*>/g)].map(([tag]) => tag))
    .filter((tag) => !/\s(?:quiet|outlined)\b/.test(tag)).map((tag) => /\blabel=\{ta\('([\w.]+)'\)\}/.exec(tag)?.[1]);
  assert.deepEqual(red, ['settings.restore']);
  const kit = readFileSync(join(ROOT, 'lib/kit/ResetTwice.svelte'), 'utf8');
  assert.match(kit, /\{:else\}<Button kind=\{outlined \? 'outlined' : 'danger'\} icon=\{ICONS\.reset\}/);
  assert.doesNotMatch(kit, /ICONS\.bin/);
});
