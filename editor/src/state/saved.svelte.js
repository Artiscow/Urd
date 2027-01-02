/**
 * The saved drafts (ADR-0032): the work kept on the drafts branch for another device, saved, opened by choice, and told of where new.
 */
import { ta, taApiError, adminLang } from '$engine/i18n.js';
import { flushDrafts, dropDraft } from '../lib/draftStore.js';
import { contentHash } from '$engine/imageTools.js';
import { keysByPart, partCanon, partOfName, meet, standing, counts, savedList, overwrites, publishedSaves } from '../lib/saved-model.js';
import { timeAgo, whenDone } from '../lib/time-ago.js';
import { ICONS } from '../lib/icons.js';
import { historyState } from './history.svelte.js';
import { shellState } from './shell.svelte.js';
import { pageState } from './page.svelte.js';
import { updaterState } from './updater.svelte.js';
import { templatesState } from './templates.svelte.js';
import { pluginsState } from './plugins.svelte.js';
import { collectionsState } from './collections.svelte.js';
import { siteState } from './site.svelte.js';
import { draftsState } from './drafts.svelte.js';
import { previewState } from './preview.svelte.js';
import { liftPageFile, liftSiteFile } from '$engine/migrate.js';
import { pageDiff } from '../lib/page-diff.js';

const SEEN_KEY = 'urd-saved-seen';
const NOTICED_KEY = 'urd-saved-noticed';
const LEFT_KEY = 'urd-saved-left';
/** How often a tab that comes back into view reads the index again, at most. */
const REREAD_EVERY = 60_000;
const ENDPOINT = '/api/github/drafts';
/** How long the load waits for the saved drafts in all before it goes on without them. */
const LOAD_WAIT = 5000;
/** The longest title, note and browser's name the drafts function keeps. */
const TITLE_MAX = 200;
const NOTE_MAX = 200;
const DEVICE_MAX = 40;
/** How long a saved draft handed over to a new tab waits for the tab to take it. */
const HAND_OVER_KEPT = 60_000;
/** The answers that say saving cannot be done here: no sign-in, no access, no publishing layer, or one not set up. */
const NOT_HERE = new Set([401, 403, 404, 503]);

/** Whether saving can be done here: null while unknown, false where there is no publishing layer or no sign-in with access. */
let available = $state(null);
/** The drafts branch's head as last read, and its index. */
let head = null;
let index = $state.raw({ version: 1, parts: {} });
/** Who is signed in, as the function names the one who saves. */
let login = $state('');
/** The hash of each saved part as this browser last saw it. */
let seen = $state.raw(readKept(SEEN_KEY));
/** The hash of each saved part as the Saved tab last showed it, which ends its being new here. */
let noticed = $state.raw(readKept(NOTICED_KEY));
/** When the parts a publish left behind were saved with it, in ms, by part: a save of the publish's own. */
let savedLeft = $state.raw(readKept(LEFT_KEY));
let busy = $state(false);
/** The saved pages' documents, by part, read as the Saved tab first opens, for their pictures: kept while their hash stands. */
let docs = $state.raw({});
/** The new parts the status line has already told of this session. */
const told = new Set();
/** Whether autosave has told this session of parts it could not write, so it says so once rather than every few minutes. */
let toldNotStored = false;
let lastRead = 0;

function readKept(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}

function keepSeen(next) {
  seen = next;
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(next));
  } catch { /* the storage is full: what was seen is read again from the next save */ }
}

function keepNoticed(next) {
  noticed = next;
  try {
    localStorage.setItem(NOTICED_KEY, JSON.stringify(next));
  } catch { /* the storage is full: the dot stands until it fits */ }
}

function keepLeft(next) {
  savedLeft = next;
  try {
    localStorage.setItem(LEFT_KEY, JSON.stringify(next));
  } catch { /* the storage is full: it holds for this session */ }
}

/** A call to the drafts function, with a time limit; a reply that is not JSON reads as a failure. */
async function call(path, init = {}, wait = 0) {
  const controller = new AbortController();
  const timer = wait > 0 ? setTimeout(() => controller.abort(), wait) : 0;
  try {
    const res = await fetch(path, { cache: 'no-store', ...init, signal: controller.signal });
    const body = await res.json().catch(() => null);
    return { ok: res.ok && body !== null, status: res.status, body };
  } catch {
    return { ok: false, status: 0, body: null };
  } finally {
    clearTimeout(timer);
  }
}

const post = (body) => call(ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

/** An index as the function gives it, or none for a reply of another shape. */
const indexOf = (body) => (body && body.index && typeof body.index.parts === 'object' && body.index.parts ? body.index : null);

/** The keys of every stored draft in this browser. */
function storedKeys() {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith('urd-draft-')) keys.push(key);
  }
  return keys;
}

/** A part's stored texts here, by key. */
function textsOf(name, byPart) {
  const texts = {};
  for (const key of byPart.get(name) ?? []) {
    const text = localStorage.getItem(key);
    if (text !== null) texts[key] = text;
  }
  return texts;
}

/** Each stored key's hash, kept while its text stands the same, so a long draft is hashed once per change of its own. */
const keyHashes = new Map();
function keyHash(key, text) {
  const kept = keyHashes.get(key);
  if (kept?.text === text) return kept.hash;
  const hash = contentHash(text);
  keyHashes.set(key, { text, hash });
  return hash;
}

/** A part's hash here from its keys' hashes, or null where this browser holds none of it. */
function hashOf(name, byPart) {
  const hashes = {};
  for (const key of byPart.get(name) ?? []) {
    const text = localStorage.getItem(key);
    if (text !== null) hashes[key] = keyHash(key, text);
  }
  return Object.keys(hashes).length ? contentHash(partCanon(hashes)) : null;
}

/** Where each part stands, following every change, the index and what was seen. */
const rows = $derived.by(() => {
  void historyState.edits;
  const byPart = keysByPart(storedKeys());
  return standing({ parts: historyState.unpublished, localHash: (name) => hashOf(name, byPart), saved: available ? index.parts : {}, seen });
});
const tally = $derived(counts(rows));
/** The Saved tab's rows: every saved part, the newest first. */
const list = $derived.by(() => {
  void historyState.edits;
  if (!available) return [];
  const byPart = keysByPart(storedKeys());
  return savedList({ saved: index.parts, localHash: (name) => hashOf(name, byPart), seen, noticed });
});
const fresh = $derived(list.filter((r) => r.fresh).length);

/** The meeting as the editor loaded, which the first notice of new saves waits for. */
let loadMeeting = Promise.resolve();

/**
 * Meets the saved drafts as the editor loads: a part held here exactly as seen saved, whose saved copy has left the branch, leaves this browser too.
 * @returns {Promise<void>|null} The meeting for the stores to wait for, or null where no part may leave
 */
function meetOnLoad() {
  const byPart = keysByPart(storedKeys());
  const mayLeave = Object.keys(seen).some((name) => hashOf(name, byPart) === seen[name]);
  const meeting = meetSaved(mayLeave);
  loadMeeting = meeting;
  return mayLeave ? meeting : null;
}

/** Reads the saved drafts' index and meets the drafts here with it; `mayLeave`: whether a part held here as it was saved leaves where its saved copy has. */
async function meetSaved(mayLeave) {
  try {
    const read = await call(ENDPOINT, {}, LOAD_WAIT);
    if (!read.ok || !indexOf(read.body)) {
      available = NOT_HERE.has(read.status) ? false : true;
      return;
    }
    available = true;
    head = read.body.head ?? null;
    index = indexOf(read.body);
    login = read.body.login ?? '';
    lastRead = Date.now();
    // The drafts are met as they stand, a change waiting to be written written first.
    flushDrafts();
    const byPart = keysByPart(storedKeys());
    const names = new Set([...Object.keys(index.parts), ...Object.keys(seen)]);
    const local = Object.fromEntries([...names].map((name) => [name, hashOf(name, byPart)]));
    const met = meet({ local, saved: index.parts, seen });
    if (mayLeave) {
      for (const name of met.dropLocal) {
        for (const key of byPart.get(name) ?? []) dropDraft(key);
      }
    }
    keepSeen(met.seen);
    keepNoticed(Object.fromEntries(Object.entries(noticed).filter(([name]) => index.parts[name])));
  } catch (err) {
    console.warn('Urd: the saved drafts were not met', err);
  }
}

/** The status line tells of the saved drafts this browser has not seen and has not been told of this session, with a way to the Drafts window's Saved tab. */
function noticeNew() {
  const news = list.filter((r) => r.fresh && !told.has(`${r.part}:${r.hash}`));
  if (!news.length) return;
  for (const r of news) told.add(`${r.part}:${r.hash}`);
  shellState.setStatus(ta(news.length === 1 ? 'saved.news.one' : 'saved.news', { n: news.length }), 'info', { label: ta('saved.show'), run: () => draftsState.openDrafts({ tab: 'saved' }) }, { about: 'news', icon: ICONS.panel_pages });
}

/** As the tab comes back into view, the index is read again, at most once a minute, and anything new is told. */
function watchSaves() {
  loadMeeting.then(noticeNew);
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible' || !available || busy || Date.now() - lastRead < REREAD_EVERY) return;
    lastRead = Date.now();
    // Another tab of this browser may have opened or saved meanwhile.
    seen = readKept(SEEN_KEY);
    noticed = readKept(NOTICED_KEY);
    const read = await call(ENDPOINT);
    if (!read.ok || !indexOf(read.body)) return;
    head = read.body.head ?? null;
    index = indexOf(read.body);
    login = read.body.login ?? '';
    noticeNew();
  });
}

/** Meets the saved drafts where they could not be read until now, as the sign-in comes back during work; no part leaves this browser. */
function readBack() {
  if (available === false) return meetSaved(false).then(noticeNew);
}

/** The words a part goes by, for the saved index and the questions. */
function titleOf(row) {
  const title = row.name ?? { site: ta('unpublished.site'), collections: ta('unpublished.collections'), templates: ta('canvas.tabMyTemplates'), plugins: ta('panel.plugins'), redirects: ta('ui.redirects') }[row.kind] ?? row.part;
  return String(title).slice(0, TITLE_MAX);
}

const whenOf = (iso) => timeAgo(new Date(iso).getTime(), adminLang()) || ta('history.now');

/** Reads the index again, for a save or a removal that found it moved. */
async function readAgain() {
  const read = await call(ENDPOINT);
  if (!read.ok || !indexOf(read.body)) {
    shellState.setStatus(taApiError(read.body) ?? ta('saved.readFailed'), 'error');
    return false;
  }
  available = true;
  head = read.body.head ?? null;
  index = indexOf(read.body);
  login = read.body.login ?? '';
  return true;
}

/**
 * A save of the parts named, or every part in this browser alone, asking first where one was saved elsewhere since; `quiet` leaves such a part out.
 * @param {{names?: string[]|null, note?: string, device?: string, quiet?: boolean, auto?: boolean, published?: boolean}} [opts] `published`: the parts a publish left behind
 * @returns {Promise<boolean>} Whether anything was saved
 */
async function save({ names = null, note = '', device = '', quiet = false, auto = false, published = false } = {}) {
  if (busy || available === false) return false;
  busy = true;
  try {
    // A sign-in about to be renewed is renewed before the save reaches GitHub.
    await shellState.renewIfDue();
    for (let attempt = 0; attempt < 2; attempt++) {
      if (!(await readAgain())) return false;
      // The head the index was read at, posted as it is even where the index is read again meanwhile.
      const expect = head;
      flushDrafts();
      const byPart = keysByPart(storedKeys());
      const now = standing({ parts: historyState.unpublished, localHash: (name) => hashOf(name, byPart), saved: index.parts, seen });
      const asked = now.filter((r) => r.band === 'browser' && (!names || names.includes(r.part)));
      const words = { ...(note ? { note: note.slice(0, NOTE_MAX) } : {}), ...(device ? { device: device.slice(0, DEVICE_MAX) } : {}) };
      let writes = asked.map((r) => {
        const keys = textsOf(r.part, byPart);
        const base = updaterState.begunAt(Object.keys(keys));
        return { name: r.part, keys, hash: hashOf(r.part, byPart), title: titleOf(r), ...words, ...(base ? { base } : {}) };
      }).filter((w) => Object.keys(w.keys).length && w.hash);
      const left = asked.length - writes.length;
      const tellLeft = () => {
        if (auto && toldNotStored) return;
        if (auto) toldNotStored = true;
        shellState.setStatus(ta('saved.notStored'), 'error');
      };
      const over = overwrites(writes.map((w) => w.name), index.parts, seen);
      if (quiet) writes = writes.filter((w) => !over.includes(w.name));
      if (!writes.length) {
        if (left) tellLeft();
        return false;
      }
      if (over.length && !quiet) {
        const ok = await shellState.askConfirm({
          title: ta('saved.overTitle'),
          lines: over.map((name) => ta('saved.overLine', { name: titleOf(now.find((r) => r.part === name) ?? { part: name, ...partOfName(name) }), when: whenOf(index.parts[name].savedAt), who: index.parts[name].saver })),
          okLabel: ta('saved.overOk'),
        });
        if (!ok) return false;
      }
      const res = await post({ expect, writes });
      if (res.status === 409 && res.body?.code === 'draftsRace' && attempt === 0) continue;
      if (res.status === 409 && res.body?.code === 'draftsRace') {
        // A second race in a row: the head as it stands is kept, and the next save reads from it.
        if (res.body.head) head = res.body.head;
        shellState.setStatus(ta('saved.failed'), 'error');
        return false;
      }
      if (!res.ok || !indexOf(res.body)) {
        shellState.setStatus(taApiError(res.body) ?? ta('saved.failed'), 'error');
        return false;
      }
      head = res.body.head;
      index = indexOf(res.body);
      const next = { ...seen };
      for (const w of writes) next[w.name] = w.hash;
      keepSeen(next);
      const timeOf = (name) => new Date(index.parts[name]?.savedAt ?? Date.now()).getTime();
      const savedAt = Math.max(...writes.map((w) => timeOf(w.name)));
      if (published) keepLeft(Object.fromEntries(writes.map((w) => [w.name, timeOf(w.name)])));
      if (left) tellLeft();
      else if (!auto) shellState.setStatus(ta('save.toDraftsAt', { time: whenDone(savedAt, adminLang()) }), 'ok', null, { about: 'saved' });
      return true;
    }
    return false;
  } finally {
    busy = false;
  }
}

/** Whether the lists a part belongs to were read as the editor opened, so a saved draft can be put in place. */
function partStands(name) {
  const { kind } = partOfName(name);
  if (kind === 'collections' || kind === 'collection') return Boolean(collectionsState.collectionsIndexStore);
  if (kind === 'templates') return Boolean(templatesState.templatesIndexStore);
  return kind !== 'plugins' || Boolean(pluginsState.pluginsStore);
}

/**
 * Writes a saved part into the history's state object: each store of the part takes the saved draft, or its published state where the part holds none.
 */
function applyKeys(state, name, keys) {
  const parse = (key) => JSON.parse(keys[key]);
  const of = partOfName(name);
  if (of.kind === 'site') state.site = parse('urd-draft-site');
  else if (of.kind === 'plugins') state.plugins = parse('urd-draft-plugins');
  else if (of.kind === 'redirects') state.redirects = parse('urd-draft-redirects');
  else if (of.kind === 'collections') {
    state.collectionsIndex = keys['urd-draft-collections:index'] ? parse('urd-draft-collections:index') : collectionsState.collectionsIndexStore.published();
  } else if (of.kind === 'collection') state.collections = { ...state.collections, [of.id]: parse(`urd-draft-collection-${of.id}`) };
  else if (of.kind === 'templates') {
    const templatesIndex = keys['urd-draft-templates'] ? parse('urd-draft-templates') : templatesState.templatesIndexStore.published();
    const templates = {};
    for (const id of templatesIndex.maler ?? []) {
      const key = `urd-draft-template-${id}`;
      const doc = keys[key] ? parse(key) : (templatesState.templateStores[id]?.published() ?? templatesState.publishedTemplates[id] ?? null);
      if (doc) templates[id] = doc;
    }
    state.templatesIndex = templatesIndex;
    state.templates = templates;
  } else if (of.kind === 'page') {
    if (of.id === pageState.pageId) state.page = parse(`urd-draft-${of.id}`);
    else state.others = { ...state.others, [of.id]: parse(`urd-draft-${of.id}`) };
  }
}

/** Reads saved parts' texts as the branch holds them now, parsed; a part that cannot be read is left out. */
async function readParts(names) {
  const read = await call(`${ENDPOINT}?parts=${names.join(',')}`);
  if (!read.ok) return { ok: false, body: read.body, keys: {} };
  // The head stays the one the index was read at, so a save or a removal is never posted against an index older than its head.
  const keys = {};
  for (const name of names) {
    try {
      const text = read.body.parts?.[name];
      if (text) keys[name] = JSON.parse(text).keys;
    } catch { /* a part that cannot be read stays out */ }
  }
  return { ok: true, body: read.body, keys };
}

/**
 * «Open here»: the saved part in place of this browser's as one undo step, with the saved site settings for a page not listed here; own changes ask first.
 */
async function openSaved(name) {
  const of = partOfName(name);
  const names = [name];
  if (of.kind === 'page' && !siteState.siteDraft?.pages.some((p) => p.id === of.id)) {
    if (!index.parts.site) {
      shellState.setStatus(ta('saved.noPlace', { name: index.parts[name]?.title || of.id }), 'error');
      return;
    }
    names.push('site');
  }
  // The saved site settings bring the pages they list that are neither here nor live, so no page goes out blank; one whose content was not saved stops the opening.
  if (names.includes('site')) {
    const site = await readParts(['site']);
    let pages = [];
    try {
      pages = JSON.parse(site.keys.site?.['urd-draft-site'] ?? 'null')?.pages ?? [];
    } catch { /* a site part that cannot be read is said below */ }
    for (const page of pages) {
      const here = siteState.siteDraft?.pages.some((p) => p.id === page.id) || siteState.site?.pages.some((p) => p.id === page.id);
      if (here || names.includes(`page-${page.id}`)) continue;
      if (!index.parts[`page-${page.id}`]) {
        shellState.setStatus(ta('saved.pageMissing', { name: page.title || page.id }), 'error');
        return;
      }
      names.push(`page-${page.id}`);
    }
  }
  const mine = names.map((n) => list.find((r) => r.part === n)).filter((r) => r?.here === 'mine');
  if (mine.length) {
    const ok = await shellState.askConfirm({
      title: ta('saved.openTitle'),
      lines: mine.map((r) => ta('saved.openLine', { name: titleOf(r), who: r.saver, when: whenOf(r.savedAt) })),
      okLabel: ta('saved.openOk'),
    });
    if (!ok) return;
  }
  const read = await readParts(names);
  if (!read.ok || names.some((n) => !read.keys[n] || !partStands(n))) {
    shellState.setStatus(taApiError(read.body) ?? ta('saved.readFailed'), 'error');
    return;
  }
  const others = names.map(partOfName).filter((p) => p.kind === 'page' && p.id !== pageState.pageId).map((p) => p.id);
  historyState.pushHistory('use-saved', { pages: others });
  const state = JSON.parse(historyState.snapshot(others));
  for (const n of names) applyKeys(state, n, read.keys[n]);
  historyState.restore(JSON.stringify(state));
  // A draft begun on another device is as old as it was there.
  for (const n of names) for (const key of Object.keys(read.keys[n])) updaterState.begunAs(key, index.parts[n]?.base);
  const nextSeen = { ...seen };
  const nextNoticed = { ...noticed };
  for (const n of names) {
    if (!index.parts[n]) continue;
    nextSeen[n] = index.parts[n].hash;
    nextNoticed[n] = index.parts[n].hash;
  }
  keepSeen(nextSeen);
  keepNoticed(nextNoticed);
  historyState.updateDirty();
}

/** The bin in the Saved tab: the saved copy taken away from the branch, this browser's own draft left as it is. */
async function removeSaved(name) {
  if (!available) return;
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await post({ expect: head, removes: [name] });
    if (res.status === 409 && res.body?.code === 'draftsRace' && attempt === 0) {
      if (!(await readAgain())) return;
      continue;
    }
    if (!res.ok || !indexOf(res.body)) {
      shellState.setStatus(taApiError(res.body) ?? ta('saved.failed'), 'error');
      return;
    }
    head = res.body.head;
    index = indexOf(res.body);
    const nextSeen = { ...seen };
    delete nextSeen[name];
    keepSeen(nextSeen);
    return;
  }
}

/** The saved pages' documents for their pictures, read once as the Saved tab opens and kept while their hash stands. */
async function loadPictures() {
  const wanted = list.filter((r) => r.kind === 'page' && docs[r.part]?.hash !== r.hash);
  if (!wanted.length) return;
  const read = await readParts(wanted.map((r) => r.part));
  if (!read.ok) return;
  const next = { ...docs };
  for (const r of wanted) {
    const text = read.keys[r.part]?.[`urd-draft-${r.id}`];
    try {
      if (text) next[r.part] = { hash: r.hash, doc: JSON.parse(text) };
    } catch { /* a page that cannot be read is drawn by its sign */ }
  }
  docs = next;
}

/** A saved page's document and, where this browser's site settings do not list the page, the saved site settings that do; null where it cannot be read. */
async function savedPage(name) {
  const of = partOfName(name);
  const names = [name];
  const here = siteState.siteDraft?.pages.some((p) => p.id === of.id);
  if (of.kind === 'page' && !here && index.parts.site) names.push('site');
  const cached = of.kind === 'page' && docs[name]?.hash === index.parts[name]?.hash ? docs[name].doc : null;
  const read = cached && names.length === 1 ? { ok: true, keys: {} } : await readParts(names);
  if (!read.ok) return null;
  try {
    const site = read.keys.site?.['urd-draft-site'] ? liftSiteFile(JSON.parse(read.keys.site['urd-draft-site'])) : null;
    if (of.kind === 'site') return site ? { page: null, site, here: true } : null;
    const text = read.keys[name]?.[`urd-draft-${of.id}`];
    const doc = cached ?? (text ? JSON.parse(text) : null);
    return doc ? { page: liftPageFile(structuredClone(doc), siteState.siteStore.data), site, here } : null;
  } catch {
    return null;
  }
}

/** Who saved a part, from which browser, and when, for the look's banner. */
function savedFrom(name) {
  const entry = index.parts[name] ?? {};
  return { from: [entry.device, entry.saver].filter(Boolean).join(' · '), when: entry.savedAt ? whenOf(entry.savedAt) : '' };
}

/** This browser's version of a saved page, lifted as the saved one is; null for a page this browser does not have, undefined for one that could not be read. */
async function minePage(of) {
  const entry = siteState.siteDraft?.pages.find((p) => p.id === of.id);
  if (!entry) return null;
  const doc = of.id === pageState.pageId ? $state.snapshot(pageState.store.data) : await pageState.readPageDraft(entry).catch(() => undefined);
  return doc && liftPageFile(structuredClone(doc), siteState.siteStore.data);
}

/** Counts the looks asked for, so only the last one asked starts. */
let lookAsked = 0;

/**
 * «Look»: the saved version in the canvas, editing paused, on the phone with `phone` and beside this browser's with `both`; only the last asked starts.
 * @param {string} name
 * @param {{phone?: boolean, both?: boolean}} [opts]
 */
async function lookAt(name, { phone = false, both = false } = {}) {
  const asked = ++lookAsked;
  const turns = previewState.lookTurns;
  const of = partOfName(name);
  const saved = await savedPage(name);
  const mine = both && of.kind === 'page' && of.id !== pageState.pageId ? (await minePage(of)) ?? null : null;
  if (asked !== lookAsked || turns !== previewState.lookTurns) return;
  if (!saved) {
    shellState.setStatus(ta('saved.readFailed'), 'error');
    return;
  }
  const title = index.parts[name]?.title || siteState.siteDraft?.pages.find((p) => p.id === of.id)?.title || titleOf({ part: name, ...of, name: of.id });
  previewState.startLook({ part: name, name: title, ...savedFrom(name), page: saved.page, site: saved.site, mine, phone, both });
}

/**
 * What changed in a saved page against this browser's version, or null for a part that is no page or cannot be read; a page not here reads as new.
 * @param {string} name
 */
async function changesOf(name) {
  const of = partOfName(name);
  if (of.kind !== 'page') return null;
  const saved = await savedPage(name);
  if (!saved?.page) return null;
  const mine = await minePage(of);
  if (mine === undefined) return null;
  if (!mine) return { fresh: true, lines: [] };
  return { fresh: false, lines: pageDiff(saved.page, mine) };
}

/** «Keep both»: the saved version of a page changed here too, as a page of its own beside this one, named for where it was saved, in one undo step. */
async function keepBoth(name) {
  const of = partOfName(name);
  const entry = siteState.siteDraft?.pages.find((p) => p.id === of.id);
  const saved = entry ? await savedPage(name) : null;
  if (!saved?.page) {
    shellState.setStatus(ta('saved.readFailed'), 'error');
    return;
  }
  if (previewState.looking) previewState.endLook();
  const from = index.parts[name]?.device || index.parts[name]?.saver || '';
  await siteState.duplicatePage(entry, { source: saved.page, title: from ? ta('drafts.keepBothTitle', { title: entry.title, from }) : ta('page.copyTitle', { title: entry.title }) });
}

/**
 * «New tab»: the saved version as a visitor's page in a tab of its own, opened within the press; its texts are handed over under a one-time key.
 * @param {string} name
 */
function openInTab(name) {
  const tab = window.open('about:blank', '_blank');
  if (!tab) return;
  tab.opener = null;
  void handOver(name, tab);
}

async function handOver(name, tab) {
  // The tab lays the saved version over this browser's drafts, which it reads as stored.
  flushDrafts();
  const of = partOfName(name);
  const read = await readParts(of.kind === 'page' && !siteState.siteDraft?.pages.some((p) => p.id === of.id) && index.parts.site ? [name, 'site'] : [name]);
  if (!read.ok || !read.keys[name]) {
    tab.close();
    shellState.setStatus(taApiError(read.body) ?? ta('saved.readFailed'), 'error');
    return;
  }
  const texts = Object.assign({}, ...Object.values(read.keys));
  let site = siteState.siteDraft;
  try {
    if (texts['urd-draft-site']) site = JSON.parse(texts['urd-draft-site']);
  } catch { /* the site settings this browser holds name the page's address */ }
  const path = of.kind === 'page' ? site?.pages?.find((p) => p.id === of.id)?.path : pageState.pageEntry()?.path;
  const id = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(36).padStart(2, '0')).join('').slice(0, 12);
  try {
    // A hand-over a tab never took (closed before it loaded) goes after a minute; a newer one waits for its own tab.
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (!key?.startsWith('urd-look-')) continue;
      let at = 0;
      try {
        at = JSON.parse(localStorage.getItem(key))?.at ?? 0;
      } catch { /* a hand-over that cannot be read goes */ }
      if (Date.now() - at > HAND_OVER_KEPT) localStorage.removeItem(key);
    }
    localStorage.setItem(`urd-look-${id}`, JSON.stringify({ at: Date.now(), texts }));
  } catch {
    tab.close();
    shellState.setStatus(ta('drafts.tabFailed'), 'error');
    return;
  }
  tab.location.href = `${path ?? '/'}?draft=look&look=${id}`;
}

/** Marks what the Saved tab showed as noticed, as the tab is left. */
function markNoticed() {
  if (!list.length) return;
  const next = { ...noticed };
  for (const r of list) next[r.part] = r.hash;
  keepNoticed(next);
}

/** The saved parts a publish of every draft here makes stale, each with the hashes of its saved copy and of the draft, read before the publish clears it. */
function staleOnPublish() {
  const byPart = keysByPart(storedKeys());
  return available ? publishedSaves(rows).map((name) => ({ name, hashes: [index.parts[name]?.hash, hashOf(name, byPart)].filter(Boolean) })) : [];
}

/** After a publish: the saved copies it made stale are removed from the branch, one of what went saved meanwhile too, never one of something else. */
async function afterPublish(stale, again = true) {
  const names = stale.filter(({ name, hashes }) => hashes.includes(index.parts[name]?.hash)).map(({ name }) => name);
  if (!available || !names.length) return;
  const res = await post({ expect: head, removes: names });
  if (res.status === 409 && res.body?.code === 'draftsRace') {
    if (!again || !(await readAgain())) return;
    await afterPublish(stale.filter(({ name }) => index.parts[name]?.hash === seen[name]), false);
    return;
  }
  if (!res.ok || !indexOf(res.body)) {
    shellState.setStatus(taApiError(res.body) ?? ta('saved.failed'), 'error');
    return;
  }
  head = res.body.head;
  index = indexOf(res.body);
  const next = { ...seen };
  for (const name of names) delete next[name];
  keepSeen(next);
}

/** The parts this person saved last: the ones a discard takes, another person's never among them. */
const ownSaved = $derived(available && login ? Object.keys(index.parts).filter((name) => index.parts[name].saver === login) : []);

/** When this person last saved something this browser knows, in ms, or 0: one from another device once seen here, and none a publish made of what it left. */
const lastSaveAt = $derived(Date.parse(list.find((r) => login && r.saver === login && !r.fresh && Date.parse(r.savedAt) !== savedLeft[r.part])?.savedAt ?? '') || 0);

/** After Discard drafts, or a revert of the last publish: the parts this person saved go too. */
async function discardSaved() {
  await loadMeeting;
  if (!ownSaved.length) return;
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await post({ expect: head, mine: true });
    if (res.status === 409 && res.body?.code === 'draftsRace' && attempt === 0) {
      if (!(await readAgain())) return;
      continue;
    }
    if (!res.ok || !indexOf(res.body)) {
      shellState.setStatus(taApiError(res.body) ?? ta('saved.failed'), 'error');
      return;
    }
    head = res.body.head;
    index = indexOf(res.body);
    // What others saved stays, and stays seen.
    keepSeen(Object.fromEntries(Object.entries(seen).filter(([name]) => index.parts[name])));
    return;
  }
}

export const savedState = {
  get savedAvailable() { return available; },
  /** The meeting as the editor loaded, settled once the index it read is known (or could not be read). */
  get loadMeeting() { return loadMeeting; },
  get savedBusy() { return busy; },
  /** Every part with where it stands, for the Publish menu's and History's bands. */
  get savedRows() { return rows; },
  get saveCount() { return available ? tally.save : 0; },
  /** The Saved tab's rows, and how many of them are new here. */
  get savedList() { return list; },
  get savedFresh() { return fresh; },
  get lastSaveAt() { return lastSaveAt; },
  savedDoc: (name) => docs[name]?.doc ?? null,
  /** How many saved parts a discard takes, for its question. */
  get savedCount() { return ownSaved.length; },
  meetOnLoad,
  saveDrafts: save,
  useSaved: openSaved,
  openSaved,
  removeSaved,
  lookAt,
  changesOf,
  keepBoth,
  openSavedInTab: openInTab,
  loadSavedPictures: loadPictures,
  markSavedNoticed: markNoticed,
  watchSaves,
  readBack,
  staleOnPublish,
  afterPublish,
  discardSaved,
  whenSaved: whenOf,
};
