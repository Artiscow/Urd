/**
 * The layout button over the page (editor/src/shell/LayoutButton.svelte, ADR-0041): when it stands, what its menu offers, and how long it is there.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs';
import { markupOf } from './_markup.mjs';
import { STANDS, standFor } from '../editor/src/lib/status-lines.js';

globalThis.window = globalThis;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
const { render } = await import('svelte/server');
const { default: LayoutButton } = await import('../editor/src/shell/LayoutButton.svelte');
const { default: Pill } = await import('../editor/src/lib/kit/Pill.svelte');
const { ICONS } = await import('../editor/src/lib/icons.js');

const drawn = (over = {}) => render(LayoutButton, {
  context: new Map([['urd-editor', { layoutButton: true, chromeVisible: true, canvasOpened: true, layout: 'tablet', phoneLayout: false, statusOver: 0, LAYOUTS_HERE: [['phone', 'Phone'], ['tablet', 'Tablet']], ...over }]]),
}).body;

test('the button is round over the page and says what it does, and its drawing has the bars where the layout has them', () => {
  const html = drawn();
  assert.match(html, /<button[^>]*class="kit btn-icon [^"]*floats[^"]*"[^>]*aria-label="layout\.change"[^>]*aria-expanded="false"/);
  assert.ok(html.includes(ICONS.layoutFoot) && !html.includes(ICONS.layoutSide));
  assert.ok(drawn({ layout: 'phone', phoneLayout: true }).includes(ICONS.layoutSide));
});

test('it is not drawn once it has left, nor in Preview', () => {
  assert.doesNotMatch(drawn({ layoutButton: false }), /<button/);
  assert.doesNotMatch(drawn({ chromeVisible: false }), /<button/);
});

test('under Urd settings on a tablet it takes no press and no focus', () => {
  assert.match(drawn({ settingsOver: true }), /<div class="layout-at[^>]* inert/);
  assert.doesNotMatch(drawn({ settingsOver: false }), / inert/);
});

test('its menu is written with a row for each layout the window has room for, the one in use ticked, and what a press on one does', () => {
  const source = readFileSync(new URL('../editor/src/shell/LayoutButton.svelte', import.meta.url), 'utf8');
  assert.match(source, /\{#each ed\.LAYOUTS_HERE as \[id, name\] \(id\)\}\s*<MenuRow chosen=\{ed\.layout === id\} onclick=\{\(\) => \(ed\.layoutChoice = id\)\}>/);
  assert.match(source, /if \(open \|\| !ed\.canvasOpened \|\| ed\.signInStand === 'asked'\) return undefined;/, 'its time stands still while the menu is open');
  assert.match(source, /const goes = \(\) => \(\) => \{ open = false; \};[^]*\{@attach goes\}/, 'and runs again where the button went with its menu open');
});

/** The button on a page of stand-ins, with the clock in the test's hands. */
function stood(t, on = {}) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const before = globalThis.document;
  globalThis.document = Object.assign(new EventTarget(), { activeElement: null, visibilityState: 'visible', querySelector: () => null });
  const node = Object.assign(new EventTarget(), { matches: () => false, contains: (el) => el === node });
  const seen = { gone: false, page: globalThis.document, node, wait: (ms) => t.mock.timers.tick(ms) };
  const end = standFor(node, { ms: STANDS.plain, under: true, sheet: false, leave: () => { seen.gone = true; }, ...on });
  t.after(() => {
    end();
    globalThis.document = before;
  });
  return seen;
}

test('left alone it is gone after six seconds', (t) => {
  const s = stood(t);
  s.wait(5999);
  assert.equal(s.gone, false);
  s.wait(1);
  assert.equal(s.gone, true);
});

test('the keyboard\'s focus holds it, one a press left there does not, and it waits for what lies over it', async (t) => {
  let keys = true;
  const s = stood(t, { focused: () => keys });
  s.page.activeElement = s.node;
  s.wait(60000);
  assert.equal(s.gone, false);
  keys = false;
  s.node.dispatchEvent(new Event('focusout'));
  await Promise.resolve();
  s.wait(6000);
  assert.equal(s.gone, true, 'though the focus is there still');
});

test('it waits while Urd settings lie over it', (t) => {
  const s = stood(t, { sheet: true });
  s.wait(60000);
  assert.equal(s.gone, false);
});

test('a mark in words is its icon, its words and its tooltip', () => {
  const html = markupOf(render(Pill, { props: { icon: '<svg></svg>', tip: 'Kept here', children: (out) => out.push('This browser') } }).body);
  assert.match(html, /<span class="kit pill[^"]*" data-tip="Kept here"><svg><\/svg>This browser<\/span>/);
});
