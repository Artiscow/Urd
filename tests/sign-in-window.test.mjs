/**
 * The sign-in window (editor/src/shell/SignInWindow.svelte): what the sign-in status lets the admin show at the start and after «Log out»
 * (state/shell.svelte.js), what api/github/me.js says keeps anyone from signing in, and a sign-in that runs out during work.
 */
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs';
import { onRequestGet as status } from '../template/functions/api/github/me.js';

const store = new Map([['urd-setup-done', '1']]);
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k), get length() { return store.size; }, key: (i) => [...store.keys()][i] ?? null };
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis;
globalThis.innerWidth = 1600;
globalThis.innerHeight = 900;
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
const went = [];
globalThis.location = { search: '', origin: 'https://example.org', href: 'https://example.org/admin/', pathname: '/admin/', hostname: 'example.org', reload: () => went.push('reload'), assign: (to) => went.push(to) };
globalThis.history = { state: null, pushState() {}, replaceState: (state, title, url) => { location.href = String(url); } };
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.document = { documentElement: { clientWidth: 1600, clientHeight: 900, dataset: {}, style: { setProperty() {}, removeProperty() {} }, classList: { add() {}, remove() {}, toggle() {} } }, body: {}, activeElement: null, visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null };

/** What the status call answers: an object as JSON, a Response as it is, or an Error thrown. */
let me = null;
const asked = [];
globalThis.fetch = async (address) => {
  const path = String(address).split('?')[0];
  asked.push(path);
  if (path === '/api/github/me') {
    const answer = typeof me === 'function' ? await me() : me;
    if (answer instanceof Error) throw answer;
    return answer instanceof Response ? answer : Response.json(answer);
  }
  if (path === '/api/github/logout') return Response.json({ signedOut: true });
  if (path.startsWith('/api/')) return new Response('null', { status: 401 });
  try {
    return new Response(readFileSync(new URL(`../template${path}`, import.meta.url)));
  } catch {
    return new Response('', { status: 404 });
  }
};

const { render } = await import('svelte/server');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { updaterState } = await import('../editor/src/state/updater.svelte.js');
const { default: App } = await import('../editor/src/App.svelte');

const KARI = { loggedIn: true, login: 'kari', allowed: true };
const line = () => shellState.statusLines.find((l) => l.about === 'signIn');
const start = async (answer, href = 'https://example.org/admin/') => {
  me = answer;
  location.href = href;
  await shellState.init();
};
/** The sign-in window's own markup, held to stand alone. */
const windowAlone = () => {
  const { body } = render(App);
  assert.match(body, /class="sign-in-window/);
  assert.doesNotMatch(body, /class="(?:editor|topbar|over-canvas)/, 'nothing of the admin beside it');
  return body;
};

beforeEach(() => {
  asked.length = 0;
  went.length = 0;
  for (const l of [...shellState.statusLines]) shellState.endLine(l.id);
});

test('signed out at the start: the window alone, with the way to GitHub and to the site, and nothing more is read', async () => {
  await start({ loggedIn: false });
  assert.equal(shellState.signInStand, 'window');
  const body = windowAlone();
  assert.match(body, /<h1[^>]*>signIn\.title</);
  assert.match(body, /<a href="\/api\/github\/login" class="kit btn btn-accent[^>]*>[^]*?signIn\.withGitHub/);
  assert.match(body, /<a href="\/" class="kit text-link[^>]*>[^]*?publish\.viewLive/);
  assert.doesNotMatch(body, /role="alert"|access\.openCloudflare/);
  assert.ok(!asked.includes('/api/github/update') && !asked.includes('/api/github/latest'));
});

test('a login that is not on the list comes back to the window with the message, and the mark leaves the address', async () => {
  await start({ loggedIn: false }, 'https://example.org/admin/?page=hjem&signin=refused');
  assert.match(windowAlone(), /role="alert"[^>]*>status\.signInRefused</);
  assert.equal(location.href, 'https://example.org/admin/?page=hjem');
});

test('nobody on the list, or a variable missing: «Open Cloudflare» in place of the login, with what is missing', async () => {
  for (const [answer, words] of [[{ loggedIn: false, empty: true }, 'signIn.empty'], [{ loggedIn: false, refused: true, empty: true }, 'signIn.empty'], [{ loggedIn: false, setup: { error: 'GITHUB_REPO is missing', code: 'setupMissingEnv', key: 'GITHUB_REPO' } }, 'GITHUB_REPO is missing']]) {
    await start(answer);
    const body = windowAlone();
    assert.match(body, /<a href="https:\/\/dash\.cloudflare\.com[^"]*" class="kit btn btn-accent[^>]*target="_blank"[^>]*>[^]*?access\.openCloudflare/);
    assert.ok(body.includes(`role="alert"`) && body.includes(words), words);
    assert.doesNotMatch(body, /signIn\.withGitHub|status\.signInRefused/);
  }
});

test('signed in, the admin opens, and stands under «Loading…» until that is known', async () => {
  let answer;
  me = () => new Promise((done) => { answer = done; });
  const started = shellState.init();
  assert.equal(shellState.signInStand, 'asked');
  const { body } = render(App);
  assert.match(body, /class="loading sign-in-asked">ui\.loading</);
  assert.match(body, /<div class="editor[^"]*" inert/);
  assert.match(body, /<div class="over-canvas[^"]*" inert/);
  while (!answer) await new Promise((r) => setTimeout(r, 1));
  answer(KARI);
  await started;
  assert.equal(shellState.signInStand, 'open');
  assert.match(render(App).body, /class="editor/);
  assert.doesNotMatch(render(App).body, /sign-in-asked|sign-in-window| inert(?:=""|>| )[^>]*class="editor/);
  assert.ok(asked.includes('/api/github/update') && asked.includes('/api/github/latest'));
});

test('without an answer the admin opens with publishing off and says so, and a new try that is answered takes the line away', async () => {
  shellState.auth = null;
  for (const [answer, words] of [[Response.json({ error: 'GitHub is unavailable right now', code: 'githubUnavailable' }, { status: 503 }), 'GitHub is unavailable right now'], [new Error('offline'), 'status.publishLayerUnreachable']]) {
    await start(answer);
    assert.equal(shellState.signInStand, 'open');
    assert.equal(shellState.auth, null);
    assert.deepEqual([line().words, line().action.label, line().stays], [words, 'update.retry', true]);
  }
  me = KARI;
  asked.length = 0;
  await line().action.run();
  assert.equal(shellState.auth.login, 'kari');
  assert.equal(line(), undefined);
  assert.ok(asked.includes('/api/github/drafts') && asked.includes('/api/github/update'), 'the saved drafts and the check for a new Urd are read');
  assert.ok(!asked.includes('/api/github/latest'), 'the base stays unknown');
  assert.match((await updaterState.checkConflict([])).warning.heading, /conflictUnknown/, 'so a publish asks first');
});

test('an answer that never comes opens the admin after a wait', async (t) => {
  shellState.auth = null;
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let answer;
  me = () => new Promise((done) => { answer = done; });
  const started = shellState.init();
  for (let i = 0; i < 50 && !answer; i++) await new Promise((r) => setImmediate(r));
  t.mock.timers.tick(8000);
  await started;
  assert.equal(shellState.signInStand, 'open');
  assert.equal(line().words, 'api.githubUnavailable');
  answer(KARI);
  await shellState.checkAuth();
  assert.equal(line(), undefined, 'a late answer takes the line away');
});

test('an answer after the wait that nobody is signed in brings the window, and never says that a sign-in ran out', async () => {
  shellState.auth = null;
  await start(new Error('offline'));
  me = { loggedIn: false };
  await line().action.run();
  windowAlone();
  assert.equal(line(), undefined);
});

test('a host that refuses or limits the status call is no answer, and is told as one', async () => {
  shellState.auth = null;
  for (const code of [403, 429, 500]) {
    await start(new Response('<html>', { status: code }));
    assert.equal(shellState.signInStand, 'open');
    assert.deepEqual([line().words, line().action.label], ['status.publishLayerUnreachable', 'update.retry'], String(code));
  }
});

test('the local server, which has no functions, opens the admin and says nothing of a sign-in', async () => {
  await start(new Response('', { status: 404, headers: { 'x-urd-local': '1' } }));
  assert.equal(shellState.signInStand, 'open');
  assert.equal(line(), undefined);
});

test('a sign-in that runs out during work leaves the admin open, with a line that leads to GitHub and stays', async () => {
  await start(KARI);
  shellState.setStatus('GitHub is down', 'error', { label: 'Try again', run() {} }, { about: 'publish', stays: true });
  me = { loggedIn: false };
  await shellState.checkAuth();
  assert.equal(shellState.signInStand, 'open');
  assert.deepEqual([line().words, line().action.label, line().stays], ['signIn.ended', 'ui.logIn', true]);
  assert.ok(!shellState.statusLines.some((l) => l.about === 'publish'), 'in place of a publish waiting to be tried again, so other lines have room');
  line().action.run();
  assert.deepEqual(went, ['/api/github/login']);
  shellState.endLine(line().id);
  await shellState.checkAuth();
  assert.equal(line(), undefined, 'told once');
  shellState.remindSignIn();
  assert.equal(line().words, 'signIn.ended', 'and again as the Publish menu opens');
  me = KARI;
  asked.length = 0;
  await shellState.checkAuth();
  assert.equal(line(), undefined);
  assert.ok(!asked.includes('/api/github/latest'), 'signed in again from another tab, the base is still the load\'s');
});

test('a login taken off the list during work meets the window with the message', async () => {
  await start(KARI);
  me = { loggedIn: false, refused: true };
  await shellState.checkAuth();
  assert.match(windowAlone(), /status\.signInRefused/);
});

test('«Log out» brings the window without a message, also where the status after it gives no answer, and a sign-in in another tab starts the admin anew', async () => {
  for (const after of [{ loggedIn: false }, new Error('offline')]) {
    await start(KARI);
    me = after;
    await shellState.signOut();
    assert.doesNotMatch(windowAlone(), /role="alert"/);
    assert.equal(line(), undefined);
  }
  me = KARI;
  await shellState.checkAuth();
  assert.deepEqual(went, ['reload']);
});

test('«Log out» waits for a renewal on its way, so the new cookies are the ones that end', async () => {
  await start(KARI);
  let answer;
  me = () => new Promise((done) => { answer = done; });
  const renewing = shellState.checkAuth();
  asked.length = 0;
  const out = shellState.signOut();
  await new Promise((r) => setTimeout(r, 5));
  assert.ok(!asked.includes('/api/github/logout'));
  me = { loggedIn: false };
  answer(KARI);
  await Promise.all([renewing, out]);
  assert.deepEqual(asked, ['/api/github/logout', '/api/github/me']);
  windowAlone();
});

test('the status says to who is not signed in what keeps anyone from it: nobody on the list first, then a missing variable', async () => {
  const ENV = { GITHUB_REPO: 'a/b', GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'secret', ALLOWED_LOGINS: 'kari' };
  const ask = async (env) => (await status({ request: new Request('https://example.org/api/github/me'), env })).json();
  assert.deepEqual(await ask(ENV), { loggedIn: false });
  for (const list of [undefined, '', ' , ']) assert.deepEqual(await ask({ ...ENV, ALLOWED_LOGINS: list }), { loggedIn: false, empty: true });
  assert.deepEqual(await ask({}), { loggedIn: false, empty: true });
  const { setup } = await ask({ ...ENV, GITHUB_CLIENT_SECRET: '' });
  assert.deepEqual([setup.code, setup.key], ['setupMissingEnv', 'GITHUB_CLIENT_SECRET']);
});
