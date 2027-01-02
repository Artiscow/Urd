/**
 * The state behind «Space» in a section's settings (editor/src/section/space.svelte.js): the two sides linked or apart, the undo step a change makes, and what the page is asked to measure and show.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs?client';

const { flushSync } = await import('svelte');
const { sectionSpace } = await import('../editor/src/section/space.svelte.js');
const { runEffects, reactive } = await import('./_effects.svelte.js');

const section = (id, y, minHeight) => ({ id, size: { minHeight }, blocks: [{ id: `${id}-a`, type: 'text', frames: { desktop: { x: 0, y, w: 50, h: 100 } } }] });

/** The state over one page with a section whose sides are alike and one whose sides differ. */
function start() {
  const sent = [];
  const steps = [];
  const ed = reactive({ pageId: 'p', edits: 0, restores: 0, activeSectionId: 'even', sectionsDrawn: {}, sections: [section('even', 64, '228px'), section('odd', 64, '196px')] });
  ed.bridge = { sendMeasure: (id) => sent.push(['measure', id]), sendSpace: (id, space) => sent.push(['space', id, space]) };
  ed.mutateSection = (key, change) => { steps.push(key); change(ed.sections.find((s) => s.id === ed.activeSectionId)); ed.edits += 1; };
  let space;
  const stop = runEffects(() => { space = sectionSpace(ed); });
  flushSync();
  return { ed, space, sent, steps, stop };
}

test('sides that are alike are set together, and sides that differ each by itself, until the owner says otherwise', () => {
  const { ed, space, steps, stop } = start();
  assert.deepEqual([space.linked, space.valueOf('top'), space.valueOf('bottom')], [true, 'm', 'm']);
  space.pick('top', 'l');
  assert.deepEqual([space.now.top, space.now.bottom], [96, 96]);
  space.link();
  space.pick('bottom', 's');
  assert.deepEqual([space.now.top, space.now.bottom], [96, 32]);
  ed.activeSectionId = 'odd';
  flushSync();
  assert.deepEqual([space.linked, space.valueOf('top'), space.valueOf('bottom')], [false, 'm', 's']);
  space.pick('top', 'none');
  assert.deepEqual([space.now.top, space.now.bottom], [0, 32]);
  assert.deepEqual(steps, ['section-space', 'section-space', 'section-space'], 'each step pressed is a change of its own');
  stop();
});

test('the dots open the number, whose steps are one change in the undo list, and a step pressed closes it', () => {
  const { space, steps, stop } = start();
  space.pick('top', 'own');
  assert.deepEqual([space.valueOf('top'), space.valueOf('bottom'), space.now.top], ['own', 'own', 64]);
  space.set('top', 65, true);
  space.set('top', 66, true);
  assert.deepEqual([space.now.top, space.now.bottom, steps], [66, 66, ['edit:section-space-top:even', 'edit:section-space-top:even']]);
  space.pick('top', 'xl');
  assert.deepEqual([space.valueOf('top'), space.valueOf('bottom')], ['xl', 'xl']);
  stop();
});

test('the page is asked to measure the section, its heights count, and the bands follow the side pointed at', () => {
  const { ed, space, sent, stop } = start();
  assert.deepEqual(sent, [['measure', 'even']]);
  ed.sectionsDrawn = { odd: { height: 196, blocks: { 'even-a': { w: 50, h: 130, follows: false } } } };
  assert.equal(space.now.bottom, 64, 'the heights of another section are not this one\'s');
  ed.sectionsDrawn = { even: { height: 228, blocks: { 'even-a': { w: 50, h: 130, follows: false } } } };
  assert.equal(space.now.bottom, 34);
  sent.length = 0;
  space.show('mouse', 'bottom');
  flushSync();
  space.show('mouse');
  flushSync();
  assert.deepEqual(sent, [['space', 'even', { bottom: 34 }], ['space', undefined, undefined]]);
  stop();
  assert.deepEqual(sent.at(-1), ['measure', undefined], 'nothing is measured after the settings close');
});

test('a step pointed at shows the space it would make, on both sides while they are linked, and changes nothing', () => {
  const { ed, space, sent, steps, stop } = start();
  const shown = () => { flushSync(); return sent.at(-1)[2]; };
  space.show('mouse', 'top', 'xl');
  assert.deepEqual(shown(), { top: 128, bottom: 128, under: 64 });
  space.show('mouse', 'top', 'none');
  assert.deepEqual(shown(), { top: 0, bottom: 0, under: 64 });
  space.show('mouse', 'top', 'own');
  assert.deepEqual(shown(), { top: 64, bottom: 64 }, 'the dots show the space as it is');
  space.link();
  space.show('mouse', 'top', 's');
  assert.deepEqual(shown(), { top: 32, under: 64 });
  assert.deepEqual([steps, space.now.top, ed.edits], [[], 64, 0]);
  stop();
});

test('the mouse and the keyboard each hold their own step, and the one that moved last is shown', () => {
  const { space, sent, stop } = start();
  const shown = () => { flushSync(); return sent.at(-1)[2]; };
  space.link();
  space.show('mouse', 'top', 'm');
  space.show('keys', 'bottom', 's');
  space.show('keys', 'bottom');
  assert.deepEqual(shown(), { bottom: 32, under: 64 }, 'the row that hears of the focus after its step keeps the step');
  space.show('mouse', 'top', 'l');
  assert.deepEqual(shown(), { top: 96, under: 64 });
  space.show('mouse');
  assert.deepEqual(shown(), { bottom: 32, under: 64 }, 'the focus still stands on its step');
  space.show('keys');
  assert.equal(shown(), undefined);
  stop();
});

test('settings that close after others have opened do not stop the measure those asked for', () => {
  const { ed, sent, stop } = start();
  const stopNew = runEffects(() => { sectionSpace(ed); });
  flushSync();
  stop();
  assert.deepEqual(sent, [['measure', 'even'], ['measure', 'even']]);
  stopNew();
  assert.deepEqual(sent.at(-1), ['measure', undefined]);
});
