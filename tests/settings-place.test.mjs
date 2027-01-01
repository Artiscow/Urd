/**
 * Where the settings of what is selected stand (ADR-0016 decision 3): the place a window gives them, their fold and «The selection's settings», kept per browser,
 * and the open panel's place, taken by a selection and given back. The state modules run as in the browser, with stand-ins for the window and the document.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs?client';
import { settingsPlace, SETTINGS_ROOM } from '../editor/src/lib/layout.js';

const store = new Map([['urd-selection-fold', 'folded']]);
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.window = globalThis;
globalThis.innerWidth = 1536;
globalThis.innerHeight = 800;
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location = { search: '', origin: 'http://localhost', href: 'http://localhost/admin/', pathname: '/admin/' };
globalThis.history = { state: null, pushState() {}, replaceState() {}, back() {} };
globalThis.Node = class { get firstChild() { return null; } get nextSibling() { return null; } };
globalThis.Element = class extends Node {};
globalThis.HTMLElement = class extends Element {};
globalThis.HTMLDetailsElement = class extends HTMLElement {};
globalThis.Text = class extends Node {};
globalThis.CSS = { escape: String };
globalThis.MutationObserver = class { observe() {} disconnect() {} };
globalThis.requestAnimationFrame = () => 0;
const heard = {};
globalThis.addEventListener = (type, run) => { (heard[type] ??= new Set()).add(run); };
globalThis.removeEventListener = (type, run) => heard[type]?.delete(run);
const root = { clientWidth: 1536, clientHeight: 800, dataset: {}, style: { setProperty() {}, removeProperty() {}, getPropertyValue: () => '' }, classList: { add() {}, remove() {}, toggle() {} } };
globalThis.document = { documentElement: root, body: {}, activeElement: null, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null };

const { flushSync, tick } = await import('svelte');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { layoutState } = await import('../editor/src/state/layout.svelte.js');
const { previewState } = await import('../editor/src/state/preview.svelte.js');
const { touchState } = await import('../editor/src/state/touch.svelte.js');
const { selectionSettings } = await import('../editor/src/state/selection-settings.svelte.js');
const { searchState } = await import('../editor/src/state/search.svelte.js');
const { menu } = await import('../editor/src/menu/state.svelte.js');
const { runEffects } = await import('./_effects.svelte.js');
test.after(runEffects(layoutState.effects, touchState.effects, shellState.effects, selectionSettings.effects));

const block = (blockId = 'b1') => ({ sectionId: 's1', blockId, type: 'map', props: {}, frame: {} });
/** A window of this size with nothing open and nothing selected. */
function start(width, height = 800) {
  Object.assign(shellState, { activePanel: null, settingsOpen: false });
  Object.assign(pageState, { selectedBlock: null, activeSectionId: null, blockMenu: null });
  selectionSettings.setSelectionPlace('card');
  resize(width, height);
}
function resize(width, height = 800) {
  Object.assign(root, { clientWidth: width, clientHeight: height });
  Object.assign(globalThis, { innerWidth: width, innerHeight: height });
  heard.resize.forEach((run) => run({}));
  flushSync();
}
/** A block selected on the page, as the canvas tells of it. */
function select(blockId) {
  selectionSettings.selected(blockId);
  pageState.selectedBlock = blockId ? block(blockId) : null;
  flushSync();
}

test('the window gives the settings their place: a sheet by touch, a column from 1440 px, a card under it, and the open panel\'s place under 1280 px', () => {
  const at = (width, more = {}) => settingsPlace({ touch: false, width, always: false, panel: false, ...more });
  assert.deepEqual(SETTINGS_ROOM, { column: 1440, one: 1280 });
  assert.deepEqual([at(1440), at(1439), at(1280), at(1024)], ['column', 'card', 'card', 'card']);
  const open = { panel: true };
  assert.deepEqual([at(1440, open), at(1439, open), at(1280, open), at(1279, open), at(1024, open)], ['column', 'card', 'card', 'panel', 'panel']);
  const always = { always: true };
  assert.deepEqual([at(1440, always), at(1280, always), at(1024, always)], ['column', 'column', 'column'], '«Always docked» keeps the column where it has room');
  assert.deepEqual([at(1280, { ...open, ...always }), at(1279, { ...open, ...always })], ['column', 'panel'], 'and one panel stands at a time where it has none');
  assert.equal(at(1600, { touch: true, ...open, ...always }), 'sheet');
});

test('the column\'s fold is kept in the browser, and the settings asked for open it', () => {
  start(1536);
  assert.deepEqual([selectionSettings.settingsPlace, selectionSettings.settingsFolded, selectionSettings.settingsStanding], ['column', true, false], 'folded as it was left');
  select('b1');
  assert.equal(selectionSettings.settingsFolded, true, 'a selection alone leaves it folded');
  assert.equal(selectionSettings.openSettings(), true);
  assert.deepEqual([selectionSettings.settingsStanding, store.has('urd-selection-fold')], [true, false]);
  selectionSettings.foldAway();
  assert.deepEqual([selectionSettings.settingsStanding, store.get('urd-selection-fold')], [false, 'folded']);
  selectionSettings.unfold();
  assert.equal(selectionSettings.settingsStanding, true);
});

test('«The selection\'s settings» is kept in the browser while it differs from the default', () => {
  start(1300);
  assert.equal(selectionSettings.settingsPlace, 'card');
  selectionSettings.setSelectionPlace('docked');
  assert.deepEqual([selectionSettings.settingsPlace, store.get('urd-selection-place')], ['column', 'docked']);
  selectionSettings.setSelectionPlace('card');
  assert.deepEqual([selectionSettings.settingsPlace, store.has('urd-selection-place')], ['card', false]);
});

test('in a narrow window a selected block\'s settings take the open panel\'s place, and dropping the selection gives it back', () => {
  start(1024, 600);
  shellState.openDestination('content');
  flushSync();
  assert.deepEqual([selectionSettings.settingsPlace, selectionSettings.settingsInPanel], ['panel', false]);
  select('b1');
  assert.deepEqual([selectionSettings.settingsInPanel, shellState.activeDestination], [true, 'content'], 'Content stands open under them');
  select(null);
  assert.deepEqual([selectionSettings.settingsInPanel, shellState.activeDestination], [false, 'content']);
});

test('a destination pressed over the settings brings its panel, until something else is selected', () => {
  start(1024, 600);
  shellState.openDestination('content');
  select('b1');
  shellState.pressDestination('content');
  flushSync();
  assert.deepEqual([selectionSettings.settingsInPanel, shellState.activeDestination], [false, 'content'], 'its own destination shows it, and closes nothing');
  select('b2');
  assert.equal(selectionSettings.settingsInPanel, true);
  shellState.pressDestination('design');
  flushSync();
  assert.deepEqual([selectionSettings.settingsInPanel, shellState.activeDestination], [false, 'design']);
  selectionSettings.openSettings();
  flushSync();
  assert.equal(selectionSettings.settingsInPanel, true, 'and the settings asked for come back');
  select('b3');
  shellState.showSettings(true);
  flushSync();
  assert.deepEqual([selectionSettings.settingsInPanel, shellState.activePanel], [false, 'settings'], 'the Urd settings as any panel');
});

test('a section worked in leaves the panel where it is, until its settings are asked for', () => {
  start(1024, 600);
  shellState.openDestination('content');
  pageState.activeSectionId = 's1';
  select(null);
  assert.equal(selectionSettings.settingsInPanel, false);
  selectionSettings.openSettings();
  flushSync();
  assert.equal(selectionSettings.settingsInPanel, true);
  pageState.activeSectionId = 's2';
  flushSync();
  assert.equal(selectionSettings.settingsInPanel, false, 'another section has not asked');
});

test('«Fold» in the panel\'s place closes the panel under the settings too, so the page has the room', () => {
  start(1024, 600);
  shellState.openDestination('content');
  select('b1');
  selectionSettings.foldAway();
  flushSync();
  assert.deepEqual([shellState.activePanel, selectionSettings.settingsInPanel, selectionSettings.settingsPlace], [null, false, 'card']);
  assert.equal(pageState.selectedBlock.blockId, 'b1', 'with the block still selected');
});

test('an open card becomes the column as the window grows, and no card stands beside it', async () => {
  start(1300);
  select('b1');
  pageState.blockMenu = { left: 10, top: 10 };
  flushSync();
  resize(1536);
  await tick();
  assert.deepEqual([selectionSettings.settingsPlace, selectionSettings.settingsStanding, pageState.blockMenu], ['column', true, null]);
});

test('a panel opened with the card open closes the card where the settings take its place, and so does «Always docked»; a small window stands on', () => {
  for (const change of [() => shellState.openDestination('content'), () => selectionSettings.setSelectionPlace('docked')]) {
    for (const [open, left] of [[{ left: 10, top: 10 }, null], [{ left: 10, top: 10, only: 'fold:motion' }, 'fold:motion']]) {
      start(1024, 600);
      select('b1');
      pageState.blockMenu = open;
      flushSync();
      change();
      flushSync();
      assert.notEqual(selectionSettings.settingsPlace, 'card');
      assert.equal(pageState.blockMenu?.only ?? null, left);
      assert.equal(pageState.blockMenu === null, left === null);
    }
  }
});

test('the card that takes over from the column follows its block while the page grows into the column\'s room', async () => {
  const box = (left, top, right, bottom) => ({ left, top, right, bottom, width: right - left, height: bottom - top });
  const before = { iframeEl: previewState.iframeEl, frameWrapEl: previewState.frameWrapEl, viewMode: previewState.viewMode };
  const frames = [];
  let [stageRight, blockRight] = [980, 400];
  const drawn = { getBoundingClientRect: () => box(100, 300, blockRight, 400), querySelector: () => null };
  const stage = { getBoundingClientRect: () => box(72, 48, stageRight, 800) };
  globalThis.requestAnimationFrame = (run) => frames.push(run);
  const active = document.activeElement;
  try {
    start(1536);
    selectionSettings.unfold();
    Object.assign(previewState, { iframeEl: { ...stage, contentDocument: { querySelector: () => drawn } }, frameWrapEl: stage, viewMode: 'desktop' });
    select('b1');
    pageState.blockMenu = null;
    document.activeElement = { closest: (what) => (what.includes('data-selection-settings') ? {} : null), localName: 'iframe' };
    resize(1300);
    const first = pageState.blockMenu.left;
    [stageRight, blockRight] = [1300, 560];
    for (let i = 0; i < 20; i++) {
      frames.splice(0).forEach((run) => run());
      await tick();
    }
    assert.equal(pageState.blockMenu.left, first + 160, 'level with the block where the page ended');
    assert.equal(frames.length, 0, 'and it rests once the page stands still');
  } finally {
    Object.assign(previewState, before);
    document.activeElement = active;
    globalThis.requestAnimationFrame = () => 0;
    start(1536);
  }
});

test('a tool of the bar, and a key that asks for an area, empty the settings\' search, which would leave the group out', async () => {
  const data = { sections: [{ id: 's1', blocks: [{ id: 'b1', type: 'text', props: {}, frames: { desktop: { x: 0, y: 0, w: 10, h: 10 } } }] }] };
  const before = pageState.store;
  pageState.store = { data, save() {} };
  try {
    start(1536);
    selectionSettings.unfold();
    select('b1');
    for (const ask of [() => pageState.onBlockMenu({ sectionId: 's1', blockId: 'b1', rect: null, only: 'motion' }), () => pageState.onMenuArea({ area: 'style' })]) {
      menu.query = 'shadow';
      ask();
      await tick();
      await tick();
      assert.equal(menu.query, '');
    }
  } finally {
    pageState.store = before;
    start(1536);
  }
});

test('a tool of the bar opens its group in the settings where they stand drawn, and alone in a small window elsewhere; the gear opens the settings', async () => {
  const data = { sections: [{ id: 's1', blocks: [{ id: 'b1', type: 'text', props: {}, frames: { desktop: { x: 0, y: 0, w: 10, h: 10 } } }] }] };
  const rect = { left: 400, top: 200, right: 700, bottom: 300, width: 300, height: 100 };
  const ask = async (only) => {
    pageState.onBlockMenu({ sectionId: 's1', blockId: 'b1', rect, ...(only ? { only } : {}) });
    flushSync();
    await tick();
  };
  const before = pageState.store;
  pageState.store = { data, save() {} };
  try {
    start(1536);
    selectionSettings.unfold();
    await ask('motion');
    assert.equal(pageState.blockMenu, null, 'in the column');
    selectionSettings.foldAway();
    await ask('motion');
    assert.equal(pageState.blockMenu?.only, 'fold:motion', 'alone while the column is folded');
    assert.equal(selectionSettings.settingsFolded, true);
    await ask();
    assert.deepEqual([pageState.blockMenu, selectionSettings.settingsStanding], [null, true], 'the gear opens the folded column');
    start(1300);
    await ask();
    assert.ok(pageState.blockMenu && !pageState.blockMenu.only, 'and the card in a narrower window');
  } finally {
    pageState.store = before;
    start(1536);
  }
});

test('in the phone view the card goes over the blocks\' order where the page has no room beside the phone, never over the block it is of', async () => {
  const data = { sections: [{ id: 's1', blocks: [{ id: 'b1', type: 'text', props: {}, frames: { desktop: { x: 0, y: 0, w: 10, h: 10 } } }] }] };
  const box = (left, top, right, bottom) => ({ left, top, right, bottom, width: right - left, height: bottom - top });
  const before = { store: pageState.store, iframeEl: previewState.iframeEl, frameWrapEl: previewState.frameWrapEl, viewMode: previewState.viewMode };
  pageState.store = { data, save() {} };
  const frame = { getBoundingClientRect: () => box(365, 62, 706, 786), contentDocument: null, contentWindow: null };
  const open = async (stageRight) => {
    start(1280);
    Object.assign(previewState, { iframeEl: frame, frameWrapEl: { getBoundingClientRect: () => box(72, 48, stageRight, 800) }, viewMode: 'mobile' });
    pageState.onBlockMenu({ sectionId: 's1', blockId: 'b1', rect: box(20, 300, 300, 400) });
    flushSync();
    await tick();
    return pageState.blockMenu.left;
  };
  try {
    assert.equal(await open(999), 718, 'beside the phone, over the column docked at 999 px');
    assert.equal(await open(1280), 718);
  } finally {
    Object.assign(previewState, { iframeEl: before.iframeEl, frameWrapEl: before.frameWrapEl, viewMode: before.viewMode });
    pageState.store = before.store;
    start(1536);
  }
});

test('a panel hidden with the tools, or under the settings in its place, is drawn by no later rule', () => {
  const css = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8').replace(/\/\*[^]*?\*\//g, '');
  const shown = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, selector, body]) => (/(?:^|[;\s])display:(?!\s*none)/.test(body) ? selector.split(',').map((one) => one.trim()) : []))
    .filter((one) => /(?:^|\s)\.panel(?:\.[\w-]+|:[\w-]+(?:\([^)]*\))?)*$/.test(one) && !one.includes(':not(.hidden)'));
  assert.deepEqual(shown, []);
});

test('the search offers the settings of what is selected, and not with nothing selected', () => {
  start(1300);
  const ed = {};
  for (const part of [pageState, shellState, layoutState, selectionSettings]) Object.defineProperties(ed, Object.getOwnPropertyDescriptors(part));
  Object.defineProperties(ed, { adminLangOptions: { value: () => [['nb', 'Norsk']] }, siteDraft: { value: { admin: {}, analytics: {} } }, grid: { value: { size: 16, snap: true } } });
  const offered = () => searchState.buildSearchEntries(ed).some((entry) => entry.id === 'panel:properties');
  assert.equal(offered(), false);
  select('b1');
  assert.equal(offered(), true);
});
