/**
 * A change made while a publish is on its way (editor/src/state/publish.svelte.js): it is not in what was sent, so it still waits once the publish is in, and goes out with the next one.
 * The publish runs in node against a stand-in publishing layer, as in tests/publish.test.mjs; `meanwhile` is what the owner does before the commit is answered.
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

const { publishState } = await import('../editor/src/state/publish.svelte.js');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { updaterState } = await import('../editor/src/state/updater.svelte.js');
const { pluginsState } = await import('../editor/src/state/plugins.svelte.js');
const { redirectsState } = await import('../editor/src/state/redirects.svelte.js');
const { collectionsState } = await import('../editor/src/state/collections.svelte.js');
const { templatesState } = await import('../editor/src/state/templates.svelte.js');
const { previewState } = await import('../editor/src/state/preview.svelte.js');
const { historyState } = await import('../editor/src/state/history.svelte.js');
const { createDraftStore, flushDrafts } = await import('../editor/src/lib/draftStore.js');
const { partName } = await import('../editor/src/lib/saved-model.js');
const { liftSiteFile, liftPageFile } = await import('$engine/migrate.js');
const { ta } = await import('$engine/i18n.js');

const content = (path) => JSON.parse(readFileSync(new URL(`../template/content/${path}`, import.meta.url), 'utf8'));
const clone = (value) => JSON.parse(JSON.stringify(value));
const SITE = liftSiteFile(content('site.json'));
const PICTURE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAwS2OUAAAAABJRU5ErkJggg==';
const OTHER_PICTURE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

// The wait for the deploy polls the site for minutes; the committed files stay held, as they do until it is done.
updaterState.awaitPublishDeploy = () => {};
// A page not yet looked at in the phone view is asked about, and goes anyway; no other question is expected.
shellState.askConfirm = async ({ sections = [] }) => {
  const others = sections.map((s) => s.heading).filter((heading) => heading !== ta('confirm.phone.title'));
  assert.deepEqual(others, [], 'publishing asked');
  return true;
};

/** A small page with a text of its own, and a picture where one is given. */
const pageOf = (id, words, picture) => liftPageFile({
  schemaVersion: 8,
  meta: { id, title: id },
  sections: [{
    id: `sec-${id}`, version: 1, preset: 'blank', size: { minHeight: '40vh' }, grid: null, background: { version: 1, layers: [] },
    blocks: [
      { id: `t-${id}`, type: 'text', version: 1, props: { text: `<p>${words}</p>` }, frames: { desktop: { x: 0, y: 0, w: 20, h: 4 } } },
      ...(picture ? [{ id: `i-${id}`, type: 'image', version: 1, props: { src: picture, alt: 'a cake' }, frames: { desktop: { x: 0, y: 5, w: 20, h: 4 } } }] : []),
    ],
  }],
}, SITE);
const PAGES = ['a', 'b', 'c'].map((id) => ({ id, title: id, path: id === 'a' ? '/' : `/${id}`, file: `content/pages/${id}.json` }));

/** What the site serves, by path, and the commits sent. */
let served = {};
let commits = [];
/** What a path's answer waits for, by path. */
let late = {};
/** What the owner does between the press and the commit's answer. */
let meanwhile = null;
globalThis.fetch = async (url, init = {}) => {
  const path = String(url);
  if (path === '/index.html') return new Response('<!doctype html><title>Site</title>');
  if (path.startsWith('/api/github/latest')) return Response.json({ head: updaterState.baseSha });
  if (path in late) await late[path];
  if (path === '/api/github/commit') {
    commits.push(JSON.parse(init.body));
    const act = meanwhile;
    meanwhile = null;
    await act?.();
    return Response.json({ sha: `h${commits.length + 1}` });
  }
  return served[path] ? Response.json(served[path]) : new Response('', { status: 404 });
};
const sent = (path) => commits.at(-1)?.files.find((f) => f.path === path);
const sentDoc = (path) => JSON.parse(sent(path).content);
const words = (page) => page.sections[0].blocks[0].props.text;

/** The editor on a site of three pages, the first one open and nothing waiting. */
async function editing({ pages = PAGES } = {}) {
  flushDrafts();
  memory.clear();
  pageState.held.release(1e9);
  for (let wave = pageState.held.hold([]); wave > 0; wave -= 1) pageState.held.release(wave);
  pageState.pendingPublished.clear();
  commits = [];
  meanwhile = null;
  late = {};
  served = Object.fromEntries(PAGES.map((p) => [`/${p.file}`, pageOf(p.id, 'published')]));
  siteState.site = { ...clone(SITE), pages: clone(PAGES) };
  siteState.siteStore = createDraftStore('urd-draft-site', () => siteState.site);
  siteState.linkSiteDraft();
  siteState.siteDraft.pages = clone(pages);
  siteState.siteStore.saveNow();
  collectionsState.collectionsIndexStore = null;
  collectionsState.collectionStores = {};
  collectionsState.publishedCollections = {};
  collectionsState.collectionIds = [];
  templatesState.templatesIndexStore = null;
  templatesState.templateStores = {};
  templatesState.publishedTemplates = {};
  templatesState.templateIds = [];
  pluginsState.pluginsStore = null;
  updaterState.baseSha = 'h1';
  await pageState.selectPage('a');
  historyState.startAnew();
}

/** The open page's text typed anew, as a step. */
function type(text, key = 'edit:text') {
  historyState.pushHistory(key);
  pageState.store.data.sections[0].blocks[0].props.text = `<p>${text}</p>`;
  pageState.store.save();
  historyState.updateDirty();
}
const waiting = () => historyState.unpublished.map(partName);

test('a word changed on the open page after the press still waits, and goes out with the next publish, which then leaves nothing', async () => {
  await editing();
  type('one');
  meanwhile = () => type('two');
  assert.equal(await publishState.publish(), true);
  assert.equal(words(sentDoc('content/pages/a.json')), '<p>one</p>');
  assert.deepEqual(waiting(), ['page-a']);
  assert.equal(words(pageState.store.data), '<p>two</p>');
  assert.equal(words(pageState.store.published()), '<p>one</p>', 'against what went live');
  flushDrafts();
  assert.equal(words(JSON.parse(memory.get('urd-draft-a'))), '<p>two</p>', 'and stored, so a reload has it');

  assert.equal(await publishState.publish(), true);
  assert.equal(words(sentDoc('content/pages/a.json')), '<p>two</p>');
  assert.deepEqual(waiting(), []);
  assert.equal(memory.has('urd-draft-a'), false);
});

test('the change is listed under the page that waits, though it was made before the publish was in', async () => {
  await editing();
  type('one');
  await new Promise((done) => setTimeout(done, 5));
  let at = 0;
  meanwhile = async () => {
    type('two');
    at = historyState.steps.undo[0].at;
    await new Promise((done) => setTimeout(done, 5));
  };
  await publishState.publish();
  assert.ok(historyState.publishedAtOf('page-a') <= at);
});

test('the change waits also where another page was opened before the publish was in, and where that page is still opening', async () => {
  for (const opened of [true, false]) {
    await editing();
    memory.set('urd-draft-b', JSON.stringify(pageOf('b', 'b one')));
    type('one');
    let opening;
    meanwhile = async () => {
      type('two');
      // The page is still on its way from the server as the publish lands.
      if (!opened) late['/content/pages/b.json'] = new Promise((done) => setTimeout(done, 40));
      opening = pageState.selectPage('b');
      if (opened) await opening;
    };
    await publishState.publish();
    await opening;
    assert.deepEqual(waiting(), ['page-a'], opened ? 'opened' : 'opening');
    assert.equal(words(JSON.parse(memory.get('urd-draft-a'))), '<p>two</p>');
    assert.equal(words(pageState.store.data), '<p>b one</p>', 'the page opened is its own, as it went');
    assert.equal(memory.has('urd-draft-b'), false);

    await pageState.selectPage('a');
    assert.equal(words(pageState.store.data), '<p>two</p>');
    assert.equal(words(pageState.store.published()), '<p>one</p>');
    await publishState.publish();
    assert.equal(words(sentDoc('content/pages/a.json')), '<p>two</p>');
    assert.deepEqual(waiting(), []);
  }
});

test('a change taken back to what was published before is a change from what went, on the open page and on one left', async () => {
  for (const leave of [false, true]) {
    await editing();
    type('one');
    meanwhile = async () => {
      type('published');
      if (leave) await pageState.selectPage('b');
    };
    await publishState.publish();
    assert.deepEqual(waiting(), ['page-a'], leave ? 'left' : 'open');
    if (leave) await pageState.selectPage('a');
    assert.equal(words(pageState.store.data), '<p>published</p>');
    await publishState.publish();
    assert.equal(words(sentDoc('content/pages/a.json')), '<p>published</p>');
    assert.deepEqual(waiting(), []);
  }
});

test('a picture put in meanwhile keeps its data until its own file goes out, while one that went stands by its path', async () => {
  await editing();
  pageState.store.replace(pageOf('a', 'one', PICTURE));
  pageState.store.saveNow();
  meanwhile = () => {
    const block = clone(pageState.store.data.sections[0].blocks[1]);
    pageState.store.data.sections[0].blocks.push({ ...block, id: 'i-new', props: { src: OTHER_PICTURE, alt: 'a pie' } });
    pageState.store.save();
  };
  await publishState.publish();
  const [, first, second] = pageState.store.data.sections[0].blocks;
  assert.ok(sent(first.props.src.slice(1)), 'the first one stands by a path that went');
  assert.equal(second.props.src, OTHER_PICTURE);
  assert.deepEqual(waiting(), ['page-a']);
  await publishState.publish();
  const src = pageState.store.data.sections[0].blocks[2].props.src;
  assert.ok(sent(src.slice(1)), 'the second goes with the next');
  assert.equal(sent(first.props.src.slice(1)), undefined, 'and the first is not sent again');
  assert.deepEqual(waiting(), []);
});

test('an undo past a publish that sent pictures leaves only the part that step changed in waiting, and a redo the same', async () => {
  await editing();
  const plainTitle = collectionsState.plainTitle;
  collectionsState.plainTitle = (title) => title;
  const cakes = { schemaVersion: 1, id: 'cakes', name: 'Cakes', kind: 'custom', entries: [{ id: 'e1', title: 'Apple', text: '' }] };
  const hero = { schemaVersion: 1, mal: { name: 'Hero', kind: 'blocks' }, blocks: [{ id: 'h1', type: 'image', props: { src: '', alt: 'hero' } }] };
  collectionsState.collectionIds = ['cakes'];
  collectionsState.publishedCollections = { cakes: clone(cakes) };
  collectionsState.collectionsIndexStore = createDraftStore('urd-draft-collections:index', () => ({ version: 1, samlinger: ['cakes'] }));
  collectionsState.collectionStores = { cakes: createDraftStore('urd-draft-collection-cakes', () => cakes) };
  templatesState.templateIds = ['hero'];
  templatesState.publishedTemplates = { hero: clone(hero) };
  templatesState.templatesIndexStore = createDraftStore('urd-draft-templates', () => ({ version: 1, maler: ['hero'] }));
  templatesState.templateStores = { hero: createDraftStore('urd-draft-template-hero', () => hero) };
  const ready = [collectionsState.collectionsReady, templatesState.templatesReady];
  collectionsState.collectionsReady = templatesState.templatesReady = true;
  // Long enough to be kept apart as a token, and short enough to stand in the step as it is.
  const long = `data:image/png;base64,${'iVBORw0K'.repeat(400)}`;

  const left = () => { flushDrafts(); return waiting(); };

  historyState.pushHistory('site-icon');
  siteState.siteDraft.site.icon = PICTURE;
  siteState.siteStore.save();
  collectionsState.collectionStores.cakes.data.entries[0].image = long;
  collectionsState.collectionStores.cakes.save();
  templatesState.templateStores.hero.data.blocks[0].props.src = OTHER_PICTURE;
  templatesState.templateStores.hero.save();
  const picture = clone(pageOf('a', '', long).sections[0].blocks[1]);
  pageState.store.data.sections[0].blocks.push(picture);
  type('before');
  type('last before', 'edit:more');
  await publishState.publish();
  assert.deepEqual(left(), []);
  type('after', 'edit:after');

  await historyState.undo();
  assert.deepEqual(left(), [], 'back at what was published');
  await historyState.undo();
  assert.equal(words(pageState.store.data), '<p>before</p>');
  assert.deepEqual(left(), ['page-a'], 'past the publish');
  assert.match(pageState.store.data.sections[0].blocks[1].props.src, /^\/media\//);
  await historyState.redo();
  assert.deepEqual(left(), []);
  await historyState.redo();
  assert.deepEqual(left(), ['page-a']);

  [collectionsState.collectionsReady, templatesState.templatesReady] = ready;
  collectionsState.plainTitle = plainTitle;
});

test('a height measured while the publish is on its way is no change', async () => {
  await editing();
  type('one');
  meanwhile = () => {
    const measure = (page) => { page.sections[0].blocks[0].frames.desktop.h = 9; };
    pageState.store.amendBaseline(measure);
    measure(pageState.store.data);
  };
  await publishState.publish();
  assert.deepEqual(waiting(), []);
  assert.equal(pageState.store.data.sections[0].blocks[0].frames.desktop.h, 9);
});

test('a new page changed while its publish is on its way waits, open or left, and one not changed does not', async () => {
  const fresh = { id: 'new', title: 'new', path: '/new', file: 'content/pages/new.json' };
  for (const way of ['open', 'left', 'unchanged']) {
    await editing({ pages: [...PAGES, fresh] });
    await pageState.selectPage('new');
    pageState.store.replace(pageOf('new', 'one'));
    pageState.store.save();
    meanwhile = async () => {
      if (way !== 'unchanged') type('two');
      if (way === 'left') await pageState.selectPage('a');
    };
    await publishState.publish();
    assert.deepEqual(waiting(), way === 'unchanged' ? [] : ['page-new'], way);
    assert.equal(words(JSON.parse(pageState.pendingSentText('new'))), '<p>one</p>', 'held against what went');
    if (way === 'unchanged') continue;
    await publishState.publish();
    assert.equal(words(sentDoc(fresh.file)), '<p>two</p>');
    assert.deepEqual(waiting(), []);
  }
});

test('a new page that went blank is no change by being opened meanwhile', async () => {
  await editing({ pages: [...PAGES, { id: 'new', title: 'new', path: '/new', file: 'content/pages/new.json' }] });
  const drawn = [];
  const bridge = previewState.bridge;
  previewState.bridge = new Proxy({}, { get: (_, name) => (...args) => { if (name === 'sendPage') drawn.push(clone(args)); } });
  meanwhile = () => pageState.selectPage('new');
  try {
    await publishState.publish();
  } finally {
    previewState.bridge = bridge;
  }
  assert.deepEqual(waiting(), []);
  assert.deepEqual(clone(pageState.store.data), sentDoc('content/pages/new.json'));
  assert.deepEqual(drawn.at(-1), ['new', sentDoc('content/pages/new.json')], 'the canvas has the sections the store has');
});

/** Takes a page off the site as «Delete page» does, the front page opened where it stood open. */
function removePage(id) {
  historyState.pushHistory('pages');
  siteState.siteDraft.pages = siteState.siteDraft.pages.filter((p) => p.id !== id);
  siteState.siteStore.save();
  if (pageState.pageId === id) void pageState.selectPage('a');
}

test('a page whose deletion is undone goes out again with its content, undone while the publish is on its way or after it', async () => {
  for (const when of ['meanwhile', 'meanwhile, and opened', 'meanwhile, opened and left', 'after', 'after, changed', 'after, opened and left', 'after it is served']) {
    await editing();
    // A change not published goes with the page, and comes back with it.
    if (when === 'after, changed') memory.set('urd-draft-b', JSON.stringify(pageOf('b', 'changed')));
    removePage('b');
    const undo = async () => {
      historyState.undo();
      await pageState.pageLoading;
      flushDrafts();
      if (when.includes('opened')) await pageState.selectPage('b');
    };
    if (when.startsWith('meanwhile')) meanwhile = undo;
    await publishState.publish();
    assert.equal(sent('content/pages/b.json')?.delete, true, when);
    if (when.startsWith('after')) assert.equal(memory.has('urd-draft-b'), false, 'what is kept of it is no draft, so a reload has nothing waiting');
    if (when === 'after it is served') {
      delete served['/content/pages/b.json'];
      for (let wave = pageState.held.hold([]); wave > 0; wave -= 1) pageState.held.release(wave);
    }
    if (when.startsWith('after')) await undo();
    if (when.includes('opened')) pageState.store.saveNow();
    if (when.endsWith('left')) await pageState.selectPage('a');
    assert.deepEqual(waiting().sort(), ['page-b', 'site'], when);
    await publishState.publish();
    assert.equal(words(sentDoc('content/pages/b.json')), when === 'after, changed' ? '<p>changed</p>' : '<p>published</p>', when);
    assert.deepEqual(waiting(), [], when);
    assert.ok(memory.has('urd-removed-b'));
    historyState.startAnew();
    assert.equal(memory.has('urd-removed-b'), false, 'let go of with the steps');
  }
});

test('a published deletion undone and redone leaves nothing waiting, and undone again it brings the page back', async () => {
  await editing();
  removePage('b');
  await publishState.publish();
  // Another tab of the admin that opens lets go of what is stored.
  memory.delete('urd-removed-b');
  const back = () => JSON.parse(memory.get('urd-draft-b') ?? 'null');
  historyState.undo();
  await pageState.pageLoading;
  assert.equal(words(back()), '<p>published</p>');
  historyState.redo();
  await pageState.pageLoading;
  flushDrafts();
  historyState.updateDirty();
  assert.equal(siteState.siteDraft.pages.some((p) => p.id === 'b'), false);
  assert.equal(back(), null, 'so a reload has nothing waiting');
  assert.deepEqual(waiting(), []);
  historyState.undo();
  await pageState.pageLoading;
  await publishState.publish();
  assert.equal(words(sentDoc('content/pages/b.json')), '<p>published</p>');
});

test('a new page deleted before it is served, and brought back, goes out with its file', async () => {
  const fresh = { id: 'new', title: 'new', path: '/new', file: 'content/pages/new.json' };
  await editing({ pages: [...PAGES, fresh] });
  memory.set('urd-draft-new', JSON.stringify(pageOf('new', 'one')));
  await publishState.publish();
  removePage('new');
  await publishState.publish();
  assert.equal(sent(fresh.file).delete, true);
  historyState.undo();
  await pageState.pageLoading;
  await publishState.publish();
  assert.equal(words(sentDoc(fresh.file)), '<p>one</p>');
});

test('a page published anew after its deletion went out is read as it went, not as deleted', async () => {
  await editing();
  removePage('b');
  await publishState.publish();
  historyState.undo();
  await pageState.pageLoading;
  await publishState.publish();
  await pageState.selectPage('b');
  assert.equal(words(pageState.store.data), '<p>published</p>');
  assert.equal(pageState.pendingPublished.has('b'), false);
  assert.deepEqual(waiting(), []);
});

test('a draft put back by an undo stays where a publish lands while the page\'s file is read', async () => {
  await editing();
  const text = JSON.stringify(pageOf('b', 'published'));
  memory.set('urd-draft-b', text);
  let arrive;
  late['/content/pages/b.json'] = new Promise((done) => { arrive = done; });
  const settled = pageState.settleDraft('b');
  const wave = pageState.held.hold([['content/pages/b.json', pageOf('b', 'one')]]);
  arrive();
  await settled;
  assert.equal(memory.get('urd-draft-b'), text, 'a change from what went');
  pageState.held.release(wave);
  await pageState.settleDraft('b');
  assert.equal(memory.has('urd-draft-b'), false, 'and none where it is the page as the site has it');
});

test('the site settings changed meanwhile still wait, and a page added then is not in what went', async () => {
  await editing();
  siteState.siteDraft.site.title = 'One';
  siteState.siteStore.save();
  meanwhile = () => {
    siteState.siteDraft.site.title = 'Two';
    siteState.siteDraft.pages.push({ id: 'late', title: 'late', path: '/late', file: 'content/pages/late.json' });
    siteState.siteStore.save();
  };
  await publishState.publish();
  assert.equal(sentDoc('content/site.json').site.title, 'One');
  assert.equal(siteState.site.pages.some((p) => p.id === 'late'), false, 'the site as it went');
  assert.deepEqual(waiting(), ['site']);
  assert.equal(siteState.siteDraft.site.title, 'Two');
  await publishState.publish();
  assert.equal(sentDoc('content/site.json').site.title, 'Two');
  assert.ok(sent('content/pages/late.json'), 'the page added then goes with its file');
  assert.deepEqual(waiting(), []);
});

test('a page added while the publish is being made has no address in it', async () => {
  await editing();
  type('one');
  const send = globalThis.fetch;
  globalThis.fetch = (url, init) => {
    if (String(url) === '/index.html') siteState.siteDraft.pages.push({ id: 'late', title: 'late', path: '/late', file: 'content/pages/late.json' });
    return send(url, init);
  };
  try {
    await publishState.publish();
  } finally {
    globalThis.fetch = send;
  }
  assert.equal(sent('late/index.html'), undefined);
  assert.doesNotMatch(sent('sitemap.xml').content, /late/);
});

test('collections, templates, plugins and redirects changed meanwhile wait each on its own, and go with the next publish', async () => {
  await editing();
  const cakes = { schemaVersion: 1, id: 'cakes', name: 'Cakes', kind: 'custom', entries: [] };
  const pies = { ...clone(cakes), id: 'pies', name: 'Pies' };
  const hero = { schemaVersion: 1, mal: { name: 'Hero', kind: 'blocks' }, blocks: [] };
  collectionsState.collectionIds = ['cakes', 'pies'];
  collectionsState.publishedCollections = { cakes: clone(cakes), pies: clone(pies) };
  collectionsState.collectionsIndexStore = createDraftStore('urd-draft-collections:index', () => ({ version: 1, samlinger: ['cakes', 'pies'] }));
  collectionsState.collectionStores = Object.fromEntries([cakes, pies].map((c) => [c.id, createDraftStore(`urd-draft-collection-${c.id}`, () => c)]));
  templatesState.templateIds = ['hero'];
  templatesState.publishedTemplates = { hero: clone(hero) };
  templatesState.templatesIndexStore = createDraftStore('urd-draft-templates', () => ({ version: 1, maler: ['hero'] }));
  templatesState.templateStores = { hero: createDraftStore('urd-draft-template-hero', () => hero) };
  pluginsState.pluginsStore = createDraftStore('urd-draft-plugins', () => ({ enabled: ['x', 'y'], disabled: [] }));
  served['/content/redirects.json'] = { version: 1, rules: [] };
  await redirectsState.initRedirects();
  assert.equal(redirectsState.hostFileKnown, true);

  const change = (n) => {
    collectionsState.collectionStores.cakes.data.name = `Cakes ${n}`;
    collectionsState.collectionStores.cakes.save();
    // The second collection is changed first after the press.
    if (n === 2) {
      collectionsState.collectionStores.pies.data.name = 'Pies 2';
      collectionsState.collectionStores.pies.save();
    }
    templatesState.templateStores.hero.data.mal.name = `Hero ${n}`;
    templatesState.templateStores.hero.save();
    pluginsState.removePlugin(n === 1 ? 'x' : 'y');
    redirectsState.mutateRedirects((rules) => [...rules, { from: `/old-${n}`, to: '/b' }]);
  };
  change(1);
  meanwhile = () => change(2);
  await publishState.publish();
  assert.equal(sentDoc('content/samlinger/cakes.json').name, 'Cakes 1');
  assert.equal(sentDoc('content/maler/hero.json').mal.name, 'Hero 1');
  assert.deepEqual(sentDoc('content/redirects.json').rules.map((r) => r.from), ['/old-1']);
  assert.deepEqual(waiting().sort(), ['collection-cakes', 'collection-pies', 'plugins', 'redirects', 'templates']);
  assert.equal(collectionsState.publishedCollections.cakes.name, 'Cakes 1');
  assert.equal(collectionsState.publishedCollections.pies.name, 'Pies');
  assert.equal(templatesState.publishedTemplates.hero.mal.name, 'Hero 1');
  assert.deepEqual(pluginsState.pluginsStore.data.remove, ['y'], 'the removal that went is done');

  await publishState.publish();
  assert.equal(sentDoc('content/samlinger/cakes.json').name, 'Cakes 2');
  assert.equal(sentDoc('content/samlinger/pies.json').name, 'Pies 2');
  assert.equal(sentDoc('content/maler/hero.json').mal.name, 'Hero 2');
  assert.deepEqual(sentDoc('content/redirects.json').rules.map((r) => r.from), ['/old-1', '/old-2']);
  assert.deepEqual([sent('plugins/x'), sent('plugins/y')?.delete], [undefined, true]);
  assert.deepEqual(waiting(), []);
  pluginsState.pluginsStore = null;
  redirectsState.discardRedirects();
});

test('a feed leads to the page that shows its collection, as that page goes out, and a story with a link to its own', async () => {
  await editing();
  const plainTitle = collectionsState.plainTitle;
  collectionsState.plainTitle = (title) => title ?? '';
  const news = { schemaVersion: 1, id: 'news', name: 'News', kind: 'news', entries: [] };
  collectionsState.collectionIds = ['news'];
  collectionsState.publishedCollections = { news: clone(news) };
  collectionsState.collectionsIndexStore = createDraftStore('urd-draft-collections:index', () => ({ version: 1, samlinger: ['news'] }));
  collectionsState.collectionStores = { news: createDraftStore('urd-draft-collection-news', () => news) };
  const write = (entries) => {
    collectionsState.collectionStores.news.data.entries = entries;
    collectionsState.collectionStores.news.save();
    historyState.updateDirty();
  };
  const links = () => [...sent('content/samlinger/news.xml').content.matchAll(/<link>([^<]+)/g)].map((m) => m[1].slice('http://localhost'.length));

  write([{ id: 'e1', title: 'One' }]);
  await publishState.publish();
  assert.deepEqual(links(), ['/', '/'], 'no page shows it');

  const shown = pageOf('b', 'news');
  shown.sections[0].blocks.push({ id: 'c-b', type: 'collection', version: 1, props: { collection: 'news' }, frames: { desktop: { x: 0, y: 5, w: 20, h: 4 } } });
  memory.set('urd-draft-b', JSON.stringify(shown));
  write([{ id: 'e1', title: 'One' }, { id: 'e2', title: 'Two', page: 'c' }]);
  await publishState.publish();
  assert.deepEqual(links(), ['/b', '/b', '/c']);
  collectionsState.plainTitle = plainTitle;
});

test('a collection and a template whose deletions are undone meanwhile go out again with their files', async () => {
  await editing();
  const cakes = { schemaVersion: 1, id: 'cakes', name: 'Cakes', kind: 'custom', entries: [] };
  const hero = { schemaVersion: 1, mal: { name: 'Hero', kind: 'blocks' }, blocks: [] };
  served['/content/samlinger.json'] = { version: 1, samlinger: ['cakes'] };
  served['/content/maler.json'] = { version: 1, maler: ['hero'] };
  collectionsState.collectionIds = ['cakes'];
  collectionsState.publishedCollections = { cakes: clone(cakes) };
  collectionsState.collectionsIndexStore = createDraftStore('urd-draft-collections:index', () => ({ version: 1, samlinger: ['cakes'] }));
  collectionsState.collectionStores = { cakes: createDraftStore('urd-draft-collection-cakes', () => cakes) };
  templatesState.templateIds = ['hero'];
  templatesState.publishedTemplates = { hero: clone(hero) };
  templatesState.templatesIndexStore = createDraftStore('urd-draft-templates', () => ({ version: 1, maler: ['hero'] }));
  templatesState.templateStores = { hero: createDraftStore('urd-draft-template-hero', () => hero) };
  const ready = [collectionsState.collectionsReady, templatesState.templatesReady];
  collectionsState.collectionsReady = templatesState.templatesReady = true;
  collectionsState.removeCollection('cakes');
  await templatesState.handleDeleteTemplate({ id: 'hero' });
  meanwhile = () => {
    historyState.undo();
    historyState.undo();
  };
  await publishState.publish();
  assert.deepEqual([sent('content/samlinger/cakes.json').delete, sent('content/maler/hero.json').delete], [true, true]);
  assert.deepEqual(waiting().sort(), ['collection-cakes', 'collections', 'templates']);

  await publishState.publish();
  assert.deepEqual(sentDoc('content/samlinger.json').samlinger, ['cakes']);
  assert.equal(sentDoc('content/samlinger/cakes.json').name, 'Cakes');
  assert.deepEqual(sentDoc('content/maler.json').maler, ['hero']);
  assert.equal(sentDoc('content/maler/hero.json').mal.name, 'Hero');
  assert.deepEqual(waiting(), []);
  [collectionsState.collectionsReady, templatesState.templatesReady] = ready;
});

test('what is kept since is as old as the publish it follows, so the next one is checked from there', async () => {
  await editing();
  type('one');
  meanwhile = () => type('two');
  await publishState.publish();
  assert.equal(updaterState.baseSha, 'h2');
  const asked = [];
  const send = globalThis.fetch;
  globalThis.fetch = (url, init) => {
    if (String(url).startsWith('/api/github/latest')) asked.push(String(url));
    return send(url, init);
  };
  try {
    await publishState.publish();
  } finally {
    globalThis.fetch = send;
  }
  assert.ok(asked.length && asked.every((url) => !url.includes('h1')), 'never from the commit before it');
  assert.equal(commits.at(-1).expect, 'h2');
});
