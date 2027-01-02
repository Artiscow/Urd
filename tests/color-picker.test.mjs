/**
 * The canvas's colour picker (color-picker.js) where the browser keeps nothing, and the short hex codes both colour pickers take.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_DIR } from './_engine.mjs';

const canvas = readFileSync(new URL('color-picker.js', ENGINE_DIR), 'utf8');
const admin = readFileSync(new URL('../editor/src/lib/kit/ColorPicker.svelte', import.meta.url), 'utf8');

test('no list the colour pickers keep can stop them: a full or blocked storage is caught', () => {
  for (const [name, source] of [['the canvas', canvas], ['the admin', admin]]) {
    const body = source.match(/keep(?: = |)\(key, list\)(?: =>|) \{[\s\S]*?\n {0,2}\}/)?.[0];
    assert.ok(body, `${name} keeps its lists through keep()`);
    const broken = { setItem() { throw new Error('QuotaExceededError'); } };
    const run = new Function('localStorage', `const keep = ${body.replace(/^keep(?: = |)/, '').replace(/\) \{/, ') => {')}; keep('k', ['#ffffff']);`);
    assert.doesNotThrow(() => run(broken), `${name}'s keep()`);
  }
  assert.equal(canvas.match(/localStorage\.setItem\(/g).length, 1, 'the canvas writes nowhere else');
});

test('both colour pickers read a short hex as its digits doubled', () => {
  for (const [name, source] of [['the canvas', canvas], ['the admin', admin]]) {
    const body = source.match(/(?:const hexToRgb = \(hex\) => |function hexToRgb\(hex\) )(\{[\s\S]*?\n {0,2}\};?\n)/)?.[1];
    assert.ok(body, `${name}'s hexToRgb`);
    const read = new Function('hex', body.trim().replace(/;$/, '').slice(1, -1));
    assert.deepEqual(read('#f00'), [255, 0, 0, 1], name);
    assert.deepEqual(read('0a8'), [0, 170, 136, 1], name);
    assert.deepEqual(read('#f008'), [255, 0, 0, 136 / 255], name);
    assert.deepEqual(read('#102030'), [16, 32, 48, 1], name);
    assert.deepEqual(read('#1020307f').slice(0, 3), [16, 32, 48], name);
    for (const bad of ['#12345', '#12', 'red', '', '#ggg']) assert.equal(read(bad), null, `${name} ${bad}`);
  }
});
