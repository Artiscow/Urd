/**
 * The search across the site (editor/src/lib/site-search.js): an exact name first, other names, a word a letter or two off, and the groups its list shows.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';

const { SEARCH_TABS, ALL_SHOWN, RECENT_SHOWN, editDistance, rankEntry, closeTo, arrangeSearch, rememberEntry, readRecentEntries, matchParts, RECENT_MAX } = await import('../editor/src/lib/site-search.js');

const entry = (id, kind, label, names) => ({ id, kind, label, ...(names ? { names } : {}) });

test('the tabs are All, Settings, Pages, Add and Actions, and «All» shows five settings and three of each other kind', () => {
  assert.deepEqual(SEARCH_TABS, ['all', 'setting', 'page', 'add', 'action']);
  assert.deepEqual(ALL_SHOWN, { setting: 5, page: 3, add: 3, action: 3 });
  assert.equal(RECENT_SHOWN, 3);
});

test('a word a letter or two off is near, and one further is not', () => {
  assert.equal(editDistance('colurs', 'colours'), 1);
  assert.equal(editDistance('coulors', 'colours'), 2);
  assert.equal(editDistance('cats', 'colours'), 3);
});

test('a name typed whole ranks first, then a name that starts with it, then one found by another name, shown with it', () => {
  const shape = entry('a', 'setting', 'Shape', ['corners', 'radius']);
  const corners = entry('b', 'setting', 'Corners');
  assert.deepEqual(rankEntry(corners, 'corners'), { rank: -1, via: null });
  assert.deepEqual(rankEntry(shape, 'radius'), { rank: 0, via: 'radius' });
  assert.equal(rankEntry(shape, 'rad').rank, 0.5);
  assert.equal(rankEntry(entry('c', 'setting', 'Shape (corners)', ['corners']), 'corners').via, null, 'a name that matches on its own needs no other');
  assert.equal(rankEntry(shape, 'zebra'), null);
  const groups = arrangeSearch([entry('x', 'setting', 'Lora font'), entry('y', 'setting', 'Lora')], 'lora', 'all');
  assert.deepEqual(groups[0].items.map((e) => e.id), ['y', 'x'], 'the exact name first');
});

test('with nothing typed «All» lists the shared shortcuts, three recent entries and the suggestions; a tab lists its whole kind', () => {
  const entries = [entry('p1', 'page', 'Hjem'), entry('p2', 'page', 'Om oss'), entry('s1', 'setting', 'Colours'), entry('a1', 'action', 'Undo'), entry('a2', 'action', 'Redo'), entry('a3', 'action', 'Grid')];
  const suggestions = [entry('suggest:x', 'action', 'Change the design')];
  const groups = arrangeSearch(entries, '', 'all', { recent: ['a3', 'p1', 'gone', 's1', 'a2'], pinned: ['a1'], suggestions });
  assert.deepEqual(groups.map((g) => [g.id, g.items.map((e) => e.id)]), [['shortcuts', ['a1']], ['recent', ['a3', 'p1', 's1']], ['suggest', ['suggest:x']]]);
  assert.deepEqual(arrangeSearch(entries, '', 'page').map((g) => g.items.map((e) => e.id)), [['p1', 'p2']]);
});

test('a query shows the hits by kind, «All» a few of each with the count for its tab, a tab all of its kind, and «Close to it» where nothing matches', () => {
  const entries = Array.from({ length: 7 }, (_, i) => entry(`s${i}`, 'setting', `Colour ${i}`)).concat([entry('a', 'add', 'Contact'), entry('p', 'page', 'Colour page')]);
  const all = arrangeSearch(entries, 'col', 'all');
  assert.deepEqual(all.map((g) => [g.id, g.items.length, g.more]), [['setting', 5, 7], ['page', 1, undefined]]);
  assert.equal(arrangeSearch(entries, 'col', 'setting')[0].items.length, 7);
  const near = arrangeSearch(entries, 'colur', 'all');
  assert.equal(near[0].id, 'close');
  assert.ok(near[0].items.length <= 3 && near[0].items.length > 0);
  assert.deepEqual(closeTo(entries, 'co'), [], 'a typed word of two letters finds nothing near');
});

test('the entries opened last keep each once, newest first, and a broken store reads as none', () => {
  assert.deepEqual(rememberEntry(['a', 'b'], 'b'), ['b', 'a']);
  assert.equal(rememberEntry(Array.from({ length: RECENT_MAX }, (_, i) => `e${i}`), 'new').length, RECENT_MAX);
  assert.deepEqual(readRecentEntries({ getItem: () => '{broken' }), []);
  assert.deepEqual(readRecentEntries({ getItem: () => '["a", 3, "b"]' }), ['a', 'b']);
});

test('a name splits at the typed words for their bold', () => {
  assert.deepEqual(matchParts('Colours', 'co'), ['', 'Co', 'lours']);
  assert.deepEqual(matchParts('Shape', 'radius'), ['Shape', '', '']);
});
