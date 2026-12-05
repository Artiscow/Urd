/**
 * The site's shared shortcuts (editor/src/lib/command-palette.js): which commands can be pinned, and the list's upkeep at its cap.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canPin, togglePinned, PINNED_MAX } from '../editor/src/lib/command-palette.js';

test('a command can be pinned when its id fits the stored form and is not bound to the moment, and the list stops at the cap', () => {
  assert.equal(canPin('panel:nav'), true);
  assert.equal(canPin('page:kaker'), true);
  assert.equal(canPin('block:text'), true);
  assert.equal(canPin('plugin:my-plugin.export'), true);
  assert.equal(canPin('plugin:export csv'), false);
  assert.equal(canPin('section-go:sec-1'), false);
  assert.equal(canPin('device:phone'), false);
  assert.equal(canPin('publish'), false);
  assert.equal(canPin('undo'), true);
  assert.deepEqual(togglePinned([], 'panel:nav'), ['panel:nav']);
  assert.deepEqual(togglePinned(['panel:nav'], 'panel:nav'), []);
  const base = ['panel:nav'];
  assert.equal(togglePinned(base, 'publish'), base);
  const full = Array.from({ length: PINNED_MAX }, (_, i) => `page:p${i}`);
  assert.equal(togglePinned(full, 'panel:nav'), full);
  assert.deepEqual(togglePinned(full, 'page:p3').length, PINNED_MAX - 1);
});
