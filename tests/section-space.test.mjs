/**
 * Contract tests for a section's space (section-space.js): measured on its blocks as they lie, set as a step or a number at the top, at the bottom or both, written into the blocks' frames and the section's height.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './_site-paths.mjs';
import { engineImport } from './_engine.mjs';

const { SPACE_STEPS, spaceStep, spaceWords, spaceOf, spaceChange, writeSpace } = await engineImport('section-space.js');
const { initAdminLocale } = await engineImport('i18n.js');

const block = (id, y, h, more = {}) => ({ id, type: 'text', frames: { desktop: { x: 0, y, w: 50, h } }, ...more });
/** Two blocks with 40 px over them and 60 px under them. */
const section = (size = { minHeight: '400px' }, more = []) => ({ id: 's', size, blocks: [block('a', 40, 100), block('b', 200, 140), ...more] });
/** The section after a change, its space measured again. */
function after(s, want, drawn) {
  const change = spaceChange(s, want, drawn);
  if (change) writeSpace(s, change);
  return { change, height: s.size?.minHeight, ys: s.blocks.map((b) => b.frames.desktop?.y), space: spaceOf(s) };
}

test('the steps run from none to 128 px, and a space between two has no step', () => {
  assert.deepEqual(SPACE_STEPS, [['none', 0], ['s', 32], ['m', 64], ['l', 96], ['xl', 128]]);
  assert.deepEqual([0, 64, 72, -16].map(spaceStep), ['none', 'm', null, null]);
});

test('a space on the canvas is said by its step and its px, or by its px alone', async () => {
  await initAdminLocale('en-GB');
  assert.deepEqual([0, 64, 72].map(spaceWords), ['Space 0 px', 'Space M · 64 px', 'Space 72 px']);
});

test('the space is measured on the placed blocks: not on one hidden on the desktop, docked to the window or standing on the phone alone', () => {
  const s = section(undefined, [block('hidden', 0, 900, { hideDesktop: true }), block('docked', 0, 900, { sticky: { mode: 'screen' } }), { id: 'phone', type: 'text', frames: { mobile: {} } }]);
  s.size = { minHeight: '400px' };
  assert.deepEqual(spaceOf(s), { top: 40, bottom: 60, end: 340, height: 400 });
  assert.equal(spaceOf({ id: 's', blocks: [] }), null);
  assert.equal(spaceOf(section(undefined)).bottom, 60);
});

test('a section without a height of its own ends at its blocks, and one that follows the window has no known foot until it is drawn', () => {
  assert.equal(spaceOf(section({})).bottom, 0);
  assert.equal(spaceOf(section({ minHeight: '70vh' })).bottom, null);
  assert.equal(spaceOf(section({ minHeight: '70vh' }), { height: 500, blocks: {} }).bottom, 160);
});

test('the top moves every block and keeps the space at the foot', () => {
  const s = section({ minHeight: '400px' }, [block('hidden', 10, 20, { hideDesktop: true })]);
  const r = after(s, { top: 64 });
  assert.deepEqual([r.height, r.ys, r.space.top, r.space.bottom], ['424px', [64, 224, 34], 64, 60]);
  assert.deepEqual(after(section({}), { top: 64 }).height, undefined, 'a section that follows its blocks still does');
});

test('the foot sets the height, and moves no block', () => {
  const r = after(section(), { bottom: 128 });
  assert.deepEqual([r.height, r.ys, r.space.bottom], ['468px', [40, 200], 128]);
  assert.equal(r.change.frames.size, 0);
  assert.equal(after(section({}), { bottom: 32 }).height, '372px');
});

test('both sides set together', () => {
  const r = after(section(), { top: 0, bottom: 0 });
  assert.deepEqual([r.height, r.ys, r.space.top, r.space.bottom], ['300px', [0, 160], 0, 0]);
});

/** The section as drawn, each block by [height a visitor sees, whether it follows its content]. */
const drawnAs = (heights, height = 400) => ({ height, blocks: Object.fromEntries(Object.entries(heights).map(([id, [h, follows = false]]) => [id, { w: 50, h, follows }])) });

test('a number stepped faster than the page is drawn is measured from the section itself', () => {
  const drawn = drawnAs({ a: [100], b: [140] });
  for (const size of [{ minHeight: '400px' }, {}]) {
    const s = section(size);
    for (const px of [61, 62, 63]) after(s, { top: px, bottom: px }, drawn);
    assert.deepEqual([s.size.minHeight, spaceOf(s, drawn).top, spaceOf(s, drawn).bottom], ['426px', 63, 63]);
  }
});

test('a block that grew is stepped on the same drawn heights without growing again', () => {
  const drawn = drawnAs({ a: [150], b: [140] });
  const s = section();
  for (const px of [1, 2, 3]) after(s, { bottom: px }, drawn);
  assert.deepEqual([s.size.minHeight, s.blocks.map((b) => [b.frames.desktop.y, b.frames.desktop.h])], ['393px', [[40, 150], [250, 140]]]);
});

test('a section that follows its blocks ends 24 px under one that grew, and at the frames where one is drawn shorter', () => {
  assert.equal(spaceOf(section({}), drawnAs({ a: [150], b: [140] })).bottom, 24);
  assert.equal(spaceOf(section({}), drawnAs({ a: [100], b: [100, true] })).bottom, 40, 'the box of a block that follows its content is the content\'s');
  assert.equal(spaceOf(section({}), drawnAs({ a: [100], b: [100] })).bottom, 0, 'and another\'s is its frame\'s');
  assert.equal(spaceOf(section({}), drawnAs({ a: [100], b: [null, true] })).bottom, 0, 'one still loading holds its frame');
});

test('the growth goes into the frames wherever the push would raise the page past the space, as over a block drawn shorter than its frame', () => {
  const s = section();
  after(s, { bottom: 32 }, drawnAs({ a: [150], b: [100, true] }));
  assert.deepEqual([s.size.minHeight, s.blocks[0].frames.desktop.h, s.blocks[1].frames.desktop.y], ['382px', 150, 250]);
});

test('a block shown on phones alone keeps its place in the order as the growth over it is written in', () => {
  const s = section(undefined, [block('phone', 180, 30, { hideDesktop: true })]);
  s.size = { minHeight: '400px' };
  after(s, { bottom: 0 }, drawnAs({ a: [150], b: [140] }));
  assert.deepEqual(s.blocks.map((b) => b.frames.desktop.y), [40, 250, 230]);
});

test('a space the section already has writes nothing', () => {
  assert.equal(spaceChange(section(), { top: 40 }), null);
  assert.equal(spaceChange(section(), { top: 40, bottom: 60 }), null);
  assert.equal(spaceChange({ id: 's', blocks: [] }, { top: 40 }), null);
});

test('a height that follows the window is kept while the top alone is set and the blocks fit in it', () => {
  const drawn = (height) => ({ height, blocks: {} });
  assert.equal(after(section({ minHeight: '70vh' }), { top: 64 }, drawn(500)).height, '70vh');
  assert.equal(after(section({ minHeight: '70vh' }), { top: 64 }).height, '70vh', 'its foot not known, as in the phone view');
  assert.equal(after(section({ minHeight: '70vh' }), { top: 128 }, drawn(400)).height, '488px', 'past the foot, the space there is kept instead');
  assert.equal(after(section({ minHeight: '70vh' }), { bottom: 64 }, drawn(500)).height, '404px');
});

test('a block grown past its frame is measured as drawn, and its growth goes into the frames only where the published page would else add air', () => {
  // a grew by 50 px and pushed b by as much.
  const drawn = () => drawnAs({ a: [150], b: [140] });
  assert.deepEqual(spaceOf(section(), drawn()), { top: 40, bottom: 10, end: 390, height: 400 });
  const far = section();
  assert.deepEqual([after(far, { bottom: 64 }, drawn()).height, far.blocks[0].frames.desktop.h], ['454px', 100]);
  const none = section();
  const r = after(none, { top: 0, bottom: 0 }, drawn());
  assert.deepEqual([r.height, r.ys, none.blocks[0].frames.desktop.h], ['350px', [0, 210], 150]);
  const shrunk = section();
  shrunk.blocks[0].fit = 'shrink';
  after(shrunk, { bottom: 0 }, drawn());
  assert.equal(shrunk.blocks[0].frames.desktop.h, 100, 'a block set to shrink keeps the frame its zoom is measured against');
});
