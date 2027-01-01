/**
 * The line of the last publish in the list of changes (editor/src/state/history.svelte.js): where a publish of everything puts it, and how it follows the changes around it.
 * The publish runs in node against a stand-in publishing layer, as in tests/publish.test.mjs.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs';

const memory = new Map();
globalThis.localStorage = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: (k) => memory.delete(k) };
globalThis.window = globalThis;
globalThis.innerWidth = 1600;
globalThis.innerHeight = 900;
globalThis.addEventListener ??= () => {};
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location ??= { search: '', origin: 'http://localhost', href: 'http://localhost/admin/' };
globalThis.navigator ??= { language: 'nb' };
globalThis.document ??= { documentElement: { dataset: {}, style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} } }, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

const { publishState } = await import('../editor/src/state/publish.svelte.js');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { updaterState } = await import('../editor/src/state/updater.svelte.js');
const { redirectsState } = await import('../editor/src/state/redirects.svelte.js');
const { historyState } = await import('../editor/src/state/history.svelte.js');
const { createDraftStore, flushDrafts } = await import('../editor/src/lib/draftStore.js');
const { HISTORY_LIMIT } = await import('../editor/src/lib/history-model.js');
const { liftSiteFile, liftPageFile } = await import('$engine/migrate.js');

const content = (path) => JSON.parse(readFileSync(new URL(`../template/content/${path}`, import.meta.url), 'utf8'));
const clone = (value) => JSON.parse(JSON.stringify(value));
const SITE = liftSiteFile(content('site.json'));

// The wait for the deploy polls the site for minutes; a test has seen the commit by then.
updaterState.awaitPublishDeploy = () => {};
/** The question before a publish where a test expects none. */
const unasked = async ({ sections = [] }) => assert.fail(`publishing asked: ${sections.map((s) => s.heading).join(', ')}`);
shellState.askConfirm = unasked;

/** The stand-in publishing layer, which answers a commit with `commit`; `seen.body` is the last commit sent. */
function layer({ commit = 200 } = {}) {
  const seen = { body: null, file: (path) => seen.body?.files.find((f) => f.path === path) };
  globalThis.fetch = async (url, init = {}) => {
    const path = String(url);
    if (path === '/index.html') return new Response('<!doctype html><title>Site</title>');
    if (path.startsWith('/api/github/latest')) return Response.json({ head: updaterState.baseSha });
    if (path === '/api/github/redirects') throw new TypeError('the publishing layer cannot be reached');
    if (path === '/api/github/commit') {
      seen.body = JSON.parse(init.body);
      return Response.json(commit === 200 ? { sha: 'h2' } : { code: 'headMoved' }, { status: commit });
    }
    return new Response('', { status: 404 });
  };
  return seen;
}

/** The site's own title changed as a step, as the Site panel does it. */
function retitle(title, key = 'pages') {
  historyState.pushHistory(key);
  siteState.siteDraft.site.title = title;
  siteState.siteStore.save();
  flushDrafts();
  historyState.updateDirty();
}
/** The editor on the published site, the front page open and the list of changes empty. */
function listing() {
  flushDrafts();
  memory.clear();
  siteState.site = clone(SITE);
  siteState.siteStore = createDraftStore('urd-draft-site', () => siteState.site);
  siteState.linkSiteDraft();
  updaterState.baseSha = 'h1';
  const home = SITE.pages[0];
  const page = liftPageFile(content(home.file.replace('content/', '')), SITE);
  pageState.pageId = home.id;
  pageState.store = createDraftStore(`urd-draft-${home.id}`, () => page);
  historyState.startAnew();
}
/** The list as it stands: how many changes lie under the line of the last publish, null for no line. */
const lineOver = () => historyState.steps.published?.over ?? null;

test('a publish of everything that leaves the redirects behind gives no line', async () => {
  listing();
  layer();
  await redirectsState.initRedirects();
  assert.equal(redirectsState.hostFileKnown, false);
  retitle('One');
  redirectsState.redirectsStore.replace({ version: 1, rules: [{ from: '/a', to: '/b' }] });
  redirectsState.redirectsStore.saveNow();
  shellState.askConfirm = async () => true;
  const seen = layer();
  await publishState.publish();
  assert.ok(seen.body && !seen.file('content/redirects.json'), 'the rest went, the redirects waited');
  assert.equal(lineOver(), null);
  redirectsState.redirectsStore.reset();
  shellState.askConfirm = unasked;
});

test('a publish of everything stands as a line over the changes that went, and one of some parts moves no line', async () => {
  listing();
  layer();
  retitle('One');
  retitle('Two');
  assert.equal(lineOver(), null);
  await publishState.publish();
  assert.equal(lineOver(), 2);
  retitle('Three');
  assert.equal(lineOver(), 2, 'the change after it is a draft');

  const at = historyState.steps.published.at;
  await publishState.publish({ parts: new Set(['site']) });
  assert.deepEqual(historyState.steps.published, { at, over: 2 }, 'a publish of some parts');
  retitle('Four');
  layer({ commit: 409 });
  await publishState.publish();
  assert.deepEqual(historyState.steps.published, { at, over: 2 }, 'a publish that did not go through');
  layer();
  await publishState.publish();
  assert.equal(lineOver(), 4, 'the next one of everything');
});

test('a change made while the publish is on its way stands over its line, and typing on after a publish is a change of its own', async () => {
  listing();
  retitle('One', 'edit:site-title');
  layer();
  const send = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url) === '/api/github/commit') retitle('One more', 'edit:site-title');
    return send(url, init);
  };
  await publishState.publish();
  assert.equal(historyState.steps.undo.length, 2);
  assert.equal(lineOver(), 1);
  retitle('One more word', 'edit:site-title');
  assert.equal(historyState.steps.undo.length, 2, 'and what follows joins it as before');
});

test('the line of a publish follows the changes undone, set aside and dropped off', async () => {
  listing();
  layer();
  for (const title of ['One', 'Two', 'Three']) retitle(title);
  historyState.undo();
  await publishState.publish();
  assert.equal(lineOver(), 2, 'what was undone did not go out');
  historyState.redo();
  await publishState.publish();
  assert.equal(lineOver(), 3);
  historyState.undo();
  assert.equal(lineOver(), 3, 'an undo leaves it over the change that went');

  // A change that changes nothing gives way at the next undo, and the change it set aside comes back with the line over it.
  historyState.pushHistory('pages');
  assert.equal(lineOver(), 2, 'the change it stood over was set aside');
  historyState.undo();
  assert.equal(historyState.steps.redo.length, 2);
  assert.equal(lineOver(), 3);
  // The same where the next change finds it, here one that changes nothing either.
  historyState.redo();
  historyState.pushHistory('pages');
  historyState.pushHistory('pages');
  historyState.undo();
  assert.equal(lineOver(), 3);
  historyState.redo();
  retitle('Another');
  assert.deepEqual([historyState.steps.undo.length, historyState.steps.redo.length, lineOver()], [3, 0, 2]);

  for (let i = 0; i < HISTORY_LIMIT - 1; i += 1) retitle(`Title ${i}`);
  assert.equal(historyState.steps.undo.length, HISTORY_LIMIT);
  assert.equal(lineOver(), 0, 'the list begins at the publish');
  retitle('And one');
  assert.equal(lineOver(), null, 'and then after it');
});

test('the line of a publish is taken up again with the changes kept over a reload', async () => {
  // A stand-in IndexedDB with the calls the kept history makes (lib/history-store.js).
  const records = new Map();
  const answer = (value) => { const request = { result: value }; queueMicrotask(() => request.onsuccess?.()); return request; };
  const store = { get: (k) => answer(records.get(k)), getAllKeys: () => answer([...records.keys()]), put: (v, k) => records.set(k, structuredClone(v)), delete: (k) => records.delete(k) };
  const db = { transaction: () => { const tx = { objectStore: () => store }; setImmediate(() => tx.oncomplete?.()); return tx; } };
  globalThis.indexedDB = { open: () => answer(db) };
  listing();
  layer();
  await historyState.loadKept();
  retitle('One');
  await publishState.publish();
  retitle('Two');
  const before = historyState.steps.published;
  await new Promise((resolve) => setTimeout(resolve, 250));
  // The next session begins with an empty list and takes up what was kept.
  historyState.startAnew();
  assert.equal(lineOver(), null);
  await historyState.loadKept();
  assert.equal(historyState.steps.undo.length, 2);
  assert.deepEqual(historyState.steps.published, before);
  assert.equal(lineOver(), 1);
});

/** Publishes everything with `meanwhile` run as the commit is on its way, which is answered with `commit`. */
async function publishDuring(meanwhile, commit = 200) {
  layer({ commit });
  const send = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url) === '/api/github/commit') meanwhile();
    return send(url, init);
  };
  await publishState.publish();
}
/** A step that changes nothing. */
const empty = () => historyState.pushHistory('pages');

test('the line stands right where the newest change turns out to have changed nothing while the publish is on its way', async () => {
  listing();
  retitle('One');
  retitle('Two');
  empty();
  await publishDuring(() => historyState.undo());
  assert.equal(lineOver(), 2, 'an undo passes it');

  listing();
  retitle('One');
  await publishDuring(() => {});
  retitle('Two');
  empty();
  await publishDuring(() => retitle('Three'));
  assert.equal(lineOver(), 2, 'the next change takes its place');

  listing();
  retitle('One');
  await publishDuring(() => {}, 409);
  retitle('Two');
  retitle('Three');
  empty();
  await publishDuring(() => retitle('Four'));
  assert.equal(lineOver(), 3, 'after a publish that did not go through');

  listing();
  for (const title of ['One', 'Two', 'Three']) retitle(title);
  await publishDuring(() => { historyState.undo(); empty(); });
  assert.equal(lineOver(), 2);
  historyState.undo();
  assert.deepEqual([historyState.steps.redo.length, lineOver()], [2, 3], 'the change set aside comes back with the line over it');
});

test('a press in the list over a change that changed nothing brings back what it set aside, and the line over it', async () => {
  for (const back of [1, 2]) {
    listing();
    for (const title of ['One', 'Two', 'Three']) retitle(title);
    await publishDuring(() => {});
    historyState.undo();
    empty();
    assert.deepEqual([historyState.steps.redo.length, lineOver()], [0, 2]);
    historyState.goSteps('back', back);
    assert.deepEqual([historyState.steps.undo.length, historyState.steps.redo.length, lineOver()], [3 - back, back, 3]);
  }
});

test('a change that changes nothing in a full list leaves the line over the change it stood over', async () => {
  listing();
  for (let i = 0; i < HISTORY_LIMIT; i += 1) retitle(`Title ${i}`);
  await publishDuring(() => {});
  assert.equal(lineOver(), HISTORY_LIMIT);
  empty();
  historyState.undo();
  assert.deepEqual([historyState.steps.undo.length, historyState.steps.redo.length, lineOver()], [HISTORY_LIMIT - 2, 1, HISTORY_LIMIT - 1], 'the oldest dropped off, the empty one is gone');
});

test('typing on joins the same change where the publish did not go through', async () => {
  listing();
  retitle('One', 'edit:site-title');
  await publishDuring(() => {}, 409);
  retitle('One more', 'edit:site-title');
  assert.equal(historyState.steps.undo.length, 1);
  await publishDuring(() => {});
  retitle('One more word', 'edit:site-title');
  assert.equal(historyState.steps.undo.length, 2, 'and not once it has');
});

test('a page whose stored draft cannot be read stays behind and gives no line; one marked not live with nothing waiting does not stop it', async () => {
  const page = SITE.pages[1];
  listing();
  memory.set(`urd-draft-${page.id}`, '{broken');
  retitle('One');
  await publishDuring(() => {});
  assert.ok(historyState.unpublished.some((part) => part.id === page.id));
  assert.equal(lineOver(), null);

  listing();
  const entry = { ...page, id: 'pg-x', slug: 'x', file: 'content/pages/x.json', hidden: true };
  siteState.site.pages.push(entry);
  siteState.siteStore = createDraftStore('urd-draft-site', () => siteState.site);
  siteState.linkSiteDraft();
  memory.set('urd-not-live', JSON.stringify(['pg-x']));
  retitle('One');
  await publishDuring(() => {});
  assert.ok(memory.get('urd-not-live').includes('pg-x'), 'its mark stands');
  assert.equal(lineOver(), 1);
});

test('a revert takes the line away', async () => {
  listing();
  retitle('One');
  await publishDuring(() => {});
  assert.equal(lineOver(), 1);
  historyState.dropPublishedLine();
  assert.equal(lineOver(), null);
  const panel = readFileSync(new URL('../editor/src/panels/HistoryPanel.svelte', import.meta.url), 'utf8');
  const through = panel.slice(panel.indexOf('if (res.ok) {'), panel.indexOf('} else if (res.status === 409)'));
  assert.ok(through.includes('ed.dropPublishedLine();'), 'once the revert went through');
});
