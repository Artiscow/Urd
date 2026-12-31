/**
 * What a change of the admin's layout does to what stands open and to the page in the canvas (ADR-0041): the state modules run as in the browser,
 * their effects included, with stand-ins for the window, the document and the canvas.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs?client';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.window = globalThis;
let finger = false;
globalThis.matchMedia = (query) => ({ get matches() { return query === '(pointer: coarse)' && finger; }, addEventListener() {}, removeEventListener() {} });
globalThis.location = { search: '', origin: 'http://localhost', href: 'http://localhost/admin/', pathname: '/admin/' };
globalThis.history = { state: null, pushState() {}, replaceState() {} };
globalThis.Node = class { get firstChild() { return null; } get nextSibling() { return null; } };
globalThis.Element = class extends Node {};
globalThis.Text = class extends Node {};
const heard = {};
globalThis.addEventListener = (type, run) => { (heard[type] ??= new Set()).add(run); };
globalThis.removeEventListener = (type, run) => heard[type]?.delete(run);
const root = { clientWidth: 1300, clientHeight: 800, dataset: {}, style: { setProperty() {}, removeProperty() {}, getPropertyValue: () => '' }, classList: { add() {}, remove() {}, toggle() {} } };
globalThis.document = { documentElement: root, body: {}, activeElement: null, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

const { flushSync, tick } = await import('svelte');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { layoutState } = await import('../editor/src/state/layout.svelte.js');
const { touchState } = await import('../editor/src/state/touch.svelte.js');
const { previewState } = await import('../editor/src/state/preview.svelte.js');
const { menu } = await import('../editor/src/menu/state.svelte.js');
const { runEffects } = await import('./_effects.svelte.js');

siteState.siteDraft = { breakpoints: { mobile: 640 } };
const stop = runEffects(layoutState.effects, touchState.effects, shellState.effects, previewState.effects);
test.after(stop);

const press = (type, event) => heard[type].forEach((run) => run(event));
/** The window made this size, as the browser tells of it. */
function resize(width, height) {
  Object.assign(root, { clientWidth: width, clientHeight: height });
  press('resize', {});
  flushSync();
}
/** Nothing open in a window of this size. */
function clear(width, height) {
  document.activeElement = null;
  resize(width, height);
  touchState.closeView();
  Object.assign(shellState, { activePanel: null, settingsOpen: false });
  flushSync();
}

/** A canvas whose page is scrolled 40 px into its second section, and the messages it gets. */
function canvas() {
  const sent = [];
  const on = {};
  const section = (sectionId, offsetTop) => ({ dataset: { sectionId }, offsetTop, offsetParent: null });
  const contentWindow = {
    scrollY: 540, innerHeight: 700, getComputedStyle: () => ({ scrollPaddingTop: '0px' }), postMessage: (msg) => sent.push(msg),
    addEventListener: (type, run) => { (on[type] ??= []).push(run); }, removeEventListener() {},
  };
  const contentDocument = { defaultView: contentWindow, documentElement: { scrollHeight: 3000 }, activeElement: null, addEventListener() {}, querySelectorAll: () => [section('a', 0), section('b', 500)] };
  contentWindow.document = contentDocument;
  previewState.iframeEl = { contentWindow, contentDocument, tagName: 'IFRAME' };
  previewState.onIframeLoad();
  flushSync();
  return { sent, tell: (type, event) => on[type].forEach((run) => run(event)), contentDocument };
}

test('«More» and «Publish» stay open between the phone and the tablet layout, and a view of the tablet\'s own goes', () => {
  for (const view of ['more', 'publish']) {
    clear(820, 1180);
    touchState.toggleView(view);
    flushSync();
    resize(500, 900);
    assert.deepEqual([layoutState.layout, touchState.sheetView], ['phone', view]);
    resize(820, 1180);
    assert.deepEqual([layoutState.layout, touchState.popView], ['tablet', view]);
  }
  clear(820, 1180);
  touchState.toggleView('views');
  flushSync();
  resize(500, 900);
  assert.equal(touchState.sheetView, null);
});

test('Urd settings go from the panel to their window in the phone layout and back in the computer\'s, and docked settings are pinned in the computer\'s', () => {
  clear(1300, 800);
  shellState.activePanel = 'settings';
  resize(500, 900);
  assert.deepEqual([shellState.activePanel, shellState.settingsOpen], [null, true]);
  resize(1300, 800);
  assert.deepEqual([shellState.activePanel, shellState.settingsOpen], ['settings', false]);

  clear(820, 1180);
  const before = menu.formPref;
  try {
    menu.formPref = 'docked';
    pageState.activeSectionId = 'a';
    shellState.activePanel = 'properties';
    shellState.panelPinned = false;
    flushSync();
    resize(1300, 800);
    assert.deepEqual([shellState.activePanel, shellState.panelPinned], ['properties', true]);
  } finally {
    menu.formPref = before;
    pageState.activeSectionId = null;
  }
});

test('«Text size» is counted as Urd settings close', () => {
  clear(1366, 650);
  shellState.showSettings(true);
  flushSync();
  layoutState.adminTextSize = 150;
  flushSync();
  assert.equal(layoutState.layout, 'computer');
  shellState.showSettings(false);
  flushSync();
  assert.equal(layoutState.layout, 'phone');
  layoutState.adminTextSize = 100;
  clear(1300, 800);
});

test('a change that waits for a text is read once the text is left, and the page being written on keeps its form until then', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  clear(820, 1180);
  document.activeElement = { tagName: 'TEXTAREA' };
  resize(820, 460);
  assert.equal(layoutState.layout, 'tablet', 'the keys are up');
  document.activeElement = null;
  press('focusout', {});
  assert.equal(layoutState.layout, 'tablet', 'they are on their way down');
  t.mock.timers.tick(400);
  assert.equal(layoutState.layout, 'phone', 'a window that is still low');

  finger = true;
  try {
    clear(390, 844);
    document.activeElement = { tagName: 'TEXTAREA' };
    resize(830, 390);
    assert.deepEqual([previewState.viewMode, layoutState.pageW], ['mobile', 390], 'a phone turned on its side with the keys up');
    document.activeElement = null;
    press('focusout', {});
    t.mock.timers.tick(400);
    assert.deepEqual([previewState.viewMode, previewState.device.width], ['desktop', 830]);
  } finally {
    finger = false;
  }
});

test('the page keeps its place through a change of layout, and a press on the canvas holds the layout', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  clear(1300, 800);
  const page = canvas();
  page.tell('scroll', {});
  t.mock.timers.tick(150);
  page.tell('pointerdown', { button: 0 });
  resize(900, 800);
  assert.equal(layoutState.layout, 'computer', 'under a drag on the canvas');
  page.tell('pointerup', { button: 0 });
  t.mock.timers.tick(400);
  flushSync();
  assert.equal(layoutState.layout, 'tablet');
  assert.deepEqual(page.sent.filter((msg) => msg.type === 'urd-scroll-to').map(({ sectionId, offset }) => [sectionId, offset]), [['b', 40]]);
});

test('a look at a saved draft gives back the views the owner had picked, never the one the window gave', () => {
  canvas();
  const look = () => { previewState.startLook({ part: 'page', name: 'Draft', page: {}, phone: true }); flushSync(); };
  const back = () => { previewState.endLook(); flushSync(); };
  clear(390, 844);
  look();
  resize(830, 390);
  back();
  assert.equal(previewState.deviceId, 'desktop', 'a phone turned on its side meanwhile');
  resize(390, 844);
  assert.equal(previewState.deviceId, 'mobile');
  look();
  resize(1300, 800);
  back();
  assert.equal(previewState.deviceId, 'desktop', 'a window made wide meanwhile');
  look();
  assert.equal(previewState.deviceId, 'mobile');
  back();
  assert.equal(previewState.deviceId, 'desktop');
});

test('what is in focus is held as the layout changes, and given back in the new one', async () => {
  clear(1300, 800);
  const el = { localName: 'button', textContent: 'Fold', closest: () => null, getAttribute: () => null };
  let focused = 0;
  document.querySelector = (selector) => (selector === '[data-opens-sheet="more"]' ? { focus() { focused += 1; } } : null);
  try {
    document.activeElement = el;
    Object.assign(root, { clientWidth: 900 });
    press('resize', {});
    flushSync();
    document.activeElement = document.body;
    await tick();
    await Promise.resolve();
    assert.equal(focused, 1);
  } finally {
    document.querySelector = () => null;
  }
});

test('an address half typed in the Pages panel outlives the panel on its way out, and is dropped as the last one closes', () => {
  const entry = { id: 'p1', title: 'About', path: '/about' };
  const leaving = siteState.showPageFields();
  const standing = siteState.showPageFields();
  siteState.typePageField('p1', 'slug', 'Q7about');
  leaving();
  assert.equal(siteState.pageFieldValue(entry, 'slug'), 'Q7about');
  standing();
  assert.equal(siteState.pageFieldValue(entry, 'slug'), 'about');
});

test('the text bar stands clear of a panel over the page, and the computer\'s rail gives its rows\' height way in a low window', () => {
  const bar = readFileSync(new URL('../editor/src/lib/TextToolbar.svelte', import.meta.url), 'utf8');
  assert.match(bar, /const over = ed\.tabletLayout && ed\.activePanel && ed\.activePanel !== 'properties' \? \(ed\.panelEl\?\.getBoundingClientRect\(\)\.width \?\? 0\) : 0;\s*return \{ left: left \+ over, top, right, bottom, width: right - left - over \};/);
  assert.equal(bar.match(/const stage = stageOf\(wrap\);/g)?.length, 2, 'for its place and its width');
  const css = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8');
  assert.match(css, /\.editor:not\(\.tablet-layout\) \.rail :is\(\.rail-dests > \.rail-dest, \.rail-help\) \{\s*flex: 0 1 54px;\s*min-height: min-content;/);
});
