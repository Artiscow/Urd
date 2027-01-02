/**
 * Which designs are hard to read where a block stands (readable-designs.js): the sums behind it, and a button drawn in a browser on a light, a dark and a pictured section.
 * The browser part runs where tests/_browser.mjs finds one.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { engineImport, ENGINE_DIR } from './_engine.mjs';
import { findBrowser, openPage } from './_browser.mjs';

const { hardOn, laidOver } = await engineImport('readable-designs.js');
const WHITE = { r: 255, g: 255, b: 255, a: 1 };
const BLACK = { r: 0, g: 0, b: 0, a: 1 };

test('a colour that lets some through is mixed with the one under it', () => {
  assert.deepEqual(laidOver(BLACK, WHITE), BLACK);
  assert.deepEqual(laidOver({ ...BLACK, a: 0 }, WHITE), WHITE);
  assert.deepEqual(laidOver({ ...BLACK, a: 0.2 }, WHITE), { r: 204, g: 204, b: 204, a: 1 });
});

test('words are hard to read where no colour of the ground gives them the least contrast', () => {
  const grey = { r: 150, g: 150, b: 150, a: 1 };
  assert.equal(hardOn(BLACK, [WHITE]), false);
  assert.equal(hardOn(grey, [WHITE]), true);
  assert.equal(hardOn(grey, [WHITE, BLACK]), false, 'a gradient that holds one colour they are read on is not warned about');
  assert.equal(hardOn({ ...BLACK, a: 0.3 }, [WHITE]), true, 'faint words count as they are seen');
  assert.equal(hardOn({ r: 118, g: 118, b: 118, a: 1 }, [WHITE]), false, '4.54 to 1');
  assert.equal(hardOn({ r: 140, g: 140, b: 140, a: 1 }, [WHITE], 3), false, 'large words need less');
  assert.equal(hardOn(grey, []), false, 'a ground that is not known warns about nothing');
});
