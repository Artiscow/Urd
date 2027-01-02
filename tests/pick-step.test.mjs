/**
 * What is chosen while a picker stands open is one undo step (pickStep in editor/src/state/history.svelte.js), which «Cancel» takes back, on the real state.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';

const stored = new Map();
globalThis.localStorage = { getItem: (k) => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, String(v)), removeItem: (k) => stored.delete(k), key: (i) => [...stored.keys()][i] ?? null, get length() { return stored.size; } };
globalThis.window = globalThis;
globalThis.innerWidth = 1440;
globalThis.innerHeight = 900;
globalThis.addEventListener ??= () => {};
globalThis.requestAnimationFrame ??= (run) => setTimeout(run, 0);
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location = { search: '', hash: '', pathname: '/admin/', origin: 'http://localhost', href: 'http://localhost/admin/' };
globalThis.history = { state: null, pushState() {}, replaceState() {} };
const root = { clientWidth: 1440, clientHeight: 900, dataset: {}, style: { setProperty() {}, getPropertyValue: () => '' }, classList: { add() {}, remove() {}, toggle() {} } };
globalThis.document = { documentElement: root, activeElement: null, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

const block = (id) => ({ id, type: 'text', version: 1, frames: { desktop: { x: 0, y: 0, w: 50, h: 4 } }, props: { html: '<p>Ord</p>' } });
const pageFile = (id) => ({ schemaVersion: 1, id, title: 'v0', sections: [{ id: `sec-${id}`, blocks: [block(`blk-${id}`)] }] });
globalThis.fetch = async (url) => {
  const id = String(url).match(/(\w+)\.json/)[1];
  return Response.json(pageFile(id));
};

await import('../editor/src/App.svelte');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { historyState } = await import('../editor/src/state/history.svelte.js');
const { createDraftStore } = await import('../editor/src/lib/draftStore.js');

const site = { schemaVersion: 1, title: 'Prøve', pages: ['hjem'].map((id) => ({ id, path: id === 'hjem' ? '/' : `/${id}`, title: id, file: `content/pages/${id}.json` })) };
siteState.site = structuredClone(site);
siteState.siteStore = createDraftStore('urd-draft-site', () => structuredClone(site), () => {});
siteState.linkSiteDraft();

/** A change to the open page's block, told as the canvas tells it. */
function change(value) {
  historyState.pushHistory(`t:${value}`);
  pageState.store.data.title = value;
  pageState.store.data.sections[0].blocks[0].frames.desktop.x += 1;
  pageState.store.save();
  historyState.nameTop();
}
const steps = () => [historyState.history.length, historyState.redoStack.length];
const title = () => pageState.store.data.title;
/** Two changes on the page, with nothing of an earlier test left. */
async function start() {
  stored.clear();
  historyState.startAnew();
  await pageState.selectPage('hjem');
  change('v1');
  change('v2');
  assert.deepEqual(steps(), [2, 0]);
}

test('all that is chosen in one opening is one step, which an undo takes back whole', async () => {
  await start();
  const step = historyState.pickStep();
  for (const id of ['a', 'b', 'c']) step.run(() => change(id));
  assert.deepEqual([title(), ...steps()], ['c', 3, 0]);
  await historyState.undo();
  assert.equal(title(), 'v2');
});

test('«Cancel» puts back what stood before the first choice and leaves nothing to redo; with nothing chosen it changes nothing', async () => {
  await start();
  const step = historyState.pickStep();
  step.cancel();
  assert.deepEqual([title(), ...steps()], ['v2', 2, 0]);
  step.run(() => change('a'));
  step.run(() => change('b'));
  step.cancel();
  assert.deepEqual([title(), ...steps()], ['v2', 2, 0]);
});

test('«Cancel» gives back the undone changes that the first choice set aside', async () => {
  await start();
  await historyState.undo();
  assert.deepEqual([title(), ...steps()], ['v1', 1, 1]);
  const step = historyState.pickStep();
  step.run(() => change('a'));
  assert.deepEqual(steps(), [2, 0]);
  step.cancel();
  assert.deepEqual([title(), ...steps()], ['v1', 1, 1]);
});

test('an undo while the picker stands open ends its step, and what is chosen next is one of its own', async () => {
  await start();
  const step = historyState.pickStep();
  step.run(() => change('a'));
  await historyState.undo();
  assert.equal(title(), 'v2');
  step.run(() => change('b'));
  step.run(() => change('c'));
  assert.deepEqual([title(), ...steps()], ['c', 3, 0]);
  step.cancel();
  assert.equal(title(), 'v2');
});

test('another change made while the picker stands open is no part of its step', async () => {
  await start();
  const step = historyState.pickStep();
  step.run(() => change('a'));
  change('typed');
  step.cancel();
  assert.deepEqual([title(), ...steps()], ['typed', 4, 0], '«Cancel» leaves the later change alone');
});
