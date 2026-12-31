/**
 * What is said of a publish, a save and a change, run in node against a stand-in publishing layer and drafts branch: the last save as the Publish menu tells it, how a deploy went, the history read again, and a line's «Undo» that leaves with its step.
 */
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs';

const memory = new Map();
globalThis.localStorage = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: (k) => memory.delete(k), key: (i) => [...memory.keys()][i] ?? null, get length() { return memory.size; } };
globalThis.window = globalThis;
globalThis.innerWidth = 1600;
globalThis.innerHeight = 900;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location ??= { search: '', origin: 'http://localhost', href: 'http://localhost/admin/' };
globalThis.document = { documentElement: { dataset: {}, style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} } }, visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

const { publishState } = await import('../editor/src/state/publish.svelte.js');
const { savedState } = await import('../editor/src/state/saved.svelte.js');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { updaterState } = await import('../editor/src/state/updater.svelte.js');
const { historyState } = await import('../editor/src/state/history.svelte.js');
const { createDraftStore } = await import('../editor/src/lib/draftStore.js');
const { liftSiteFile, liftPageFile } = await import('$engine/migrate.js');
const { ta } = await import('$engine/i18n.js');

const content = (path) => JSON.parse(readFileSync(new URL(`../template/content/${path}`, import.meta.url), 'utf8'));
const clone = (value) => JSON.parse(JSON.stringify(value));
const SITE = liftSiteFile(content('site.json'));
const PAGES = Object.fromEntries(['hjem', 'om-oss'].map((id) => [id, liftPageFile(content(`pages/${id}.json`), SITE)]));
const lines = () => shellState.statusLines.map((line) => line.words);
/** Lets every promise already answered run on. */
const settle = async () => { for (let i = 0; i < 40; i += 1) await new Promise((resolve) => setImmediate(resolve)); };

/** The publishing layer and the drafts branch, whose clock the test sets: the branch keeps what is saved, and the site serves what `served` holds. */
const branch = { now: '', parts: {} };
let commit = 200;
let history = null;
let reads = 0;
const served = new Map();
globalThis.fetch = async (url, init = {}) => {
  const path = String(url);
  if (path === '/index.html') return new Response('<!doctype html><title>Site</title>');
  if (path.startsWith('/api/github/latest')) return Response.json({ head: 'h1' });
  if (path === '/api/github/commit') return Response.json(commit === 200 ? { sha: 'h1' } : { code: 'headMoved' }, { status: commit });
  if (path === '/api/github/history') {
    reads += 1;
    return history ? Response.json({ commits: history }) : new Response('', { status: 502 });
  }
  if (path === '/api/github/drafts') {
    if (init.method === 'POST') {
      const { writes = [], removes = [] } = JSON.parse(init.body);
      for (const name of removes) delete branch.parts[name];
      for (const { name, hash } of writes) branch.parts[name] = { savedAt: branch.now, saver: 'kari', hash };
    }
    return Response.json({ head: 'd1', index: { version: 1, parts: clone(branch.parts) }, login: 'kari' });
  }
  return served.has(path) ? new Response(served.get(path)) : new Response('', { status: 404 });
};

const deployWait = updaterState.awaitPublishDeploy;
beforeEach(async () => {
  memory.clear();
  branch.parts = {};
  commit = 200;
  history = [];
  served.clear();
  updaterState.awaitPublishDeploy = () => {};
  shellState.askConfirm = async () => true;
  pageState.pageId = null;
  pageState.store = null;
  siteState.site = clone(SITE);
  siteState.siteStore = createDraftStore('urd-draft-site', () => siteState.site);
  siteState.linkSiteDraft();
  updaterState.baseSha = 'h1';
  savedState.meetOnLoad();
  await savedState.loadMeeting;
  while (shellState.statusLines.length) shellState.endLine(shellState.statusLines[0].id);
});

/** A page's draft in this browser, with a change of its own. */
function drafted(...ids) {
  for (const id of ids) memory.set(`urd-draft-${id}`, JSON.stringify({ ...clone(PAGES[id]), title: `${id} changed` }));
  historyState.updateDirty();
}

test('the last save is this person\'s own, and the save a publish makes of the parts it left behind is none, which is kept for the next session', async () => {
  drafted('hjem', 'om-oss');
  branch.now = '2026-12-30T10:00:00.000Z';
  assert.equal(await savedState.saveDrafts({ names: ['page-om-oss'] }), true);
  assert.equal(savedState.lastSaveAt, Date.parse(branch.now));
  branch.now = '2026-12-30T11:00:00.000Z';
  memory.set('urd-draft-om-oss', JSON.stringify({ ...clone(PAGES['om-oss']), title: 'changed again' }));
  historyState.updateDirty();
  await publishState.publish({ parts: new Set(['page-hjem']) });
  await settle();
  assert.equal(branch.parts['page-om-oss']?.savedAt, branch.now, 'the part left behind is saved');
  assert.equal(savedState.lastSaveAt, 0, 'and the publish stands as the last thing done');
  assert.ok(memory.get('urd-saved-left')?.includes('page-om-oss'), 'and is known in the next session');
  branch.now = '2026-12-30T12:00:00.000Z';
  memory.set('urd-draft-om-oss', JSON.stringify({ ...clone(PAGES['om-oss']), title: 'and once more' }));
  historyState.updateDirty();
  assert.equal(await savedState.saveDrafts(), true);
  assert.equal(savedState.lastSaveAt, Date.parse(branch.now), 'a save after it counts');
});

test('a part another person saved is not this person\'s last save', async () => {
  branch.parts = { 'page-hjem': { savedAt: '2026-12-30T10:00:00.000Z', saver: 'per', hash: 'x' } };
  savedState.meetOnLoad();
  await savedState.loadMeeting;
  assert.equal(savedState.lastSaveAt, 0);
});

test('how a deploy went is said while no newer publish has begun: a refused one keeps its error, and the earlier deploy still ends its wait', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const files = [{ path: 'content/site.json', content: 'new', encoding: 'utf-8' }];
  served.set('/content/site.json', 'new');
  let live = 0;
  deployWait(files, () => { live += 1; });
  t.mock.timers.tick(10_000);
  await settle();
  assert.deepEqual([live, lines()], [1, [ta('status.publishLive')]]);

  deployWait(files, () => { live += 1; });
  drafted('hjem');
  commit = 409;
  await publishState.publish();
  t.mock.timers.tick(10_000);
  await settle();
  assert.equal(live, 2);
  assert.deepEqual(lines(), [ta('status.publishRace')]);
});

test('a revert silences the deploy of the publish before it', () => {
  const panel = readFileSync(new URL('../editor/src/panels/HistoryPanel.svelte', import.meta.url), 'utf8');
  assert.match(panel.slice(panel.indexOf('async function revertLast('), panel.indexOf("fetch('/api/github/revert'")), /ed\.silenceDeploy\(\)/);
});

test('a reading of the history that fails leaves the list, and the next opening reads again; a fresh list is not read twice', async () => {
  history = [{ sha: 'a' }];
  await updaterState.loadHistory();
  reads = 0;
  updaterState.freshenHistory();
  assert.equal(reads, 0);
  history = null;
  await updaterState.loadHistory();
  assert.deepEqual(updaterState.historyList, [{ sha: 'a' }]);
  assert.notEqual(updaterState.historyError, '');
  history = [{ sha: 'b' }];
  updaterState.freshenHistory();
  await settle();
  assert.deepEqual(updaterState.historyList, [{ sha: 'b' }]);
  assert.equal(updaterState.historyError, '');
});

test('the newest reading of the history is shown, also where an older one answers last', async () => {
  let answer;
  const real = globalThis.fetch;
  globalThis.fetch = () => new Promise((resolve) => { answer = resolve; });
  const first = updaterState.loadHistory();
  globalThis.fetch = real;
  history = [{ sha: 'new' }];
  await updaterState.loadHistory();
  answer(Response.json({ commits: [{ sha: 'old' }] }));
  await first;
  assert.deepEqual(updaterState.historyList, [{ sha: 'new' }]);
});

test('a line with «Undo» leaves at the next change, and stands while its step is the last', () => {
  pageState.pageId = 'hjem';
  pageState.store = createDraftStore('urd-draft-hjem', () => clone(PAGES.hjem));
  historyState.pushHistory('discard');
  historyState.atNextStep(shellState.setStatus('Discarded', 'ok', { label: 'Redo everything', run() {} }));
  assert.deepEqual(lines(), ['Discarded']);
  pageState.store.data.title = 'Another';
  historyState.pushHistory('title');
  assert.deepEqual(lines(), []);
});
