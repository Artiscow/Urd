/**
 * A file of the site that could not be read is never taken for one the site does not have (editor/src/lib/site-file.js).
 * A page, a collection, a template or the plugin list that fails to load is neither opened blank, changed, copied nor published over.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { begin, content, markNow, memory, opened, ta } from './_two-tabs.mjs';
import { readSiteFile, readSiteFileSurely } from '../editor/src/lib/site-file.js';

/** The waits before a new try are run through at once. */
const later = globalThis.setTimeout;
globalThis.setTimeout = (run, ms, ...args) => later(run, ms >= 500 ? 0 : ms, ...args);

const DOWN = new Response('', { status: 502 });
/** The paths that fail, each with how many times; and how often each was asked for. */
const failing = new Map();
const asked = new Map();
const files = new Map();
/** What the answer to a path waits for, and the files the last publish sent. */
const waits = new Map();
let sent = null;
const reach = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const path = String(url);
  asked.set(path, (asked.get(path) ?? 0) + 1);
  if (path === '/api/github/commit') sent = JSON.parse(init.body).files;
  await waits.get(path);
  const left = failing.get(path) ?? 0;
  if (left > 0) {
    failing.set(path, left - 1);
    return DOWN.clone();
  }
  return files.has(path) ? Response.json(files.get(path)) : reach(url, init);
};
const ABOUT = '/content/pages/om-oss.json';
/** A tab with every file answered, and what fails from then on. */
async function tab(page = 'hjem') {
  begin();
  failing.clear();
  files.clear();
  waits.clear();
  asked.clear();
  sent = null;
  const it = await opened(page);
  const mark = markNow();
  const load = (path) => import(`../editor/src/state/${path}.svelte.js${mark}`);
  return {
    ...it,
    pageState: (await load('page')).pageState,
    siteState: (await load('site')).siteState,
    shellState: (await load('shell')).shellState,
    historyState: (await load('history')).historyState,
    settings: (await load('page-settings')).pageSettingsState,
    templates: (await load('templates')).templatesState,
    plugins: (await load('plugins')).pluginsState,
    publishing: (await load('publish')).publishState,
  };
}
/** Holds the answer to a path until the function it gives is called. */
function hold(path) {
  let go;
  waits.set(path, new Promise((done) => { go = done; }));
  return () => { waits.delete(path); go(); };
}
const settle = () => new Promise((done) => later(done, 30));
const entryOf = (t, id) => t.siteState.siteDraft.pages.find((p) => p.id === id);
const draftOf = (id) => JSON.parse(memory.get(`urd-draft-${id}`) ?? 'null');
const said = (t, key, vars) => t.shellState.statusLines.some((line) => line.words === ta(key, vars));

test('a file the site has, one it lacks, and one that could not be read', async () => {
  const read = (answer) => readSiteFile('/content/x.json', async () => answer());
  assert.deepEqual(await read(() => Response.json({ a: 1 })), { a: 1 });
  assert.equal(await read(() => new Response('gone', { status: 404 })), null);
  assert.equal(await read(() => new Response(' <!doctype html><title>Site</title>')), null, 'a host\'s own page in its place');
  assert.equal(await read(() => new Response('<h1>Bad gateway</h1>', { status: 502 })), undefined);
  assert.equal(await read(() => new Response('{"a": [1,')), undefined, 'cut short');
  assert.equal(await read(() => new Response('')), undefined, 'empty');
  assert.equal(await read(() => { throw new TypeError('offline'); }), undefined);
});

test('a read that failed is tried again, for as long as the file is asked for', async () => {
  const answers = (...list) => async () => (list.length > 1 ? list.shift() : list[0]).clone();
  const ok = Response.json({ a: 1 });
  assert.deepEqual(await readSiteFileSurely('/x', { fetchFn: answers(DOWN, DOWN, ok), waits: [0, 0] }), { a: 1 });
  assert.equal(await readSiteFileSurely('/x', { fetchFn: answers(DOWN, DOWN, ok), waits: [0] }), undefined);
  assert.equal(await readSiteFileSurely('/x', { fetchFn: answers(DOWN, ok), waits: [0], wanted: () => false }), undefined);
});

test('a page that cannot be read never opens blank: the page before it stays open, and the line says so', async () => {
  const t = await tab();
  const front = JSON.stringify(t.pageState.store.data);
  failing.set(ABOUT, 99);
  await t.open('om-oss');
  assert.equal(t.pageState.pageId, 'hjem');
  assert.equal(t.pageState.storePage, 'hjem');
  assert.equal(t.pageState.pageOpening, false);
  assert.equal(JSON.stringify(t.pageState.store.data), front);
  assert.ok(said(t, 'status.pageUnreadable', { page: entryOf(t, 'om-oss').title }));
  assert.equal(draftOf('om-oss'), null);
  assert.equal(asked.get(ABOUT), 1, 'said at once, with a button to try again');
  // Another page opened leaves the line on this one; its button opens it as the site has it.
  await t.open('kaker');
  assert.equal(t.pageState.pageId, 'kaker');
  failing.clear();
  const line = t.shellState.statusLines.find((one) => one.about === 'pageUnreadable');
  assert.equal(line?.action.label, ta('update.retry'));
  assert.equal(line.stays, true);
  line.action.run();
  await t.pageState.pageLoading;
  assert.equal(t.pageState.pageId, 'om-oss');
  assert.ok(!said(t, 'status.pageUnreadable', { page: entryOf(t, 'om-oss').title }), 'the line goes');
  assert.equal(t.pageState.store.data.sections.length, content('pages/om-oss.json').sections.length);
  assert.equal(t.pageState.store.hasDraft(), false);
});

test('the page that is open is not left until the other one is read', async () => {
  const t = await tab();
  const go = hold(ABOUT);
  const opening = t.open('om-oss');
  const at = () => [t.pageState.pageId, t.pageState.storePage];
  await settle();
  assert.deepEqual(at(), ['hjem', 'hjem'], 'the canvas follows pageId, so it stays too');
  t.write('Changed meanwhile');
  assert.equal(t.pageState.pageAwaited, false);
  await new Promise((done) => later(done, 300));
  assert.equal(t.pageState.pageAwaited, true, 'the canvas is covered where the page takes long');
  go();
  await opening;
  assert.deepEqual(at(), ['om-oss', 'om-oss']);
  assert.equal(t.pageState.pageAwaited, false);
  assert.equal(draftOf('hjem').title, 'Changed meanwhile');
  // One that fails leaves the page where it is the whole way.
  failing.set('/content/pages/kaker.json', 99);
  const failed = t.open('kaker');
  assert.deepEqual(at(), ['om-oss', 'om-oss']);
  await failed;
  assert.deepEqual([...at(), t.pageState.pageOpening], ['om-oss', 'om-oss', false]);
});

test('a page deleted while it is read does not open', async () => {
  const t = await tab();
  const go = hold(ABOUT);
  const opening = t.open('om-oss');
  await settle();
  t.siteState.siteDraft.pages = t.siteState.siteDraft.pages.filter((p) => p.id !== 'om-oss');
  go();
  await opening;
  assert.deepEqual([t.pageState.pageId, t.pageState.storePage, t.pageState.pageOpening], ['hjem', 'hjem', false]);
});

test('with the open page deleted too, or the read failing, a page deleted while it is read opens nothing of its own', async () => {
  const t = await tab('kaker');
  const drop = (id) => { t.siteState.siteDraft.pages = t.siteState.siteDraft.pages.filter((p) => p.id !== id); };
  let go = hold(ABOUT);
  let opening = t.open('om-oss');
  await settle();
  drop('kaker');
  drop('om-oss');
  go();
  await opening;
  assert.deepEqual([t.pageState.pageId, t.pageState.storePage], [t.siteState.siteDraft.pages[0].id, t.siteState.siteDraft.pages[0].id]);
  const contact = '/content/pages/kontakt.json';
  failing.set(contact, 99);
  go = hold(contact);
  opening = t.open('kontakt');
  await settle();
  drop('kontakt');
  go();
  await opening;
  assert.deepEqual(t.shellState.statusLines.filter((line) => line.about === 'pageUnreadable'), []);
});

test('an undo that leads to a page that cannot be read shows what it undid on the page that stays', async () => {
  const t = await tab('om-oss');
  const { previewState } = await import(`../editor/src/state/preview.svelte.js${markNow()}`);
  await t.settings.setPageMeta('hjem', 'description', 'Before');
  // One step on this page that changes the front page too.
  t.historyState.pushHistory('both', { pages: ['hjem'] });
  t.pageState.store.data.meta.description = 'After';
  t.pageState.store.save();
  await t.pageState.patchPageDraft(entryOf(t, 'hjem'), (page) => { page.meta.description = 'After'; });
  await t.open('hjem');
  assert.equal(t.pageState.store.data.meta.description, 'After');
  failing.set(ABOUT, 99);
  const drawn = [];
  previewState.bridge = new Proxy({}, { get: (_, name) => (...args) => { if (name === 'sendPage') drawn.push([args[0], args[1].meta.description]); } });
  await t.undo();
  await settle();
  assert.equal(t.pageState.pageId, 'hjem');
  assert.equal(t.pageState.store.data.meta.description, 'Before');
  assert.deepEqual(drawn, [['hjem', 'Before']]);
});

test('the drafts discarded while another page is read are gone, that page\'s among them', async () => {
  const t = await tab();
  t.write('The front page');
  await t.settings.setPageMeta('om-oss', 'description', 'Draft words');
  const go = hold(ABOUT);
  const opening = t.open('om-oss');
  await settle();
  t.shellState.askConfirm = async () => true;
  assert.equal(await t.publishing.askDiscard(), true);
  go();
  await opening;
  assert.deepEqual([draftOf('hjem'), draftOf('om-oss')], [null, null]);
  assert.equal(t.pageState.store.data.meta.description, content('pages/om-oss.json').meta.description);
});

test('the first page opened gives way to the first page that can be read, and the line on it stands', async () => {
  begin();
  failing.clear();
  failing.set(ABOUT, 99);
  /** The page state of a tab opened on a page. */
  const first = async (page) => {
    await opened(page);
    return (await import(`../editor/src/state/page.svelte.js${markNow()}`)).pageState;
  };
  const lines = async () => (await import(`../editor/src/state/shell.svelte.js${markNow()}`)).shellState.statusLines.filter((line) => line.about === 'pageUnreadable').map((line) => line.words);
  const title = (id) => content('site.json').pages.find((p) => p.id === id).title;
  assert.equal((await first('om-oss')).storePage, 'hjem');
  assert.deepEqual(await lines(), [ta('status.pageUnreadable', { page: title('om-oss') })]);
  // The front page cannot be read either: another page opens.
  begin();
  failing.set('/content/pages/hjem.json', 99);
  const other = (await first('om-oss')).storePage;
  assert.ok(other && !['om-oss', 'hjem'].includes(other), other);
  assert.deepEqual(await lines(), [ta('status.pageUnreadable', { page: title('om-oss') })]);
  // No page can be read: they are tried anew until one is.
  begin();
  failing.clear();
  for (const { id } of content('site.json').pages) failing.set(`/content/pages/${id}.json`, id === 'hjem' ? 4 : 99);
  const { storePage, store } = await first('hjem');
  assert.equal(storePage, 'hjem');
  assert.equal(store.data.sections.length, content('pages/hjem.json').sections.length);
  assert.equal(store.hasDraft(), false);
});

test('a page that cannot be read is neither changed, copied nor made a template', async () => {
  const t = await tab();
  const about = entryOf(t, 'om-oss');
  const pages = t.siteState.siteDraft.pages.length;
  const steps = () => t.historyState.steps.undo.length;
  failing.set(ABOUT, 9999);
  const before = steps();
  await t.settings.setPageMeta('om-oss', 'description', 'New words');
  await t.settings.setPageShareImage('om-oss', '/media/x.png', null);
  await t.siteState.duplicatePage(about);
  let asks = 0;
  t.shellState.askPrompt = async () => { asks += 1; return 'Mine'; };
  await t.siteState.savePageAsTemplate(about);
  assert.equal(asks, 0);
  assert.equal(steps(), before, 'no step that does nothing');
  assert.equal(t.siteState.siteDraft.pages.length, pages);
  assert.equal(draftOf('om-oss'), null);
  // Its name is the site's own and changes; the page's file is left alone.
  assert.equal(t.siteState.renamePage(about, 'Who we are'), null);
  await new Promise((done) => later(done, 50));
  assert.equal(draftOf('om-oss'), null);
  assert.ok(said(t, 'status.pageUnreadable', { page: 'Who we are' }));
});

test('two changes to a page that is not open, made while its file is read, both stand', async () => {
  const t = await tab();
  await Promise.all([
    t.settings.setPageMeta('om-oss', 'description', 'Words'),
    t.settings.setPageMeta('om-oss', 'searchTitle', 'Title'),
  ]);
  assert.deepEqual([draftOf('om-oss').meta.description, draftOf('om-oss').meta.searchTitle], ['Words', 'Title']);
});

test('a change to the page before, made while another is read, lands on that page alone', async () => {
  const t = await tab();
  const go = hold(ABOUT);
  const opening = t.open('om-oss');
  await settle();
  const changes = [
    t.settings.setPageMeta('om-oss', 'description', 'About words'),
    t.settings.setPageMeta('hjem', 'description', 'Front words'),
  ];
  t.siteState.renamePage(entryOf(t, 'om-oss'), 'Who we are');
  go();
  await Promise.all([opening, ...changes]);
  await settle();
  (await import(`../editor/src/lib/draftStore.js${markNow()}`)).flushDrafts();
  assert.equal(t.pageState.storePage, 'om-oss');
  assert.equal(t.pageState.store.data.meta.description, 'About words');
  assert.equal(t.pageState.store.data.meta.title, 'Who we are');
  assert.equal(draftOf('om-oss').meta.description, 'About words');
  assert.equal(draftOf('hjem').meta.description, 'Front words');
  assert.notEqual(draftOf('hjem').meta.title, 'Who we are');
});

test('a publish asked for while a page is read sends that page\'s own content', async () => {
  const t = await tab();
  t.shellState.askConfirm = async () => true;
  t.write('The front page');
  const go = hold(ABOUT);
  const opening = t.open('om-oss');
  const publish = t.publishing.publish();
  await settle();
  go();
  await Promise.all([opening, publish]);
  const pages = sent.filter((file) => file.path.startsWith('content/pages/') && file.content);
  assert.deepEqual(pages.map((file) => [file.path, JSON.parse(file.content).title]), [['content/pages/hjem.json', 'The front page']]);
});

test('a publish or a new collection while the collections are read deletes and drops none of them', async () => {
  for (const way of ['publish', 'add', 'catalogue']) {
    const t = await tab();
    const of = (id) => ({ schemaVersion: 1, id, name: id, kind: 'custom', entries: [{ id: 'e', title: 'x' }] });
    files.set('/content/samlinger.json', { version: 1, samlinger: ['news', 'cakes'] });
    for (const id of ['news', 'cakes']) files.set(`/content/samlinger/${id}.json`, of(id));
    memory.set('urd-draft-collections:index', JSON.stringify({ version: 1, samlinger: ['cakes', 'news'] }));
    t.shellState.askConfirm = async () => true;
    const go = hold('/content/samlinger/cakes.json');
    const reading = t.collections.initCollections();
    await settle();
    if (way === 'publish') {
      t.write('The front page');
      await t.publishing.publish();
      assert.deepEqual(sent.filter((file) => file.path.includes('samling')), []);
    } else if (way === 'add') {
      t.collections.newCollectionName = 'New';
      t.collections.addCollection();
    } else t.collections.createCatalogForBlock();
    go();
    await reading;
    assert.deepEqual(t.collections.collectionIds, ['cakes', 'news'], way);
    assert.deepEqual(t.collections.collectionsIndexStore.data.samlinger, ['cakes', 'news'], way);
  }
});

test('a publish copies the site\'s own index page to the pages, never an error in its place', async () => {
  for (const down of [0, 1, 99]) {
    const t = await tab();
    t.shellState.askConfirm = async () => true;
    t.write('The front page');
    if (down) failing.set('/index.html', down);
    await t.publishing.publish();
    assert.equal(sent.some((file) => file.path === 'om-oss/index.html'), down < 99, `${down} failed`);
  }
});

test('with no page read, nothing is published', async () => {
  const t = await tab();
  t.pageState.store = null;
  await t.publishing.publish();
  assert.equal(sent, null);
  assert.deepEqual(t.shellState.statusLines.filter((line) => line.about === 'publish'), []);
});

test('a template taken away has its file deleted where the published list cannot be read either', async () => {
  const t = await tab();
  files.set('/content/maler.json', { version: 1, maler: ['card'] });
  files.set('/content/maler/card.json', { schemaVersion: 1, mal: { name: 'Card', kind: 'blocks' }, blocks: [] });
  await t.templates.initTemplates();
  t.templates.templatesIndexStore.data.maler = [];
  t.templates.templatesIndexStore.save();
  t.templates.templateIds = [];
  t.templates.templateStores = {};
  t.shellState.askConfirm = async () => true;
  t.historyState.updateDirty();
  failing.set('/content/maler.json', 99);
  await t.publishing.publish();
  assert.ok(sent.some((file) => file.path === 'content/maler/card.json' && file.delete));
});

test('a collection that cannot be read keeps the collections as they are, with no empty draft of it', async () => {
  const t = await tab();
  const index = { version: 1, samlinger: ['news', 'cakes'] };
  files.set('/content/samlinger.json', index);
  files.set('/content/samlinger/news.json', { schemaVersion: 1, id: 'news', name: 'News', kind: 'news', entries: [] });
  failing.set('/content/samlinger/cakes.json', 99);
  await t.collections.initCollections();
  assert.equal(t.collections.collectionsUnavailable, true);
  assert.deepEqual([...memory.keys()].filter((key) => key.includes('collection')), []);
  assert.equal(t.collections.collectionsIndexStore, null);
  assert.ok(said(t, 'status.collectionsUnreadable'));
});

test('a collection read at the second try opens as the site has it', async () => {
  const t = await tab();
  const cakes = { schemaVersion: 1, id: 'cakes', name: 'Cakes', kind: 'products', entries: [] };
  files.set('/content/samlinger.json', { version: 1, samlinger: ['cakes'] });
  files.set('/content/samlinger/cakes.json', cakes);
  failing.set('/content/samlinger/cakes.json', 1);
  await t.collections.initCollections();
  assert.equal(t.collections.collectionsUnavailable, false);
  assert.deepEqual(t.collections.collectionStores.cakes.data, cakes);
  assert.equal(t.collections.collectionStores.cakes.hasDraft(), false);
});

test('templates that cannot be read are left alone, and saving one says why it waits', async () => {
  for (const path of ['/content/maler.json', '/content/maler/card.json']) {
    const t = await tab();
    files.set('/content/maler.json', { version: 1, maler: ['card'] });
    files.set('/content/maler/card.json', { schemaVersion: 1, mal: { name: 'Card', kind: 'blocks' }, blocks: [] });
    failing.set(path, 99);
    await t.templates.initTemplates();
    assert.equal(t.templates.templatesReady, false);
    t.shellState.setStatus('');
    t.shellState.askPrompt = async () => 'Mine';
    await t.templates.saveTemplate('page', { sections: [] });
    assert.ok(said(t, 'status.templatesUnreadable'), path);
    assert.deepEqual([...memory.keys()].filter((key) => key.includes('template')), [], path);
  }
});

test('a plugin list that cannot be read is not taken for an empty one', async () => {
  const t = await tab();
  failing.set('/plugins/plugins.json', 99);
  await t.plugins.initPlugins();
  await t.plugins.pluginsReady;
  assert.equal(t.plugins.pluginsUnavailable, true);
  assert.equal(t.plugins.pluginsStore, null);
  assert.ok(said(t, 'status.pluginsUnreadable'));
});
