/**
 * Where the focus goes as the block menu and Urd settings close: to the page, and to what the settings were opened from or the button that opens them.
 * The state modules run as in the browser, with stand-ins for the window and the document.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs?client';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.window = globalThis;
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location = { search: '', origin: 'http://localhost', href: 'http://localhost/admin/', pathname: '/admin/' };
globalThis.history = { state: null, pushState() {}, replaceState() {} };
globalThis.Node = class { get firstChild() { return null; } get nextSibling() { return null; } };
globalThis.Element = class extends Node {};
globalThis.HTMLElement = class extends Element {};
globalThis.HTMLInputElement = class extends HTMLElement {};
globalThis.HTMLTextAreaElement = class extends HTMLElement {};
globalThis.Text = class extends Node {};
globalThis.MutationObserver = class { observe() {} disconnect() {} };
globalThis.requestAnimationFrame = () => 0;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
const root = { clientWidth: 1300, clientHeight: 800, dataset: {}, style: { setProperty() {}, removeProperty() {}, getPropertyValue: () => '' }, classList: { add() {}, remove() {}, toggle() {} } };
const body = new HTMLElement();
const openers = new Map();
globalThis.document = { documentElement: root, body, activeElement: body, addEventListener() {}, removeEventListener() {}, querySelector: (selector) => openers.get(selector) ?? null, querySelectorAll: () => [], getElementById: () => null };

const { tick } = await import('svelte');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { previewState } = await import('../editor/src/state/preview.svelte.js');

/** An element that takes the focus, standing inside what answers to `within`. */
function control(...within) {
  return Object.assign(new HTMLElement(), {
    isConnected: true, tagName: 'BUTTON', dataset: {},
    getClientRects() { return this.isConnected ? [1] : []; },
    closest: (selector) => (selector.split(', ').some((one) => within.includes(one)) ? {} : null),
    focus() { document.activeElement = this; },
  });
}
for (const dest of ['settings', 'site']) openers.set(`[data-opens-sheet="${dest}"]`, control());
const opener = (dest) => openers.get(`[data-opens-sheet="${dest}"]`);
const escape = (target) => shellState.onKeydown({ key: 'Escape', target, preventDefault() {}, stopPropagation() {} });

test('Escape in the card and in the small window gives the focus to the page, and a field elsewhere in the admin keeps its own', () => {
  const page = control();
  previewState.iframeEl = page;
  try {
    for (const menu of [{ left: 0, top: 0 }, { left: 0, top: 0, only: 'style' }]) {
      const search = control('.block-menu');
      pageState.blockMenu = menu;
      search.focus();
      escape(search);
      assert.equal(pageState.blockMenu, null);
      assert.equal(document.activeElement, page, menu.only ? 'the small window' : 'the card');
    }
    const field = control();
    pageState.blockMenu = { left: 0, top: 0 };
    field.focus();
    escape(field);
    assert.equal(pageState.blockMenu, null);
    assert.equal(document.activeElement, field);
  } finally {
    previewState.iframeEl = null;
  }
});

/** Urd settings opened from `from`, which `leaves` or stands, and closed with the focus in them: what has it then. */
async function closedFrom(from, leaves) {
  from.focus();
  shellState.showSettings(true);
  const field = control();
  shellState.panelEl = { contains: (one) => one === field, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} };
  if (leaves) from.isConnected = false;
  field.focus();
  shellState.closePanel();
  await tick();
  shellState.panelEl = null;
  return document.activeElement;
}

test('Urd settings closed give the focus to the button they were opened from, and to «Settings» in the rail where that is gone', async () => {
  const row = control();
  assert.equal(await closedFrom(row, true), opener('settings'), 'a row in the search\'s list');
  const button = control();
  assert.equal(await closedFrom(button, false), button, 'a button still there');
});

test('a destination\'s panel closed gives the focus to its button in the rail, and takes none that stands elsewhere', async () => {
  for (const inside of [true, false]) {
    shellState.openDestination('site', { pin: true });
    const field = control();
    shellState.panelEl = { contains: (one) => inside && one === field, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} };
    field.focus();
    shellState.closePanel();
    await tick();
    shellState.panelEl = null;
    assert.equal(document.activeElement, inside ? opener('site') : field);
  }
});
