/**
 * What is said of a publish, a save and a change, run in node against a stand-in publishing layer and drafts branch: the last save as the Publish menu tells it, how a deploy went, the history read again, and a line's «Undo» that leaves with its step.
 */
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_site-paths.mjs';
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
const { previewState } = await import('../editor/src/state/preview.svelte.js');
const { stepShownState } = await import('../editor/src/state/step-shown.svelte.js');
const { createDraftStore } = await import('../editor/src/lib/draftStore.js');
const { liftSiteFile, liftPageFile } = await import('$engine/migrate.js');
const { ta, initAdminLocale } = await import('$engine/i18n.js');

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

test('a change saved while the publish is on its way keeps its saved copy, and one saved before it is taken away', async () => {
  drafted('hjem', 'om-oss');
  branch.now = '2026-12-30T10:00:00.000Z';
  assert.equal(await savedState.saveDrafts(), true);
  const send = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url) === '/api/github/commit') {
      memory.set('urd-draft-hjem', JSON.stringify({ ...clone(PAGES.hjem), title: 'changed since' }));
      historyState.updateDirty();
      await savedState.saveDrafts({ names: ['page-hjem'] });
    }
    return send(url, init);
  };
  try {
    await publishState.publish();
    await settle();
  } finally {
    globalThis.fetch = send;
  }
  assert.deepEqual(Object.keys(branch.parts), ['page-hjem']);
  assert.ok(memory.get('urd-draft-hjem')?.includes('changed since'), 'and the change waits here too');
});

test('a save of just what went, made while the publish is on its way, leaves no saved copy behind', async () => {
  // One part saved before, and one whose first save this is.
  drafted('hjem');
  branch.now = '2026-12-30T10:00:00.000Z';
  assert.equal(await savedState.saveDrafts(), true);
  memory.set('urd-draft-hjem', JSON.stringify({ ...clone(PAGES.hjem), title: 'changed again' }));
  drafted('om-oss');
  const send = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url) === '/api/github/commit') {
      await savedState.saveDrafts({ names: ['page-hjem', 'page-om-oss'] });
      assert.deepEqual(Object.keys(branch.parts).sort(), ['page-hjem', 'page-om-oss']);
    }
    return send(url, init);
  };
  try {
    await publishState.publish();
    await settle();
  } finally {
    globalThis.fetch = send;
  }
  assert.deepEqual(Object.keys(branch.parts), []);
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

/** The front page open with an empty history, its first block named Hero, and `move`, which moves it as a drag on the canvas does. */
async function heroOpen() {
  await initAdminLocale('en-GB');
  served.set(`/${siteState.siteDraft.pages.find((page) => page.id === 'hjem').file}`, JSON.stringify(PAGES.hjem));
  await pageState.selectPage('hjem');
  const block = () => pageState.store.data.sections.flatMap((section) => section.blocks ?? [])[0];
  block().anchor = 'Hero';
  block().frames.desktop.x = 10;
  historyState.startAnew();
  const move = (x) => {
    historyState.pushHistory('move-block', { about: [block().id] });
    block().frames.desktop.x = x;
  };
  return { move, id: block().id, x: () => block().frames.desktop.x };
}
/** A press on the button of the line that stands last, as StatusLines.svelte runs it. */
function pressLine() {
  const line = shellState.statusLines.at(-1);
  shellState.endLine(line.id);
  line.action.run();
}
const said = () => shellState.statusLines.map((line) => `${line.words} [${line.action?.label}]`);

test('an undo says what it undid with «Redo» on it, which brings it back and says so with «Undo»', async () => {
  const { move, x } = await heroOpen();
  move(31);
  move(32);
  historyState.undo();
  assert.deepEqual([x(), said()], [31, ['Undone: Moved Hero [Redo]']]);
  pressLine();
  assert.deepEqual([x(), said()], [32, ['Redone: Moved Hero [Undo]']]);
  pressLine();
  assert.deepEqual([x(), said()], [31, ['Undone: Moved Hero [Redo]']]);
  historyState.undo();
  assert.deepEqual(said(), ['Undone: Moved Hero [Redo]'], 'a second undo with the same words keeps the one line standing');
});

test('several changes gone back at once are counted, and the line\'s button takes them all', async () => {
  const { move, x } = await heroOpen();
  for (const to of [31, 32, 33, 34, 35]) move(to);
  historyState.goSteps('back', 4);
  assert.deepEqual([x(), said()], [31, ['Undone: 4 changes [Redo]']]);
  pressLine();
  assert.deepEqual([x(), said()], [35, ['Redone: 4 changes [Undo]']]);
  pressLine();
  assert.equal(x(), 31);
});

test('the line of an undo leaves at the next change, which takes what its button would bring back', async () => {
  const { move } = await heroOpen();
  move(31);
  historyState.undo();
  assert.equal(said().length, 1);
  move(40);
  assert.deepEqual(said(), []);
});

/** A canvas that stands ready and keeps what it is told to show and to light; `t` puts the real one back. */
function canvas(t) {
  const sent = [];
  const real = { onceReady: previewState.onceReady, onceShown: previewState.onceShown, bridge: previewState.bridge };
  previewState.onceReady = (pageId, run) => run();
  previewState.onceShown = (run) => run();
  previewState.bridge = new Proxy({}, { get: (_, name) => (...args) => {
    if (name === 'sendShow') sent.push(['show', args[0], args[1] ?? null]);
    if (name === 'sendLight') sent.push(['light', args[0], args[1] ?? null]);
  } });
  t.after(() => Object.assign(previewState, real));
  t.mock.timers.enable({ apis: ['setTimeout'] });
  return sent;
}

test('an undo and a redo bring the block into sight and outline it for a moment', async (t) => {
  const { move, id } = await heroOpen();
  const sent = canvas(t);
  move(31);
  for (const go of [historyState.undo, historyState.redo]) {
    sent.length = 0;
    go();
    await settle();
    assert.deepEqual(sent, [['show', [id], null], ['light', [id], null]]);
    t.mock.timers.tick(1400);
    assert.equal(sent.length, 2, 'the outline still stands');
    t.mock.timers.tick(200);
    assert.deepEqual(sent.at(-1), ['light', [], null]);
  }
});

test('the line\'s button for several changes outlines the last it passed, and the outline goes', async (t) => {
  const { move, id } = await heroOpen();
  for (const to of [31, 32, 33]) move(to);
  historyState.goSteps('back', 2);
  const sent = canvas(t);
  pressLine();
  await settle();
  assert.deepEqual(sent, [['show', [id], null], ['light', [id], null]]);
  t.mock.timers.tick(1600);
  assert.deepEqual(sent.at(-1), ['light', [], null]);
});

test('the outline of an undo leaves a light lit after it alone, and a change of the theme outlines nothing', async (t) => {
  const { move } = await heroOpen();
  const sent = canvas(t);
  move(31);
  historyState.undo();
  await settle();
  stepShownState.lightStep({ pageId: 'hjem', name: { at: { blocks: ['other'] } } });
  t.mock.timers.tick(1600);
  assert.deepEqual(sent.at(-1), ['light', ['other'], null]);
  stepShownState.lightStep(null);
  historyState.pushHistory('theme');
  siteState.siteDraft.theme.tokens.probe = '1';
  sent.length = 0;
  historyState.undo();
  await settle();
  assert.deepEqual(sent, [['light', [], null]]);
});

test('the light under the pointer stands again once the outline of an undo has gone', async (t) => {
  const { move, id } = await heroOpen();
  const sent = canvas(t);
  stepShownState.lightHere(['under']);
  move(31);
  historyState.undo();
  await settle();
  assert.deepEqual(sent.at(-1), ['light', [id], null]);
  t.mock.timers.tick(1600);
  assert.deepEqual(sent.at(-1), ['light', ['under'], null]);
  stepShownState.lightHere([]);
  assert.deepEqual(sent.at(-1), ['light', [], null]);
});

test('the pointer leaving a row while the page opens keeps the scroll and the outline, whose time starts as the canvas comes into sight', async (t) => {
  const { move, id } = await heroOpen();
  const sent = canvas(t);
  const waits = {};
  previewState.onceReady = (pageId, run) => { waits.ready = run; };
  previewState.onceShown = (run) => { waits.shown = run; };
  move(31);
  historyState.undo();
  stepShownState.lightStep(null);
  sent.length = 0;
  waits.ready();
  await settle();
  assert.deepEqual(sent, [['show', [id], null], ['light', [id], null]]);
  t.mock.timers.tick(5000);
  assert.equal(sent.length, 2, 'under the cover the outline keeps its time');
  waits.shown();
  t.mock.timers.tick(1600);
  assert.deepEqual(sent.at(-1), ['light', [], null]);
});

test('the block is shown clear of the line, by as much of the page as the line lies over', async (t) => {
  const { move } = await heroOpen();
  canvas(t);
  const real = { querySelector: document.querySelector, iframeEl: previewState.iframeEl, bridge: previewState.bridge };
  t.after(() => {
    document.querySelector = real.querySelector;
    previewState.iframeEl = real.iframeEl;
  });
  let foot = null;
  previewState.bridge = new Proxy({}, { get: (_, name) => (...args) => { if (name === 'sendShow') [, , foot] = args; } });
  document.querySelector = (selector) => (selector === '.status-lines .stand' ? { parentElement: { getBoundingClientRect: () => ({ top: 700 }) } } : null);
  // The page is drawn at half its size: 50 px of the window are 100 of the page's own.
  previewState.iframeEl = { getBoundingClientRect: () => ({ bottom: 750, height: 600 }), contentWindow: { innerHeight: 1200 } };
  move(31);
  historyState.undo();
  await settle();
  assert.equal(foot, 100);
});

test('the line\'s button takes back the change the line names, also where that changed nothing', async () => {
  const { move, x } = await heroOpen();
  for (const to of [31, 32, 32]) move(to);
  historyState.goSteps('back', 1);
  for (const words of ['Undone: Moved Hero [Redo]', 'Redone: Moved Hero [Undo]', 'Undone: Moved Hero [Redo]']) {
    assert.equal(said()[0].split(':')[0], words.split(':')[0]);
    assert.equal(x(), 32);
    pressLine();
  }
});

test('the line of an undo leaves as a saved draft is looked at', async (t) => {
  const { move } = await heroOpen();
  canvas(t);
  move(31);
  historyState.undo();
  assert.equal(said().length, 1);
  previewState.startLook({ part: 'hjem', name: 'Hjem', page: clone(PAGES.hjem) });
  t.after(() => previewState.endLook());
  assert.deepEqual(said(), []);
});

test('an undo whose page was left before it opened outlines nothing later', async (t) => {
  const { move } = await heroOpen();
  const sent = canvas(t);
  previewState.onceReady = () => {};
  move(31);
  historyState.undo();
  stepShownState.lightStep(null);
  assert.deepEqual(sent.at(-1), ['light', [], null]);
});
