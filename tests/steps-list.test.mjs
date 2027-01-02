/**
 * The list of the latest changes drawn in node (editor/src/shell/StepsList.svelte): one row takes Tab, the one the site stands on, and the arrows reach the rest.
 * The walk itself is held by tests/pop-up.test.mjs, and what the rows are by tests/history-model.test.mjs and tests/saved-points.test.mjs.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';

const { render } = await import('svelte/server');
const { default: StepsList } = await import('../editor/src/shell/StepsList.svelte');

const step = (pageId, at) => ({ key: 'move', at, made: at, pageId, pages: [], typed: false, name: null });
/** The list's rows as drawn: their attributes, by the order they stand in. */
const rowsOf = (ed) => {
  const { body } = render(StepsList, { context: new Map([['urd-editor', { savedPoints: [], loadPoints() {}, lightStep() {}, siteDraft: { pages: [] }, pageId: 'hjem', pageChangesOnly: false, dirty: true, ...ed }]]) });
  return [...body.matchAll(/<(?:button|div)[^>]* data-step=""[^>]*>/g)].map(([tag]) => ({ stop: / tabindex="0"/.test(tag), out: / tabindex="-1"/.test(tag), now: / aria-current="step"/.test(tag), tip: / data-tip="([^"]*)"/.exec(tag)?.[1], rest: / data-tip-rest=""/.test(tag), told: / aria-description="([^"]*)"/.exec(tag)?.[1] }));
};

test('Tab stops at the change the site stands on alone, and every other row is reached by the arrows', () => {
  const rows = rowsOf({ steps: { undo: [step('hjem', 3), step('hjem', 2)], redo: [step('hjem', 4)] }, savedPoints: [{ id: 'p', name: 'Before', at: 1 }] });
  assert.equal(rows.length, 5, 'one undone, two done, the row under them all and a point');
  assert.deepEqual(rows.map((row) => row.stop), rows.map((row) => row.now));
  assert.equal(rows.filter((row) => row.stop).length, 1);
  assert.ok(rows.every((row) => row.stop !== row.out));
});

test('with «This page only» on, Tab stops at the row of hidden changes where the site stands on one of them', () => {
  const rows = rowsOf({ pageChangesOnly: true, steps: { undo: [step('kaker', 3), step('hjem', 2)], redo: [] } });
  assert.deepEqual(rows.map((row) => [row.stop, row.now]), [[true, true], [false, false], [false, false]]);
});

test('saved points alone, with no change to stand on, give Tab the first of them', () => {
  const rows = rowsOf({ steps: { undo: [], redo: [] }, savedPoints: [{ id: 'a', name: 'A', at: 1 }, { id: 'b', name: 'B', at: 2 }] });
  assert.deepEqual(rows.map((row) => row.stop), [true, false]);
});

test('what a press on a row does is the mouse\'s tooltip, and read aloud where the keys come to the row', () => {
  const rows = rowsOf({ steps: { undo: [step('hjem', 3), step('hjem', 2)], redo: [step('hjem', 4)] } });
  assert.deepEqual(rows.map((row) => row.tip), ['tip.stepForward', undefined, 'tip.stepBack', 'tip.stepStart']);
  assert.deepEqual(rows.map((row) => row.told), rows.map((row) => row.tip));
  assert.ok(rows.every((row) => row.rest), 'no tooltip lies over the next row as the arrows walk');
});
