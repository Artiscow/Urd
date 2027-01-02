/**
 * The floating element menu's place (editor/src/lib/menu-place.js,
 * 0.7.20.6): beside the block, to the right, else to the left, else below,
 * never over it where the window allows; and a dragged place clamped into
 * the window.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeBesideBlock, placeBesidePane, clampPlace, placeByBar, placeByButton, placeTextBar, placeClearOf } from '../editor/src/lib/menu-place.js';

const VIEW = { w: 1600, h: 1000 };
const SIZE = { w: 400, h: 600 };

test('placeBesideBlock: to the right when there is room, at the block\'s top', () => {
  const block = { left: 300, top: 200, right: 600, bottom: 400 };
  assert.deepEqual(placeBesideBlock(block, SIZE, VIEW), { left: 612, top: 200, side: 'right' });
});

test('placeBesideBlock: to the left when the right has no room', () => {
  const block = { left: 1000, top: 200, right: 1500, bottom: 400 };
  assert.deepEqual(placeBesideBlock(block, SIZE, VIEW), { left: 588, top: 200, side: 'left' });
});

test('placeBesideBlock: below when neither side is free of the block', () => {
  const block = { left: 100, top: 50, right: 1500, bottom: 200 };
  const place = placeBesideBlock(block, SIZE, VIEW);
  assert.equal(place.side, 'below');
  assert.equal(place.top, 212);
  assert.equal(place.left, 100);
});

test('placeBesideBlock: the admin\'s panels keep the left edge, and the top is clamped to the window', () => {
  const block = { left: 1000, top: 900, right: 1500, bottom: 980 };
  const place = placeBesideBlock(block, SIZE, VIEW, { min: 300 });
  assert.ok(place.left >= 300);
  assert.ok(place.top + SIZE.h <= VIEW.h - 8);
});

test('placeBesideBlock: a block filling the window gets the place that covers the least of it', () => {
  const block = { left: 0, top: 0, right: 1600, bottom: 1000 };
  const place = placeBesideBlock(block, SIZE, VIEW);
  assert.ok(['right', 'left', 'below'].includes(place.side));
  assert.ok(place.left >= 8 && place.top >= 8);
});

test('clampPlace: a dragged place stays inside the window and clear of the panels', () => {
  assert.deepEqual(clampPlace({ left: -50, top: -20 }, SIZE, VIEW, 240), { left: 240, top: 8 });
  assert.deepEqual(clampPlace({ left: 5000, top: 5000 }, SIZE, VIEW, 240), { left: 1192, top: 392 });
  assert.deepEqual(clampPlace({ left: 700, top: 100 }, SIZE, VIEW, 240), { left: 700, top: 100 });
});

test('placeByBar: a section\'s settings stand under its bar, level with its right end, and beside it where the window ends too soon', () => {
  const view = { w: 1280, h: 800 };
  const size = { w: 360, h: 500 };
  const bar = { left: 900, top: 140, right: 1200, bottom: 176 };
  assert.deepEqual(placeByBar(bar, size, view), { left: 840, top: 182 });
  assert.deepEqual(placeByBar({ ...bar, left: 320, right: 500 }, size, view, 308), { left: 308, top: 182 }, 'clear of the admin\'s panels');
  const low = { left: 900, top: 600, right: 1200, bottom: 636 };
  const beside = placeByBar(low, size, view);
  assert.ok(beside.left + size.w <= low.left, 'to the left of a low bar');
  assert.ok(beside.top + size.h <= view.h - 8);
});

test('a window that stands by a button stands under it, at the top right without one, and inside the window', () => {
  const view = { w: 1400, h: 900 };
  const size = { w: 380, h: 420 };
  const button = { left: 600, top: 48, right: 680, bottom: 80 };
  assert.deepEqual(placeByButton(button, size, view), { left: 600, top: 86 });
  assert.deepEqual(placeByButton(null, size, view), { left: 1004, top: 64 });
  assert.deepEqual(placeByButton({ left: 1300, top: 48, right: 1380, bottom: 80 }, size, view), { left: 1012, top: 86 }, 'kept inside the right edge');
});

test('placeTextBar: beside the canvas where the stage has room, on the side with more of it, level with the block; else above it, or below where there is none above', () => {
  const stage = { left: 400, top: 100, right: 1900, bottom: 1000 };
  const size = { w: 420, h: 110 };
  // A phone in the stage's middle: the left on a tie, level with the block.
  const phone = { left: 960, right: 1340 };
  const block = { left: 980, top: 400, right: 1320, bottom: 480 };
  assert.deepEqual(placeTextBar(block, size, phone, stage), { left: 960 - 12 - 420, top: 400, side: 'left' });
  // More room on the right: there.
  assert.deepEqual(placeTextBar(block, size, { left: 700, right: 1080 }, stage), { left: 1092, top: 400, side: 'right' });
  // A block scrolled up past the stage's top: the bar stays inside the stage.
  assert.equal(placeTextBar({ ...block, top: 20 }, size, phone, stage).top, 108);
  // A canvas filling the stage: above the block, kept inside the stage's width.
  const wide = { left: 400, right: 1900 };
  assert.deepEqual(placeTextBar({ left: 1700, top: 400, right: 1850, bottom: 480 }, size, wide, stage), { left: 1900 - 8 - 420, top: 400 - 12 - 110, side: 'above' });
  // No room above: below the block.
  assert.deepEqual(placeTextBar({ left: 600, top: 150, right: 900, bottom: 300 }, size, wide, stage), { left: 600, top: 312, side: 'below' });
});

test('placeClearOf: beside the canvas a bar moves down under a bar standing where it would go; above or below the block it stands clear of that bar too', () => {
  const stage = { left: 400, top: 100, right: 1900, bottom: 1000 };
  const phone = { left: 960, right: 1340 };
  const size = { w: 300, h: 40 };
  const block = { left: 980, top: 400, right: 1320, bottom: 480 };
  // Nothing standing: as placeTextBar.
  assert.deepEqual(placeClearOf(block, size, phone, stage, []), placeTextBar(block, size, phone, stage));
  // A section's bar where the block's would go: the block's moves under it.
  const section = { left: 960 - 12 - 200, top: 390, w: 200, h: 40 };
  assert.deepEqual(placeClearOf(block, size, phone, stage, [section]), { left: 960 - 12 - 300, top: 436, side: 'left' });
  // Two bars standing one under the other: under both.
  const blockBar = { left: 648, top: 436, w: 300, h: 40 };
  assert.equal(placeClearOf(block, { w: 420, h: 110 }, phone, stage, [section, blockBar]).top, 482);
  // No room beside: above the block and the bar above it both.
  const wide = { left: 400, right: 1900 };
  const above = { left: 980, top: 400 - 12 - 40, w: 300, h: 40 };
  assert.deepEqual(placeClearOf(block, size, wide, stage, [above]), { left: 980, top: 348 - 12 - 40, side: 'above' });
});

test('placeBesideBlock: the left first where asked, as the phone view asks away from the bars beside the phone', () => {
  const view = { w: 1500, h: 900 };
  const phone = { left: 560, top: 200, right: 950, bottom: 300 };
  const size = { w: 400, h: 500 };
  assert.deepEqual(placeBesideBlock(phone, size, view), { left: 962, top: 200, side: 'right' });
  assert.deepEqual(placeBesideBlock(phone, size, view, { first: 'left' }), { left: 148, top: 200, side: 'left' });
  // No room on the left: the right all the same.
  assert.equal(placeBesideBlock({ ...phone, left: 300, right: 690 }, size, view, { first: 'left' }).side, 'right');
});

test('placeBesideBlock: kept clear of the whole phone in the phone view, the card stands beside it rather than below the block', () => {
  const view = { w: 1920, h: 1080 };
  const strip = { left: 909, top: 300, right: 1302, bottom: 400 };
  const phone = { left: 909, top: 110, right: 1302, bottom: 1080 };
  assert.equal(placeBesideBlock(strip, { w: 660, h: 600 }, view, { min: 383 }).side, 'below');
  assert.deepEqual(placeBesideBlock(strip, { w: 360, h: 600 }, view, { min: 383, cover: phone }), { left: 1314, top: 300, side: 'right' });
});

test('placeBesidePane: 4 px from the settings on a side with room, level with its control, clear of what is selected', () => {
  const size = { w: 300, h: 400 };
  const at = { top: 480, bottom: 520 };
  const right = { left: 1280, top: 48, right: 1600, bottom: 1000 };
  assert.deepEqual(placeBesidePane(right, at, size, VIEW), { left: 976, top: 300, side: 'left' });
  const left = { left: 72, top: 48, right: 392, bottom: 1000 };
  assert.deepEqual(placeBesidePane(left, at, size, VIEW), { left: 396, top: 300, side: 'right' });
  assert.equal(placeBesidePane(right, { top: 960, bottom: 1000 }, size, VIEW).top, 592, 'inside the window');
  const card = { left: 600, top: 200, right: 960, bottom: 800 };
  const cover = { left: 300, top: 200, right: 590, bottom: 800 };
  assert.equal(placeBesidePane(card, at, size, VIEW, { cover }).side, 'right', 'a card between the block and the room stands the picker away from the block');
  assert.equal(placeBesidePane(card, at, size, VIEW, { cover: { ...cover, left: 970, right: 1300 } }).side, 'left');
  const over = placeBesidePane({ left: 100, top: 100, right: 700, bottom: 900 }, at, size, { w: 800, h: 1000 });
  assert.deepEqual([over.side, over.left], ['over', 100], 'over the settings where neither side has room');
});
