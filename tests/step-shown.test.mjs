/**
 * A change in the undo list shown on the page (editor/src/state/step-shown.svelte.js): lit under the pointer on the open page alone, and shown by a press.
 * No DOM: the effects do not run, and the messages to the canvas are caught.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { engineImport } from './_engine.mjs';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window = globalThis;
globalThis.innerWidth = 390;
globalThis.innerHeight = 844;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location ??= { search: '', origin: 'http://localhost', href: 'http://localhost/admin/' };
const root = { clientWidth: 390, clientHeight: 844, dataset: {}, style: { setProperty() {}, getPropertyValue: () => '' }, classList: { add() {}, remove() {}, toggle() {} } };
globalThis.document = { documentElement: root, activeElement: null, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

await import('../editor/src/App.svelte');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { layoutState } = await import('../editor/src/state/layout.svelte.js');
const { touchState } = await import('../editor/src/state/touch.svelte.js');
const { previewState } = await import('../editor/src/state/preview.svelte.js');
const { stepShownState } = await import('../editor/src/state/step-shown.svelte.js');

siteState.siteDraft = { pages: [{ id: 'hjem', path: '/' }, { id: 'kaker', path: '/kaker' }] };
pageState.pageId = 'hjem';
pageState.store = { data: { sections: [{ id: 'sec-1', blocks: [] }] } };
let sent = [];
previewState.bridge = new Proxy({}, { get: (_, name) => (...args) => sent.push([name, ...args]) });
const change = (pageId, at) => ({ pageId, name: { act: 'moved', at } });
const sentBy = (run) => {
  sent = [];
  run();
  return sent;
};

test('the change under the pointer is lit on the page it was made on, and nowhere else', () => {
  assert.deepEqual(sentBy(() => stepShownState.lightStep(change('hjem', { blocks: ['blk-a', 'blk-b'] }))), [['sendLight', ['blk-a', 'blk-b'], undefined]]);
  assert.deepEqual(sentBy(() => stepShownState.lightStep(change('hjem', { section: 'sec-1' }))), [['sendLight', [], 'sec-1']]);
  for (const none of [change('kaker', { blocks: ['blk-a'] }), { pageId: 'hjem', name: null }, null]) {
    assert.deepEqual(sentBy(() => stepShownState.lightStep(none)), [['sendLight', [], undefined]], 'the light goes');
  }
});

test('a change that stands on no page of the site is not shown, and the last selection stands', () => {
  for (const step of [undefined, { pageId: 'hjem', name: { act: 'part', part: 'theme' } }, change('gone', { blocks: ['blk-a'] })]) {
    assert.deepEqual(sentBy(() => assert.equal(stepShownState.showStep(step), false)), []);
  }
});

test('a change shown drops the phone layout\'s sheet to the height it opens at, and waits for the canvas', () => {
  layoutState.windowChanged();
  previewState.frameH = 724;
  touchState.toggleView('more');
  const opens = touchState.sheetBox.height;
  touchState.endPull(-200);
  assert.ok(touchState.sheetTall && touchState.sheetBox.height > opens);
  assert.deepEqual(sentBy(() => assert.equal(stepShownState.showStep(change('hjem', { blocks: ['blk-a'] })), true)), [], 'nothing is sent to a canvas that does not stand yet');
  assert.equal(touchState.sheetTall, false);
  assert.equal(touchState.sheetBox.height, opens);
});

test('the canvas: what is shown is one box, the menu over it and an open sheet under it', async () => {
  const { bringClear } = await engineImport('phone-layout.js');
  const scrolled = [];
  Object.assign(globalThis, { getComputedStyle: () => ({ getPropertyValue: (name) => ({ '--urd-nav-h-base': '56px' })[name] ?? '' }), scrollY: 50, scrollTo: (to) => scrolled.push(to.top - 50) });
  root.scrollHeight = 3000;
  const block = (top, bottom) => ({ querySelector: () => null, getBoundingClientRect: () => ({ top, bottom, height: bottom - top }) });
  bringClear([block(100, 200), block(300, 400)]);
  bringClear([]);
  assert.deepEqual(scrolled, [], 'clear already, or nothing drawn');
  assert.equal(bringClear([block(100, 200), block(700, 900)]), true);
  assert.deepEqual(scrolled, [36], 'taller than the room with its second block: the first keeps its top');
  assert.equal(bringClear([block(700, 800)], 100), true, 'behind the line at the foot: clear of it');
  assert.ok(scrolled[1] >= 800 - (844 - 100), String(scrolled[1]));
  const shown = scrolled.length;
  root.scrollHeight = 894;
  assert.equal(bringClear([block(700, 900)]), false, 'the page is at its foot: nothing scrolls, and nothing is waited for');
  assert.equal(scrolled.length, shown);
});
