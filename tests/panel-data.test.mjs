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
globalThis.location = { search: '', origin: 'http://localhost', href: 'http://localhost/admin/', pathname: '/admin/', hostname: 'localhost' };
globalThis.history = { state: null, pushState() {}, replaceState() {} };
globalThis.Node = class { get firstChild() { return null; } get nextSibling() { return null; } };
globalThis.Element = class extends Node {};
globalThis.Text = class extends Node {};
globalThis.CSS = { escape: String };
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
const root = { clientWidth: 1300, clientHeight: 800, dataset: {}, style: { setProperty() {}, removeProperty() {}, getPropertyValue: () => '' }, classList: { add() {}, remove() {}, toggle() {} } };
globalThis.document = { documentElement: root, body: {}, activeElement: null, visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

/** Every address asked for, in order; the site's own files answer from template/, and an address that is none of them with a 404. */
const asked = [];
globalThis.fetch = async (address) => {
  const path = String(address).split('?')[0];
  asked.push(path);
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
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { updaterState } = await import('../editor/src/state/updater.svelte.js');
const { runEffects } = await import('./_effects.svelte.js');
const settled = async () => { flushSync(); await new Promise((r) => setTimeout(r, 20)); };

test.after(runEffects(shellState.effects));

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

test('an update under way is not checked over', async () => {
  shellState.closePanel();
  await settled();
  updaterState.updateBusy = true;
  shellState.activePanel = 'update';
  await settled();
  assert.equal(times('/api/github/update'), 2);
  updaterState.updateBusy = false;
  await settled();
  assert.equal(times('/api/github/update'), 2, 'nor as it ends, which the panel sees to itself');
});

test('going to a setting empties «Find a setting», so its row is drawn whatever was searched for', () => {
  shellState.settingsQuery = 'corners';
  shellState.openSettingsAt('spellCheck');
  assert.equal(shellState.settingsQuery, '');
});
