/**
 * What the deployed site tells the editor: the publish history and its revert, the update check and the update, the publish baseline.
 */
import { ta, taApiError } from '$engine/i18n.js';
import { awaitServed, deployTargets } from '../lib/deploy-wait.js';
import { TEST_CASES, testUpdate, runsLocally } from '../lib/test-update.js';
import { shellState } from './shell.svelte.js';

/**
 * The HEAD commit when the editor loaded or last published: the conflict check's baseline, null where unknown.
 */
let baseSha = null;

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
}

/**
 * The check before a publish: whether another publish since the load touched the same files; gives the HEAD to hold the commit to and the warning, or null.
 */
async function checkConflict(files) {
  if (!baseSha) {
    // Without a baseline, HEAD is read now for `expect` alone, and the owner is asked at each publish until one is in.
    return {
      head: await readHead(),
      warning: { heading: ta('confirm.conflictUnknown.title'), lines: [ta('confirm.conflictUnknown.body'), ta('confirm.conflictUnknown.warning')] },
    };
  }
  let data = null;
  try {
    const res = await fetch(`/api/github/latest?base=${baseSha}`);
    if (res.ok) data = await res.json().catch(() => null);
  } catch { /* unavailable, as an answer without a HEAD is */ }
  // Unread, the publish is held to the baseline: it goes through only where nobody has published since.
  if (!data?.head) return { head: baseSha, warning: null };

  const head = data.head;
  if (head === baseSha) return { head, warning: null };

  const mine = new Set(files.map((f) => f.path));
  // A deleted folder (a removed plugin's) overlaps every file someone else changed under it.
  const folders = files.filter((f) => f.delete).map((f) => `${f.path}/`);
  // A truncated diff leaves the overlap unknown, so the owner is asked.
  const overlap = data.truncated
    ? [ta('confirm.conflict.truncated')]
    : (data.changedFiles ?? []).filter((p) => mine.has(p) || folders.some((folder) => p.startsWith(folder)));
  if (overlap.length === 0) return { head, warning: null };

  return {
    head,
    warning: { heading: ta('confirm.conflict.title'), lines: [ta(data.truncated ? 'confirm.conflict.introUnknown' : 'confirm.conflict.intro'), ...overlap.map((p) => `• ${p}`), ta('confirm.conflict.warning')] },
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
async function awaitPublishDeploy(files, onLive) {
  const wave = ++publishWave;
  const live = await awaitServed(deployTargets(files));
  if (live) onLive?.();
  if (wave !== publishWave) return;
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
  set baseSha(v) { baseSha = v; },
  refreshBaseSha,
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
