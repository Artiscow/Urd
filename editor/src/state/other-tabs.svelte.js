/**
 * What another tab of the admin stores of the drafts, taken in here, so every tab shows and publishes the same ones.
 */
import { sameJSON } from '../lib/json-copy.js';
import { cancelWaitingDrafts, flushDrafts } from '../lib/draftStore.js';
import { materializeImages } from '../lib/materialize.js';
import { readNotLive } from '../lib/not-live.js';
import { BASE_KEY, storedDrafts } from '../lib/publish-base.js';
import { partOfKey, partOfName } from '../lib/saved-model.js';
import { collectionsState } from './collections.svelte.js';
import { historyState } from './history.svelte.js';
import { pageState } from './page.svelte.js';
import { pluginsState } from './plugins.svelte.js';
import { redirectsState } from './redirects.svelte.js';
import { siteState } from './site.svelte.js';
import { templatesState } from './templates.svelte.js';
import { updaterState } from './updater.svelte.js';

/** What was stored elsewhere and is not taken in yet, by draft key: the text it had before, and the text that went where a publish took it away. */
const arrived = new Map();

/** Whether another tab has kept something of a publish, which tells of a new page that went with its draft left as it was. */
let published = false;

/** Whether the drafts are loaded here. */
let ready = false;

/** How long what arrives is gathered, in ms: a publish takes a draft away and stores what was changed since in one go. */
const GATHER_MS = 50;
let timer = 0;

function onStorage({ key, oldValue, newValue }) {
  if (key === BASE_KEY) {
    published = true;
    soon();
  }
  if (!key || !partOfKey(key)) return;
  const change = arrived.get(key) ?? { before: oldValue, went: null };
  if (newValue === null && oldValue !== null && updaterState.wentElsewhere(key, oldValue)) change.went = oldValue;
  arrived.set(key, change);
  soon();
}

/** In the background too, so nothing finished there (a picture being uploaded) is written over what the other tab wrote. */
function soon() {
  if (!timer) timer = setTimeout(take, GATHER_MS);
}

const parsed = (text) => {
  try {
    return text === null ? null : JSON.parse(text);
  } catch {
    return null;
  }
};

/** What a publish sent of a part, null where none took it away. */
const wentOf = (key) => parsed(arrived.get(key)?.went ?? null);

/** A part as it is stored now, else as it went out, else as it was published. */
const standing = (key, published) => parsed(localStorage.getItem(key)) ?? wentOf(key) ?? published;

/** The files of a list as they stand, by id: those stored elsewhere anew, the others as they are here. */
function listed(ids, prefix, here, published) {
  const files = {};
  for (const id of new Set([...Object.keys(here).filter((id) => ids.includes(id)), ...ids])) {
    const key = prefix + id;
    const doc = arrived.has(key) || !here[id] ? standing(key, published(id)) : here[id];
    if (doc) files[id] = doc;
  }
  return files;
}

/** The state of the undo history with what arrived in place. */
function withArrived(state) {
  if (arrived.has(`urd-draft-${state.pageId}`)) state.page = standing(`urd-draft-${state.pageId}`, pageState.store.published());
  if (arrived.has('urd-draft-site')) state.site = standing('urd-draft-site', siteState.siteStore.published());
  if (state.plugins && arrived.has('urd-draft-plugins')) state.plugins = standing('urd-draft-plugins', pluginsState.pluginsStore.published());
  if (state.redirects && arrived.has('urd-draft-redirects')) state.redirects = standing('urd-draft-redirects', redirectsState.redirectsStore.published());
  if (state.collectionsIndex) {
    if (arrived.has('urd-draft-collections:index')) state.collectionsIndex = standing('urd-draft-collections:index', collectionsState.collectionsIndexStore.published());
    state.collections = listed(state.collectionsIndex.samlinger ?? [], 'urd-draft-collection-', state.collections, (id) => collectionsState.collectionStores[id]?.published() ?? collectionsState.publishedCollections[id] ?? null);
  }
  if (state.templatesIndex) {
    if (arrived.has('urd-draft-templates')) state.templatesIndex = standing('urd-draft-templates', templatesState.templatesIndexStore.published());
    state.templates = listed(state.templatesIndex.maler ?? [], 'urd-draft-template-', state.templates, (id) => templatesState.templateStores[id]?.published() ?? templatesState.publishedTemplates[id] ?? null);
  }
  return state;
}

const only = (files, ids) => Object.fromEntries(Object.entries(files).filter(([id]) => ids?.includes(id)));

/** Parts taken off their list by a publish: with no published state, and the draft of one back on the list here is stored. */
function gone(stores, listedNow) {
  for (const [id, store] of Object.entries(stores)) {
    if (listedNow?.includes(id)) continue;
    store.rebase(null);
    if (localStorage.getItem(store.key) === null) store.saveNow();
  }
}

/** The pages a publish deleted have no published state; the open one, back in the list here, is a new page with its draft stored. */
function pagesGone(before, after, held) {
  for (const entry of before) {
    if (after.some((p) => p.id === entry.id)) continue;
    pageState.dropPending(entry.id);
    if (!after.some((p) => p.file === entry.file)) held.push([entry.file, null]);
    if (entry.id !== pageState.storePage || !siteState.siteDraft.pages.some((p) => p.id === entry.id)) continue;
    pageState.store.rebase(pageState.blankPage(entry));
    if (localStorage.getItem(pageState.store.key) === null) pageState.store.saveNow();
  }
}

/**
 * What a publish from another tab sent is the published state here too.
 * @param {string} key
 * @param {Array<[string, object|null]>} held Takes the files this tab reads in place of the server's until the deploy
 */
function landElsewhere(key, held) {
  const doc = wentOf(key);
  if (!doc) return;
  const of = partOfName(partOfKey(key));
  if (of.kind === 'site') {
    pagesGone(siteState.site.pages, doc.pages, held);
    held.push(['content/site.json', doc]);
    siteState.site = doc;
    siteState.siteStore.rebase(doc);
  } else if (of.kind === 'page') {
    const entry = siteState.siteDraft.pages.find((p) => p.id === of.id);
    if (entry) held.push([entry.file, doc]);
    if (of.id === pageState.storePage) {
      pageState.store.rebase(doc);
      pageState.phoneChecked(of.id, doc.sections);
    }
  } else if (of.kind === 'collections') {
    collectionsState.collectionsIndexStore?.rebase(doc);
    collectionsState.publishedCollections = only(collectionsState.publishedCollections, doc.samlinger);
    gone(collectionsState.collectionStores, doc.samlinger);
  } else if (of.kind === 'collection') {
    collectionsState.collectionStores[of.id]?.rebase(doc);
    collectionsState.publishedCollections = { ...collectionsState.publishedCollections, [of.id]: doc };
  } else if (key === 'urd-draft-templates') {
    templatesState.templatesIndexStore?.rebase(doc);
    templatesState.publishedTemplates = only(templatesState.publishedTemplates, doc.maler);
    gone(templatesState.templateStores, doc.maler);
  } else if (of.kind === 'templates') {
    const id = key.slice('urd-draft-template-'.length);
    templatesState.templateStores[id]?.rebase(doc);
    templatesState.publishedTemplates = { ...templatesState.publishedTemplates, [id]: doc };
  } else if (of.kind === 'plugins') pluginsState.pluginsStore?.rebase(doc);
  else if (of.kind === 'redirects') redirectsState.redirectsStore?.rebase(doc);
}

/** The new pages another tab published, whose drafts stay until the deploy: they wait for it here too. */
function newPagesWent() {
  if (!published) return [];
  published = false;
  const notLive = readNotLive();
  const isNew = (id) => pageState.pendingPublished.has(id) || notLive.has(id) || !siteState.site.pages.some((p) => p.id === id);
  const went = storedDrafts().filter((key) => {
    const of = partOfName(partOfKey(key) ?? '');
    return of.kind === 'page' && isNew(of.id) && updaterState.wentElsewhere(key, localStorage.getItem(key));
  });
  for (const key of went) pageState.markPending(partOfName(partOfKey(key)).id, localStorage.getItem(key));
  return went;
}

/** A page waiting for its deploy whose draft another tab let go of, as the site serves it: what went is the published state. */
function servedElsewhere() {
  for (const [key, change] of arrived) {
    const of = partOfName(partOfKey(key));
    if (of.kind === 'page' && !change.went && localStorage.getItem(key) === null) change.went = pageState.pendingSentText(of.id);
  }
}

/** The pages not open here that were stored elsewhere anew, as they were before: they are read from the storage, so the step alone holds them. */
function pagesBefore(paths) {
  const pages = {};
  for (const [key, { before }] of arrived) {
    const of = partOfName(partOfKey(key));
    if (of.kind !== 'page' || of.id === pageState.storePage) continue;
    const draft = parsed(before);
    if (draft?.sections) materializeImages(draft, paths);
    const stored = parsed(localStorage.getItem(key));
    if (!sameJSON(draft, draft && !stored ? wentOf(key) : stored)) pages[of.id] = draft;
  }
  return pages;
}

/** Holds the files another tab's publish sent until the site serves them, as one's own publish does. */
function holdServed(held) {
  if (!held.length) return;
  const wave = pageState.held.hold(held);
  const files = held.filter(([, doc]) => doc).map(([path, doc]) => ({ path, content: JSON.stringify(doc, null, 2) + '\n', encoding: 'utf-8' }));
  void updaterState.awaitPublishDeploy(files, () => pageState.held.release(wave), { quiet: true });
}

/** Takes in what another tab stored, as one undo step, so nothing it wrote is gone by an undo that does not say so. */
function take() {
  clearTimeout(timer);
  timer = 0;
  if (!ready || !(arrived.size || published)) return;
  // The open page is the one in the store.
  if (pageState.pageOpening) {
    soon();
    return;
  }
  if (!arrived.size) {
    const newPages = newPagesWent();
    updaterState.takenFrom(newPages, newPages);
    if (newPages.length) historyState.updateDirty();
    return;
  }
  const keys = [...arrived.keys()];
  // A change not written yet stands where this tab is the one being used, and gives way where it is not.
  if (!document.hasFocus()) cancelWaitingDrafts(keys);
  flushDrafts();
  const newPages = newPagesWent();
  servedElsewhere();
  const went = keys.filter((key) => arrived.get(key).went);
  updaterState.takenFrom([...new Set([...keys, ...newPages])], [...went, ...newPages]);
  const paths = new Set(went.flatMap((key) => [...arrived.get(key).went.matchAll(/"\/(media\/[^"]+)"/g)].map(([, path]) => path)));
  // What went is the published state before the drafts are put in place and measured against it.
  const held = [];
  for (const key of went) landElsewhere(key, held);
  holdServed(held);
  historyState.takeIn(withArrived, pagesBefore(paths), paths);
  arrived.clear();
  // What was taken in is what is stored.
  cancelWaitingDrafts(keys);
  cancelWaitingDrafts();
  historyState.updateDirty();
}

/** Takes in what has arrived once the page being opened stands, for a publish to read. */
async function taken() {
  while (arrived.size && pageState.pageOpening) {
    const loading = pageState.pageLoading;
    await Promise.resolve(loading).catch(() => {});
    if (pageState.pageOpening && loading === pageState.pageLoading) break;
  }
  take();
}

/** Listens from before the drafts are read, and takes in from when they are (begin). */
function listen() {
  window.addEventListener('storage', onStorage);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') take();
  });
  // A page the browser kept and shows again heard nothing meanwhile.
  window.addEventListener('pageshow', (event) => { if (event.persisted) location.reload(); });
}

/** The drafts are loaded. */
function begin() {
  ready = true;
  take();
}

export const otherTabsState = { listen, begin, take, taken };
