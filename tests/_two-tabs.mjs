/**
 * Two tabs of the admin over one browser storage, for the tests: each is the editor's modules loaded anew, by a mark in the address that every module it imports takes after it.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import './_svelte-loader.mjs';

registerHooks({
  resolve(specifier, context, next) {
    const found = next(specifier, context);
    const mark = /\?tab=\d+$/.exec(context.parentURL ?? '')?.[0];
    return mark && found.url.includes('/editor/src/') && !found.url.includes('?') ? { ...found, url: found.url + mark } : found;
  },
});

export const memory = new Map();
/** The tab at work, and what each other tab is told of what it stores, as a browser tells it. */
let acting = null;
let listeners = new Map();
function stored(key, value) {
  const oldValue = memory.get(key) ?? null;
  if (oldValue === value) return;
  if (value === null) memory.delete(key);
  else memory.set(key, value);
  for (const [tab, hear] of listeners) if (tab !== acting) hear({ key, oldValue, newValue: value });
}
globalThis.localStorage = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => stored(k, String(v)), removeItem: (k) => stored(k, null), key: (i) => [...memory.keys()][i] ?? null, get length() { return memory.size; } };
globalThis.window = globalThis;
globalThis.requestAnimationFrame ??= (run) => setTimeout(run, 0);
globalThis.cancelAnimationFrame ??= clearTimeout;
globalThis.addEventListener = (type, hear) => { if (type === 'storage') listeners.set(acting, hear); };
globalThis.innerWidth = 1600;
globalThis.innerHeight = 900;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location ??= { search: '', origin: 'http://localhost', href: 'http://localhost/admin/' };
globalThis.navigator ??= { language: 'nb' };
globalThis.document ??= { documentElement: { dataset: {}, style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} } }, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [], hasFocus: () => true };

const { liftSiteFile } = await import('$engine/migrate.js');
export const { ta } = await import('$engine/i18n.js');
export const content = (path) => JSON.parse(readFileSync(new URL(`../template/content/${path}`, import.meta.url), 'utf8'));
const SITE = liftSiteFile(content('site.json'));
export const ABOUT = 'content/pages/om-oss.json';
export const FRONT = 'content/pages/hjem.json';

/** The commits in order, each with the files it changed; the site answers a page as the repository began. */
let commits = [];
/** The files of the last commit, and what is done before it is answered. */
let posted = null;
let meanwhile = null;
/** What a deploy has put out since, by path (deploy). */
const served = new Map();
/** Whether the publishing layer answers. */
let reached = true;
/** Whether what a tab does is heard by the others in one go (together). */
let gathered = false;
globalThis.fetch = async (url, init = {}) => {
  const path = String(url);
  if (path === '/index.html') return new Response('<!doctype html><title>Site</title>');
  if (path.startsWith('/api/github/latest')) {
    if (!reached) return new Response('', { status: 502 });
    const base = new URL(path, 'http://localhost').searchParams.get('base');
    const since = base ? commits.slice(commits.findIndex(([sha]) => sha === base) + 1) : [];
    return Response.json({ head: commits.at(-1)[0], changedFiles: [...new Set(since.flatMap(([, files]) => files))] });
  }
  if (path === '/api/github/commit') {
    const sha = `o${commits.length}`;
    // The files every publish builds anew come out as they were, so the comparison leaves them out.
    posted = JSON.parse(init.body).files;
    const act = meanwhile;
    meanwhile = null;
    await act?.();
    commits.push([sha, posted.map((f) => f.path).filter((file) => file.startsWith('content/'))]);
    return Response.json({ sha });
  }
  if (served.has(path)) return new Response(served.get(path));
  if (path.startsWith('/content/pages/')) {
    try { return Response.json(content(path.slice('/content/'.length))); } catch { return new Response('', { status: 404 }); }
  }
  return new Response('', { status: 404 });
};
export const kari = (sha, ...files) => commits.push([sha, files]);

let tabs = 0;
/** The mark in the addresses of the modules of the tab opened last. */
export const markNow = () => `?tab=${tabs}`;
/** The admin opened in a tab, or reloaded: a page open, the drafts met, and HEAD read. */
export async function opened(page = 'hjem') {
  const mark = `?tab=${tabs += 1}`;
  const load = (path) => import(`../editor/src/${path}.js${mark}`);
  const { publishState } = await load('state/publish.svelte');
  const { siteState } = await load('state/site.svelte');
  const { pageState } = await load('state/page.svelte');
  const { shellState } = await load('state/shell.svelte');
  const { updaterState } = await load('state/updater.svelte');
  const { historyState } = await load('state/history.svelte');
  const { collectionsState } = await load('state/collections.svelte');
  const { createDraftStore, flushDrafts } = await load('lib/draftStore');
  updaterState.awaitPublishDeploy = () => {};
  updaterState.meetDrafts();
  siteState.site = JSON.parse(JSON.stringify(SITE));
  siteState.siteStore = createDraftStore('urd-draft-site', () => siteState.site);
  siteState.linkSiteDraft();
  await pageState.selectPage(page);
  await updaterState.refreshBaseSha();
  return {
    updaterState,
    open: (id) => pageState.selectPage(id),
    store: createDraftStore,
    collections: collectionsState,
    write(words) {
      historyState.pushHistory(`t:${words}`);
      pageState.store.data.title = words;
      pageState.store.save();
      flushDrafts();
    },
    async undo() { await historyState.undo(); flushDrafts(); },
    async redo() { await historyState.redo(); flushDrafts(); },
    /** Publishes the parts named and gives the files the question before it named, «not known» where it could not tell, or null where nothing was asked. */
    async asks(...parts) {
      let named = null;
      shellState.askConfirm = async ({ sections }) => {
        named = sections.filter((s) => s.heading === ta('confirm.conflict.title')).flatMap((s) => s.lines.filter((line) => line.startsWith('• ')));
        if (sections.some((s) => s.heading === ta('confirm.conflictUnknown.title'))) named.push('not known');
        return true;
      };
      const before = commits.length;
      await publishState.publish({ parts: new Set(parts) });
      assert.equal(commits.length, before + 1, 'the publish went');
      return named;
    },
  };
}
export function begin() {
  listeners = new Map();
  acting = null;
  memory.clear();
  served.clear();
  commits = [['h1', []]];
  reached = true;
  meanwhile = null;
}

/** Whether the publishing layer answers. */
export const answers = (yes) => { reached = yes; };
/** The site serves these files of a publish. */
export const deploy = (files) => { for (const { path, content: text } of files) if (text !== undefined) served.set(`/${path}`, text); };
/** What is done before the next commit is answered. */
export const during = (act) => { meanwhile = act; };

/** A tab as opened() gives it, with a collection, a template, the plugins and the redirects, and what another tab stores taken in. */
export async function shared(page = 'om-oss') {
  const tab = await opened(page);
  const mark = `?tab=${tabs}`;
  const load = (path) => import(`../editor/src/${path}.js${mark}`);
  const { siteState } = await load('state/site.svelte');
  const { pageState } = await load('state/page.svelte');
  const { shellState } = await load('state/shell.svelte');
  const { historyState } = await load('state/history.svelte');
  const { publishState } = await load('state/publish.svelte');
  const { templatesState } = await load('state/templates.svelte');
  const { otherTabsState } = await load('state/other-tabs.svelte');
  const { flushDrafts } = await load('lib/draftStore');
  const { partName } = await load('lib/saved-model');
  const { collections } = tab;
  const news = { schemaVersion: 1, id: 'news', name: 'News', kind: 'custom', entries: [] };
  collections.collectionIds = ['news'];
  collections.publishedCollections = { news };
  collections.collectionsIndexStore = tab.store('urd-draft-collections:index', () => ({ version: 1, samlinger: ['news'] }));
  collections.collectionStores = { news: tab.store('urd-draft-collection-news', () => news) };
  const card = { schemaVersion: 1, mal: { name: 'Card', kind: 'blocks' }, blocks: [] };
  templatesState.templateIds = ['card'];
  templatesState.publishedTemplates = { card };
  templatesState.templatesIndexStore = tab.store('urd-draft-templates', () => ({ version: 1, maler: ['card'] }));
  templatesState.templateStores = { card: tab.store('urd-draft-template-card', () => card) };
  collections.collectionsReady = templatesState.templatesReady = true;
  shellState.askConfirm = async ({ sections }) => {
    assert.deepEqual(sections.map((one) => one.heading).filter((heading) => heading !== ta('confirm.phone.title')), [], 'nothing is asked');
    return true;
  };
  const me = Symbol('tab');
  /** Runs `fn` as the tab at work, and lets what was stored reach the others. */
  const at = (fn) => async (...args) => {
    acting = me;
    globalThis.document.hasFocus = () => acting === me;
    const result = await fn(...args);
    flushDrafts();
    if (!gathered) await new Promise((done) => setTimeout(done, 80));
    return result;
  };
  acting = me;
  otherTabsState.listen();
  const take = otherTabsState.begin;
  take();
  return {
    /** The tab at work again, as a wait of its own goes on. */
    atWork: () => { acting = me; },
    page: () => pageState.store.data,
    site: () => siteState.siteDraft,
    news: () => collections.collectionStores.news?.data,
    card: () => templatesState.templateStores.card?.data,
    ids: () => collections.collectionIds,
    steps: () => historyState.steps.undo.map((step) => step.key),
    waiting: () => { historyState.updateDirty(); return historyState.unpublished.map(partName).sort(); },
    title: at(async (words) => tab.write(words)),
    siteTitle: at(async (words) => siteState.siteMutate('site', () => { siteState.siteDraft.site.title = words; })),
    icon: at(async (src) => siteState.siteMutate('icon', () => { siteState.siteDraft.site.icon = src; })),
    newsName: at(async (words) => collections.mutateCollection('news', 'collection:news:name', (data) => { data.name = words; })),
    cardName: at(async (words) => {
      historyState.pushHistory('templates');
      templatesState.templateStores.card.data.mal.name = words;
      templatesState.templateStores.card.save();
    }),
    removePage: at(async (id) => {
      shellState.askDestination = async () => ({ to: null });
      await siteState.deletePage(siteState.siteDraft.pages.find((p) => p.id === id));
    }),
    /** The question before a publish is answered with yes, where a commit has come since the drafts were begun. */
    agrees: () => { shellState.askConfirm = async () => true; },
    removeNews: at(async () => collections.removeCollection('news')),
    open: at((id) => tab.open(id)),
    undo: at(() => historyState.undo()),
    redo: at(() => historyState.redo()),
    redoable: () => historyState.steps.redo.length,
    /** A change made while another tab is the one in use, as by a picture whose upload ends: the other tab stays at work. */
    behind: async (words) => {
      const [was, focus] = [acting, globalThis.document.hasFocus];
      acting = me;
      siteState.siteMutate('site', () => { siteState.siteDraft.site.tagline = words; });
      flushDrafts();
      acting = was;
      globalThis.document.hasFocus = focus;
      await new Promise((done) => setTimeout(done, 80));
    },
    addCollection: at(async (name) => {
      collections.newCollectionName = name;
      collections.addCollection();
    }),
    addPage: at(async (title) => {
      siteState.newPageTitle = title;
      await siteState.addPage();
      return pageState.pageId;
    }),
    /** What is done here reaches the others in one go, as a tab in the background hears it. */
    together: at(async (fn) => {
      gathered = true;
      try { await fn(); } finally { gathered = false; }
    }),
    /** A saved draft looked at in the canvas. */
    look: async () => {
      const { previewState } = await load('state/preview.svelte');
      previewState.bridge = new Proxy({}, { get: () => () => {} });
      previewState.startLook({ part: 'page-om-oss', name: 'About', page: content('pages/om-oss.json') });
      assert.ok(previewState.looking);
    },
    publish: at(async () => {
      const before = commits.length;
      assert.equal(await publishState.publish(), true);
      assert.equal(commits.length, before + 1);
      return posted;
    }),
  };
}
export const docIn = (files, path) => JSON.parse(files.find((file) => file.path === path)?.content ?? 'null');
