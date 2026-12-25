/**
 * «Discard drafts» and the saved drafts (editor/src/state/saved.svelte.js), run against a stand-in function: only the drafts the person signed in saved are counted and asked away, and what others saved stays.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';

const memory = new Map();
globalThis.localStorage = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: (k) => memory.delete(k), key: (i) => [...memory.keys()][i] ?? null, get length() { return memory.size; } };
globalThis.window = globalThis;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.innerWidth = 1600;
globalThis.innerHeight = 900;
globalThis.location ??= { search: '', origin: 'http://localhost', href: 'http://localhost/admin/' };
globalThis.navigator ??= { language: 'nb' };
const heard = {};
globalThis.document = { documentElement: { dataset: {}, style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} } }, visibilityState: 'visible', addEventListener: (type, fn) => { heard[type] = fn; }, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

const { savedState } = await import('../editor/src/state/saved.svelte.js');

const part = (saver) => ({ hash: 'x', saver, saved: '2026-12-25T10:00:00Z' });
const INDEX = { version: 1, parts: { 'page:hjem': part('kari'), 'page:om-oss': part('kari'), 'page:butikk': part('per') } };

/** The drafts function as the editor meets it, with the login it names; its posts are kept. */
function layer({ login = 'kari', down = false } = {}) {
  const posts = [];
  globalThis.fetch = async (_, init = {}) => {
    if (down) throw new TypeError('no answer');
    if ((init.method ?? 'GET') === 'GET') return Response.json({ head: 'h1', index: INDEX, login });
    posts.push(JSON.parse(init.body));
    return Response.json({ head: 'h2', index: { version: 1, parts: { 'page:butikk': INDEX.parts['page:butikk'] } } });
  };
  return posts;
}

test('a sign-in read first when the tab is looked at again counts the person\'s own drafts from then on', async () => {
  layer({ down: true });
  savedState.meetOnLoad();
  await savedState.loadMeeting;
  assert.equal(savedState.savedCount, 0, 'who is signed in is not known yet');
  savedState.watchSaves();
  layer();
  await heard.visibilitychange();
  assert.equal(savedState.savedCount, 2);
});

test('a discard asks for the person\'s own drafts alone, and none where the person has saved none', async () => {
  const posts = layer();
  await savedState.discardSaved();
  assert.deepEqual(posts, [{ expect: 'h1', mine: true }]);
  assert.equal(savedState.savedCount, 0);
  await savedState.discardSaved();
  assert.equal(posts.length, 1, 'another person\'s draft is left, and nothing is asked for');
});
