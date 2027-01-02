/**
 * The points the owner keeps in the list of changes (editor/src/state/saved-points.svelte.js, lib/saved-points.js, lib/point-store.js): what a point holds,
 * going back to it as a change of its own, and how it lives through a publish and a reload. It runs on the real state, against a stand-in IndexedDB and publishing layer.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs';

const memory = new Map();
globalThis.localStorage = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: (k) => memory.delete(k), key: (i) => [...memory.keys()][i] ?? null, get length() { return memory.size; } };
globalThis.window = globalThis;
globalThis.innerWidth = 1600;
globalThis.innerHeight = 900;
globalThis.addEventListener ??= () => {};
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location ??= { search: '', origin: 'http://localhost', href: 'http://localhost/admin/' };
globalThis.navigator ??= { language: 'nb' };
globalThis.document ??= { documentElement: { dataset: {}, style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} } }, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

// A stand-in IndexedDB with the calls the history and the points make; `full` refuses what is written.
const records = new Map();
let full = false;
const answer = (value) => { const request = { result: value }; queueMicrotask(() => request.onsuccess?.()); return request; };
const objects = { get: (k) => answer(structuredClone(records.get(k))), getAllKeys: () => answer([...records.keys()]), put: (v, k) => { if (!full) records.set(k, structuredClone(v)); }, delete: (k) => records.delete(k) };
globalThis.indexedDB = { open: () => answer({ transaction: () => { const tx = { objectStore: () => objects }; setImmediate(() => (full ? tx.onabort : tx.oncomplete)?.()); return tx; } }) };

const { rowsWithPoints, nameTaken, freeName, POINT_LIMIT } = await import('../editor/src/lib/saved-points.js');
const { stepRows } = await import('../editor/src/lib/history-model.js');
const { publishState } = await import('../editor/src/state/publish.svelte.js');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { updaterState } = await import('../editor/src/state/updater.svelte.js');
const { collectionsState } = await import('../editor/src/state/collections.svelte.js');
const { templatesState } = await import('../editor/src/state/templates.svelte.js');
const { historyState } = await import('../editor/src/state/history.svelte.js');
const { savedPointsState } = await import('../editor/src/state/saved-points.svelte.js');
const { createDraftStore, flushDrafts } = await import('../editor/src/lib/draftStore.js');
const { liftSiteFile, liftPageFile } = await import('$engine/migrate.js');

const content = (path) => JSON.parse(readFileSync(new URL(`../template/content/${path}`, import.meta.url), 'utf8'));
const clone = (value) => JSON.parse(JSON.stringify(value));
const SITE = liftSiteFile(content('site.json'));
const [HOME, OTHER] = SITE.pages;
const fileOf = (entry) => ({ ...liftPageFile(content(entry.file.replace('content/', '')), SITE), title: `${entry.id} as published` });

updaterState.awaitPublishDeploy = () => {};
shellState.askConfirm = async () => true;
let said = [];
const setStatus = shellState.setStatus;
shellState.setStatus = (words, kind, act, ...rest) => { said.push({ words, kind, act }); return setStatus(words, kind, act, ...rest); };

/** Page files other than the template's, and whether the commit is refused. */
const served = new Map();
let refuse = false;
globalThis.fetch = async (url) => {
  const path = String(url);
  if (path === '/index.html') return new Response('<!doctype html><title>Site</title>');
  if (path.startsWith('/api/github/latest')) return Response.json({ head: updaterState.baseSha });
  if (path === '/api/github/redirects') throw new TypeError('the publishing layer cannot be reached');
  if (path === '/api/github/commit') return refuse ? Response.json({ error: 'down' }, { status: 502 }) : Response.json({ sha: 'h2' });
  if (path.startsWith('/api/github/media')) return Response.json({ files: [{ path: 'media/boat.png', size: 1 }] });
  for (const [file, data] of served) if (path.startsWith(`/${file}`)) return Response.json(data);
  const page = SITE.pages.find((entry) => path.startsWith(`/${entry.file}`));
  if (page) return Response.json(fileOf(page));
  return new Response('', { status: 404 });
};

/** The editor on the published site, the front page open, with nothing changed and no point kept. */
async function begin() {
  flushDrafts();
  memory.clear();
  records.clear();
  said = [];
  for (const { id } of savedPointsState.savedPoints) await savedPointsState.deletePoint(id);
  siteState.site = clone(SITE);
  siteState.siteStore = createDraftStore('urd-draft-site', () => siteState.site);
  siteState.linkSiteDraft();
  updaterState.baseSha = 'h1';
  pageState.pageId = HOME.id;
  const home = fileOf(HOME);
  pageState.store = createDraftStore(`urd-draft-${HOME.id}`, () => home);
  historyState.startAnew();
}
function retitle(title) {
  historyState.pushHistory('pages');
  siteState.siteDraft.site.title = title;
  siteState.siteStore.save();
  flushDrafts();
}
function write(title, key = 'edit:words') {
  historyState.pushHistory(key);
  pageState.store.data.title = title;
  pageState.store.save();
  flushDrafts();
}
/** A change to the page that is not open, as its settings write it. */
function writeOther(title) {
  historyState.pushHistory('other', { pages: [OTHER.id] });
  const page = JSON.parse(memory.get(`urd-draft-${OTHER.id}`) ?? 'null') ?? fileOf(OTHER);
  memory.set(`urd-draft-${OTHER.id}`, JSON.stringify({ ...page, title }));
}
const otherDraft = () => JSON.parse(memory.get(`urd-draft-${OTHER.id}`) ?? 'null')?.title ?? null;
const standing = () => [siteState.siteStore.data.site.title, pageState.store.data.title, otherDraft()];
const top = () => historyState.steps.undo[0];

test('a point stands over the change it was kept after, the newest first, and the line of a publish keeps its time among them', () => {
  const step = (made) => ({ key: 'pages', at: made, made });
  const point = (id, at, after) => ({ id, name: id, at, after });
  const told = (rows) => rows.map((row) => `${row.published ? `[${row.published}] ` : ''}${row.point?.name ?? row.id}`);
  const rows = (undo, redo, published) => stepRows({ undo: undo.map(step), redo: redo.map(step), published });

  assert.deepEqual(told(rowsWithPoints(rows([30, 20, 10], []), [point('a', 21, 20), point('b', 25, 20)], [10, 20, 30])), ['3', 'b', 'a', '2', '1', '0']);
  assert.deepEqual(told(rowsWithPoints(rows([20, 10], [30]), [point('a', 35, 20)], [10, 20, 30])), ['3', 'a', '2', '1', '0'], 'under a change that was undone as it was kept');
  assert.deepEqual(told(rowsWithPoints(rows([20, 10], []), [point('old', 5, 4), point('first', 6, 0)], [10, 20])), ['2', '1', 'first', 'old', '0'], 'whose change is gone');
  assert.deepEqual(told(rowsWithPoints(rows([20, 10], [], { at: 25, over: 2 }), [point('after', 26, 20), point('before', 22, 20)], [10, 20])), ['after', '[25] before', '2', '1', '0']);
  assert.deepEqual(told(rowsWithPoints([], [point('a', 1, 0), point('b', 2, 9)], [])), ['b', 'a'], 'with no changes left');
});

test('a name is taken whatever its case and spaces, and the one offered is always free', () => {
  const points = [{ id: '1', name: 'Before the theme' }, { id: '2', name: '1 January 12:47' }];
  assert.equal(nameTaken(points, '  before  the THEME'), true);
  assert.equal(nameTaken(points, 'Before the theme', '1'), false, 'its own');
  assert.equal(freeName(points, '1 January 12:47'), '1 January 12:47 (2)');
});

test('going back to a point puts every draft back as a change of its own, and undo takes that back', async () => {
  await begin();
  retitle('Kept');
  write('Kept page');
  writeOther('Kept other');
  const id = await savedPointsState.keepPoint(' Before the new theme ');
  assert.equal(savedPointsState.savedPoints[0].name, 'Before the new theme');
  retitle('Later');
  write('Later page');
  writeOther('Later other');
  await savedPointsState.goToPoint(id);
  assert.deepEqual(standing(), ['Kept', 'Kept page', 'Kept other']);
  assert.deepEqual([historyState.steps.undo.length, top().name], [7, { act: 'wentBack', of: 'point', name: 'Before the new theme' }], 'no change is lost');
  assert.equal(typeof said.at(-1).act.run, 'function', 'the line has «Undo»');
  historyState.undo();
  assert.deepEqual(standing(), ['Later', 'Later page', 'Later other']);
  historyState.redo();
  assert.deepEqual(standing(), ['Kept', 'Kept page', 'Kept other']);
  assert.deepEqual(top().name?.name, 'Before the new theme');
});

test('a page drafted after the point loses its draft, and going back where nothing has changed makes no change', async () => {
  await begin();
  const id = await savedPointsState.keepPoint('Start');
  await savedPointsState.goToPoint(id);
  assert.equal(historyState.steps.undo.length, 0);
  assert.equal(said.at(-1).kind, 'ok', 'and that is said');
  write('Later');
  writeOther('Later');
  await savedPointsState.goToPoint(id);
  assert.deepEqual(standing(), [SITE.site.title, fileOf(HOME).title, null]);
  assert.equal(historyState.steps.undo.length, 3);
});

test('typing on after a point is kept is a change of its own, so the point keeps its place', async () => {
  await begin();
  write('One');
  write('Two');
  assert.equal(historyState.steps.undo.length, 1, 'typing joins');
  await savedPointsState.keepPoint('Here');
  write('Three');
  assert.equal(historyState.steps.undo.length, 2);
});

test('a page published after the point comes back as it was before, the open one and another', async () => {
  await begin();
  const id = await savedPointsState.keepPoint('Before');
  write('New page');
  writeOther('New other');
  await publishState.publish();
  await savedPointsState.loadPoints();
  assert.equal(otherDraft(), null, 'it went');
  await savedPointsState.goToPoint(id);
  assert.deepEqual(standing(), [SITE.site.title, fileOf(HOME).title, fileOf(OTHER).title]);
});

test('a picture published after the point stands in it by its path, and its address is let go', async () => {
  await begin();
  const address = `data:image/png;base64,${'A'.repeat(4000)}`;
  historyState.pushHistory('edit:picture');
  pageState.store.data.sections[0].blocks.push({ id: 'blk-picture', type: 'image', version: 1, frames: { desktop: { x: 0, y: 0, w: 20, h: 4 } }, props: { src: address, alt: 'Båt' } });
  pageState.store.save();
  const id = await savedPointsState.keepPoint('With a picture');
  const kept = () => records.get(`point:${id}`);
  assert.deepEqual(Object.values(kept().pictures), [address], 'the record holds its own pictures');
  await publishState.publish();
  await savedPointsState.loadPoints();
  assert.deepEqual(kept().pictures, {});
  assert.match(kept().snap, /"src":"\/media\/[^"]+\.png"/);
});

const PICTURE = `data:image/png;base64,${'B'.repeat(4000)}`;
function addPicture(src) {
  historyState.pushHistory('edit:picture');
  pageState.store.data.sections[0].blocks.push({ id: 'blk-picture', type: 'image', version: 1, frames: { desktop: { x: 0, y: 0, w: 20, h: 4 } }, props: { src, alt: 'Boat' } });
  pageState.store.save();
  flushDrafts();
}
const pictureHere = () => pageState.store.data.sections[0].blocks.find((block) => block.id === 'blk-picture')?.props.src;

test('a point published as it stands has nothing to go back to, so «Undo» never takes another change', async () => {
  await begin();
  writeOther('Other');
  retitle('Real');
  const id = await savedPointsState.keepPoint('Here');
  await publishState.publish();
  const steps = historyState.steps.undo.length;
  await savedPointsState.goToPoint(id);
  assert.equal(historyState.steps.undo.length, steps);
  assert.deepEqual([said.at(-1).words, said.at(-1).act], ['points.same', null]);
  assert.equal(siteState.siteStore.data.site.title, 'Real');
});

test('«Undo last publish» gives the points the pages and the pictures it takes from the site', async () => {
  await begin();
  addPicture(PICTURE);
  write('Published');
  const before = await savedPointsState.keepPoint('Before the publish');
  await publishState.publish();
  const after = await savedPointsState.keepPoint('After the publish');
  const kept = [before, after].map((id) => records.get(`point:${id}`).snap);
  const other = await savedPointsState.beforeRevert('another commit');
  await other();
  assert.deepEqual([before, after].map((id) => records.get(`point:${id}`).snap), kept, 'a publish from another browser changes none');
  const undone = await savedPointsState.beforeRevert('h2');
  await undone();
  // The admin reloads on the site without the publish.
  for (let wave = 1; wave < 20; wave += 1) pageState.held.release(wave);
  const home = fileOf(HOME);
  pageState.store = createDraftStore(`urd-draft-${HOME.id}`, () => home);
  historyState.startAnew();
  for (const id of [before, after]) {
    assert.deepEqual(Object.values(records.get(`point:${id}`).pictures), [PICTURE]);
    write('Later');
    await savedPointsState.goToPoint(id);
    assert.deepEqual([pageState.store.data.title, pictureHere()], ['Published', PICTURE]);
  }
});

test('going back while moved files wait for a publish follows them, also on a page the point has no draft of', async () => {
  await begin();
  const src = '/media/boat.png';
  const page = fileOf(HOME);
  page.sections[0].blocks.push({ id: 'blk-picture', type: 'image', version: 1, frames: { desktop: { x: 0, y: 0, w: 20, h: 4 } }, props: { src, alt: 'Boat' } });
  served.set(HOME.file, page);
  pageState.store = createDraftStore(`urd-draft-${HOME.id}`, () => page);
  const id = await savedPointsState.keepPoint('Old paths');
  refuse = true;
  try {
    historyState.updateDirty();
    collectionsState.collectionsReady = templatesState.templatesReady = true;
    await publishState.tidyMedia();
    collectionsState.collectionsReady = templatesState.templatesReady = false;
    assert.equal(publishState.pendingMoves.length, 1, 'the moves wait');
    assert.equal(pictureHere(), '/media/images/boat.png');
    retitle('Later');
    await savedPointsState.goToPoint(id);
    assert.deepEqual([siteState.siteStore.data.site.title, pictureHere()], [SITE.site.title, '/media/images/boat.png']);
    // One kept meanwhile is right also once the moves are let go with the drafts.
    retitle('Kept meanwhile');
    const meanwhile = await savedPointsState.keepPoint('While they wait');
    publishState.discard();
    await savedPointsState.goToPoint(meanwhile);
    assert.deepEqual([siteState.siteStore.data.site.title, pictureHere()], ['Kept meanwhile', src]);
  } finally {
    refuse = false;
    served.clear();
    publishState.discard();
  }
});

test('what a publish writes in a point stays where the browser cannot keep it, and the owner is told', async () => {
  await begin();
  const id = await savedPointsState.keepPoint('Before');
  writeOther('New other');
  full = true;
  await publishState.publish();
  await savedPointsState.renamePoint(id, 'Renamed');
  full = false;
  await savedPointsState.loadPoints();
  assert.equal(said.some(({ kind, words }) => kind === 'error' && words === 'points.notKept'), true);
  assert.equal(savedPointsState.savedPoints[0].name, 'Renamed');
  await savedPointsState.goToPoint(id);
  assert.equal(otherDraft(), fileOf(OTHER).title);
});

test('a point the browser cannot write keeps its picture, though the table lets go of it meanwhile', async () => {
  await begin();
  addPicture(PICTURE);
  const id = await savedPointsState.keepPoint('With a picture');
  await publishState.publish();
  const undone = await savedPointsState.beforeRevert('h2');
  full = true;
  const done = undone();
  // The history's own keep, which comes while the point is being written.
  const timer = setInterval(() => historyState.media.keepOnly(new Set(savedPointsState.pointPictures())), 0);
  await done;
  clearInterval(timer);
  full = false;
  const [token] = historyState.media.tokensIn(savedPointsState.savedPoints.find((point) => point.id === id).snap);
  assert.equal(historyState.media.get(token), PICTURE);
});

test('the points are there after a reload, also where the changes are not', async () => {
  await begin();
  retitle('Kept');
  const id = await savedPointsState.keepPoint('Kept');
  retitle('Later');
  historyState.startAnew();
  await savedPointsState.loadPoints();
  assert.deepEqual(savedPointsState.savedPoints.map((point) => point.name), ['Kept']);
  await savedPointsState.goToPoint(id);
  assert.equal(siteState.siteStore.data.site.title, 'Kept');
});

test('ten points are kept and no more, each under a name of its own, and one deleted in another tab stays away', async () => {
  await begin();
  for (let n = 1; n <= POINT_LIMIT; n += 1) await savedPointsState.keepPoint(`Point ${n}`);
  assert.equal(savedPointsState.pointsFull, true);
  assert.equal(await savedPointsState.keepPoint('One more'), null);
  const [first, second, third] = savedPointsState.savedPoints;
  assert.equal(await savedPointsState.renamePoint(first.id, 'point 2'), false);
  assert.equal(await savedPointsState.renamePoint(first.id, 'The first'), true);
  assert.equal(records.get(`point:${first.id}`).name, 'The first');
  await savedPointsState.deletePoint(second.id);
  assert.equal(await savedPointsState.keepPoint('Point 3'), null, 'a name that is taken');
  records.delete(`point:${third.id}`);
  await savedPointsState.renamePoint(third.id, 'Back again');
  assert.equal(records.has(`point:${third.id}`), false);
  assert.equal(savedPointsState.savedPoints.length, POINT_LIMIT - 2);
});

test('a point the browser cannot keep stands until the admin is closed, and the owner is told', async () => {
  await begin();
  full = true;
  retitle('Kept');
  const id = await savedPointsState.keepPoint('Here only');
  full = false;
  assert.equal(said.at(-1).kind, 'error');
  await savedPointsState.loadPoints();
  retitle('Later');
  await savedPointsState.goToPoint(id);
  assert.equal(siteState.siteStore.data.site.title, 'Kept');
});

test('a name is kept by Enter or a press elsewhere, without a button of its own, and the cross is part of the field', () => {
  const field = readFileSync(new URL('../editor/src/shell/PointName.svelte', import.meta.url), 'utf8');
  assert.doesNotMatch(field, /ui\.save/);
  assert.match(field, /<form [^>]*onsubmit=\{keep\} onfocusout=\{away\} onmousedown=\{stay\}>/);
  assert.match(field, /event\.currentTarget\.contains\(event\.relatedTarget\)/);
  assert.match(field, /if \(pressing\) window\.addEventListener\('mouseup', end,/, 'the rows stand still until the press is done');
});
