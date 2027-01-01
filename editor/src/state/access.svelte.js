/**
 * Who can publish the site, read from the site's own function (api/github/access.js) for the Access tab, and the line that tells the one who stands alone.
 */
import { tick } from 'svelte';
import { ta, taApiError } from '$engine/i18n.js';
import { runsLocally } from '../lib/test-update.js';
import { ICONS } from '../lib/icons.js';
import { shellState } from './shell.svelte.js';

/** The function's answer (api/github/access.js), null until it is read. */
let access = $state.raw(null);
/** What stands in the list's place: { words, tone, again }, `again` where a new try may answer; null where nothing does. */
let accessError = $state.raw(null);
/** The local server has no functions, so there is no list to read. */
let accessLocal = $state(false);

/** Counts the readings, of which the newest alone is shown. */
let reading = 0;

/** What the function's error answer says: a list not set up is put right at Cloudflare, and anything else may answer at a new try. */
function problemOf(data) {
  const words = taApiError(data) ?? ta('api.accessFailed');
  return data?.code === 'setupMissingEnv' || data?.code === 'notAllowed' ? { words, tone: 'error' } : { words, tone: 'warn', again: true };
}

async function loadAccess() {
  const mine = ++reading;
  let answer = null;
  let local = false;
  let error = null;
  try {
    const res = await fetch('/api/github/access');
    local = runsLocally(res.status, res.headers.get('x-urd-local'), location.hostname);
    const data = local ? null : await res.json().catch(() => null);
    if (res.ok && data) answer = data;
    else if (res.status === 401) error = { words: ta('access.signedOut'), tone: 'note' };
    else if (!local) error = problemOf(data);
  } catch {
    error = { words: ta('status.publishLayerUnreachable'), tone: 'warn', again: true };
  }
  if (mine !== reading) return;
  access = answer;
  accessLocal = local;
  accessError = error;
}

/** Marks in this browser that the one who can publish alone has been told. */
const TOLD_KEY = 'urd-alone-told';

/** Opens the panel from the status line or the person's menu, the focus on its tab, since what was pressed goes. */
async function showAccess() {
  shellState.activePanel = 'access';
  await tick();
  document.getElementById('dest-tab-access')?.focus();
}

/** Reads the list anew: the button pressed goes as the reading stands in its place, so the focus goes to the tab. */
function retryAccess() {
  document.getElementById('dest-tab-access')?.focus();
  accessError = null;
  return loadAccess();
}

/** Whether this browser has been told already, marked as told from now on; storage refused is told at every start. */
function toldBefore() {
  try {
    if (localStorage.getItem(TOLD_KEY)) return true;
    localStorage.setItem(TOLD_KEY, '1');
  } catch { /* nothing is kept */ }
  return false;
}

/** The status line tells the one login on the list that nobody else can publish, once in a browser, and again if the list comes down to one anew. */
function tellAlone() {
  const { auth } = shellState;
  if (!auth?.allowed) return;
  if (!auth.alone) {
    try { localStorage.removeItem(TOLD_KEY); } catch { /* nothing is kept */ }
    return;
  }
  if (toldBefore()) return;
  shellState.setStatus(ta('access.aloneTold'), 'warn', { label: ta('saved.show'), run: showAccess }, { about: 'access', icon: ICONS.panel_access });
}

export const accessState = {
  get access() { return access; },
  get accessError() { return accessError; },
  get accessLocal() { return accessLocal; },
  /** Whether an answer has come since the editor started. */
  get accessRead() { return Boolean(access || accessError || accessLocal); },
  /** Where the tab stands, as a row that leads to it says. */
  get accessPlace() { return [ta('shell.site'), ta('panel.access')].join(' › '); },
  loadAccess,
  showAccess,
  retryAccess,
  tellAlone,
};
