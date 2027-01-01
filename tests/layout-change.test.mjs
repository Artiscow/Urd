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
const pointerChanged = new Set();
globalThis.matchMedia = (query) => ({ get matches() { return query === '(pointer: coarse)' && finger; }, addEventListener(type, run) { if (query === '(pointer: coarse)') pointerChanged.add(run); }, removeEventListener() {} });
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
const { settingsContext, resetSettings, canUndo } = await import('../editor/src/state/settings.svelte.js');
const { folds } = await import('../editor/src/lib/folds.svelte.js');
const { selectionSettings } = await import('../editor/src/state/selection-settings.svelte.js');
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
/** The main pointer made a finger or a mouse, as the device toolbar and a keyboard folded away do, the window as it was. */
function point(withFinger) {
  finger = withFinger;
  pointerChanged.forEach((run) => run({ matches: withFinger }));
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

test('on a computer Escape closes a panel beside the page, pinned or not, and Urd settings; what is open over it goes first, and a search is emptied first', () => {
  const { addEventListener, removeEventListener } = document;
  const keys = new Set();
  Object.assign(document, { addEventListener: (type, run) => type === 'keydown' && keys.add(run), removeEventListener: (type, run) => keys.delete(run) });
  /** An element the focus stands on, inside what answers to `within`. */
  const inside = (within, more = {}) => Object.assign(new HTMLElement(), { closest: (selector) => (selector.split(', ').includes(within) ? { querySelector: () => null } : null), matches: () => false, ...more });
  const escape = (target = null, more = {}) => {
    const event = { key: 'Escape', defaultPrevented: false, target, preventDefault() { event.defaultPrevented = true; }, ...more };
    [...keys].forEach((run) => run(event));
    flushSync();
    return event.defaultPrevented;
  };
  shellState.panelEl = { contains: (at) => Boolean(at?.closest('.panel')), querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} };
  const open = (pin = true) => { clear(1300, 800); shellState.openDestination('site', { pin }); flushSync(); };
  const stands = () => shellState.activePanel !== null;
  try {
    clear(700, 900);
    clear(1300, 800);
    for (const pin of [true, false]) {
      open(pin);
      escape();
      assert.equal(stands(), false, pin ? 'pinned' : 'over the page');
    }
    shellState.showSettings(true);
    flushSync();
    assert.equal(shellState.activePanel, 'settings');
    escape();
    assert.equal(stands(), false, 'Urd settings');

    // What answers first.
    open();
    assert.equal(escape(inside('.stage-area')), false, 'on the page the key is the page\'s');
    assert.equal(escape(inside('dialog')), false);
    const { querySelector } = document;
    document.querySelector = (selector) => (selector === 'dialog:modal' ? {} : null);
    assert.equal(escape(), false, 'a dialog has the key also where the focus stands on nothing');
    document.querySelector = querySelector;
    escape(null, { defaultPrevented: true });
    escape(null, { isComposing: true });
    shellState.toolMenu = 'help';
    flushSync();
    escape();
    assert.deepEqual([stands(), shellState.toolMenu], [true, null], 'a menu of the top bar goes alone');
    const told = [];
    const search = inside('.panel', { matches: (selector) => selector === 'input[type="search"]', value: 'font', dispatchEvent: (event) => told.push(event.type) });
    escape(search);
    assert.deepEqual([stands(), search.value, told], [true, '', ['input']], 'the words in a search go first');
    escape(search);
    assert.equal(stands(), false);

    // The settings of what is selected, at the window's right.
    clear(1600, 800);
    selectionSettings.unfold();
    open();
    resize(1600, 800);
    assert.equal(selectionSettings.settingsPlace, 'column');
    escape(inside('.settings-place'));
    assert.deepEqual([selectionSettings.settingsFolded, stands()], [true, true], 'they fold alone, where the focus stands in them');
  } finally {
    selectionSettings.unfold();
    shellState.panelEl = null;
    Object.assign(document, { addEventListener, removeEventListener });
    clear(700, 900);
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

test('Urd settings go from the panel to their window in the phone layout and back in the computer\'s, and a sheet of a selection\'s settings is no panel in the computer\'s', () => {
  clear(1300, 800);
  shellState.activePanel = 'settings';
  resize(500, 900);
  assert.deepEqual([shellState.activePanel, shellState.settingsOpen], [null, true]);
  resize(1300, 800);
  assert.deepEqual([shellState.activePanel, shellState.settingsOpen], ['settings', false]);

  clear(820, 1180);
  pageState.activeSectionId = 'a';
  try {
    shellState.activePanel = 'properties';
    flushSync();
    resize(1300, 800);
    assert.equal(shellState.activePanel, null);
  } finally {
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

test('the layout chosen stands in this browser alone, over a reload too, and «By the window» is kept as no entry', async () => {
  const KEY = 'urd-admin-layout';
  finger = true;
  try {
    clear(1376, 960);
    assert.deepEqual([layoutState.layout, layoutState.layoutChoice, store.has(KEY)], ['tablet', 'window', false]);
    layoutState.layoutChoice = 'computer';
    flushSync();
    assert.deepEqual([layoutState.layout, layoutState.layoutChoice, store.get(KEY)], ['computer', 'computer', 'computer']);
    assert.equal(root.dataset.adminTouch, 'off', 'at pointer sizes, though a finger points');
    const loaded = await import('../editor/src/state/layout.svelte.js?reloaded=1');
    assert.deepEqual([loaded.layoutState.layout, loaded.layoutState.layoutChoice], ['computer', 'computer'], 'the admin loaded again');

    resize(900, 960);
    assert.deepEqual([layoutState.layout, layoutState.layoutChoice], ['tablet', 'computer'], 'a window without room for it leaves the choice');
    assert.deepEqual(layoutState.LAYOUTS_HERE.map(([id]) => id), ['phone', 'tablet']);
    assert.deepEqual(layoutState.LAYOUT_OPTIONS.map(([id]) => id), ['window', 'phone', 'tablet', 'computer'], 'the one chosen is named still');
    resize(1376, 960);
    assert.equal(layoutState.layout, 'computer');

    layoutState.layoutChoice = 'window';
    flushSync();
    assert.deepEqual([layoutState.layout, store.has(KEY)], ['tablet', false]);
    resize(900, 960);
    assert.deepEqual(layoutState.LAYOUT_OPTIONS.map(([id]) => id), ['window', 'phone', 'tablet']);
  } finally {
    finger = false;
    layoutState.layoutChoice = 'window';
    clear(1300, 800);
  }
});

test('a choice kept that names no layout leaves the layout to the window', async () => {
  store.set('urd-admin-layout', 'watch');
  const loaded = await import('../editor/src/state/layout.svelte.js?reloaded=2');
  assert.deepEqual([loaded.layoutState.layout, loaded.layoutState.layoutChoice], ['computer', 'window']);
  store.delete('urd-admin-layout');
});

test('the layout button comes up as the window or the main pointer changes, waits while a text is written, and never in a window with one layout', () => {
  clear(1300, 800);
  const gone = () => { layoutState.layoutButtonLeft(); flushSync(); return layoutState.layoutButton; };
  assert.equal(gone(), false, 'its time is up');
  resize(1300, 800);
  assert.equal(layoutState.layoutButton, false, 'the same window told of again');
  let came = layoutState.layoutButtonCame;
  resize(1200, 800);
  assert.deepEqual([layoutState.layoutButton, layoutState.layoutButtonCame > came], [true, true]);
  gone();
  point(true);
  assert.equal(layoutState.layoutButton, true, 'the pointer');
  gone();
  document.activeElement = { tagName: 'TEXTAREA' };
  resize(1200, 420);
  assert.equal(layoutState.layoutButton, false, 'the on-screen keys are up');
  document.activeElement = null;
  point(false);
  clear(390, 844);
  assert.equal(layoutState.layoutButton, false, 'a phone');
  clear(1300, 800);
});

test('a finger on the screen of a computer with a mouse brings the layout button up, in the admin and on the page, and the mouse does again, the layout left as it is', () => {
  clear(1300, 800);
  const page = canvas();
  const left = () => { layoutState.layoutButtonLeft(); flushSync(); };
  const inAdmin = (pointerType) => { press('pointerdown', { button: 0, pointerType }); press('pointerup', { button: 0, pointerType }); flushSync(); return layoutState.layoutButton; };
  const onPage = (pointerType) => { page.tell('pointerdown', { button: 0, pointerType }); page.tell('pointerup', { button: 0, pointerType }); flushSync(); return layoutState.layoutButton; };
  left();
  assert.equal(inAdmin('mouse'), false, 'the mouse it has');
  assert.equal(onPage('touch'), true, 'a finger on the page');
  left();
  assert.deepEqual([inAdmin('touch'), inAdmin('pen')], [false, false], 'the finger again, and a pen');
  assert.equal(inAdmin('mouse'), true, 'back to the mouse');
  left();
  assert.equal(inAdmin('touch'), true, 'a finger in the admin');
  left();
  point(true);
  left();
  assert.equal(inAdmin('touch'), false, 'the main pointer already');
  point(false);
  assert.equal(layoutState.layout, 'computer');
  clear(1300, 800);
});

test('a main pointer swapped leaves the layout as it is until the layout button is pressed', () => {
  clear(1376, 960);
  point(true);
  try {
    assert.equal(layoutState.layout, 'computer');
    layoutState.pressLayoutButton();
    assert.equal(layoutState.layout, 'tablet');
  } finally {
    point(false);
    clear(1300, 800);
  }
});

test('a reset that changes the layout can be taken back in the new one, until Urd settings close', () => {
  finger = true;
  clear(1376, 960);
  layoutState.layoutChoice = 'computer';
  flushSync();
  const ed = {};
  for (const part of [siteState, pageState, shellState, layoutState, selectionSettings]) Object.defineProperties(ed, Object.getOwnPropertyDescriptors(part));
  const c = settingsContext(ed);
  try {
    shellState.activePanel = 'settings';
    flushSync();
    resetSettings('panels', c);
    flushSync();
    assert.deepEqual([layoutState.layout, touchState.settingsOver, canUndo('panels', c)], ['tablet', true, true]);
    shellState.showSettings(false);
    flushSync();
    assert.equal(canUndo('panels', c), false);
  } finally {
    finger = false;
    layoutState.layoutChoice = 'window';
    clear(1300, 800);
  }
});

test('a reset that leaves «Layout» as it is leaves the layout too, whatever else waits to count', () => {
  clear(1376, 960);
  const ed = {};
  for (const part of [siteState, pageState, shellState, layoutState, selectionSettings]) Object.defineProperties(ed, Object.getOwnPropertyDescriptors(part));
  const c = settingsContext(ed);
  try {
    point(true);
    shellState.setPanelHover('off');
    resetSettings('panels', c);
    flushSync();
    assert.deepEqual([shellState.panelHover, layoutState.layout], ['rest', 'computer'], 'a main pointer swapped meanwhile');
    layoutState.pressLayoutButton();
    assert.equal(layoutState.layout, 'tablet');
  } finally {
    point(false);
    clear(1300, 800);
  }
});

test('a group reset from its head stands open in the layout the reset gives, with «Undo» in it', () => {
  finger = true;
  clear(1376, 960);
  layoutState.layoutChoice = 'computer';
  flushSync();
  shellState.activePanel = 'settings';
  flushSync();
  const button = (inside) => ({ localName: 'button', type: 'button', textContent: 'Reset group', getAttribute: () => null, closest: (what) => inside[what] ?? null });
  try {
    document.activeElement = button({ '.st-groups [data-fold]': { dataset: { fold: 'panels' } } });
    layoutState.layoutChoice = 'window';
    flushSync();
    assert.deepEqual([layoutState.layout, shellState.settingsPage], ['tablet', 'panels']);
    folds.set('settings', 'panels', false);
    document.activeElement = button({ '.st-page': {} });
    layoutState.layoutChoice = 'computer';
    flushSync();
    assert.deepEqual([shellState.activePanel, folds.isOpen('settings', 'panels')], ['settings', true]);
  } finally {
    finger = false;
    document.activeElement = null;
    layoutState.layoutChoice = 'window';
    clear(1300, 800);
  }
});

test('a layout chosen in Urd settings leaves them at its group, in every layout', () => {
  const inRow = { localName: 'button', type: 'button', textContent: 'By the window', getAttribute: () => null, closest: (what) => (what === '[data-st-row]' ? { dataset: { stRow: 'layout' }, querySelectorAll: () => [] } : null) };
  const choose = (v) => {
    document.activeElement = inRow;
    layoutState.layoutChoice = v;
    flushSync();
    document.activeElement = null;
  };
  clear(1300, 800);
  shellState.openSettingsPage('look');
  shellState.showSettings(false);
  folds.set('settings', 'panels', false);
  shellState.activePanel = 'settings';
  flushSync();
  try {
    choose('tablet');
    assert.deepEqual([touchState.settingsOver, shellState.settingsPage], [true, 'panels']);
    choose('computer');
    assert.deepEqual([shellState.activePanel, folds.isOpen('settings', 'panels')], ['settings', true]);
    folds.set('settings', 'panels', false);
    choose('phone');
    assert.deepEqual([shellState.settingsOpen, folds.isOpen('settings', 'panels')], [true, true]);
    choose('tablet');
    assert.equal(shellState.settingsPage, 'panels');
  } finally {
    layoutState.layoutChoice = 'window';
    clear(1300, 800);
  }
});
