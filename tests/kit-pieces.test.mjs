/**
 * A piece of the admin is taken from the UI kit and never built again (ADR-0039 decision 2). That every piece of the kit stands on its page is held by tests/kit-page.test.mjs.
 * Outside the kit this test finds, in each file of the admin (App.svelte, app.css, main.js, lib/, menu/, panels/, section/, settings/, shell/ and state/)
 * and in the engine's preview-edit.js, which draws what the canvas has beside its pieces:
 * - `button`, `field` and `tick`: how many things to press, links among them, fields to type in, and tick boxes and radio buttons the file draws itself;
 * - `opens`: the menus, pop-ups, windows and cards that float, by the classes they are written with;
 * - `look`: the rules that give something of the file's own the look of a piece, or change the look of a piece of the kit, by their selectors, in the admin's files alone.
 * The files that still hold any stand in tests/kit-pieces-left.json with what each holds, a list that only shrinks: more than its entry says is a piece built by hand,
 * and less means that the entry comes down. The components are read through Svelte's own parser, so the markup is walked as a tree.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ENGINE_DIR } from './_engine.mjs';
import { styleOf, withoutCssComments } from './_markup.mjs';

const SRC = fileURLToPath(new URL('../editor/src/', import.meta.url));
const KIT = 'lib/kit/';
const { parse } = await import(new URL('../editor/node_modules/svelte/src/compiler/index.js', import.meta.url).href);
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walk(`${dir}${name}/`) : [dir + name]));
const FILES = walk(SRC).filter((f) => /\.(css|svelte|js)$/.test(f)).map((f) => f.slice(SRC.length)).sort();
const read = (name) => readFileSync(SRC + name, 'utf8');

/** The files still building a piece of their own, each with what it holds; the list only shrinks. */
const LEFT = JSON.parse(readFileSync(new URL('./kit-pieces-left.json', import.meta.url), 'utf8'));

/** What the kit has in place of each. */
const TAKE = {
  button: 'Button, IconButton, MenuRow, a row, Card or Link',
  field: 'TextField, SearchField or NumberField',
  tick: 'TickBox, SwitchRow for on and off, or ChoiceRow for one of a few',
  opens: 'Menu, PopUp, Dialog, Window or Panel',
  look: 'the piece itself, or a new kind of it built in the kit',
};

/**
 * The pieces used in one place alone, which ADR-0039 decision 1 keeps out of the kit, by the file and the class each is written with:
 * a login or the owner on a card in Access, the gallery of more than thirty designs over the page, a destination in the rail, a colour's stop on the gradient's line, the edge that sizes the page, whose look is the kit's Handle,
 * and the one raised button undo, redo and their arrow are parts of.
 */
const ONE_PLACE = {
  'panels/AccessPanel.svelte': ['who'],
  'shell/Rail.svelte': ['rail-dest'],
  'panels/ThemeSummary.svelte': ['look-part', 'site-look'],
  'section/BackgroundEditor.svelte': ['grad-handle'],
  'shell/DesignsGallery.svelte': ['gallery'],
  'shell/PreviewStage.svelte': ['stage-handle'],
  'shell/SharedWordsLine.svelte': ['words-line'],
  'shell/SignInWindow.svelte': ['sign-in-window'],
  'shell/TabBar.svelte': ['tab-dest'],
  'shell/UndoButtons.svelte': ['undo-parts'],
};

/** What app.css draws that is no piece built again, each a rule whose every selector names it. */
const APP_KEEPS = [
  // The keyboard's focus and the mark of what is chosen, drawn once for the kit and all else (ADR-0038 decision 4).
  /:focus-visible|\.key-marked|\.chosen-tick/,
  // How a press feels, a setting for every button of the admin, the kit's among them.
  /^\[data-press/,
  // The kit's drag, which is plain JavaScript (row-drag.svelte.js) and has no style of its own.
  /\.row-drag-/,
  // The site's look in small, whose buttons are the site's.
  /^\.hover-sample\b/,
];
/** Marks on the accent that are read and never pressed: a version, and a new line in a list. */
const READ_ONLY = new Set(['badge', 'hw-add']);

/** The classes that make a link, or the label round a file field, look like a button. */
const BUTTON_CLASSES = ['ghost', 'primary', 'linkish', 'bar-btn', 'tile'];
/** The elements that take a press by themselves, or hold what does. */
const PRESSED_ANYWAY = new Set(['button', 'a', 'label', 'input', 'summary', 'dialog']);
/** The fields that are typed in; one without a type is a text field. */
const TYPED = new Set([undefined, 'text', 'number', 'search', 'url', 'email', 'tel', 'password', 'date', 'time']);

/** The looks a piece has, each by what a rule says: raised to press, sunk to type, the removal's red, and words on the accent. */
const LOOKS = [
  /(?:^|[;\s])(?:background(?:-color)?:[^;]*var\(--urd-color-raised\)|box-shadow:[^;]*var\(--urd-shadow-raised\))/,
  /(?:^|[;\s])(?:background(?:-color)?:[^;]*var\(--urd-color-well\)|box-shadow:[^;]*var\(--urd-shadow-(?:sunk|track)\))/,
  /(?:^|[;\s])background(?:-color)?:[^;]*var\(--urd-color-danger\)/,
  /(?=[\s\S]*(?:^|[;\s])background(?:-color)?:[^;]*var\(--urd-color-accent\))(?=[\s\S]*(?:^|[;\s])color:[^;]*var\(--urd-color-accent-text\))/,
];
/** The shadow of what floats: a menu's or a window's. */
const FLOATS = /(?:^|[;\s])box-shadow:[^;]*var\(--urd(?:-admin)?-shadow-(?:menu|window)\b/;
/** What a look is made of, where a rule outside the kit names one of its pieces; a piece's place and width are its surface's. */
const DRAWS = /(?:^|[;\s])(?:background|color|border|box-shadow|font|letter-spacing|text-decoration|outline|padding|height|min-height|gap)(?:-[a-z-]+)?\s*:/;
/** Classes that say how something stands, on a piece of the kit and on anything else. */
const STATES = new Set(['on', 'small', 'armed', 'active', 'danger']);

/** Calls `see` on every node of a component's tree with the elements around it. */
function eachNode(node, see, around = []) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { for (const n of node) eachNode(n, see, around); return; }
  if (node.type) see(node, around);
  const inner = node.type === 'RegularElement' ? [...around, node] : around;
  for (const [key, value] of Object.entries(node)) if (key !== 'metadata' && key !== 'loc') eachNode(value, see, inner);
}

/** The words an attribute may hold, the ones an expression picks between among them. */
function wordsIn(attribute) {
  const words = [];
  for (const part of [attribute?.value ?? []].flat()) {
    if (part.type === 'Text') words.push(part.data);
    else eachNode(part, (n) => {
      if (n.type === 'Literal' && typeof n.value === 'string') words.push(n.value);
      if (n.type === 'TemplateElement') words.push(n.value.cooked);
    });
  }
  return words.join(' ').split(/\s+/).filter(Boolean);
}
const attribute = (node, name) => node.attributes.find((a) => a.type === 'Attribute' && a.name === name);
/** An attribute's written value, undefined where it has none or an expression gives it. */
function written(node, name) {
  const value = [attribute(node, name)?.value ?? []].flat();
  return value.length && value.every((part) => part.type === 'Text') ? value.map((part) => part.data).join('') : undefined;
}
/** The classes an element is written with, and with those its state gives it as well. */
const plainClasses = (node) => (written(node, 'class') ?? '').split(/\s+/).filter(Boolean);
const allClasses = (node) => [...wordsIn(attribute(node, 'class')), ...node.attributes.filter((a) => a.type === 'ClassDirective').map((a) => a.name)];

/** A selector's text up to the parenthesis that closes the one at `open`, and where that stands. */
function inside(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === '(') depth += 1;
    if (text[i] === ')') depth -= 1;
    if (depth === 0) return { words: text.slice(open + 1, i), end: i + 1 };
  }
  return { words: text.slice(open + 1), end: text.length };
}
/** A selector without the parts that only say when it holds: `:not(…)`, `:has(…)` and `:where(…)`. */
function withoutConditions(selector) {
  let out = '';
  for (let i = 0; i < selector.length;) {
    const name = /^:(?:not|has|where)\(/.exec(selector.slice(i))?.[0];
    if (name) i = inside(selector, i + name.length - 1).end;
    else out += selector[i++];
  }
  return out;
}
/** A selector cut at a character that stands outside its parentheses. */
function cut(selector, at) {
  const parts = [''];
  let depth = 0;
  for (const ch of selector) {
    if (ch === '(') depth += 1;
    if (ch === ')') depth -= 1;
    if (depth === 0 && at.test(ch)) parts.push('');
    else parts[parts.length - 1] += ch;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
}
/** What a selector draws: the last element of each of its alternatives as { tag, classes }, `:is(…)` and `:global(…)` opened. */
function drawn(selector) {
  return cut(withoutConditions(selector), /,/).flatMap((one) => {
    const last = cut(one, /[\s>+~]/).at(-1) ?? '';
    const open = /:(?:is|global)\(/.exec(last);
    if (!open) return [{ tag: /^[a-z]+/.exec(last)?.[0] ?? '', classes: [...last.matchAll(/\.([\w-]+)/g)].map((m) => m[1]) }];
    const { words, end } = inside(last, open.index + open[0].length - 1);
    // A tag before `:is(…)` stands first, and a class before it after what stands inside.
    const [, tag, before] = /^([a-z]*)(.*)$/.exec(last.slice(0, open.index));
    return cut(words, /,/).flatMap((inner) => drawn(`${tag || ''}${cut(inner, /[\s>+~]/).at(-1) ?? ''}${before}${last.slice(end)}`));
  });
}

/** A sheet without its rules for forced colours, where the system draws every edge and fill. */
function withoutForcedColours(css) {
  const at = css.indexOf('@media (forced-colors: active)');
  if (at < 0) return css;
  let depth = 0;
  let end = css.indexOf('{', at);
  do { depth += css[end] === '{' ? 1 : css[end] === '}' ? -1 : 0; end += 1; } while (depth > 0 && end < css.length);
  return css.slice(0, at) + withoutForcedColours(css.slice(end));
}

/** A sheet's rules as { selector, body, reaches }, the guards of `:not(:where(…))` left off; `reaches` says whether it reaches another component's elements. */
function rulesIn(css, { global = false } = {}) {
  return [...withoutForcedColours(withoutCssComments(css)).matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, selector, body]) => ({ selector: selector.trim().replace(/\s+/g, ' ').replace(/:not\(:where\([^)]*\)\)/g, ''), body }))
    .filter(({ selector }) => !selector.startsWith('@'))
    .map((rule) => ({ ...rule, reaches: global || cut(rule.selector, /,/).some((one) => cut(one, /[\s>+~]/).at(-1)?.includes(':global(')) }));
}

/** The kit's components by name, and the classes its pieces have: those written in the kit, and those a surface gives a piece (`class`, or `klass` for a picker's button). */
const COMPONENTS = new Set(FILES.filter((f) => f.startsWith(KIT) && f.endsWith('.svelte')).map((f) => f.slice(KIT.length, -'.svelte'.length)));
function kitClasses() {
  const found = new Set();
  for (const name of FILES.filter((f) => f.endsWith('.svelte'))) {
    eachNode(parse(read(name), { modern: true }).fragment, (node) => {
      if (name.startsWith(KIT) && ['RegularElement', 'SvelteElement'].includes(node.type)) for (const word of allClasses(node)) found.add(word);
      if (node.type === 'Component' && COMPONENTS.has(node.name)) for (const at of ['class', 'klass']) for (const word of wordsIn(attribute(node, at))) found.add(word);
    });
    // A kind of a piece is a class put together in the markup, as `btn-{kind}`, and named whole in its style.
    if (name.startsWith(KIT)) for (const { selector } of rulesIn(styleOf(read(name)))) for (const { classes } of drawn(selector)) for (const word of classes) found.add(word);
  }
  return found;
}
const PIECES = kitClasses();

/** Whether a rule changes the look of a piece of the kit: every class of an element it draws is one of a piece's, and one of them more than a state. */
const drawsAPiece = ({ selector, body, reaches }, pieces) => reaches && DRAWS.test(body)
  && drawn(selector).some(({ classes }) => classes.some((word) => !STATES.has(word)) && classes.every((word) => pieces.has(word)));
/** Whether a rule gives a look to every button or field it reaches, the kit's among them, naming no class of theirs. */
const drawsEvery = ({ selector, body, reaches }) => reaches && DRAWS.test(body)
  && drawn(selector).some(({ tag, classes }) => ['button', 'input', 'textarea', 'select'].includes(tag) && classes.every((word) => STATES.has(word)));

/** Rules that make what they draw float, as the classes an element needs for it. */
const floating = (rules) => rules.filter(({ body }) => FLOATS.test(body)).flatMap(({ selector }) => drawn(selector).map(({ classes }) => classes)).filter((classes) => classes.length);
const APP_FLOATS = floating(rulesIn(read('app.css'), { global: true }));

/** The pieces a file builds itself, as { button, field, tick, opens, look }, each left out where it has none. */
function piecesIn(name, text, { onePlace = [], pieces = PIECES } = {}) {
  const held = { button: 0, field: 0, tick: 0, opens: [], look: [] };
  for (const { 1: tag, index } of (name.endsWith('.css') ? '' : text).matchAll(/createElement\(['"](button|input|textarea|select|dialog)['"]\)/g)) {
    if (tag === 'input' && /^[^;]*;\s*\w+\.type = ['"]file['"]/.test(text.slice(index))) continue;
    if (tag === 'button') held.button += 1;
    else if (tag === 'dialog') held.opens.push('dialog');
    else held.field += 1;
  }
  const css = name.endsWith('.css') ? text : name.endsWith('.svelte') ? styleOf(text) : '';
  const rules = rulesIn(css, { global: name.endsWith('.css') });
  const own = (classes) => classes.some((word) => onePlace.includes(word));
  if (name.endsWith('.svelte')) {
    const floats = [...APP_FLOATS, ...floating(rules)];
    eachNode(parse(text, { modern: true }).fragment, (node, around) => {
      if (node.type !== 'RegularElement') return;
      const classes = allClasses(node);
      if (own(classes)) return;
      const type = written(node, 'type');
      const pressed = attribute(node, 'onclick') && !PRESSED_ANYWAY.has(node.name);
      if (['button', 'a'].includes(node.name) || pressed || wordsIn(attribute(node, 'role')).includes('button') || BUTTON_CLASSES.some((word) => classes.includes(word))) held.button += 1;
      else if (node.name === 'input' && (type === 'checkbox' || type === 'radio')) held.tick += 1;
      else if (['textarea', 'select'].includes(node.name) || (node.name === 'input' && TYPED.has(type)) || attribute(node, 'contenteditable')) held.field += 1;
      // What a window's <dialog> has the shadow for is its card, and the <dialog> is named.
      const inWindow = around.some((outer) => outer.name === 'dialog');
      const shadowed = !inWindow && floats.some((need) => need.every((word) => classes.includes(word)));
      if (node.name === 'dialog' || shadowed || attribute(node, 'popover') || ['menu', 'listbox', 'dialog'].includes(written(node, 'role'))) held.opens.push(plainClasses(node).join(' ') || node.name);
    });
  }
  const sheet = name.endsWith('.css');
  for (const rule of rules) {
    const classes = drawn(rule.selector).flatMap((one) => one.classes);
    if (own(classes) || (sheet && cut(rule.selector, /,/).every((one) => APP_KEEPS.some((kept) => kept.test(one))))) continue;
    // What floats in a component is named by its markup, and app.css has none.
    const looks = LOOKS.some((look) => look.test(rule.body)) && !classes.some((word) => READ_ONLY.has(word));
    if (looks || (sheet && FLOATS.test(rule.body)) || drawsEvery(rule) || drawsAPiece(rule, pieces)) held.look.push(rule.selector);
  }
  held.look = [...new Set(held.look)];
  return Object.fromEntries(Object.entries(held).filter(([, value]) => (Array.isArray(value) ? value.length : value)));
}

/** What the engine's editing layer builds beside the canvas's pieces: its controls, and the parts it writes that preview.css makes float. */
const CANVAS = 'preview-edit.js, in the engine';
function onTheCanvas() {
  const text = readFileSync(new URL('preview-edit.js', ENGINE_DIR), 'utf8');
  const floats = floating(rulesIn(readFileSync(new URL('preview.css', ENGINE_DIR), 'utf8'), { global: true })).flat();
  const opens = [...text.matchAll(/className = '([^']+)'/g)].map((m) => m[1]).filter((words) => words.split(' ').some((word) => floats.includes(word)));
  return { ...piecesIn('preview-edit.js', text), opens };
}

/** Every file outside the kit that builds a piece of its own, with what it holds. */
function builtByHand() {
  const found = {};
  for (const name of FILES.filter((f) => !f.startsWith(KIT))) {
    const held = piecesIn(name, read(name), { onePlace: name === 'app.css' ? Object.values(ONE_PLACE).flat() : ONE_PLACE[name] });
    if (Object.keys(held).length) found[name] = held;
  }
  return { ...found, [CANVAS]: onTheCanvas() };
}
const FOUND = builtByHand();

/** How many pieces a list holds of each kind. */
function totals(list) {
  const sum = { button: 0, field: 0, tick: 0, opens: 0, look: 0 };
  for (const held of Object.values(list)) for (const [kind, value] of Object.entries(held)) sum[kind] += Array.isArray(value) ? value.length : value;
  return sum;
}

test('the finder: each piece built by hand is found, and the kit\'s own and what is no piece are not', () => {
  const pieces = new Set(['btn', 'dd-btn', 'on', 'menu-pin']);
  const held = piecesIn('Sample.svelte', [
    '<button type="button" class="mine">A</button>',
    '<label class="ghost filepick">B<input type="file" /></label>',
    '<div role={a ? "button" : undefined} tabindex="0">C</div><li onclick={f}>C</li><a href="/">C</a>',
    '<input value="d" /><input type="number" /><textarea></textarea><span contenteditable="true"></span>',
    '<input type="checkbox" /><input type="radio" />',
    '{#if a}<div class="my-menu" class:wide>E</div>{/if}',
    '<div popover="auto">F</div>',
    '<dialog class="mine dx"><div class="my-card">G<div role="menu" class="in-it">H</div></div></dialog>',
    '<style>',
    '.my-menu, .my-card { box-shadow: var(--urd-shadow-menu); }',
    '.my-card { background: var(--urd-color-raised); }',
    '.my-field:not(.a, .b) { box-shadow: 0 0 1px red, var(--urd-shadow-sunk); }',
    '.my-bin { background: var(--urd-color-danger); }',
    '.my-go { color: var(--urd-color-accent-text); background: var(--urd-color-accent); }',
    '.here > :global(:is(.dd-btn, .x):hover) { color: red; }',
    '.here :global(.seg-part button) { padding: 0; }',
    '.here button, :global(.dark) .here button { padding: 0; }',
    '</style>',
  ].join('\n'), { pieces });
  assert.deepEqual(held, { button: 5, field: 4, tick: 2, opens: ['my-menu', 'div', 'mine dx', 'in-it'], look: ['.my-card', '.my-field:not(.a, .b)', '.my-bin', '.my-go', '.here > :global(:is(.dd-btn, .x):hover)', '.here :global(.seg-part button)'] });
  assert.deepEqual(piecesIn('sample.js', "document.createElement('button'); document.createElement('input'); document.createElement('dialog'); document.createElement('span'); const file = document.createElement('input');\n file.type = 'file';", { pieces }), { button: 1, field: 1, opens: ['dialog'] });
  assert.deepEqual(piecesIn('sample.css', '.btn.menu-pin { color: red; } .btn { margin: 0; } .mine.on { color: red; } .on { color: red; } .mine .btn:not(.x) .y { color: red; } .pop { box-shadow: var(--urd-shadow-window); } button:hover { color: red; } .mine button.on { color: red; } button.mine { color: red; }', { pieces }), { look: ['.btn.menu-pin', '.pop', 'button:hover', '.mine button.on'] });
  assert.deepEqual(piecesIn('sample.css', ".btn:focus-visible { outline: 0; } [data-press='sink'] button:active { color: red; } .row-drag-card { box-shadow: var(--urd-shadow-raised); } @media (forced-colors: active) { .btn { color: CanvasText; } @media print { .btn { color: red; } } } .hover-sample button { color: red; } .badge { color: var(--urd-color-accent-text); background: var(--urd-color-accent); }", { pieces }), {});
  const clean = piecesIn('Sample.svelte', [
    '<Button onclick={f}>A</Button><TextField value="b" /><TickBox checked /><Menu label="c" {trigger}>d</Menu>',
    '<input type="file" /><input type="range" /><label onclick={f}>e</label><div role="group" class="mine">f</div>',
    '<button type="button" class="only-here">g</button>',
    '<style>',
    '.mine { color: var(--urd-color-raised); background: var(--urd-wash-1); }',
    '.count { background: var(--urd-color-accent); }',
    '.btn { color: red; }',
    '.mine :global(.btn) { margin: 0; width: 100%; }',
    '</style>',
  ].join('\n'), { pieces, onePlace: ['only-here'] });
  assert.deepEqual(clean, {});
});

test('a kind of a piece is known by its class, a tag before :is() stays a tag, and what is drawn in one place may have its look in app.css', () => {
  for (const word of ['btn', 'btn-accent', 'btn-quiet', 'tick-box', 'menu-pin']) assert.ok(PIECES.has(word), word);
  assert.deepEqual(piecesIn('sample.css', '.btn-accent { color: red; } button:is(.a, .b) { color: red; } button:is(:hover, .on) { color: red; } .rail-dest { background: var(--urd-color-raised); }', { onePlace: ['rail-dest'] }), { look: ['.btn-accent', 'button:is(:hover, .on)'] });
});

test('every piece outside the kit stands on the list, and a file that has moved one to the kit has brought its entry down', () => {
  const instead = (name, kind) => (name === CANVAS ? 'Give it a module of its own in the engine and a piece on the kit\'s page (editor/kit/Canvas.svelte)' : `Take it from the kit (${KIT}): ${TAKE[kind]}. A piece no other surface has is named in ONE_PLACE`);
  const entry = (held) => (held ? JSON.stringify(held).replace(/([:,{])(?=["[\d])/g, '$1 ').replace(/\}$/, ' }') : 'nothing');
  const wrong = [];
  for (const name of new Set([...Object.keys(FOUND), ...Object.keys(LEFT)])) {
    const [held, listed] = [FOUND[name] ?? {}, LEFT[name] ?? {}];
    for (const kind of Object.keys(TAKE)) {
      const sorted = (value) => JSON.stringify(Array.isArray(value) ? value.toSorted() : value);
      if (sorted(held[kind]) === sorted(listed[kind])) continue;
      const known = [listed[kind] ?? []].flat();
      const more = typeof held[kind] === 'number' ? (held[kind] > (listed[kind] ?? 0) ? [`${held[kind] - (listed[kind] ?? 0)} more`] : [])
        : (held[kind] ?? []).filter((one) => { const at = known.indexOf(one); if (at >= 0) known.splice(at, 1); return at < 0; });
      wrong.push(more.length ? `${name}, ${kind}: ${more.join(', ')}. ${instead(name, kind)}` : `${name}, ${kind}: fewer than its entry in tests/kit-pieces-left.json, which becomes ${entry(FOUND[name])}`);
    }
  }
  assert.deepEqual(wrong, []);
});

/** How many pieces the list holds of each kind, brought down with it. */
const TOTALS = { button: 99, field: 2, tick: 2, opens: 40, look: 40 };

test('the list only shrinks: its totals come down with it, and none goes up', () => {
  assert.deepEqual(totals(LEFT), TOTALS, 'fewer than TOTALS: bring them down; more: a piece was built by hand and written onto the list');
});

test('a piece used in one place is written in its own file and in no other', () => {
  const writtenIn = new Map();
  for (const name of FILES.filter((f) => f.endsWith('.svelte'))) {
    eachNode(parse(read(name), { modern: true }).fragment, (node) => {
      if (node.type === 'RegularElement') for (const word of allClasses(node)) writtenIn.set(word, new Set([...(writtenIn.get(word) ?? []), name]));
    });
  }
  for (const [name, classes] of Object.entries(ONE_PLACE)) for (const word of classes) assert.deepEqual([...(writtenIn.get(word) ?? [])], [name], `${word}: a piece that two files draw goes into the kit, and one that is gone leaves ONE_PLACE`);
});
