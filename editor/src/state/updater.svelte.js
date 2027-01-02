/**
 * What the deployed site tells the editor: the publish history and its revert, the update check and the update, the publish baseline.
 */
import { ta, taApiError } from '$engine/i18n.js';
import { awaitServed, deployTargets } from '../lib/deploy-wait.js';
import { TEST_CASES, testUpdate, runsLocally } from '../lib/test-update.js';
import { baseBefore, begunBefore, begunThen, draftKeyOf, heldBack, keepBase, keepBegun, keepMine, keptBegun, publishedBefore, UNKNOWN } from '../lib/publish-base.js';
import { contentHash } from '$engine/imageTools.js';
import { onDraftGone, onDraftStored } from '../lib/draftStore.js';
import { partOfKey } from '../lib/saved-model.js';
import { shellState } from './shell.svelte.js';

/**
 * The HEAD commit when the editor loaded or last published: the conflict check's baseline, null where unknown.
 */
let baseSha = null;

/** The drafts begun from another commit than the baseline, by key. */
let begun = {};
/** What is held here as published, read at another commit than the baseline, by key. */
let readAt = {};
/** One's own last publish of each part, by key. */
let mine = {};
/** How the commits stand, for the steps of the undo history made until one of them changes. */
let now = null;
/** The draft key of the page that is open. */
let openKey = null;
/** The baseline this browser knew as the editor loaded. */
let baseThen = null;
/** The drafts stored before HEAD was read, kept under `baseThen` until it is. */
let early = new Set();

/** Takes the drafts' commits as they now stand. */
function takeBegun(next) {
  begun = next;
  now = null;
}

const isPage = (key) => Boolean(partOfKey(key)?.startsWith('page-'));

/** Keeps the commits of those among the drafts that are stored; one still to be written is kept as it is. */
const keepStored = (commits) => keepBegun(Object.fromEntries(Object.entries(commits).filter(([key]) => localStorage.getItem(key) !== null)));

/** The same for the pages alone, stored as they are put back; what is stored of another part may be another tab's until this one stores it. */
const keepPages = (commits) => keepStored(Object.fromEntries(Object.entries(commits).filter(([key]) => isPage(key))));

/** A page that is not open here goes out as it is stored, also by another tab: its commit is the one kept with it. */
function takeStored() {
  const theirs = Object.entries(keptBegun()).filter(([key, sha]) => key !== openKey && begun[key] !== sha && !early.has(key) && isPage(key));
  if (theirs.length) takeBegun({ ...begun, ...Object.fromEntries(theirs) });
}

/** As the editor loads, before the stores are built: the drafts kept from the session before are as old as they were. */
function meetDrafts() {
  mine = publishedBefore();
  baseThen = baseBefore();
  begun = begunBefore();
  readAt = {};
  now = null;
  openKey = null;
  early = new Set();
}

/** A draft is kept with its commit each time it is stored, so it is as old in every tab and after a reload. */
onDraftStored((key) => {
  takeStored();
  const sha = begun[key] ?? baseSha;
  if (sha === null) early.add(key);
  keepBegun({ [key]: sha ?? baseThen ?? UNKNOWN });
});

const without = (map, key) => Object.fromEntries(Object.entries(map).filter(([k]) => k !== key));

/** A page's draft is read from the storage, where another tab may have written it since. */
function pageOpens() {
  openKey = null;
}

/** What is published under this key was read now; `draft`: a draft of it stands, as old as it was; `own`: it is as one's own last publish left it. */
function readNow(key, draft, own) {
  openKey = key;
  const sha = own ? mine[key]?.sha : null;
  readAt = sha ? { ...readAt, [key]: sha } : without(readAt, key);
  if (!draft && begun[key] !== readAt[key]) takeBegun(sha ? { ...begun, [key]: sha } : without(begun, key));
}

/** The draft under this key comes from one begun at `sha`. */
function begunAs(key, sha) {
  takeBegun({ ...begun, [key]: sha ?? UNKNOWN });
  keepPages({ [key]: begun[key] });
}

/** A draft that is gone leaves what is published, as old as its reading. */
onDraftGone((key) => {
  early.delete(key);
  keepBegun({ [key]: null });
  if (begun[key] !== readAt[key]) takeBegun(key in readAt ? { ...begun, [key]: readAt[key] } : without(begun, key));
});

/** How the commits stand, for a step of the undo history. */
function began() {
  takeStored();
  return (now ??= { base: baseSha, begun, at: Date.now() });
}

/** An undo or a redo put back the drafts under `keys` as they were in a step made with `from`. */
function begunAgain(from, keys) {
  if (!from) return;
  const then = Object.fromEntries(begunThen(from, mine, keys));
  takeBegun({ ...begun, ...then });
  keepPages(then);
}

/** The oldest commit the drafts stored under these keys were begun from, for the copy on the drafts branch; null where not known, as with two before the baseline. */
function begunAt(keys) {
  const kept = keptBegun();
  const older = new Set(keys.map((key) => (early.has(key) ? undefined : kept[key]) ?? begun[key]).filter((sha) => sha !== undefined && sha !== baseSha));
  return (older.size > 1 ? null : [...older][0] ?? baseSha) || null;
}

/** Whether another tab's publish took this text of a draft away: it sent the very same. */
function wentElsewhere(key, text) {
  const last = publishedBefore()[key];
  return Boolean(last?.of) && last.at !== mine[key]?.at && last.of === contentHash(text);
}

/** Drafts another tab stored are as old as it kept them, and those in `went` are published as its publish left them. */
function takenFrom(keys, went) {
  const last = publishedBefore();
  for (const key of went) {
    mine = { ...mine, [key]: last[key] };
    readAt = { ...readAt, [key]: last[key]?.sha ?? UNKNOWN };
  }
  const kept = keptBegun();
  let next = begun;
  for (const key of keys) {
    const sha = kept[key] ?? readAt[key];
    next = sha === undefined ? without(next, key) : { ...next, [key]: sha };
  }
  takeBegun(next);
}

/** A new page went out and keeps its draft until the deploy: another tab knows it by the draft's text as it went. */
function keptAs(key, text) {
  mine = { ...mine, [key]: { ...mine[key], of: contentHash(text) } };
  keepMine({ [key]: mine[key] });
}

/**
 * One's own publish of `went` is out as `sha`: it is the baseline, and what is held here under `keys` stays on the commit it was begun from.
 * @param {Map<string, string>} [texts] The hash of what went of each, as it is left for the other tabs (wentElsewhere)
 */
function publishedAs(sha, keys, went = [], texts = new Map()) {
  takeStored();
  const at = Date.now();
  const gone = Object.fromEntries(went.map((key) => [key, { sha: sha ?? null, at, of: texts.get(key) }]));
  mine = { ...mine, ...gone };
  keepMine(gone);
  readAt = heldBack(readAt, baseSha, keys);
  const next = heldBack(begun, baseSha, keys);
  baseSha = sha ?? null;
  takeBegun(next);
  // A draft that stays is kept with its commit already, but for one stored without.
  const kept = keptBegun();
  keepStored(Object.fromEntries(Object.entries(next).filter(([key]) => !(key in kept))));
  keepBegun(Object.fromEntries(went.map((key) => [key, null])));
  early = new Set();
  if (sha) keepBase(sha);
  // An answer that names no commit: unknown until HEAD is read.
  if (!sha) void refreshBaseSha();
}

/** The branch's HEAD as it stands, null where it cannot be read. */
async function readHead() {
  try {
    const res = await fetch('/api/github/latest');
    return res.ok ? (await res.json()).head ?? null : null;
  } catch {
    return null;
  }
}

async function refreshBaseSha() {
  baseSha = await readHead() ?? baseSha;
  now = null;
  if (baseSha === null) return;
  keepBase(baseSha);
  const kept = keptBegun();
  keepStored(Object.fromEntries([...early].filter((key) => begun[key] === undefined && kept[key] === (baseThen ?? UNKNOWN)).map((key) => [key, baseSha])));
  early = new Set();
}

/** HEAD and what has changed from `base` to it, null where it cannot be read. */
async function changesSince(base) {
  try {
    const res = await fetch(`/api/github/latest?base=${base}`);
    const data = res.ok ? await res.json().catch(() => null) : null;
    return data?.head ? data : null;
  } catch {
    return null;
  }
}

/** Whether the answers name different HEADs. */
const apart = (read) => new Set(read.filter(({ data }) => data).map(({ data }) => data.head)).size > 1;

/**
 * The check before a publish: whether another has touched the same files since each was read; gives the HEAD to hold the commit to, and the warning or null.
 * @param {Array<{path: string, delete?: boolean}>} files
 * @param {Array<{id: string, file: string}>} [pages] The pages the site has after the publish
 * @param {Array<{id: string, file: string}>} [before] The pages it has now, a deleted one among them
 */
async function checkConflict(files, pages = [], before = []) {
  takeStored();
  /** The files by the commit they were begun from, the baseline's among them always. */
  const from = new Map([[baseSha ?? UNKNOWN, []]]);
  for (const file of files) {
    const sha = begun[draftKeyOf(file, pages)] ?? baseSha ?? UNKNOWN;
    from.set(sha, [...(from.get(sha) ?? []), file]);
  }
  if (from.get(UNKNOWN)) {
    // Without a baseline, HEAD is read now for `expect` alone, and the owner is asked at each publish until one is in.
    return {
      head: await readHead() ?? baseSha,
      warning: { heading: ta('confirm.conflictUnknown.title'), lines: [ta('confirm.conflictUnknown.body'), ta('confirm.conflictUnknown.warning')] },
    };
  }
  let read = [];
  // Read again where a publish landed between the answers, so all of them reach the commit this one is held to.
  for (let i = 0; i < 3 && (!i || apart(read)); i += 1) read = await Promise.all([...from].map(async ([sha, its]) => ({ sha, its, data: await changesSince(sha) })));
  // Unread, the publish is held to the baseline: it goes through only where nobody has published since.
  const head = read[0].data?.head ?? baseSha;

  const overlap = new Set();
  let unknown = apart(read);
  for (const { sha, its, data } of read) {
    if (data?.head === sha || (!data && sha === baseSha)) continue;
    // A truncated diff leaves the overlap unknown, and so does an older draft's that cannot be read: the owner is asked.
    if (!data || data.truncated) {
      unknown = true;
      continue;
    }
    const paths = new Set(its.map((f) => f.path));
    // A deleted folder (a removed plugin's) overlaps every file someone else changed under it.
    const folders = its.filter((f) => f.delete).map((f) => `${f.path}/`);
    for (const path of data.changedFiles ?? []) if (paths.has(path) || folders.some((folder) => path.startsWith(folder))) overlap.add(path);
  }
  // A file deleted with its list changed in one's own last publish of it too: what has not changed since that is no other's.
  const listed = new Map(files.map((file) => [file.path, draftKeyOf(file, pages)]));
  const own = (path) => { const key = draftKeyOf({ path }, [...pages, ...before]); return key === listed.get(path) ? undefined : mine[key]?.sha; };
  const last = new Map([...overlap].map((path) => [path, own(path)]));
  const since = new Map(await Promise.all([...new Set(last.values())].filter(Boolean).map(async (sha) => [sha, await changesSince(sha)])));
  for (const [path, sha] of last) {
    const data = since.get(sha);
    if (data?.head === head && !data.truncated && !data.changedFiles?.includes(path)) overlap.delete(path);
  }
  if (!unknown && !overlap.size) return { head, warning: null };

  return {
    head,
    warning: {
      heading: ta('confirm.conflict.title'),
      lines: [
        ta(overlap.size ? 'confirm.conflict.intro' : 'confirm.conflict.introUnknown'),
        ...[...overlap].map((path) => `• ${path}`),
        ...(unknown ? [`• ${ta('confirm.conflict.truncated')}`] : []),
        ta('confirm.conflict.warning'),
      ],
    },
  };
}

/** null = not loaded yet; [] = loaded and empty */
let historyList = $state(null);

let historyError = $state('');

/** Counts the readings of the history, of which the newest alone is shown. */
let historyRead = 0;
let historyReadAt = 0;

async function loadHistory() {
  const read = ++historyRead;
  historyReadAt = Date.now();
  historyError = '';
  let list = null;
  let error = '';
  try {
    const res = await fetch('/api/github/history');
    if (res.ok) list = (await res.json()).commits;
    else if (res.status === 401) error = ta('status.historyLoginRequired');
    else error = taApiError(await res.json().catch(() => null)) ?? ta('status.historyFetchFailed');
  } catch {
    error = ta('status.historyUnavailable');
  }
  if (read !== historyRead) return;
  // A reading that failed leaves the list as it was, and the next opening reads again.
  if (error) historyReadAt = 0;
  historyList = list ?? historyList ?? [];
  historyError = error;
}

/** How old the history may be before the Publish menu reads it again as it opens. */
const HISTORY_KEPT = 60_000;

/** The history read as the Publish menu opens, where it is not read yet or is too old. */
function freshenHistory() {
  if (Date.now() - historyReadAt > HISTORY_KEPT) void loadHistory();
}

/**
 * A revert since the load, which blocks publishing until the admin is reloaded.
 */
let revertedSinceLoad = false;

/** The publish whose deploy is awaited. */
let publishWave = 0;

/** A publish or a revert begins: how an earlier one's deploy went is left unsaid, as its words would read as the newer one's. */
function silenceDeploy() {
  publishWave += 1;
}

/**
 * After a publish: polls the committed files until the site serves them, runs `onLive` then, and says in the status line how it went.
 * @param {Array<object>} files The committed files
 * @param {() => void} [onLive]
 */
async function awaitPublishDeploy(files, onLive, { quiet = false } = {}) {
  const wave = quiet ? 0 : ++publishWave;
  const live = await awaitServed(deployTargets(files));
  if (live) onLive?.();
  if (quiet || wave !== publishWave) return;
  shellState.setStatus(ta(live ? 'status.publishLive' : 'status.publishDeployTimeout'), live ? 'ok' : 'warn', null, { about: 'publish' });
}

/** The response from the GET check (null = not loaded yet). */
let updateInfo = $state(null);

let updateError = $state(null);

/** A newer Urd is out, as the last check reported; its version is `updateTarget`. */
const updateAvailable = $derived(Boolean(updateInfo && !updateInfo.upToDate && !updateInfo.test));

const updateTarget = $derived(updateInfo?.target ?? '');

/** The site runs the latest Urd, and its `_headers` can be brought up to that version's, as the check offers. */
const headersOffered = $derived(Boolean(updateInfo?.upToDate && !updateInfo.test && ['unedited', 'added'].includes(updateInfo.headers?.state)));

/** What waits in a few words: the version that is out, by its security fix where it holds one, or the headers; empty while nothing does. */
const updateWord = $derived(updateAvailable ? (updateInfo.security ? ta('update.security') : ta('more.updateOut', { version: updateTarget.replace(/^v/, '') })) : headersOffered ? ta('tip.headersOut') : '');

let updateBusy = $state(false);

/** The check for a newer Urd is on its way; the panel says so while it has nothing to show. */
let updateChecking = $state(false);

/** Optional files the owner keeps their own version of, outside the engine atom group alone. */
let updateSkip = $state(new Set());

/** The test update's case, shown on the local server, which has no functions. */
let updateTestCase = $state(TEST_CASES[0]);

/** The test update made from the local site's own version and `_headers`. */
async function localTestUpdate() {
  const [site, headers] = await Promise.all([
    fetch('/urd.json', { cache: 'no-store' }).then((res) => res.json()).catch(() => null),
    fetch('/_headers', { cache: 'no-store' }).then((res) => (res.ok ? res.text() : '')).catch(() => ''),
  ]);
  return testUpdate(updateTestCase, { engine: site?.engine ?? '0.0.0', headers, notes: ta('update.test.notes'), name: ta('update.test.name') });
}

/** Another case of the test update, put in the shown one's place, so the panel and its choice stay where they are. */
async function setUpdateTestCase(kind) {
  if (!TEST_CASES.includes(kind) || !updateInfo?.test) return;
  updateTestCase = kind;
  updateInfo = await localTestUpdate();
  updateSkip = new Set();
}

/** The check on its way, which a second call joins instead of starting another. */
let checkRun = null;

function loadUpdateCheck() {
  checkRun ??= runUpdateCheck().finally(() => { checkRun = null; });
  return checkRun;
}

async function runUpdateCheck() {
  updateChecking = true;
  updateError = null;
  updateInfo = null;
  try {
    const res = await fetch('/api/github/update');
    const data = runsLocally(res.status, res.headers.get('x-urd-local'), location.hostname) ? await localTestUpdate() : await res.json().catch(() => null);
    if (res.ok || data?.test) {
      updateInfo = data;
      updateSkip = new Set();
    } else {
      updateError = taApiError(data) ?? ta('update.checkFailed');
    }
  } catch {
    updateError = ta('status.publishLayerUnreachable');
  }
  updateChecking = false;
}

/** What the other parts read and write through, and the effects the shell runs once. */
export const updaterState = {
  get baseSha() { return baseSha; },
  set baseSha(v) { baseSha = v; now = null; },
  refreshBaseSha,
  meetDrafts,
  pageOpens,
  readNow,
  begunAs,
  began,
  begunAgain,
  begunAt,
  wentElsewhere,
  takenFrom,
  keptAs,
  publishedAs,
  checkConflict,
  get historyList() { return historyList; },
  set historyList(v) { historyList = v; },
  get historyError() { return historyError; },
  set historyError(v) { historyError = v; },
  loadHistory,
  freshenHistory,
  get revertedSinceLoad() { return revertedSinceLoad; },
  set revertedSinceLoad(v) { revertedSinceLoad = v; },
  silenceDeploy,
  awaitPublishDeploy,
  get updateAvailable() { return updateAvailable; },
  get updateTarget() { return updateTarget; },
  get headersOffered() { return headersOffered; },
  get updateWord() { return updateWord; },
  get updateInfo() { return updateInfo; },
  set updateInfo(v) { updateInfo = v; },
  get updateError() { return updateError; },
  set updateError(v) { updateError = v; },
  get updateChecking() { return updateChecking; },
  get updateBusy() { return updateBusy; },
  set updateBusy(v) { updateBusy = v; },
  get updateSkip() { return updateSkip; },
  get updateTestCase() { return updateTestCase; },
  setUpdateTestCase,
  set updateSkip(v) { updateSkip = v; },
  loadUpdateCheck,
};
