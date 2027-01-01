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
globalThis.HTMLElement = class extends Element {};
globalThis.Text = class extends Node {};
globalThis.MutationObserver = class { observe() {} disconnect() {} };
globalThis.requestAnimationFrame = () => 0;
const heard = {};
globalThis.addEventListener = (type, run) => { (heard[type] ??= new Set()).add(run); };
globalThis.removeEventListener = (type, run) => heard[type]?.delete(run);
const root = { clientWidth: 1300, clientHeight: 800, dataset: {}, style: { setProperty() {}, removeProperty() {}, getPropertyValue: () => '' }, classList: { add() {}, remove() {}, toggle() {} } };
globalThis.document = { documentElement: root, body: {}, activeElement: null, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null };

const { flushSync, tick } = await import('svelte');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { layoutState } = await import('../editor/src/state/layout.svelte.js');
const { touchState } = await import('../editor/src/state/touch.svelte.js');
const { previewState } = await import('../editor/src/state/preview.svelte.js');
const { historyState } = await import('../editor/src/state/history.svelte.js');
const { accessState } = await import('../editor/src/state/access.svelte.js');
const { searchState } = await import('../editor/src/state/search.svelte.js');
const { folds } = await import('../editor/src/lib/folds.svelte.js');
const { menu } = await import('../editor/src/menu/state.svelte.js');
const { runEffects } = await import('./_effects.svelte.js');

siteState.siteDraft = { breakpoints: { mobile: 640 }, pages: [] };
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

test('«Who can publish» leads from the person under «More» to Access in Site, on a phone and on a tablet, and takes the settings\' place there', async () => {
  for (const [width, height] of [[390, 844], [820, 1180]]) {
    clear(width, height);
    if (layoutState.tabletLayout) shellState.showSettings(true);
    shellState.authLocal = true;
    touchState.toggleView('more');
    touchState.openInside('person');
    flushSync();
    touchState.closeView();
    await accessState.showAccess();
    flushSync();
    assert.deepEqual([shellState.activePanel, touchState.sheetOf, touchState.popOf, shellState.settingsOpen], ['access', 'site', null, false], layoutState.layout);
    shellState.authLocal = false;
  }
  // The rows do what the calls above do, and the computer's menu has them too.
  const source = (name) => readFileSync(new URL(`../editor/src/shell/${name}.svelte`, import.meta.url), 'utf8');
  assert.match(source('MoreRows'), /person\.whoPublishes'\)\}[^\n]*onpress=\{\(\) => leave\(ed\.showAccess\)\}/);
  assert.match(source('PersonMenu'), /onclick=\{ed\.showAccess\}>\{ta\('person\.whoPublishes'\)\}/);
  assert.match(source('PersonMenu'), /onclick=\{\(\) => ed\.showSettings\(true\)\}>\{ta\('settings\.title'\)\}/);
});

test('the person under «More» goes back to «More» as the sign-in ends, and stands on the local server', () => {
  const before = shellState.auth;
  for (const [width, height] of [[390, 844], [820, 1180]]) {
    clear(width, height);
    shellState.auth = { loggedIn: true, login: 'kari' };
    touchState.toggleView('more');
    touchState.openInside('person');
    flushSync();
    assert.equal(touchState.sheetView ?? touchState.popView, 'person');
    shellState.auth = { loggedIn: false };
    flushSync();
    assert.equal(touchState.sheetView ?? touchState.popView, 'more', layoutState.layout);
    assert.equal(shellState.personWords, '', 'a published site is never called the local server');
    Object.assign(shellState, { auth: null, authLocal: true });
    touchState.openInside('person');
    flushSync();
    assert.equal(touchState.sheetView ?? touchState.popView, 'person');
    shellState.authLocal = false;
  }
  shellState.auth = before;
  flushSync();
});

test('on a tablet Urd settings take an open panel\'s place, show Look beside the list, and leave for the next panel', () => {
  clear(820, 1180);
  shellState.activePanel = 'pages';
  shellState.showSettings(true);
  flushSync();
  assert.deepEqual([shellState.activePanel, shellState.settingsPage, touchState.settingsOver, touchState.settingsAlone], [null, 'look', true, false]);
  shellState.openSettingsPage('editing');
  flushSync();
  assert.equal(shellState.settingsPage, 'editing');
  shellState.activePanel = 'history';
  flushSync();
  assert.deepEqual([shellState.activePanel, shellState.settingsOpen], ['history', false]);
});

test('in a tablet window under 760 px a page stands in the list\'s place, and one that stood beside it stays as the window narrows', () => {
  clear(700, 900);
  shellState.showSettings(true);
  flushSync();
  assert.deepEqual([shellState.settingsPage, touchState.settingsAlone], [null, true], 'the list alone');
  shellState.openSettingsPage('size');
  flushSync();
  assert.equal(shellState.settingsPage, 'size');
  shellState.leaveSettingsPage();
  flushSync();
  assert.deepEqual([shellState.settingsPage, shellState.settingsOpen], [null, true]);

  resize(820, 1180);
  assert.equal(shellState.settingsPage, 'size', 'beside the list again');
  resize(700, 900);
  assert.equal(shellState.settingsPage, 'size');
});

test('Updates is a page of Urd settings on a tablet, and its panel or its sheet in the other layouts', () => {
  clear(820, 1180);
  shellState.activePanel = 'update';
  flushSync();
  assert.deepEqual([shellState.activePanel, shellState.settingsOpen, shellState.settingsPage], [null, true, 'update']);
  resize(1300, 800);
  assert.deepEqual([shellState.activePanel, shellState.panelPinned, shellState.settingsOpen], ['update', true, false]);
  resize(820, 1180);
  assert.equal(shellState.settingsPage, 'update');
  resize(500, 900);
  assert.deepEqual([shellState.activePanel, shellState.settingsOpen], ['update', false]);
});

test('a group open on a tablet is unfolded in the panel, and a setting gone to opens its group\'s page', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  clear(820, 1180);
  folds.set('settings', 'guides', false);
  shellState.showSettings(true);
  shellState.openSettingsPage('guides');
  flushSync();
  resize(1300, 800);
  assert.deepEqual([shellState.activePanel, folds.isOpen('settings', 'guides')], ['settings', true]);
  clear(700, 900);
  shellState.openSettingsAt('textSize');
  flushSync();
  assert.equal(shellState.settingsPage, 'size');
  clear(1300, 800);
});

test('Escape and the device\'s back leave a page that stands in the list\'s place, then Urd settings, and the focus goes to what opens them', async () => {
  const { addEventListener, removeEventListener, querySelector } = document;
  const keys = new Set();
  Object.assign(document, {
    addEventListener: (type, run) => type === 'keydown' && keys.add(run),
    removeEventListener: (type, run) => keys.delete(run),
  });
  const escape = () => { [...keys].forEach((run) => run({ key: 'Escape', defaultPrevented: false, target: null, preventDefault() {} })); flushSync(); };
  const back = (to) => { press('popstate', { state: { urdSheet: to } }); flushSync(); };
  const stands = () => [shellState.settingsOpen, shellState.settingsPage];
  const open = () => { shellState.showSettings(true); flushSync(); shellState.openSettingsPage('size'); flushSync(); };
  try {
    clear(700, 900);
    for (const leave of [escape, null]) {
      open();
      (leave ?? (() => back(1)))();
      assert.deepEqual(stands(), [true, null], 'the list');
      (leave ?? (() => back(0)))();
      assert.deepEqual(stands(), [false, null]);
    }
    let focused = null;
    document.querySelector = (selector) => ({ focus() { focused = selector; } });
    open();
    shellState.panelEl = { contains: () => true, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} };
    touchState.closeSettings();
    await tick();
    assert.equal(focused, '[data-opens-sheet="settings"]');
  } finally {
    shellState.panelEl = null;
    Object.assign(document, { addEventListener, removeEventListener, querySelector });
    clear(1300, 800);
  }
});

test('what is to be seen on the page takes Urd settings away on a tablet, and Preview until it ends', () => {
  canvas();
  const over = (act) => {
    clear(820, 1180);
    shellState.showSettings(true);
    flushSync();
    assert.equal(touchState.settingsOver, true);
    act();
    flushSync();
    return touchState.settingsOver;
  };
  assert.equal(over(() => shellState.jumpToAttention()), false, 'a section to review');
  previewState.deviceId = 'desktop';
  assert.equal(over(() => historyState.goToUnpublished({ kind: 'page', id: 'gone' })), false, 'a page that waits to be published');
  assert.equal(over(() => { searchState.searchOpen = true; }), false, 'the search');
  searchState.searchOpen = false;
  assert.equal(over(() => previewState.startLook({ part: 'page', name: 'Draft', page: {} })), false, 'a saved draft');
  shellState.showSettings(true);
  flushSync();
  assert.equal(shellState.settingsOpen, false, 'nor do they open over one');
  previewState.endLook();
  assert.equal(over(() => previewState.toggleChrome()), false, 'Preview leaves the page free');
  previewState.toggleChrome();
  flushSync();
  assert.equal(touchState.settingsOver, true, 'and they stand there afterwards');
  clear(1300, 800);
});

test('Urd settings over the page keep G and «?» from what lies under them', () => {
  const key = (name) => {
    let taken = false;
    shellState.onKeydown({ key: name, target: null, preventDefault() { taken = true; } });
    return taken;
  };
  clear(820, 1180);
  shellState.showSettings(true);
  flushSync();
  assert.deepEqual([key('g'), key('?'), shellState.settingsOpen], [false, false, true]);
  clear(820, 1180);
  assert.equal(key('g'), true);
  key('g');
  clear(1300, 800);
});

test('what is typed in «Find a setting» follows a change of layout, and is gone the next time Urd settings open', () => {
  clear(1300, 800);
  shellState.showSettings(true);
  flushSync();
  shellState.settingsQuery = 'corn';
  resize(820, 1180);
  assert.deepEqual([touchState.settingsOver, shellState.settingsQuery], [true, 'corn']);
  resize(1300, 800);
  assert.equal(shellState.settingsQuery, 'corn');
  shellState.showSettings(false);
  flushSync();
  shellState.showSettings(true);
  flushSync();
  assert.equal(shellState.settingsQuery, '');
  clear(1300, 800);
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
