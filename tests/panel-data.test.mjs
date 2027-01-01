/**
 * The panels that show fetched data ask for it however they open (editor/src/state/shell.svelte.js): the editor starts on the shipped site with its effects running, and what it fetches is counted.
 * And a setting gone to from anywhere is not kept out of sight by what stands in «Find a setting».
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs?client';

const store = new Map([['urd-admin-panel-open', 'history'], ['urd-setup-done', '1']]);
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k), get length() { return store.size; }, key: (i) => [...store.keys()][i] ?? null };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis;
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location = { search: '', origin: 'http://localhost', href: 'http://localhost/admin/', pathname: '/admin/', hostname: 'localhost', reload() {} };
globalThis.history = { state: null, pushState() {}, replaceState() {} };
globalThis.Node = class { get firstChild() { return null; } get nextSibling() { return null; } };
globalThis.Element = class extends Node {};
globalThis.Text = class extends Node {};
globalThis.CSS = { escape: String };
const resized = [];
globalThis.addEventListener = (type, run) => { if (type === 'resize') resized.push(run); };
globalThis.removeEventListener = () => {};
const root = { clientWidth: 1300, clientHeight: 800, dataset: {}, style: { setProperty() {}, removeProperty() {}, getPropertyValue: () => '' }, classList: { add() {}, remove() {}, toggle() {} } };
globalThis.document = { documentElement: root, body: {}, activeElement: null, visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null };

/** Every address asked for, in order; the site's own files answer from template/, and an address that is none of them with a 404. */
const asked = [];
/** What the next calls for who can publish are answered with, in order, and the sign-in once one is given. */
const accessAnswers = [];
let me = null;
globalThis.fetch = async (address) => {
  const path = String(address).split('?')[0];
  asked.push(path);
  if (path === '/api/github/access' && accessAnswers.length) return accessAnswers.shift();
  if (path === '/api/github/me' && me) return Response.json(me);
  if (path === '/api/github/history') return Response.json({ commits: [] });
  if (path === '/api/github/update') return Response.json({ upToDate: true, current: '0.7.12' });
  if (path.startsWith('/api/')) return new Response('null', { status: 401 });
  try {
    return new Response(readFileSync(new URL(`../template${path}`, import.meta.url)));
  } catch {
    return new Response('', { status: 404 });
  }
};
const times = (path) => asked.filter((one) => one === path).length;

const { flushSync } = await import('svelte');
const { ta } = await import('$engine/i18n.js');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { updaterState } = await import('../editor/src/state/updater.svelte.js');
const { accessState } = await import('../editor/src/state/access.svelte.js');
const { runEffects } = await import('./_effects.svelte.js');
const settled = async () => { flushSync(); await new Promise((r) => setTimeout(r, 20)); };

const { layoutState } = await import('../editor/src/state/layout.svelte.js');
test.after(runEffects(shellState.effects, layoutState.effects));

test('a panel remembered from the last visit asks for its data once, when the sign-in has been read', async () => {
  assert.equal(shellState.activePanel, 'history');
  await settled();
  assert.equal(times('/api/github/history'), 0, 'nothing is asked for before the start');
  await shellState.init();
  await settled();
  assert.equal(times('/api/github/history'), 1);
  assert.ok(asked.includes('/api/github/me') && asked.indexOf('/api/github/history') > asked.indexOf('/api/github/me'), 'after the sign-in');
});

test('«Updates» and the publish history ask each time they are the panel opened', async () => {
  shellState.activePanel = 'update';
  await settled();
  assert.equal(times('/api/github/update'), 1);
  assert.equal(updaterState.updateInfo?.current, '0.7.12', 'the panel has something to show');
  shellState.activePanel = 'history';
  await settled();
  assert.equal(times('/api/github/history'), 2);
  shellState.closePanel();
  await settled();
  shellState.activePanel = 'update';
  await settled();
  assert.equal(times('/api/github/update'), 2);
});

/** The list with these logins, as the function answers it. */
const listOf = (...logins) => ({ logins: logins.map((login) => ({ login, last: null, standing: 'writes' })), kept: 15, whole: true, repo: 'a/b', owner: { login: 'a', kind: 'person' } });

test('Access asks who can publish each time it is opened, and a new try takes the place of what was wrong', async () => {
  shellState.activePanel = 'access';
  await settled();
  assert.equal(times('/api/github/access'), 1);
  assert.equal(accessState.accessError.tone, 'note', 'signed out is no fault');
  shellState.closePanel();
  await settled();
  accessAnswers.push(Response.json({ code: 'githubUnavailable' }, { status: 503 }));
  shellState.activePanel = 'access';
  await settled();
  assert.equal(times('/api/github/access'), 2);
  assert.equal(accessState.accessError.again, true);
  accessAnswers.push(Response.json(listOf('kari')));
  const trying = accessState.retryAccess();
  assert.equal(accessState.accessError, null, 'the button is gone while the answer is waited for');
  await trying;
  assert.equal(accessState.access.logins[0].login, 'kari');
});

test('of two readings of Access the newest stands, whichever is answered last', async () => {
  let answerFirst;
  accessAnswers.push(new Promise((done) => { answerFirst = done; }), Response.json(listOf('new')));
  const first = accessState.loadAccess();
  await accessState.loadAccess();
  answerFirst(Response.json(listOf('old')));
  await first;
  assert.equal(accessState.access.logins[0].login, 'new');
});

test('the list goes as the sign-in does while Access is open', async () => {
  me = { loggedIn: true, login: 'kari', allowed: true };
  accessAnswers.push(Response.json(listOf('kari')));
  await shellState.checkAuth();
  await settled();
  assert.ok(accessState.access);
  me = { loggedIn: false };
  await shellState.checkAuth();
  await settled();
  assert.equal(accessState.access, null);
  assert.equal(accessState.accessError.tone, 'note');
});

test('the local server, which has no functions, is known by its answer to the sign-in, and a published site is not taken for it', async () => {
  const before = [me, globalThis.fetch];
  const answered = async (response) => { globalThis.fetch = async () => response; await shellState.checkAuth(); return shellState.authLocal; };
  const none = (headers) => new Response('', { status: 404, headers });
  assert.equal(await answered(none({ 'x-urd-local': '1' })), true);
  assert.equal(shellState.auth, null);
  assert.equal(shellState.personWords, ta('person.local'));
  assert.equal(await answered(Response.json({ loggedIn: false })), false);
  assert.equal(await answered(none({ 'x-urd-local': '1' })), true);
  [me, globalThis.fetch] = before;
  await shellState.checkAuth();
  await settled();
});

test('one login alone on the list is told so once in a browser, anew after a second has come and gone, and at every start where storage is refused', async () => {
  const told = () => {
    accessState.tellAlone();
    const line = shellState.statusLines.find((l) => l.about === 'access');
    if (line) shellState.endLine(line.id);
    return Boolean(line);
  };
  const signIn = async (more) => { me = { loggedIn: true, login: 'kari', allowed: true, ...more }; accessAnswers.push(Response.json(listOf('kari'))); await shellState.checkAuth(); await settled(); };
  await signIn({ alone: true });
  assert.deepEqual([told(), told()], [true, false]);
  await signIn({});
  assert.equal(told(), false);
  await signIn({ alone: true });
  assert.equal(told(), true);
  const kept = globalThis.localStorage;
  const refuse = () => { throw new Error('refused'); };
  globalThis.localStorage = { ...kept, getItem: refuse, setItem: refuse, removeItem: refuse, length: 0, key: () => null };
  try {
    assert.deepEqual([told(), told()], [true, true]);
    me = null;
  } finally {
    globalThis.localStorage = kept;
  }
  await signIn({});
  globalThis.localStorage = { ...kept, removeItem: refuse, length: 0, key: () => null };
  assert.equal(told(), false, 'a list of several says nothing, storage refused or not');
  globalThis.localStorage = kept;
});

test('an update under way is not checked over', async () => {
  shellState.closePanel();
  await settled();
  const before = times('/api/github/update');
  updaterState.updateBusy = true;
  shellState.activePanel = 'update';
  await settled();
  assert.equal(times('/api/github/update'), before);
  updaterState.updateBusy = false;
  await settled();
  assert.equal(times('/api/github/update'), before, 'nor as it ends, which the panel sees to itself');
});

test('going to a setting empties «Find a setting», so its row is drawn whatever was searched for', () => {
  shellState.settingsQuery = 'corners';
  shellState.openSettingsAt('spellCheck');
  assert.equal(shellState.settingsQuery, '');
});

test('«Updates» asks as a page of Urd settings on a tablet too', async () => {
  shellState.closePanel();
  await settled();
  const before = times('/api/github/update');
  Object.assign(root, { clientWidth: 820, clientHeight: 1180 });
  resized.forEach((run) => run({}));
  shellState.showSettings(true);
  await settled();
  assert.equal(times('/api/github/update'), before, 'a group shows');
  shellState.openSettingsPage('update');
  await settled();
  assert.deepEqual([shellState.settingsPage, times('/api/github/update')], ['update', before + 1]);
});
