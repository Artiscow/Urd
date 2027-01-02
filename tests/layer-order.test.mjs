/**
 * The layer order of a section's blocks (engine/layer-order.js): to the front above every other block, to the back below them, z never below 1; on the phone among the blocks pinned there alone.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_DIR, engineImport } from './_engine.mjs';

const { layerChanges, phoneLayerChanges, layerStep } = await engineImport('layer-order.js');
const { phoneParts } = await engineImport('phone-order.js');
const block = (id, z) => ({ id, frames: { desktop: { z } } });

test('to the front: one above the highest of the others', () => {
  assert.deepEqual([...layerChanges([block('a', 1), block('b', 4), block('c', 2)], 'a', 1)], [['a', 5]]);
  assert.deepEqual([...layerChanges([block('a', 3)], 'a', 1)], [['a', 1]], 'alone in its section');
});

test('to the back: 1 where it is free, else the others one step up and this one at 1', () => {
  assert.deepEqual([...layerChanges([block('a', 5), block('b', 2), block('c', 3)], 'a', -1)], [['a', 1]]);
  assert.deepEqual(Object.fromEntries(layerChanges([block('a', 5), block('b', 1), block('c', 3)], 'a', -1)), { b: 2, c: 4, a: 1 });
  assert.deepEqual([...layerChanges([{ id: 'a', frames: { desktop: {} } }, { id: 'b', frames: { desktop: {} } }], 'a', -1)].sort(), [['a', 1], ['b', 2]], 'a missing z counts as 1');
});

/** A block pinned on the phone, with its desktop z and its own z on the phone where it has one. */
const pinned = (id, z, phoneZ) => ({ id, frames: { desktop: { z }, mobile: { row: 1, rows: 4, ...(phoneZ === undefined ? {} : { z: phoneZ }) } } });

test('phone, to the front: above every other pinned block, reading their own z on the phone or the desktop\'s; a flowing block takes no part', () => {
  const blocks = [pinned('a', 1), pinned('b', 7, 2), block('f', 9)];
  assert.deepEqual(Object.fromEntries(phoneLayerChanges(blocks, ['a'], 1)), { a: 3 });
  assert.deepEqual([...phoneLayerChanges(blocks, ['f'], 1)], [], 'a flowing block');
  assert.deepEqual(Object.fromEntries(phoneLayerChanges([pinned('a', 1), pinned('b', 2), pinned('c', 5)], ['c', 'a'], 1)), { a: 3, c: 4 }, 'a set keeps its own order');
  assert.deepEqual([...phoneLayerChanges([pinned('a', 1), pinned('b', 1, 4)], ['b'], 1)], [], 'already in front');
});

test('phone, to the back: at 1, the other pinned blocks lifted as many steps as it takes, their order kept', () => {
  assert.deepEqual(Object.fromEntries(phoneLayerChanges([pinned('a', 1), pinned('b', 3, 2)], ['b'], -1)), { a: 2, b: 1 });
  assert.deepEqual(Object.fromEntries(phoneLayerChanges([pinned('a', 3), pinned('b', 5), pinned('c', 1, 4)], ['c', 'b'], -1)), { c: 1, b: 2 }, 'room enough below');
  assert.deepEqual(Object.fromEntries(phoneLayerChanges([pinned('a', 1), pinned('b', 2), pinned('c', 3)], ['b', 'c'], -1)), { a: 3, b: 1, c: 2 });
});

/** The ids in the order they are drawn, once `changes` are in, on the desktop or the phone. */
const drawn = (blocks, changes, phone = false) => blocks
  .map((b, i) => ({ id: b.id, i, z: changes.get(b.id) ?? (phone ? b.frames.mobile?.z : null) ?? b.frames.desktop.z ?? 1 }))
  .sort((a, b) => a.z - b.z || a.i - b.i).map((b) => b.id).join('');

test('one layer: past the next block in the order drawn, equal z among them, and nothing at the ends', () => {
  const three = [block('a', 1), block('b', 1), block('c', 1)];
  assert.equal(drawn(three, layerStep(three, ['a'], 1)), 'bac');
  assert.equal(drawn(three, layerStep(three, ['c'], -1)), 'acb');
  assert.equal(layerStep(three, ['c'], 1).size, 0, 'in front of them all');
  assert.equal(layerStep(three, ['a'], -1).size, 0, 'behind them all');
  assert.equal(layerStep([block('a', 3)], ['a'], 1).size, 0, 'alone in its section');
  const apart = [block('a', 2), block('b', 7), block('c', 4)];
  assert.equal(drawn(apart, layerStep(apart, ['a'], 1)), 'cab');
  assert.deepEqual([...layerStep(apart, ['a'], 1)], [['a', 5]], 'only the block that moves');
  assert.equal(drawn(apart, layerStep(apart, ['b'], -1)), 'abc');
});

test('one layer and back again draws the section as it was, every z at 1 or above', () => {
  for (const zs of [[1, 1, 1, 1], [4, 3, 2, 1], [1, 5, 5, 2], [undefined, 2, 1, undefined]]) {
    for (const id of 'abcd') {
      const blocks = [...'abcd'].map((name, i) => block(name, zs[i]));
      const was = drawn(blocks, new Map());
      const step = layerStep(blocks, [id], 1);
      if (!step.size) continue;
      assert.ok([...step.values()].every((z) => z >= 1));
      const after = blocks.map((b) => block(b.id, step.get(b.id) ?? b.frames.desktop.z));
      assert.notEqual(drawn(after, new Map()), was);
      assert.equal(drawn(after, layerStep(after, [id], -1)), was, `${zs} ${id}`);
    }
  }
});

test('one layer: a block only phones show takes no part on the desktop, and on the phone only the pinned ones do, a set in its own order', () => {
  const blocks = [block('a', 1), { ...block('p', 2), hideDesktop: true }, block('b', 3)];
  assert.equal(drawn([blocks[0], blocks[2]], layerStep(blocks, ['a'], 1)), 'ba');
  const phone = [pinned('a', 1), block('f', 2), pinned('b', 1), pinned('c', 5, 1)];
  const step = layerStep(phone, ['a', 'b'], 1, true);
  assert.equal(drawn(phone.filter((b) => b.id !== 'f'), step, true), 'cab');
  assert.ok(!step.has('f'));
  assert.equal(layerStep(phone, ['f'], 1, true).size, 0);
});

test('one layer on the phone goes by the phone\'s own order, where the lower block on the desktop is drawn over the upper, and a hidden one is passed by', () => {
  const at = (id, y, more = {}) => ({ id, ...more, frames: { desktop: { x: 0, y, w: 40, h: 50 }, mobile: { row: 1, rows: 4 } } });
  const blocks = [at('low', 300), at('hidden', 150, { hideMobile: true }), at('high', 0)];
  const order = phoneParts(blocks).order;
  assert.deepEqual(Object.fromEntries(layerStep(order, ['high'], 1, true)), { high: 2 });
  assert.equal(layerStep(order, ['low'], 1, true).size, 0, 'in front already');
  const back = layerStep(order, ['low'], -1, true);
  assert.equal(drawn(order, back, true), 'lowhigh');
  const edit = readFileSync(new URL('preview-edit.js', ENGINE_DIR), 'utf8');
  for (const [, given] of edit.matchAll(/(?:layerStep|phoneLayerChanges)\(([^,]+), (?:ids|set)/g)) assert.match(given, /^(?:phoneDrawn\(section\)|drawn)$/);
});
