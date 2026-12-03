/**
 * Every colour the admin draws with comes from the tokens of lib/admin-themes.js (ADR-0038 decision 1).
 * app.css, each component's styles and each inline style hold no colour written out, apart from the files still on LEFT, a list that only shrinks.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SYSTEM_SHOWS_LIGHT } from '../editor/src/lib/admin-themes.js';

const SRC = fileURLToPath(new URL('../editor/src/', import.meta.url));
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walk(`${dir}${name}/`) : [dir + name]));

/** A colour written out: a hex value, an rgb() or hsl() in either syntax, or a named white or black. */
const LITERAL = /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\(|(?<![\w-])(?:white|black)(?![\w-])/gi;

/** The rules whose colours are what they draw: the colour picker's spectrum, hue and opacity, and the picture editor's checkers, crop, knobs and hue wheel. */
const KEEP = {
  'lib/ColorPicker.svelte': { rules: /^\.cp-(?:cursor|hue|alpha)\b/, inline: true },
  'lib/PictureEditor.svelte': { rules: /^\.pe-(?:stage|window|handle|own|swatch\.on)\b/, inline: false },
};

/** The files still holding a colour of their own, each moved to the tokens in turn; the list only shrinks. */
const LEFT = new Set(JSON.parse(readFileSync(new URL('./admin-colours-left.json', import.meta.url), 'utf8')));

/** The styles of a file the rule reads: app.css whole, and a component's <style> and its markup's style attributes, less the rules KEEP holds. */
function stylesOf(file, text, keep) {
  if (file.endsWith('.css')) return text;
  const style = (text.match(/<style\b[^>]*>([\s\S]*?)<\/style[^>]*>/i)?.[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...style.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, sel]) => !keep?.rules.test(sel.trim())).map(([, , body]) => body).join('\n');
  const markup = text.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '');
  const inline = keep?.inline ? '' : [...markup.matchAll(/\bstyle(?::[\w-]+)?=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g)].map((m) => m[1] ?? m[2] ?? m[3]).join('\n');
  return `${rules}\n${inline}`;
}

/** The colours written out in a file's styles, comments taken out. */
function literalsIn(file) {
  const name = file.slice(SRC.length);
  const css = stylesOf(file, readFileSync(file, 'utf8'), KEEP[name]).replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '');
  return css.match(LITERAL) ?? [];
}

const FILES = walk(SRC).filter((f) => /\.(css|svelte)$/.test(f)).map((f) => f.slice(SRC.length)).sort();

test('KEEP holds the drawing rules only: the colour picker\'s chrome draws from the tokens', () => {
  assert.ok(KEEP['lib/ColorPicker.svelte'].rules.test('.cp-hue::-webkit-slider-thumb') && !KEEP['lib/ColorPicker.svelte'].rules.test('.cp-token:hover'));
});

test('literalsIn finds a colour in any notation, and passes a token', () => {
  assert.equal(LITERAL.test('color: #fff'), true);
  assert.deepEqual('background: var(--urd-color-surface); border: 1px solid var(--urd-wash-3); white-space: nowrap'.match(LITERAL), null);
  assert.deepEqual('color: rgb(255 255 255 / 8%); fill: white'.match(LITERAL), ['rgb(', 'white']);
});

test('no admin file outside the list draws a colour of its own', () => {
  const found = FILES.filter((f) => !LEFT.has(f)).flatMap((f) => literalsIn(`${SRC}${f}`).map((hit) => `${f}: ${hit}`));
  assert.deepEqual(found, []);
});

test('System shows the light versions exactly when no file is left on the list', () => {
  assert.equal(SYSTEM_SHOWS_LIGHT, LEFT.size === 0);
});

test('the list of files still to move only shrinks', () => {
  assert.ok(LEFT.size <= 64, `${LEFT.size} files on the list, which held 64 when it was made`);
});

test('the list of files still to move only names files that still hold a colour of their own', () => {
  const done = [...LEFT].filter((f) => !FILES.includes(f) || literalsIn(`${SRC}${f}`).length === 0);
  assert.deepEqual(done, [], 'a file moved to the tokens comes off the list');
});
