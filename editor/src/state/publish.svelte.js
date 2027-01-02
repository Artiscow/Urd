/**
 * Publishing: the images and files materialised into media/, the commit, the deploy wait, and the discard of the drafts.
 */
import { ta, taApiError } from '$engine/i18n.js';
import { liftPageFile } from '$engine/migrate.js';
import { buildThemeCss } from '$engine/theme.js';
import { contentHash } from '$engine/imageTools.js';
import { resolveLink } from '$engine/nav-model.js';
import { FEED_KINDS, buildRssXml, buildSitemapXml, buildRobotsTxt } from '$engine/feeds.js';
import { createDraftStore, dropDraft, flushDrafts, onItsWay, storeAfterPublish } from '../lib/draftStore.js';
import { materializeField, materializeImages, materializeSiteImages, materializeEntryImages, materializeBackground, materializeSection, materializeBlockImages, materializeTemplate } from '../lib/materialize.js';
import { tidyMedia as planTidy, rootMediaFiles, tidyRoom } from '../lib/media-tidy.js';
import {
  INDEX_PATH, LEGACY_INDEX_PATH, INDEX_DRAFT_KEY, LEGACY_DELETED_KEY, fetchIndex, indexPending, planIndexPublish,
} from '../lib/collection-index.js';
import { collectionsState } from './collections.svelte.js';
import { historyState } from './history.svelte.js';
import { savedState } from './saved.svelte.js';
import { partName } from '../lib/saved-model.js';
import { pickParts, outSite, keptNotLive } from '../lib/publish-pick.js';
import { picturesAhead } from '../lib/publish-ahead.js';
import { storedDrafts } from '../lib/publish-base.js';
import { READ_WAITS, readSiteFileSurely } from '../lib/site-file.js';
import { keepRemovedPage } from '../lib/removed-pages.js';
import { readNotLive, stillNotLive, writeNotLive } from '../lib/not-live.js';
import { draftsState } from './drafts.svelte.js';
import { otherTabsState } from './other-tabs.svelte.js';
import { pageState } from './page.svelte.js';
import { pluginsState } from './plugins.svelte.js';
import { previewState } from './preview.svelte.js';
import { shellState } from './shell.svelte.js';
import { siteState } from './site.svelte.js';
import { refusedPageFieldLine } from '../lib/page-settings.js';
import { toHostFile, readableFrom, redirectIssues } from '../lib/redirects-model.js';
import { templatesState } from './templates.svelte.js';
import { redirectsState } from './redirects.svelte.js';
import { savedPointsState } from './saved-points.svelte.js';
import { updaterState } from './updater.svelte.js';
import { pageFills } from '../lib/fill-in.js';
import { hasSellerDetails } from '../lib/site-seed.js';
import { basketLeadsNowhere } from '../lib/basket-check.js';
import { pageOfCollection } from '../lib/collection-page.js';

/**
 * The tidy of media/: the files at its root move into the folder of their kind, the rewritten documents into the drafts, and the moves ride on the next publish.
 */
let mediaFiles = $state(null);

let mediaBusy = $state(false);

/** The moves the next publish carries (the commit's `from` entries), kept with the drafts until that publish is in or the drafts are discarded. */
const MOVES_KEY = 'urd-draft-media-moves';

let pendingMoves = $state.raw(readMoves());

function readMoves() {
  try {
    const list = JSON.parse(localStorage.getItem(MOVES_KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((m) => typeof m?.from === 'string' && typeof m?.to === 'string') : [];
  } catch {
    return [];
  }
}

function setMoves(list) {
  pendingMoves = list;
  try {
    if (list.length) localStorage.setItem(MOVES_KEY, JSON.stringify(list));
    else localStorage.removeItem(MOVES_KEY);
  } catch { /* blocked storage: the moves last the session */ }
}

/** How many files stand at the root of media/, by the listing; null before it is read. */
const mediaRootCount = $derived(mediaFiles ? rootMediaFiles(mediaFiles).length : null);

/** Whether the listing GitHub gave was cut short (a repository with more files than the tree call lists), which a tidy cannot work from. */
let mediaTruncated = false;

/** Reads the files media/ holds from the publishing layer; locally, where there is none, the count stays unknown. */
async function loadMediaFiles() {
  try {
    const res = await fetch('/api/github/media', { cache: 'no-store' });
    const data = await res.json().catch(() => null);
    if (res.ok && Array.isArray(data?.files)) {
      mediaFiles = data.files;
      mediaTruncated = data.truncated === true;
    } else if (res.status === 404 && data === null) {
      // A plain 404 is a server without the publishing layer (the local one): the count stays unknown, with no word about it.
    } else {
      shellState.setStatus(taApiError(data) ?? ta('media.listFailed'), 'error');
    }
  } catch {
    shellState.setStatus(ta('status.publishLayerUnreachable'), 'error');
  }
}

/** The tidy: the plan written into the drafts and its moves published; changes waiting are published first where `withChanges` asks, and must have gone through. */
async function tidyMedia({ withChanges = false } = {}) {
  if ((historyState.dirty && !withChanges) || mediaBusy) return;
  // The collections' links to the files are rewritten with the move; until every collection has been read, the files stay where they are.
  if (!collectionsState.collectionsReady) {
    shellState.setStatus(ta('media.tidyCollections'), 'error');
    return;
  }
  // So are the templates'.
  if (!templatesState.templatesReady) {
    shellState.setStatus(ta('media.tidyTemplates'), 'error');
    return;
  }
  mediaBusy = true;
  try {
    if (pick.going.size) {
      // What waits goes first, as Publish sends it, the kept parts staying back; a publish that did not go through has said why, and the tidy waits.
      if (!(await publishTicked())) return;
    }
    await loadMediaFiles();
    if (!mediaFiles) return;
    if (mediaTruncated) {
      shellState.setStatus(ta('media.listTruncated'), 'error');
      return;
    }
    // The other pages are read first and the open page taken last, so an edit made while they are read is in it.
    const read = new Map();
    for (const entry of siteState.siteDraft.pages) {
      const page = await pageState.readPageToUse(entry);
      if (!page) return;
      read.set(entry.id, page);
    }
    await pageStands();
    const pages = siteState.siteDraft.pages.map((entry) => [entry.id, pageState.inStore(entry.id) ? $state.snapshot(pageState.store.data) : read.get(entry.id)]);
    const docs = {
      site: $state.snapshot(siteState.siteDraft),
      pages,
      collections: Object.entries(collectionsState.collectionStores).map(([id, st]) => [id, $state.snapshot(st.data)]),
      templates: Object.entries(templatesState.templateStores).map(([id, st]) => [id, $state.snapshot(st.data)]),
    };
    // The room the commit has for moves beside the documents and the page copies it carries.
    const room = tidyRoom({ pages: pages.length, collections: docs.collections.length, templates: docs.templates.length });
    if (!room) {
      shellState.setStatus(ta('media.tidyNoRoom'), 'error');
      return;
    }
    const plan = planTidy(docs, mediaFiles, { room });
    if (!plan.moves.length) {
      shellState.setStatus(ta('media.tidyNothing'));
      return;
    }
    // The changed documents go into the drafts; a tidy is not undone, so the undo list starts anew.
    historyState.startAnew();
    if (plan.site) {
      siteState.siteStore.replace(plan.site);
      siteState.siteStore.save();
      siteState.linkSiteDraft();
    }
    for (const [id, doc] of plan.pages) {
      if (pageState.inStore(id)) {
        pageState.store.replace(doc);
        pageState.store.save();
      } else {
        shellState.writeDraftKey(`urd-draft-${id}`, JSON.stringify(doc));
      }
    }
    for (const [id, doc] of plan.collections) {
      collectionsState.collectionStores[id]?.replace(doc);
      collectionsState.collectionStores[id]?.save();
    }
    for (const [id, doc] of plan.templates) {
      templatesState.templateStores[id]?.replace(doc);
      templatesState.templateStores[id]?.save();
    }
    if (plan.collections.length) collectionsState.syncCollectionsView();
    if (plan.templates.length) templatesState.pushTemplatesToPreview();
    historyState.updateDirty();
    setMoves(plan.moves);
    // The moves waiting take every part with them (lib/publish-pick.js), kept ones included.
    await publishTicked();
    if (!pendingMoves.length) {
      shellState.setStatus(plan.remaining ? ta('media.tidyMore', { n: String(plan.moves.length), left: String(plan.remaining) }) : ta('media.tidyDone', { n: String(plan.moves.length) }), 'ok');
      mediaFiles = mediaFiles.map((f) => plan.moves.find((m) => m.from === f.path) ? { ...f, path: plan.moves.find((m) => m.from === f.path).to } : f);
    }
  } finally {
    mediaBusy = false;
  }
}

/** Whether the question of «Discard drafts» is on its way. */
let discardAsked = false;

/**
 * «Discard drafts»: the question first, then the discard, and a message whose action brings the drafts back while the discard is still the last step.
 * @returns {Promise<boolean>} whether the drafts were discarded
 */
async function askDiscard() {
  // A look at a saved draft ends before the drafts can be discarded, and a second press while the question is on its way does nothing.
  if (previewState.looking || discardAsked) return false;
  discardAsked = true;
  let ok = false;
  try {
    // The question names the person's own saved drafts, which go too, as the meeting at load found them.
    await savedState.loadMeeting;
    const saved = savedState.savedCount;
    const lines = [ta('confirm.discardDraftsLine'), ...(saved ? [ta(saved === 1 ? 'confirm.discardSavedLine.one' : 'confirm.discardSavedLine', { n: saved })] : [])];
    ok = await shellState.askConfirm({ title: ta('confirm.discardDrafts'), lines, okLabel: ta('ui.discard'), danger: true });
  } finally {
    discardAsked = false;
  }
  if (!ok || !discardDrafts()) return false;
  // The person's own saved drafts go with this browser's (ADR-0032), and what was kept for later with them; an undo brings back this browser's drafts alone.
  void savedState.discardSaved();
  draftsState.clearLater();
  historyState.atNextStep(shellState.setStatus(ta('ui.discarded'), 'ok', { label: ta('ui.redoAll'), run: () => { const step = historyState.history.at(-1); if (step?.key === 'discard') historyState.undo(step); } }));
  return true;
}

/**
 * Throws every draft away, back to the published version, as one undo step.
 * @returns {boolean} whether the drafts were discarded; a failure has said so in the status line
 */
function discardDrafts() {
  try {
    discard();
    shellState.setStatus(ta('ui.discarded'), 'ok');
    return true;
  } catch (err) {
    // A failed discard is told, as the drafts may be half reset.
    console.error('Urd: discard failed', err);
    shellState.setStatus(String(err?.message ?? err), 'error');
    return false;
  }
}

function discard() {
  flushDrafts();
  // The step holds the other pages' drafts, which go too; a page waiting for its deploy goes back to its draft as it went.
  const pending = (id) => pageState.pendingPublished.has(id);
  const others = siteState.siteDraft.pages
    .filter((p) => p.id !== pageState.pageId && localStorage.getItem(`urd-draft-${p.id}`) !== null && (!pending(p.id) || pageState.pendingChanged(p.id)))
    .map((p) => p.id);
  historyState.pushHistory('discard', { pages: others });
  // A tidy's moves go with the documents it rewrote.
  setMoves([]);
  for (const id of others) {
    const sent = pending(id) ? pageState.pendingSentText(id) : null;
    if (sent) shellState.writeDraftKey(`urd-draft-${id}`, sent);
    else dropDraft(`urd-draft-${id}`);
  }
  const sentHere = pending(pageState.pageId) ? pageState.pendingSentText(pageState.pageId) : null;
  let freshPage;
  if (sentHere) {
    pageState.store.replace(JSON.parse(sentHere));
    pageState.store.save();
    freshPage = pageState.store.data;
  } else {
    freshPage = pageState.store.reset();
  }
  // The open page stands as it went out, which counts as checked on the phone (lib/phone-check.js); the other pages take theirs again when opened without a draft.
  pageState.phoneChecked(pageState.pageId, freshPage.sections);
  siteState.siteStore.reset();
  if (pluginsState.pluginsStore) {
    pluginsState.pluginsStore.reset();
    pluginsState.syncPluginsView();
  }
  if (collectionsState.collectionsIndexStore) {
    collectionsState.collectionsIndexStore.reset();
    collectionsState.collectionIds = [...(collectionsState.collectionsIndexStore.data.samlinger ?? [])];
    for (const id of Object.keys(collectionsState.collectionStores)) {
      if (collectionsState.collectionIds.includes(id)) collectionsState.collectionStores[id].reset();
      else delete collectionsState.collectionStores[id];
    }
    collectionsState.syncCollectionsView();
  }
  if (templatesState.templatesIndexStore) {
    templatesState.templatesIndexStore.reset();
    templatesState.templateIds = [...(templatesState.templatesIndexStore.data.maler ?? [])];
    // A template never published goes with the draft; a published one returns to its published state.
    for (const id of Object.keys(templatesState.templateStores)) {
      if (templatesState.templateIds.includes(id)) templatesState.templateStores[id].reset();
      else { dropDraft(`urd-draft-template-${id}`);
      dropDraft(`urd-draft-mal-${id}`); delete templatesState.templateStores[id]; }
    }
    templatesState.pushTemplatesToPreview();
  }
  redirectsState.discardRedirects();
  siteState.linkSiteDraft();
  siteState.grid = { snap: true, ...siteState.siteDraft.grid };
  historyState.updateDirty();
  // Discarding can remove the page you are on (an unpublished new page); otherwise the page as published goes with the site.
  if (!siteState.siteDraft.pages.some((p) => p.id === pageState.pageId)) {
    siteState.pushSiteToPreview();
    pageState.selectPage(siteState.siteDraft.pages[0].id);
  } else {
    siteState.pushSiteToPreview({ page: true });
  }
}

/**
 * The pages and collections whose own file is not live yet: a page unlisted or left behind hidden, and a new collection; a page awaiting its deploy is live.
 * @returns {{pages: string[], collections: string[]}}
 */
function notLiveNow() {
  const kept = stillNotLive(readNotLive(), siteState.site?.pages ?? []);
  return {
    pages: (siteState.siteDraft?.pages ?? []).map((p) => p.id)
      .filter((id) => !pageState.pendingPublished.has(id) && (kept.has(id) || !siteState.site?.pages?.some((p) => p.id === id))),
    collections: collectionsState.collectionIds.filter((id) => !collectionsState.publishedCollections[id]),
  };
}

/** What Publish sends: the parts ticked with the parts they cannot go without, why a part unticked goes anyway, and the parts kept for later. */
const pick = $derived(pickParts({
  waiting: historyState.unpublished.map(partName),
  later: draftsState.draftsLater,
  notLive: notLiveNow(),
  movesPending: pendingMoves.length > 0,
}));

/** Publish as the top bar, the palette and the Drafts window offer it: the parts ticked, or every part where none is kept for later. */
function publishTicked() {
  if (!pick.kept.length) return publish();
  if (pick.going.size) return publish({ parts: pick.going });
}

/** Whether a publish is on its way, from the press until its commit lands: a second press meanwhile does nothing. */
let publishing = false;

/** A line about the publish, which takes the place of the one before it about the same publish. */
const sayPublish = (words, kind) => shellState.setStatus(words, kind, null, { about: 'publish' });

/** A publish GitHub did not answer: the line stays until it is closed, and its button publishes what is ticked, and nothing where nothing waits. */
const sayGithubDown = () => shellState.setStatus(ta('status.publishGithubDown'), 'error', {
  label: ta('update.retry'),
  run: () => { if (pick.going.size || pendingMoves.length) void publishTicked(); },
}, { about: 'publish', stays: true });

/** When this session last published, for the Publish menu's first row until the history names it. */
let lastPublishAt = $state(0);

/**
 * Publishes the parts waiting, or those named in `parts` with their ties, one at a time; the parts left behind keep their drafts and are saved to the branch.
 * @param {{parts?: Set<string>|null}} [opts]
 * @returns {Promise<boolean|undefined>} true once it has gone through
 */
async function publish(opts) {
  if (publishing) return;
  publishing = true;
  try {
    // While no page could be read, the line on it stands, and nothing goes.
    if (pageState.pageId && !pageState.store) return;
    return await publishOnce(opts);
  } finally {
    publishing = false;
    onItsWay.clear();
    historyState.publishEnds();
  }
}

const copyJSON = (value) => JSON.parse(JSON.stringify(value));

/** Whether a page is the one in the store: open, and not still on its way there. */
const standsOpen = (id) => id === pageState.pageId && !pageState.pageOpening;

/** Waits for the page being opened to stand, or for the page before it to stay open. */
async function pageStands() {
  while (pageState.pageOpening) {
    const loading = pageState.pageLoading;
    await Promise.resolve(loading).catch(() => {});
    if (pageState.pageOpening && loading === pageState.pageLoading) break;
  }
}

/**
 * Writes the drafts once the page being opened stands, so the publish can take its parts in one go.
 * @param {Map<string, {entry: object, raw: string|null}>} sentPages
 * @param {object[]} removed The entries of the pages whose files the publish deleted
 * @returns {Promise<Map<string, object|null>>} The pages without a stored draft as they were published before: those sent and since taken back, and those deleted
 */
async function readUndone(sentPages, removed) {
  const before = new Map();
  for (;;) {
    await pageStands();
    flushDrafts();
    const takenBack = [...sentPages.values()].filter(({ entry, raw }) => raw !== null && siteState.siteDraft.pages.some((p) => p.id === entry.id)).map(({ entry }) => entry);
    const undone = [...takenBack, ...removed].filter(({ id }) => !before.has(id) && !standsOpen(id) && localStorage.getItem(`urd-draft-${id}`) === null);
    if (!undone.length) return before;
    for (const entry of undone) before.set(entry.id, await pageState.readPageFile(entry));
  }
}

/** The page as it stands where it may have been changed since it went, or null where its stored draft is the one that went. */
function pageSince(id, { out, raw, blank }, before) {
  // A blank page made for the publish is the page, until the owner changes the one that stands open.
  if (standsOpen(id)) return blank && !pageState.store.hasDraft() ? copyJSON(out) : copyJSON(pageState.store.data);
  const text = localStorage.getItem(`urd-draft-${id}`);
  if (text === raw) return null;
  if (text === null) return before.get(id) ?? null;
  try {
    return liftPageFile(JSON.parse(text), siteState.siteStore.data);
  } catch {
    return null;
  }
}

/** The open page as one that is not live: kept against a blank page as the server answers, so no save takes its draft away. */
function standNew(entry, page) {
  const blank = pageState.blankPage(entry);
  pageState.store = createDraftStore(`urd-draft-${entry.id}`, () => blank, shellState.draftSaveError);
  // In memory too, where a full storage kept the draft from being written.
  pageState.store.replace(page);
}

/** A page whose file was deleted: its content is kept for an undo of the deletion, and is its draft where the page is back already. */
function keepRemoved(entry, before) {
  const { id } = entry;
  const key = `urd-draft-${id}`;
  pageState.dropPending(id);
  const open = standsOpen(id);
  const page = open ? copyJSON(pageState.store.data) : before.get(id);
  const text = page ? JSON.stringify(page) : localStorage.getItem(key);
  if (!text) return;
  const back = siteState.siteDraft.pages.some((p) => p.id === id);
  // The draft goes first, so the storage has room for what is kept of it.
  if (!back) dropDraft(key);
  keepRemovedPage(id, text);
  if (back) shellState.writeDraftKey(key, text);
  if (open) standNew(entry, page);
}

/** Takes away a draft that went, and leaves what went as the last text under its key, for the other tabs to read as published. */
function sendOff(key, text) {
  for (const room of text === undefined ? [] : [false, true]) {
    if (room) localStorage.removeItem(key);
    try {
      localStorage.setItem(key, text);
      break;
    } catch { /* the storage is full: the draft's own room is made first */ }
  }
  localStorage.removeItem(key);
}

/** A page whose file went: that is its published state, and a change made since its draft; a new page keeps its draft until the deploy, marked with what went. */
function landPage(id, page, isNew, before, paths) {
  const key = `urd-draft-${id}`;
  const open = standsOpen(id);
  const now = pageSince(id, page, before);
  if (now) materializeImages(now, paths);
  const went = JSON.stringify(page.out);
  if (isNew) {
    // A draft still as it went is its own mark.
    const kept = now ?? (page.raw === null && !page.blank ? page.out : null);
    if (kept) shellState.writeDraftKey(key, JSON.stringify(kept));
    if (open) {
      // A blank page opened since has a section of its own, which the canvas changes for the one that went.
      const redraw = JSON.stringify(now.sections) !== JSON.stringify(pageState.store.data.sections) && page.blank;
      standNew(page.entry, now);
      if (redraw) previewState.bridge?.sendPage(id, pageState.store.data);
    }
    pageState.markPending(id, kept ? went : page.raw ?? '');
    if (kept || page.raw) updaterState.keptAs(key, kept ? went : page.raw);
    return;
  }
  sendOff(key, went);
  if (open) {
    pageState.store = storeAfterPublish(key, page.out, now, shellState.draftSaveError);
  } else if (now && JSON.stringify(now) !== went) {
    shellState.writeDraftKey(key, JSON.stringify(now));
  }
}

/** Every store whose file is read and held here, with a draft or without. */
const heldStores = () => [
  pageState.store, siteState.siteStore, collectionsState.collectionsIndexStore, ...Object.values(collectionsState.collectionStores),
  templatesState.templatesIndexStore, ...Object.values(templatesState.templateStores), pluginsState.pluginsStore, redirectsState.redirectsStore,
].filter(Boolean);

/** The site's root index.html, read again after each wait while it cannot be had; rejects where it never could. */
async function readRootIndex() {
  for (const wait of [...READ_WAITS, null]) {
    const res = await fetch('/index.html').catch(() => null);
    if (res?.ok) return res.text();
    if (wait !== null) await new Promise((done) => setTimeout(done, wait));
  }
  throw new Error('Urd: /index.html could not be read');
}

async function publishOnce({ parts = null } = {}) {
  // The status says the publish has begun while the saved drafts' index is awaited, for the saved copies this publish makes stale.
  const leavePublishing = sayPublish(ta('status.publishing'), 'busy');
  updaterState.silenceDeploy();
  // A sign-in due for renewal is renewed before publishing reaches GitHub.
  await shellState.renewIfDue();
  await savedState.loadMeeting;
  // What goes out is read from the stored drafts, those of another tab among them.
  flushDrafts();
  await otherTabsState.taken();
  // The store is then the open page's.
  await pageStands();
  if (updaterState.revertedSinceLoad) {
    sayPublish(ta('status.revertReloadBeforePublish'), 'error');
    return;
  }
  if (updaterState.updateBusy) {
    // Publishing waits while an update deploys, as the page copies are written from the served root index (ADR-0013).
    sayPublish(ta('update.publishBlocked'), 'error');
    return;
  }
  // What goes: a part named, or every part; the pages and collections not live yet that stay behind, and the parts that wait still.
  const want = (name) => !parts || parts.has(name);
  const readAt = Date.now();
  if (!parts) historyState.publishReads();
  const left = parts ? keptNotLive(parts, notLiveNow()) : { pages: [], collections: [] };
  const notLiveIds = stillNotLive(readNotLive(), siteState.site.pages);
  const keptParts = parts ? historyState.unpublished.map(partName).filter((name) => !parts.has(name)) : [];
  // The saved copies this publish makes stale, read while the drafts still stand: those of the parts that go.
  const staleSaves = savedState.staleOnPublish().filter(({ name }) => want(name));
  const files = [];
  const publishedTitles = [];
  const draftKeys = [];
  const newPageIds = [];
  // The pages going out with parts of a template still to fill in (lib/fill-in.js), for the warnings below.
  const unfilled = [];
  // The pages going out with sections not looked at in the phone view since their layout changed, and the sections as they go.
  const unchecked = [];
  const goneOut = [];
  // The committed files the editor reads in place of the server's until the deploy serves them.
  const committed = [];

  /** The pages whose file this publish sends, by id: the file's content, and the stored draft it was read from, null for none. */
  const sentPages = new Map();
  // Every page with a draft that goes, not just the open one; a page committed and waiting for its deploy goes again only with an edit made since.
  for (const entry of siteState.siteDraft.pages) {
    if (!want(`page-${entry.id}`) || (pageState.pendingPublished.has(entry.id) && !pageState.pendingChanged(entry.id))) continue;
    const key = `urd-draft-${entry.id}`;
    // Not live: committed and waiting for its deploy, marked as gone out hidden before its file, or not on the live site at all.
    const marked = notLiveIds.has(entry.id) && !pageState.pendingPublished.has(entry.id);
    const isNew = pageState.pendingPublished.has(entry.id) || marked || !siteState.site.pages.some((p) => p.id === entry.id);
    const raw = localStorage.getItem(key);
    let page = null;
    if (entry.id === pageState.pageId && (pageState.store.hasDraft() || isNew)) {
      page = pageState.store.data;
    } else if (entry.id !== pageState.pageId) {
      if (raw) {
        try {
          page = liftPageFile(JSON.parse(raw), siteState.siteStore.data);
        } catch { /* a corrupt draft is skipped */ }
      }
    }
    // A page marked as gone out hidden, whose draft this browser does not hold, cannot go: its entry stays hidden, and its mark stands.
    if (!page && marked) {
      if (!left.pages.includes(entry.id)) left.pages.push(entry.id);
      continue;
    }
    // A new page always goes with a page file, a blank one where its draft is missing.
    const blank = !page;
    if (blank && isNew) page = pageState.blankPage(entry);
    if (!page) continue;
    // A copy is materialised, the draft in memory untouched until the commit is in.
    const out = copyJSON(page);
    // Unpublished images become their own files in media/ in the same commit.
    files.push(...materializeImages(out));
    files.push({ path: entry.file, content: JSON.stringify(out, null, 2) + '\n', encoding: 'utf-8' });
    sentPages.set(entry.id, { entry, out, raw, blank });
    onItsWay.set(key, out);
    publishedTitles.push(entry.title);
    const notOnPhone = pageState.phoneUnchecked(entry.id, out.sections);
    if (notOnPhone.length) unchecked.push({ id: entry.id, title: entry.title, sections: notOnPhone });
    goneOut.push([entry.id, out.sections]);
    const open = entry.hidden ? null : pageFills(out);
    if (open && open.own + open.contact) unfilled.push({ title: entry.title, ...open });
    // A new page keeps its draft as the source until its deploy is served.
    if (isNew) newPageIds.push(entry.id);
    // A page back after a publish deleted it is read as it goes, and not as deleted.
    if (!isNew || pageState.held.has(entry.file)) committed.push([entry.file, out]);
  }

  // Pages that wait and do not go though every part was to: their stored draft cannot be read.
  const pagesWait = historyState.unpublished.some((part) => part.kind === 'page' && !sentPages.has(part.id));

  // The site settings as they go out, each page not live yet that stays behind marked hidden; they go with a page whose entry went out hidden.
  const siteGoes = want('site') || [...sentPages.keys()].some((id) => notLiveIds.has(id));
  let siteOut = null;
  if (siteGoes && siteState.siteStore.hasDraft()) {
    // A copy here too, the draft in memory untouched until the commit is in.
    siteOut = outSite(copyJSON(siteState.siteDraft), left.pages);
    files.push(...materializeSiteImages(siteOut));
    files.push({ path: 'content/site.json', content: JSON.stringify(siteOut, null, 2) + '\n', encoding: 'utf-8' });
    committed.push(['content/site.json', siteOut]);
    // The theme as render-blocking light-dark() CSS, one file for every page.
    files.push({ path: 'content/theme.css', content: buildThemeCss(siteOut.theme), encoding: 'utf-8' });
    draftKeys.push('urd-draft-site');
    // What in the site settings changed, named for the commit message.
    const eq = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
    if (!eq(siteState.site.theme, siteOut.theme)) publishedTitles.push(ta('publish.part.theme'));
    if (!eq(siteState.site.nav, siteOut.nav)) publishedTitles.push(ta('publish.part.nav'));
    if (!eq(siteState.site.footer, siteOut.footer)) publishedTitles.push(ta('publish.part.footer'));
    if (!eq(siteState.site.pages, siteOut.pages)) publishedTitles.push(ta('publish.part.pages'));
    if (!eq(siteState.site.grid, siteOut.grid)) publishedTitles.push(ta('publish.part.grid'));
    if ((siteState.site.site.icon ?? null) !== (siteOut.site.icon ?? null)) publishedTitles.push(ta('publish.part.icon'));
    const { icon: a, ...restA } = siteState.site.site;
    const { icon: b, ...restB } = siteOut.site;
    if (!eq(restA, restB)) publishedTitles.push(ta('publish.part.siteInfo'));
  }

  // The site the commit stands on: the settings as they go out, else the draft where they go, else the live ones.
  const siteGoing = siteOut ?? copyJSON(siteGoes ? siteState.siteDraft : siteState.site);

  // Collections: the changed files, the index and the deletions; while the index could not be read, nothing of them is written or deleted.
  const changedCollections = collectionsState.collectionsUnavailable ? [] : Object.entries(collectionsState.collectionStores).filter(([id, st]) => st.hasDraft() && want(`collection-${id}`));
  // The collections' list, its deletes and the legacy index go with the list's own part.
  const indexGoes = want('collections');
  let indexOut = null;
  /** The collections that go, by id, and every collection as the publish was read. */
  const sentCollections = new Map();
  const listedCollections = [...collectionsState.collectionIds];
  /** A page's data as the commit leaves it. */
  const pageGoing = async (entry) => sentPages.get(entry.id)?.out ?? pageState.readPagePublished(entry);
  if (!collectionsState.collectionsUnavailable && (changedCollections.length || (indexGoes && (indexPending(collectionsState.collectionsIndexStore?.hasDraft() ?? false, collectionsState.legacyIndexIds) || collectionsState.legacyIndexIds !== null)))) {
    for (const [id, st] of changedCollections) {
      const out = copyJSON(st.data);
      sentCollections.set(id, out);
      for (const entry of out.entries) materializeEntryImages(entry, files, collectionsState.plainTitle(entry.title));
      files.push({ path: `content/samlinger/${id}.json`, content: JSON.stringify(out, null, 2) + '\n', encoding: 'utf-8' });
      if (!FEED_KINDS.includes(out.kind) && FEED_KINDS.includes(collectionsState.publishedCollections[id]?.kind)) {
        // A collection changed to a kind without a feed loses the feed it had.
        files.push({ path: `content/samlinger/${id}.xml`, delete: true });
      }
      draftKeys.push(`urd-draft-collection-${id}`, `urd-draft-samling-${id}`);
    }
    const index = copyJSON(collectionsState.collectionsIndexStore?.data ?? null);
    const plan = planIndexPublish({
      ids: listedCollections,
      hasDraft: collectionsState.collectionsIndexStore?.hasDraft() ?? false,
      published: (await fetchIndex(INDEX_PATH))?.samlinger ?? null,
      legacy: collectionsState.legacyIndexIds,
    });
    // A dated collection gets its RSS feed in the same publish, its addresses from the admin's origin.
    for (const [id, out] of sentCollections) {
      if (!FEED_KINDS.includes(out.kind)) continue;
      files.push({
        path: `content/samlinger/${id}.xml`,
        content: buildRssXml({
          title: out.name ?? id,
          origin: location.origin,
          path: `/content/samlinger/${id}.xml`,
          page: (await pageOfCollection(id, siteGoing.pages ?? [], pageGoing))?.path,
          // An entry's link as the page draws it (resolveLink): a page, a spot on it or an address; one that goes nowhere leads to the collection's page.
          items: out.entries.map((e) => {
            // A spot without a page is on the page the block stands on, and the entry leads to that page.
            const link = e.page || e.href ? resolveLink(e, siteGoing.pages ?? []) : null;
            return { id: e.id, title: collectionsState.plainTitle(e.title), text: collectionsState.plainTitle(e.text), date: e.date, href: link && !link.missing ? link.href : undefined };
          }),
        }),
        encoding: 'utf-8',
      });
    }
    if (indexGoes && plan.writeIndex) {
      // The list as it goes out: without a new collection that stays behind.
      indexOut = index;
      indexOut.samlinger = (indexOut.samlinger ?? []).filter((id) => !left.collections.includes(id));
      files.push({ path: INDEX_PATH, content: JSON.stringify(indexOut, null, 2) + '\n', encoding: 'utf-8' });
      draftKeys.push(INDEX_DRAFT_KEY);
    }
    // Collections removed from the index are deleted from the repo with their feeds; one also created in the same publish keeps the create.
    const created = new Set(files.map((f) => f.path));
    for (const id of indexGoes ? plan.deleteIds : []) {
      for (const path of [`content/samlinger/${id}.json`, `content/samlinger/${id}.xml`]) {
        if (!created.has(path)) files.push({ path, delete: true });
      }
    }
    if (indexGoes && plan.deleteLegacy) files.push({ path: LEGACY_INDEX_PATH, delete: true });
    if (changedCollections.length || indexOut || (indexGoes && plan.deleteIds.length)) publishedTitles.push(ta('publish.part.collections'));
  }

  // The templates go as their files in content/maler/ and their index, their images materialised.
  const templatesGo = want('templates');
  const sentTemplates = new Map();
  let templatesOut = null;
  const changedTemplates = templatesGo ? Object.entries(templatesState.templateStores).filter(([, st]) => st.hasDraft()) : [];
  if (templatesGo && (changedTemplates.length || templatesState.templatesIndexStore?.hasDraft())) {
    for (const [id, st] of changedTemplates) {
      const out = copyJSON(st.data);
      materializeTemplate(out, files);
      sentTemplates.set(id, out);
      files.push({ path: `content/maler/${id}.json`, content: JSON.stringify(out, null, 2) + '\n', encoding: 'utf-8' });
      draftKeys.push(`urd-draft-template-${id}`, `urd-draft-mal-${id}`);
    }
    if (templatesState.templatesIndexStore?.hasDraft()) {
      templatesOut = copyJSON(templatesState.templatesIndexStore.data);
      files.push({ path: 'content/maler.json', content: JSON.stringify(templatesOut, null, 2) + '\n', encoding: 'utf-8' });
      draftKeys.push('urd-draft-templates', 'urd-draft-maler');
      // A template taken off the index is deleted, unless the same publish creates it.
      const publishedIndex = await readSiteFileSurely('/content/maler.json') ?? templatesState.templatesIndexStore.published() ?? {};
      const created = new Set(files.map((f) => f.path));
      for (const id of publishedIndex.maler ?? []) {
        const path = `content/maler/${id}.json`;
        if (!templatesOut.maler?.includes(id) && !created.has(path)) files.push({ path, delete: true });
      }
    }
    publishedTitles.push(ta('publish.part.templates'));
  }

  // Plugin changes (enabled/disabled/added) are published as plugins.json, and a removed plugin's folder is deleted in the same commit.
  let pluginsOut = null;
  if (want('plugins') && pluginsState.pluginsStore?.hasDraft()) {
    const { remove = [], ...index } = $state.snapshot(pluginsState.pluginsStore.data);
    pluginsOut = { index, remove };
    files.push({ path: 'plugins/plugins.json', content: JSON.stringify(index, null, 2) + '\n', encoding: 'utf-8' });
    // A folder name the guard would refuse is left out, so it never stops the rest of the publish.
    for (const id of remove) if (/^[a-z0-9][a-z0-9-]*$/.test(id)) files.push({ path: `plugins/${id}`, delete: true });
    draftKeys.push('urd-draft-plugins');
    publishedTitles.push(ta('publish.part.plugins'));
  }

  // The redirects (ADR-0015): the list and the host's file, the repository's `_redirects` read first; where it cannot be read, the list waits.
  let redirectsWait = false;
  let redirectsOut = null;
  if (want('redirects') && redirectsState.redirectsStore?.hasDraft()) {
    if (await redirectsState.ensureHostFileKnown()) {
      redirectsOut = copyJSON(redirectsState.redirectsStore.data);
      const list = { version: 1, rules: redirectsOut.rules };
      files.push({ path: 'content/redirects.json', content: JSON.stringify(list, null, 2) + '\n', encoding: 'utf-8' });
      files.push({ path: '_redirects', content: toHostFile(list.rules), encoding: 'utf-8' });
      draftKeys.push('urd-draft-redirects');
      publishedTitles.push(ta('publish.part.redirects'));
    } else {
      redirectsWait = true;
    }
  }

  // Every page but the front page gets its own <path>/index.html, a copy of the root index.html, on every publish.
  try {
    const html = await readRootIndex();
    for (const p of siteGoing.pages) {
      // A hidden page has no address of its own on the published site (its redirect or «not found» answers there).
      if (p.path !== '/' && !p.hidden) {
        files.push({ path: `${p.path.slice(1)}/index.html`, content: html, encoding: 'utf-8' });
      }
    }
  } catch { /* a page keeps the copy it has, and a new one gets its own at the next publish */ }

  // The sitemap and robots.txt, written on every publish from the admin's origin.
  files.push({ path: 'sitemap.xml', content: buildSitemapXml(siteGoing.pages, location.origin), encoding: 'utf-8' });
  files.push({ path: 'robots.txt', content: buildRobotsTxt(location.origin), encoding: 'utf-8' });

  // The media files the tidy moves, each from its root path to its folder.
  for (const move of pendingMoves) files.push({ path: move.to, from: move.from });

  const created = new Set(files.map((f) => f.path));
  // Deleted and moved pages, against the published site.json; a path the same commit creates is never deleted.
  const del = (path) => { if (!created.has(path)) files.push({ path, delete: true }); };
  const removed = siteState.site.pages.filter((p) => !siteGoing.pages.some((q) => q.id === p.id));
  for (const p of siteState.site.pages) {
    const still = siteGoing.pages.find((q) => q.id === p.id);
    if (!still) {
      del(p.file);
      if (!created.has(p.file)) committed.push([p.file, null]);
      if (p.path !== '/') del(`${p.path.slice(1)}/index.html`);
    } else if (still.path !== p.path && p.path !== '/') {
      del(`${p.path.slice(1)}/index.html`);
    }
    // A page hidden since: its address copy goes, so the host answers with its redirect or «not found».
    if (still?.hidden && still.path !== '/') del(`${still.path.slice(1)}/index.html`);
  }

  // The warnings before the commit, asked as one question with a section each.
  const warnings = [];
  // A page name or address turned down belongs to the site settings, and is told where they go.
  const refused = siteGoes ? siteState.refusedPageFields() : [];
  if (refused.length) {
    warnings.push({
      heading: ta('confirm.pageFields.title'),
      lines: refused.map((f) => { const { key, vars } = refusedPageFieldLine(f); return ta(key, vars); }),
    });
  }
  // Rules that cannot do what they say: one that hides a shown page, a circle, or one left out of the file as unsound.
  const ruleIssues = redirectIssues(redirectsState.redirectRules, siteGoing.pages);
  const badRules = redirectsState.redirectRules.map((rule, i) => ({ rule, issue: ruleIssues[i] })).filter((r) => r.issue?.level === 'error');
  // Lines of a `_redirects` written by hand that the list cannot hold go as publishing first writes the file.
  const unkept = files.some((f) => f.path === '_redirects') ? redirectsState.unkeptLines : 0;
  if (badRules.length || redirectsWait || unkept) {
    warnings.push({
      heading: ta('confirm.redirects.title'),
      lines: [
        ...badRules.map(({ rule, issue }) => ta('confirm.redirects.line', { from: readableFrom(rule.from), issue: ta(`redirect.issue.${issue.key}`, { page: issue.page ?? '' }) })),
        ...(unkept ? [ta('confirm.redirects.unkept', { count: unkept })] : []),
        ...(redirectsWait ? [ta('confirm.redirects.wait')] : []),
      ],
    });
  }
  // A page with parts of its template in [brackets] not yet filled in, and the seller's details.
  if (unfilled.length) {
    const haveDetails = hasSellerDetails(siteState.siteDraft);
    warnings.push({
      heading: ta('confirm.fills.title'),
      lines: unfilled.flatMap((page) => [
        ...(page.own ? [ta('confirm.fills.line', { page: page.title, count: page.own })] : []),
        ...(page.contact ? [ta(haveDetails ? 'confirm.fills.contactCopy' : 'confirm.fills.contactMissing', { page: page.title })] : []),
      ]),
    });
  }
  // A basket that leads nowhere, read from the pages as they go out.
  if (await basketLeadsNowhere(siteGoing, pageGoing)) {
    warnings.push({ heading: ta('confirm.basket.title'), lines: [ta('confirm.basket.line')] });
  }
  // Sections whose layout changed on the desktop and that have not stood in the phone view since: a reminder to look at them there, with the way to the first.
  let lookedOnPhone = false;
  if (unchecked.length) {
    warnings.push({
      heading: ta('confirm.phone.title'),
      lines: unchecked.map((page) => ta('confirm.phone.line', { page: page.title, count: page.sections.length })),
      action: {
        label: ta('confirm.phone.look'),
        run: () => {
          lookedOnPhone = true;
          void shellState.lookOnPhone(unchecked[0].id, unchecked[0].sections[0]);
        },
      },
    });
  }
  const conflict = await updaterState.checkConflict(files, siteGoing.pages, siteState.site.pages);
  if (conflict.warning) warnings.push(conflict.warning);
  if (warnings.length) {
    const ok = await shellState.askConfirm({ title: ta('confirm.beforePublish'), sections: warnings, okLabel: ta('confirm.publishAnyway') });
    if (!ok) {
      // The advice to reload belongs to someone else's publish; a page field alone is fixed where it stands; a look on the phone is no cancelled publish to report.
      if (!lookedOnPhone) sayPublish(ta(conflict.warning ? 'status.publishAborted' : 'status.publishCancelled'), 'error');
      else leavePublishing();
      return;
    }
  }
  if (refused.length) siteState.dropTypedPageFields();

  // A file named by its content (a PDF a page and the footer both link to) may be gathered from several drafts: it is sent once, the last copy as git would keep it.
  let sent = [...new Map(files.map((file) => [file.path, file])).values()];
  // A saved point holds the pages this publish changes as they are before it.
  const pagesBefore = await savedPointsState.pagesBefore([...[...sentPages.values()].map(({ entry }) => entry), ...removed]);
  let res = null;
  try {
    // More pictures than the commit's call takes go ahead in batches, each coming back as its blob with the receipt the commit takes it by.
    for (const batch of picturesAhead(sent)) {
      res = await fetch('/api/github/blobs', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ files: batch }),
      });
      if (!res.ok) break;
      const ahead = new Map((await res.json()).blobs.map((blob) => [blob.path, blob]));
      sent = sent.map((file) => ahead.get(file.path) ?? file);
    }
    if (!res || res.ok) {
      const body = {
        message: ta('publish.commitMessage', { titles: publishedTitles.join(', ') || ta('publish.theSite') }),
        files: sent,
        // The HEAD the conflict check gave, which the server holds the commit to.
        ...(conflict.head ? { expect: conflict.head } : {}),
      };
      res = await fetch('/api/github/commit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
    }
  } catch {
    // A network error is handled below.
    res = null;
  }

  if (res?.ok) {
    const { sha } = await res.json().catch(() => ({}));
    // What stands now is set against what went: a change made while the commit was on its way still waits.
    const before = await readUndone(sentPages, removed);
    otherTabsState.take();
    const paths = new Set(files.map((f) => f.path));
    const deleted = new Set(files.filter((f) => f.delete).map((f) => f.path));
    // New HEAD = our commit: the conflict baseline moves forward, for what went; what stays here is as old as it was.
    const went = new Set([...draftKeys, ...[...sentPages.keys()].map((id) => `urd-draft-${id}`)]);
    const texts = new Map([
      ['urd-draft-site', siteOut], ['urd-draft-redirects', redirectsOut], ['urd-draft-plugins', pluginsOut?.index], [INDEX_DRAFT_KEY, indexOut], ['urd-draft-templates', templatesOut],
      ...[...sentPages].map(([id, page]) => [`urd-draft-${id}`, page.out]),
      ...[...sentCollections].map(([id, out]) => [`urd-draft-collection-${id}`, out]),
      ...[...sentTemplates].map(([id, out]) => [`urd-draft-template-${id}`, out]),
    ].filter(([, out]) => out).map(([key, out]) => [key, JSON.stringify(out)]));
    savedPointsState.pointsPublished({ sha, pages: pagesBefore, paths, moves: pendingMoves }).catch((err) => console.error('Urd: the saved points did not follow the publish', err));
    updaterState.publishedAs(sha, [...new Set([...storedDrafts(), ...heldStores().map((store) => store.key)])].filter((key) => !went.has(key)), [...went], new Map([...texts].map(([key, text]) => [key, contentHash(text)])));
    setMoves([]);
    for (const key of draftKeys) sendOff(key, texts.get(key));
    // The pages that went count as checked on the phone as they went (lib/phone-check.js).
    for (const [id, sections] of goneOut) pageState.phoneChecked(id, sections);
    // Each store that went takes what went out as its baseline, and the paths of the pictures that went; a store kept back keeps its own.
    if (siteOut) {
      // The draft keeps a page left behind shown, and stands as a draft where it differs from the settings as they went out.
      const draft = copyJSON(siteState.siteDraft);
      materializeSiteImages(draft, paths);
      siteState.site = siteOut;
      siteState.siteStore = storeAfterPublish('urd-draft-site', siteOut, draft, shellState.draftSaveError);
      siteState.linkSiteDraft();
    }
    if (redirectsOut) redirectsState.adoptPublished(redirectsOut);
    if (pluginsOut) {
      // The removals that went are done, and are not carried into the next draft.
      const { remove = [], ...draft } = copyJSON(pluginsState.pluginsStore.data);
      const since = remove.filter((id) => !pluginsOut.remove.includes(id));
      pluginsState.pluginsStore = storeAfterPublish('urd-draft-plugins', pluginsOut.index, since.length ? { ...draft, remove: since } : draft, shellState.draftSaveError);
      pluginsState.syncPluginsView();
    }
    if (collectionsState.collectionsIndexStore) {
      // The list as it went out; the draft keeps a collection left behind.
      if (indexOut) collectionsState.collectionsIndexStore = storeAfterPublish(INDEX_DRAFT_KEY, indexOut, copyJSON(collectionsState.collectionsIndexStore.data), shellState.draftSaveError);
      if (paths.has(LEGACY_INDEX_PATH)) {
        collectionsState.legacyIndexIds = null;
        try { localStorage.setItem(LEGACY_DELETED_KEY, '1'); } catch { /* without the marker, a reload before the deploy merges the legacy index again */ }
      }
      // With the list, a collection taken off it is gone.
      collectionsState.publishedCollections = {
        ...Object.fromEntries(Object.entries(collectionsState.publishedCollections).filter(([id]) => !indexGoes || listedCollections.includes(id))),
        ...Object.fromEntries(sentCollections),
      };
      for (const [id, out] of sentCollections) {
        // A collection deleted since has no store.
        if (!collectionsState.collectionStores[id]) continue;
        const now = copyJSON(collectionsState.collectionStores[id].data);
        for (const entry of now.entries) materializeEntryImages(entry, paths, collectionsState.plainTitle(entry.title));
        collectionsState.collectionStores[id] = storeAfterPublish(`urd-draft-collection-${id}`, out, now, shellState.draftSaveError, `urd-draft-samling-${id}`);
      }
      // One deleted by the publish and brought back since is a new one, which goes with its file.
      for (const [id, store] of Object.entries(collectionsState.collectionStores)) {
        if (deleted.has(`content/samlinger/${id}.json`)) collectionsState.collectionStores[id] = storeAfterPublish(`urd-draft-collection-${id}`, null, copyJSON(store.data), shellState.draftSaveError);
      }
      collectionsState.syncCollectionsView();
    }
    if (templatesState.templatesIndexStore && templatesGo) {
      if (templatesOut) {
        templatesState.templatesIndexStore = storeAfterPublish('urd-draft-templates', templatesOut, copyJSON(templatesState.templatesIndexStore.data), shellState.draftSaveError, 'urd-draft-maler');
      }
      templatesState.publishedTemplates = {
        ...Object.fromEntries(Object.entries(templatesState.publishedTemplates).filter(([id]) => !templatesOut || templatesOut.maler?.includes(id))),
        ...Object.fromEntries(sentTemplates),
      };
      for (const [id, out] of sentTemplates) {
        if (!templatesState.templateStores[id]) continue;
        const now = copyJSON(templatesState.templateStores[id].data);
        materializeTemplate(now, paths);
        templatesState.templateStores[id] = storeAfterPublish(`urd-draft-template-${id}`, out, now, shellState.draftSaveError, `urd-draft-mal-${id}`);
      }
      for (const [id, store] of Object.entries(templatesState.templateStores)) {
        if (deleted.has(`content/maler/${id}.json`)) templatesState.templateStores[id] = storeAfterPublish(`urd-draft-template-${id}`, null, copyJSON(store.data), shellState.draftSaveError);
      }
      templatesState.pushTemplatesToPreview();
    }
    siteState.grid = { snap: true, ...siteState.siteDraft.grid };
    for (const [id, page] of sentPages) landPage(id, page, newPageIds.includes(id), before, paths);
    for (const entry of removed) keepRemoved(entry, before);
    historyState.picturesSent(paths);
    // A page whose file went is live; one not live yet left behind while the site settings went out stands hidden in them, and is marked not live until its file goes.
    const notLive = new Set([...notLiveIds].filter((id) => !sentPages.has(id) && siteState.siteDraft.pages.some((p) => p.id === id)));
    if (siteOut) for (const id of left.pages) notLive.add(id);
    writeNotLive(notLive);
    historyState.markPublished(parts ? [...parts, ...(siteOut ? ['site'] : [])] : null, { whole: !parts && !pagesWait && !redirectsWait, readAt });
    historyState.updateDirty();
    void (async () => {
      await savedState.afterPublish(staleSaves);
      // The parts left behind that stand in this browser alone are saved, so they wait on the drafts branch as the rest goes live.
      if (keptParts.length && savedState.savedAvailable) await savedState.saveDrafts({ names: keptParts, device: draftsState.browserName, quiet: true, auto: true, published: true });
    })();
    // After every draft went out, nothing is kept for later; after the ticked ones, those still waiting stay unticked.
    if (parts) draftsState.keepLaterOf(keptParts);
    else draftsState.clearLater();
    const wave = pageState.held.hold(committed);
    lastPublishAt = Date.now();
    void updaterState.loadHistory();
    sayPublish(ta('status.published'), 'busy');
    updaterState.awaitPublishDeploy(files, () => pageState.held.release(wave));
    return true;
  } else if (res?.status === 401) {
    const data = await res.json().catch(() => null);
    sayPublish(data?.code === 'loginExpired'
      ? ta('status.loginExpired')
      : ta('status.loginRequired', { reason: taApiError(data) ?? ta('status.unknownReason') }), 'error');
    await shellState.checkAuth();
  } else if (res?.status === 403) {
    sayPublish(taApiError(await res.json().catch(() => null)) ?? ta('status.noPublishAccess'), 'error');
  } else if (res?.status === 409) {
    // Another publish came in meanwhile: the drafts and baseSha stand, so a retry checks for conflicts again.
    sayPublish(ta('status.publishRace'), 'error');
  } else if (res) {
    const data = await res.json().catch(() => null);
    // The files the moves name are not at the root: the moves are dropped, and the documents go with the next publish.
    if (data?.code === 'moveMissing') setMoves([]);
    if (data?.code === 'githubUnavailable') sayGithubDown();
    else sayPublish(taApiError(data) ?? ta('status.publishFailed'), 'error');
  } else {
    sayPublish(ta('status.publishUnavailable'), 'error');
  }
}

/** What the Publish button's count says to a screen reader: what waits, or, where parts are kept for later, what is ticked to go. */
const goingWords = $derived.by(() => {
  const n = pick.kept.length ? pick.going.size : historyState.unpublished.length;
  if (pick.kept.length) return ta(n === 1 ? 'publish.going.one' : 'publish.going', { n });
  return ta(n === 1 ? 'publish.waiting.one' : 'publish.waiting', { n });
});

/** What the other parts read and write through. */
export const publishState = {
  get lastPublishAt() { return lastPublishAt; },
  get pendingMoves() { return pendingMoves; },
  materializeField,
  materializeEntryImages,
  materializeBackground,
  materializeBlockImages,
  materializeSection,
  materializeImages,
  materializeSiteImages,
  askDiscard,
  discardDrafts,
  discard,
  publish,
  publishTicked,
  /** The parts Publish sends, by name, with the reason a part unticked goes anyway, and the parts kept for later. */
  get publishGoing() { return pick.going; },
  get publishForced() { return pick.forced; },
  get publishKept() { return pick.kept; },
  get goingWords() { return goingWords; },
  get mediaRootCount() { return mediaRootCount; },
  get mediaBusy() { return mediaBusy; },
  loadMediaFiles,
  tidyMedia,
};
