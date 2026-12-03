/**
 * Every corner the admin draws comes from «Corners» (ADR-0038 decisions 1 and 5): a corner of 4 px and up, short of a pill, stands on the tokens.
 * app.css, each component's styles and each inline style hold no such corner written out, apart from the files still on LEFT, a list that only shrinks.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SRC = fileURLToPath(new URL('../editor/src/', import.meta.url));
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walk(`${dir}${name}/`) : [dir + name]));

/** The rules whose corners are what they draw: the site's own preview of its look, and the phone's frame. */
const KEEP = {
  'app.css': /^\.(?:tpv-demo|tpv-card)$|^\.frame-wrap\.mobile\b/,
};

/** The files still holding a corner of their own, each moved to the tokens in turn; the list only shrinks. */
const LEFT = new Set(JSON.parse(readFileSync(new URL('./admin-corners-left.json', import.meta.url), 'utf8')));

/** A file's rules as [selector, body], comments taken out, and its markup's style attributes as rules without a selector. */
function rulesOf(file, text) {
  const style = file.endsWith('.css') ? text : (text.match(/<style\b[^>]*>([\s\S]*?)<\/style[^>]*>/i)?.[1] ?? '');
  const rules = [...style.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, sel, body]) => [sel.trim(), body]);
  if (file.endsWith('.css')) return rules;
  const markup = text.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  return [...rules, ...[...markup.matchAll(/\bstyle(?::[\w-]+)?=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g)].map((m) => ['', m[1] ?? m[2] ?? m[3]])];
}

/** A value's parts at the top level: `8px 8px 0 0` gives four, `min(var(--x), 12px)` one. */
function partsOf(value) {
  const parts = [];
  let depth = 0;
  let part = '';
  for (const ch of value) {
    if (ch === '(') depth += 1;
    if (ch === ')') depth -= 1;
    if (depth === 0 && /[\s/]/.test(ch)) {
      if (part) parts.push(part);
      part = '';
    } else part += ch;
  }
  return part ? [...parts, part] : parts;
}

/** A corner of its own: a length from 4 px up to a pill's 99 px; a part on a token, a circle's 50 % and a thin line's rounded end pass. */
function ownCorner(part) {
  if (part.includes('var(')) return false;
  const m = /^(\d*\.?\d+)(px|rem|em)$/.exec(part);
  if (!m) return false;
  const px = Number(m[1]) * (m[2] === 'px' ? 1 : 16);
  return px >= 4 && px < 99;
}

/** The corners written out in a file, less the rules KEEP holds. */
function cornersIn(name) {
  const keep = KEEP[name];
  return rulesOf(name, readFileSync(SRC + name, 'utf8'))
    .filter(([sel]) => !keep || !sel.split(',').every((s) => keep.test(s.trim())))
    .flatMap(([, body]) => [...body.matchAll(/border(?:-[a-z]+)*-radius\s*:\s*([^;}"]+)/g)].map((m) => m[1].trim()))
    .filter((value) => partsOf(value).some(ownCorner));
}

const FILES = walk(SRC).filter((f) => /\.(css|svelte)$/.test(f)).map((f) => f.slice(SRC.length)).sort();

test('ownCorner finds a corner of its own, and passes a token, a cap on one, a circle, a pill and a thin line', () => {
  const found = (value) => partsOf(value).some(ownCorner);
  assert.equal(found('8px'), true);
  assert.equal(found('7px 0 0 7px'), true);
  assert.equal(found('0.6rem'), true);
  assert.equal(found('var(--urd-radius-control)'), false);
  assert.equal(found('min(var(--urd-radius-control), 12px) min(var(--urd-radius-control), 12px) 0 0'), false);
  assert.equal(found('calc(var(--urd-radius-float) - 1px)'), false);
  assert.equal(found('50%'), false);
  assert.equal(found('999px'), false);
  assert.equal(found('2px'), false);
});

test('KEEP holds the site\'s preview and the phone\'s frame only', () => {
  assert.ok(KEEP['app.css'].test('.tpv-demo') && KEEP['app.css'].test('.frame-wrap.mobile .stage iframe'));
  assert.ok(!KEEP['app.css'].test('.tpv-swatch') && !KEEP['app.css'].test('.frame-wrap'));
});

test('no admin file outside the list draws a corner of its own', () => {
  const found = FILES.filter((f) => !LEFT.has(f)).flatMap((f) => cornersIn(f).map((hit) => `${f}: ${hit}`));
  assert.deepEqual(found, []);
});

test('the list of files still to move only shrinks', () => {
  assert.ok(LEFT.size <= 48, `${LEFT.size} files on the list, which held 48 when it was made`);
});

test('the list of files still to move only names files that still hold a corner of their own', () => {
  const done = [...LEFT].filter((f) => !FILES.includes(f) || cornersIn(f).length === 0);
  assert.deepEqual(done, [], 'a file moved to the tokens comes off the list');
});
