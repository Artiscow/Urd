/**
 * «Text size» (ADR-0038 decision 5) zooms the admin's chrome and never the canvas.
 * The parts app.css zooms are the ones lib/chrome-zoom.js measures by, and every length of the window in the admin's styles is divided by the zoom it is drawn at.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ZOOMED } from '../editor/src/lib/chrome-zoom.js';
import { styleOf, withoutCssComments } from './_markup.mjs';

const SRC = fileURLToPath(new URL('../editor/src/', import.meta.url));
const CSS = readFileSync(`${SRC}app.css`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walk(`${dir}${name}/`) : [dir + name]));
const names = (list) => new Set(list.match(/[.\w-]+(?:\.[\w-]+)?/g).filter((s) => /^[.\w]/.test(s) && !['is', 'not'].includes(s)));

test('the parts app.css zooms are the parts the placing code measures by, and the stage is not among them', () => {
  const rule = CSS.match(/\n {2}([^{}]+)\{\s*zoom: var\(--urd-text-size, 1\);/);
  assert.ok(rule, 'the zoom rule is found');
  const zoomed = names(rule[1].replace(/:not\(:is\([^)]*\) \*\)/, ''));
  assert.ok(!zoomed.has('topbar *'), 'the exception is read apart from the list');
  const once = names(rule[1].match(/:not\(:is\(([^)]*)\) \*\)/)[1]);
  for (const part of ['.topbar', '.rail', '.panel', '.sheet']) assert.ok(once.has(part), `a window opened inside ${part} is zoomed by it alone`);
  assert.deepEqual([...zoomed].sort(), [...names(ZOOMED)].sort());
  const parts = rule[1].split(/,(?![^(]*\))/).map((part) => part.trim());
  assert.ok(parts.every((part) => !/^\.stage(?:-area)?$|iframe/.test(part)), 'the canvas keeps its own zoom: only the tables standing in its place are zoomed');
});

test('every length of the window in the admin\'s styles is divided by the zoom it is drawn at', () => {
  const found = [];
  for (const file of walk(SRC).filter((f) => /\.(css|svelte)$/.test(f))) {
    const text = readFileSync(file, 'utf8');
    const css = file.endsWith('.css') ? text : styleOf(text);
    for (const line of withoutCssComments(css).split('\n')) {
      if (/@media|@supports|--urd-zoom-here:/.test(line)) continue;
      for (const m of line.matchAll(/(?<![\w.-])\d*\.?\d+(?:vw|vh|dvh|svh|lvh)\b/g)) {
        if (!line.slice(m.index + m[0].length).startsWith(' / var(--urd-zoom-here)')) found.push(`${file.slice(SRC.length)}: ${line.trim()}`);
      }
    }
  }
  assert.deepEqual(found, []);
});

test('the helpers turn screen px into the chrome\'s own by the zoom, and read 1 with no zoom set', async () => {
  const { chromeZoom, inChrome, boxIn } = await import('../editor/src/lib/chrome-zoom.js');
  const vars = new Map();
  globalThis.document = { documentElement: { style: { getPropertyValue: (name) => vars.get(name) ?? '' } } };
  try {
    assert.equal(chromeZoom(), 1);
    vars.set('--urd-text-size', '1.5');
    assert.equal(chromeZoom(), 1.5);
    assert.equal(inChrome(300), 200);
    assert.deepEqual(boxIn({ left: 30, top: 60, right: 330, bottom: 90, width: 300, height: 30 }, 1.5), { left: 20, top: 40, right: 220, bottom: 60, width: 200, height: 20 });
  } finally {
    delete globalThis.document;
  }
});

test('the stored size is read in steps of ten from 100 to 200, and the canvas is sent its zoom over the size', () => {
  const shell = readFileSync(`${SRC}state/shell.svelte.js`, 'utf8');
  assert.match(shell, /return n >= 100 && n <= 200 && n % 10 === 0 \? n : 100;/);
  const preview = readFileSync(`${SRC}state/preview.svelte.js`, 'utf8');
  assert.match(preview, /const z = scale \/ \(shellState\.adminTextSize \/ 100\);/, 'the engine\'s bars grow with the size');
  assert.match(preview, /bridge\?\.sendZoom\(scale \/ \(shellState\.adminTextSize \/ 100\)\);/, 'from the first handshake');
  assert.match(CSS, /@supports \(zoom: 1\) \{/, 'a browser without zoom keeps the end state');
});
