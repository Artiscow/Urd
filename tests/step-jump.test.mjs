/**
 * Undo, redo and the jumps in the list of the latest changes across pages (editor/src/state/history.svelte.js), on the real state with a slow server.
 * Every page's draft is read after each: a page keeps its own content, also where the next press comes before the page has opened.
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
const WAIT = 40;
/** How long a page's file takes, where it is another than WAIT. */
const takes = {};
globalThis.fetch = async (url) => {
  const id = String(url).match(/(\w+)\.json/)[1];
  await new Promise((done) => { setTimeout(done, takes[id] ?? WAIT); });
  return Response.json(pageFile(id));
};

await import('../editor/src/App.svelte');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { historyState } = await import('../editor/src/state/history.svelte.js');
const { madeOn, stepHome } = await import('../editor/src/lib/history-model.js');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { createDraftStore, flushDrafts } = await import('../editor/src/lib/draftStore.js');

const site = { schemaVersion: 1, title: 'Prøve', pages: ['hjem', 'kaker', 'butikk'].map((id) => ({ id, path: id === 'hjem' ? '/' : `/${id}`, title: id, file: `content/pages/${id}.json` })) };
siteState.site = structuredClone(site);
siteState.siteStore = createDraftStore('urd-draft-site', () => structuredClone(site), () => {});
siteState.linkSiteDraft();

const settle = (ms = WAIT * 4) => new Promise((done) => { setTimeout(done, ms); });
/** A change to the open page's block, told as the canvas tells it. */
function change(value) {
  historyState.pushHistory(`t:${value}`);
  pageState.store.data.title = value;
  pageState.store.data.sections[0].blocks[0].frames.desktop.x += 1;
  pageState.store.save();
  historyState.nameTop();
}
/** What each page is kept as: its draft's id and title, or null for the page as published. */
const drafts = () => {
  flushDrafts();
  return Object.fromEntries(site.pages.map(({ id }) => {
    const draft = JSON.parse(stored.get(`urd-draft-${id}`) ?? 'null');
    return [id, draft && `${draft.id} ${draft.title}`];
  }));
};
/** Two changes on Kaker, then two on Hjem, with Hjem open. */
async function start() {
  stored.clear();
  historyState.startAnew();
  siteState.siteStore.replace(structuredClone(site));
  siteState.linkSiteDraft();
  await pageState.selectPage('kaker');
  change('v1');
  change('v2');
  await pageState.selectPage('hjem');
  change('v1');
  change('v2');
  assert.deepEqual(drafts(), { hjem: 'hjem v2', kaker: 'kaker v2', butikk: null });
}

test('a jump ends on the page of the change pressed, and a page taken back to what is published waits for no publish', async () => {
  await start();
  await historyState.goSteps('back', 3);
  await settle();
  assert.equal(pageState.pageId, 'kaker');
  assert.deepEqual(drafts(), { hjem: null, kaker: 'kaker v1', butikk: null });
  await historyState.goSteps('forward', 2);
  await settle();
  assert.equal(pageState.pageId, 'hjem');
  assert.deepEqual(drafts(), { hjem: 'hjem v1', kaker: 'kaker v2', butikk: null });
});

test('a press that comes before the page has opened is taken once it has, and ends where it was pressed', async () => {
  await start();
  historyState.goSteps('back', 2);
  assert.equal(pageState.pageOpening, true, 'Kaker is on its way');
  historyState.goSteps('back', 1);
  await settle();
  assert.deepEqual(drafts(), { hjem: null, kaker: 'kaker v1', butikk: null });
  assert.deepEqual([historyState.history.length, historyState.redoStack.length], [1, 3]);
  await historyState.goSteps('forward', 3);
  await settle();
  assert.deepEqual(drafts(), { hjem: 'hjem v2', kaker: 'kaker v2', butikk: null });
});

test('a press on an earlier row gives back the undone changes a step that changed nothing set aside, and they can all be redone', async () => {
  for (const [back, left, kept] of [[1, 2, 2], [2, 1, 3], [3, 0, 4]]) {
    await start();
    // Kaker's two stay done; Hjem's two are undone.
    await historyState.goSteps('back', 2);
    await settle();
    historyState.pushHistory('t:nothing');
    assert.deepEqual([historyState.history.length, historyState.redoStack.length], [3, 0], 'the two are set aside');
    await historyState.goSteps('back', back);
    await settle();
    assert.deepEqual([historyState.history.length, historyState.redoStack.length], [left, kept], `${back} rows back`);
    await historyState.goSteps('forward', kept);
    await settle();
    assert.deepEqual(drafts(), { hjem: 'hjem v2', kaker: 'kaker v2', butikk: null }, 'everything redone');
  }
});

test('undo and redo pressed quickly over a page switch keep each page\'s own content', async () => {
  await start();
  for (let i = 0; i < 4; i += 1) historyState.undo();
  await settle();
  const undone = drafts();
  for (const id of ['hjem', 'kaker']) assert.ok([null, `${id} v0`].includes(undone[id]), `${id}: ${undone[id]}`);
  assert.equal(historyState.redoStack.length, 4);
  for (let i = 0; i < 4; i += 1) historyState.redo();
  await settle(WAIT * 8);
  assert.deepEqual(drafts(), { hjem: 'hjem v2', kaker: 'kaker v2', butikk: null });
});

test('a page asked for while another is opening is the one that stands', async () => {
  await start();
  const first = pageState.selectPage('kaker');
  const second = pageState.selectPage('butikk');
  await Promise.all([first, second]);
  await settle();
  assert.deepEqual([pageState.pageId, pageState.storePage, pageState.store.data.id], ['butikk', 'butikk', 'butikk']);
});

test('a change to the site made while a page is opening is undone without moving a page\'s content', async () => {
  await start();
  const opening = pageState.selectPage('kaker');
  historyState.pushHistory('site');
  siteState.siteStore.data.title = 'Ny';
  siteState.siteStore.save();
  await opening;
  historyState.undo();
  await settle();
  assert.equal(siteState.siteStore.data.title, 'Prøve');
  assert.deepEqual(drafts(), { hjem: 'hjem v2', kaker: 'kaker v2', butikk: null });
});

test('a page opened again before the one on its way is in waits for its own draft', async () => {
  await start();
  await pageState.selectPage('kaker');
  change('v3');
  change('v4');
  await pageState.selectPage('hjem');
  historyState.undo();
  await settle();
  historyState.redo();
  await settle();
  assert.deepEqual(drafts(), { hjem: 'hjem v2', kaker: 'kaker v4', butikk: null });
  await pageState.selectPage('kaker');
  historyState.undo();
  await pageState.pageLoading;
  pageState.selectPage('hjem');
  pageState.selectPage('kaker');
  historyState.undo();
  historyState.redo();
  await settle(WAIT * 8);
  assert.deepEqual(drafts(), { hjem: 'hjem v2', kaker: 'kaker v3', butikk: null });
});

test('a change to the page being left is undone and redone on that page', async () => {
  await start();
  const opening = pageState.selectPage('kaker');
  change('v3');
  await opening;
  historyState.undo();
  await settle();
  assert.equal(drafts().hjem, 'hjem v2');
  historyState.redo();
  await settle();
  assert.deepEqual(drafts(), { hjem: 'hjem v3', kaker: 'kaker v2', butikk: null });
});

test('undoing a change made while a deleted page was being left writes no other page over', async () => {
  await start();
  await pageState.selectPage('kaker');
  historyState.pushHistory('delete');
  const { pages } = siteState.siteStore.data;
  pages.splice(pages.findIndex((p) => p.id === 'kaker'), 1);
  siteState.siteStore.save();
  const opening = pageState.selectPage('hjem');
  historyState.pushHistory('site');
  siteState.siteStore.data.title = 'Ny';
  siteState.siteStore.save();
  await opening;
  historyState.undo();
  await settle();
  assert.deepEqual([siteState.siteStore.data.title, pageState.pageId, drafts().hjem], ['Prøve', 'hjem', 'hjem v2']);
  historyState.undo();
  await settle();
  assert.deepEqual(drafts(), { hjem: 'hjem v2', kaker: 'kaker v2', butikk: null });
});

test('an «Undo» for one step, pressed twice while a page opens, undoes that step alone', async () => {
  await start();
  await pageState.selectPage('hjem');
  const step = historyState.history.at(-1);
  pageState.selectPage('kaker');
  historyState.undo(step);
  historyState.undo(step);
  await settle();
  assert.deepEqual([historyState.history.length, historyState.redoStack.length], [3, 1]);
  assert.equal(drafts().hjem, 'hjem v1');
});

test('a change made right after a jump, before its page is in, neither brings back what was undone nor is lost', async () => {
  await start();
  await pageState.selectPage('kaker');
  change('v3');
  await pageState.selectPage('hjem');
  change('v3');
  await pageState.selectPage('kaker');
  historyState.goSteps('back', 3);
  assert.equal(pageState.pageOpening, true);
  historyState.pushHistory('site');
  siteState.siteStore.data.title = 'Ny';
  siteState.siteStore.save();
  await settle();
  historyState.undo();
  await settle();
  assert.deepEqual(drafts(), { hjem: 'hjem v1', kaker: 'kaker v2', butikk: null });

  await start();
  await pageState.selectPage('butikk');
  change('v1');
  await pageState.selectPage('hjem');
  change('v3');
  await pageState.selectPage('butikk');
  takes.hjem = WAIT * 4;
  historyState.goSteps('back', 3);
  await settle(WAIT / 2);
  change('ny');
  await settle(WAIT * 10);
  delete takes.hjem;
  assert.deepEqual([pageState.pageId, drafts().butikk], ['hjem', 'butikk ny']);
});

test('an undo and a redo of a change made on another page both end on that page', async () => {
  await start();
  await pageState.selectPage('butikk');
  await historyState.undo();
  await settle();
  assert.equal(pageState.pageId, 'hjem');
  assert.deepEqual(drafts(), { hjem: 'hjem v1', kaker: 'kaker v2', butikk: null });
  await historyState.redo();
  await settle();
  assert.equal(pageState.pageId, 'hjem');
  assert.deepEqual(drafts(), { hjem: 'hjem v2', kaker: 'kaker v2', butikk: null });
});

test('a redo of a page\'s change whose place on it is not known ends on that page too', async () => {
  await start();
  historyState.pushHistory('phone-order');
  pageState.store.data.title = 'v3';
  pageState.store.save();
  await pageState.selectPage('butikk');
  await historyState.undo();
  await settle();
  assert.deepEqual([pageState.pageId, drafts().hjem], ['hjem', 'hjem v2']);
  await pageState.selectPage('butikk');
  await historyState.redo();
  await settle();
  assert.deepEqual([pageState.pageId, drafts().hjem], ['hjem', 'hjem v3']);
});

test('the line\'s button pressed while an undo waits for the page brings back the change the line named', async () => {
  await start();
  change('v3');
  await pageState.selectPage('butikk');
  historyState.undo();
  historyState.undo();
  const line = shellState.statusLines.at(-1);
  shellState.endLine(line.id);
  line.action.run();
  await settle();
  assert.deepEqual([pageState.pageId, drafts()], ['hjem', { hjem: 'hjem v3', kaker: 'kaker v2', butikk: null }]);
});

test('a jump to a change of a page\'s settings opens no other page for it', () => {
  const step = (key) => ({ key, pageId: 'hjem' });
  assert.deepEqual(['page-meta:kaker:title', 'theme', 'phone-order'].map((key) => stepHome(step(key))), [null, null, 'hjem']);
  assert.equal(stepHome(undefined), null);
});

test('a press on a change that stands on no page, and on the row under them all, leaves the open page open', async () => {
  for (const key of ['page-meta:hjem:searchTitle', 'edit:page-noindex:hjem', 'theme']) {
    await start();
    historyState.pushHistory(key);
    pageState.store.data.meta = { searchTitle: 'Kaker i byen' };
    pageState.store.save();
    await pageState.selectPage('kaker');
    change('v3');
    await pageState.selectPage('hjem');
    await historyState.goSteps('back', 1);
    await settle();
    assert.deepEqual([pageState.pageId, drafts()], ['hjem', { hjem: 'hjem v2', kaker: 'kaker v2', butikk: null }], key);
    assert.equal(pageState.store.data.meta.searchTitle, 'Kaker i byen', 'the change pressed stands');
    await historyState.goSteps('back', historyState.steps.undo.length);
    await settle();
    assert.deepEqual([pageState.pageId, pageState.store.data.title, drafts().kaker], ['hjem', 'v0', null], 'the first change was made on Kaker');
    await historyState.goSteps('forward', historyState.steps.redo.length);
    await settle();
    assert.deepEqual(drafts(), { hjem: 'hjem v2', kaker: 'kaker v3', butikk: null }, 'and all of it comes back');
  }
});

test('«Hide from search engines» is a step of the page it is set on, one for each page', async () => {
  await start();
  const made = historyState.steps.undo.length;
  siteState.setPageNoindex(true, 'kaker');
  siteState.setPageNoindex(true, 'butikk');
  const [second, first] = historyState.steps.undo;
  assert.equal(historyState.steps.undo.length, made + 2);
  assert.deepEqual([first, second].map((step) => ['hjem', 'kaker', 'butikk'].filter((id) => madeOn(step, id))), [['kaker'], ['butikk']]);
});

test('an undo taken from the list of changes leaves the focus there as its block is selected again, and one from the page gives it to the block', async () => {
  const { previewState } = await import('../editor/src/state/preview.svelte.js');
  const said = [];
  const was = previewState.bridge;
  try {
    for (const [at, told] of [[null, [['sendSelect', 'blk-hjem', false], ['sendCaret', 'blk-hjem', 3]]], ['.steps-pop *', [['sendSelect', 'blk-hjem', true]]], ['[data-undo-part]:focus-visible', [['sendSelect', 'blk-hjem', true]]]]) {
      await start();
      historyState.history.at(-1).view = { pageId: 'hjem', blockId: 'blk-hjem', caret: { blockId: 'blk-hjem', offset: 3 } };
      document.activeElement = { matches: (what) => what.split(', ').includes(at) };
      said.length = 0;
      previewState.bridge = new Proxy({}, { get: (_, name) => (...args) => { said.push([name, ...args]); } });
      historyState.undo();
      previewState.bridge = was;
      assert.deepEqual(said.filter(([name]) => name === 'sendSelect' || name === 'sendCaret'), told, String(at));
      await settle();
    }
  } finally {
    previewState.bridge = was;
    document.activeElement = null;
  }
});

test('an undo, a redo and a jump count what waits to be published right away: nothing they put back as it was is counted for a moment', async () => {
  await start();
  await settle();
  const waits = () => historyState.unpublished.map(({ kind, id }) => id ?? kind).join();
  assert.equal(waits(), 'hjem,kaker');
  const seen = [];
  for (const step of [() => historyState.undo(), () => historyState.redo(), () => historyState.goSteps('back', 1), () => historyState.goSteps('back', 1), () => historyState.goSteps('forward', 2)]) {
    step();
    const at = waits();
    await settle(WAIT * 8);
    seen.push(at);
    assert.equal(at, waits(), 'the count stands as it was first told');
  }
  assert.deepEqual(seen, ['hjem,kaker', 'hjem,kaker', 'hjem,kaker', 'kaker', 'hjem,kaker']);
});
