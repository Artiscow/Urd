/**
 * The whole text set at once (editor/src/lib/whole-text.js): what its lines have in common, and a level or a style written on all of them, run in a headless browser,
 * whose parser and styles it works with. Skipped on a machine without a Chromium-family browser.
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_DIR } from './_engine.mjs';
import { findBrowser, openPage } from './_browser.mjs';

const BROWSER = findBrowser();
const skip = BROWSER ? false : 'no Chromium-family browser on this machine';
const bare = (source) => source.replace(/^import .*$/gm, '').replace(/^export /gm, '');
const read = (path, base) => bare(readFileSync(new URL(path, base), 'utf8'));
const LOOKS = { p: { size: 16, line: 1.6, tracking: 0 }, h1: { size: 34, line: 1.15, tracking: 0 }, h2: { size: 26, line: 1.15, tracking: 0 } };

let page;
before(async () => {
  if (!BROWSER) return;
  page = await openPage(BROWSER, `<!doctype html><meta charset="utf-8"><script>
    ${read('text-whole.js', ENGINE_DIR)}
    const matchFontStack = (css) => (/georgia/i.test(css) ? 'Georgia, serif' : '');
    const nameSize = (size) => size;
    const ta = (key) => key;
    ${read('../editor/src/lib/whole-text.js', import.meta.url)}</script>`);
});
after(() => page?.close());

const run = (name, ...args) => page.evaluate(`${name}(...${JSON.stringify(args)})`);
const shown = async (html, looks = LOOKS) => Object.fromEntries(Object.entries(await run('readWhole', html, looks)).map(([name, { value, mixed, own }]) => [name, `${mixed ? 'mixed' : value}${own ? ' own' : ''}`]));

test('a value stands only where every line has it, and the site\'s own is told from a line\'s own', { skip }, async () => {
  assert.deepEqual(await shown('<p>One</p><p>Two</p><p><br></p>'), { level: 'p', font: '', size: '16', line: '1.6', tracking: '0', color: '' });
  assert.deepEqual(await shown('<h2>One</h2><p>Two</p>'), { level: 'mixed', font: '', size: 'mixed', line: 'mixed', tracking: '0', color: '' });
  assert.deepEqual(await shown('<h1 style="font-size: 40px; line-height: 1.12; letter-spacing: 0.5px; color: var(--urd-color-accent); font-family: Georgia, serif">One</h1>'),
    { level: 'h1', font: 'Georgia, serif own', size: '40 own', line: '1.12 own', tracking: '0.5 own', color: 'accent own' });
  assert.deepEqual(await shown('<p>One <span style="font-size: 20px; color: #7a3b3f">two</span></p>'),
    { level: 'p', font: '', size: 'mixed own', line: '1.6', tracking: '0', color: 'mixed own' }, 'one word of another size and colour');
  assert.deepEqual(await shown('<p style="color: rgba(122, 59, 63, 0.5)">One <a href="/x">two</a></p>'), { level: 'p', font: '', size: '16', line: '1.6', tracking: '0', color: '#7a3b3f80 own' }, 'a link keeps the site\'s link colour');
  assert.deepEqual(await shown('<p><font color="#7a3b3f" face="Georgia" size="5">One</font></p>'), { level: 'p', font: 'Georgia, serif own', size: '24 own', line: '1.6', tracking: '0', color: '#7a3b3f own' }, 'as an older editor wrote it');
  assert.deepEqual(await shown('<h2>One</h2><p>Two</p>', {}), { level: 'mixed', font: '', size: 'mixed', line: 'mixed', tracking: 'mixed', color: '' }, 'two levels not measured yet are told apart');
  assert.deepEqual(await shown('', LOOKS), { level: 'p', font: '', size: '16', line: '1.6', tracking: '0', color: '' }, 'a text of nothing');
});

test('a text is a heading when every line of it is one', { skip }, async () => {
  assert.equal(await run('isHeading', '<h1>One</h1><h3>Two</h3><p><br></p>'), true);
  assert.equal(await run('isHeading', '<h1>One</h1><p>Two</p>'), false);
  assert.equal(await run('isHeading', '<h2><br></h2>'), true);
  assert.equal(await run('isHeading', 'One'), false);
  assert.equal(await run('isHeading', ''), false);
});

test('a style reaches every word, and the site\'s own comes back', { skip }, async () => {
  const red = { color: '#aa0000' };
  assert.equal(await run('wholeHtml', '<h1>One <span style="color: blue">two</span> <font color="#00ff00">three</font></h1>', red), '<h1 style="color: rgb(170, 0, 0);">One two three</h1>');
  const linked = await run('wholeHtml', '<p>One <a href="/x">two</a></p>', { color: 'var(--urd-color-text)' });
  assert.equal(linked, '<p style="color: var(--urd-color-text);">One <a href="/x" style="color: var(--urd-color-text);">two</a></p>');
  assert.equal(await run('wholeHtml', linked, { color: null }), '<p>One <a href="/x">two</a></p>');
  assert.equal(await run('wholeHtml', '<ul><li>One<ul><li>Two</li></ul></li></ul>', { fontSize: '20px' }), '<ul><li style="font-size: 20px;">One<ul><li style="font-size: 20px;">Two</li></ul></li></ul>', 'an item with a list in it too');
  assert.equal(await run('wholeHtml', 'One <b>two</b><p>Three</p>', { lineHeight: '1.3' }), '<p style="line-height: 1.3;">One <b>two</b></p><p style="line-height: 1.3;">Three</p>', 'words on no line of their own');
  assert.equal(await run('wholeHtml', '<p><font size="5">One</font></p>', { fontSize: '20px' }), '<p style="font-size: 20px;">One</p>');
  assert.equal(await run('wholeHtml', '<p style="color: red; font-size: 20px">One</p>', { fontSize: null }), '<p style="color: red;">One</p>', 'the colour stays');
});

test('a level reaches every line with words in it, with the line\'s own look kept', { skip }, async () => {
  assert.equal(await run('wholeHtml', '<h1 style="color: red">One</h1><p><br></p><p>Two</p>', { level: 'h2' }), '<h2 style="color: red">One</h2><p><br></p><h2>Two</h2>');
  assert.equal(await run('wholeHtml', '<ul><li>One <b>two</b><ul><li>Three</li></ul></li></ul>', { level: 'h3' }), '<ul><li><h3>One <b>two</b></h3><ul><li><h3>Three</h3></li></ul></li></ul>');
  assert.equal(await run('wholeHtml', '<ul><li><h3>One</h3></li></ul><blockquote>Two</blockquote>', { level: 'p' }), '<ul><li><p>One</p></li></ul><blockquote>Two</blockquote>');
  assert.equal(await run('wholeHtml', '<p><br></p>', { level: 'h2' }), '<h2><br></h2>', 'a text with no words yet');
  assert.equal(await run('wholeHtml', '', { level: 'h2' }), '<h2></h2>');
  assert.equal(await run('wholeHtml', '<p>One</p>', { level: 'script' }), '<p>One</p>');
});

test('a list item given a look and then a level keeps the look on its heading', { skip }, async () => {
  const list = await run('wholeHtml', '<ul><li style="font-size: 20px; line-height: 2">One</li></ul>', { level: 'h2' });
  assert.equal(list, '<ul><li style="font-size: 20px; line-height: 2"><h2 style="font-size: 20px; line-height: 2;">One</h2></li></ul>');
  assert.equal((await shown(list)).size, '20 own');
  assert.equal((await shown('<ul><li style="font-size: 20px"><h2>One</h2></li></ul>')).size, '26', 'a heading has the site\'s own size, whatever it stands in');
  assert.equal(await run('wholeHtml', list, { fontSize: null, lineHeight: null }), '<ul><li><h2>One</h2></li></ul>');
});

test('a table, a definition list and code stand outside the levels, and beside the lines', { skip }, async () => {
  const table = '<table><tbody><tr><td>Cell</td></tr></tbody></table>';
  assert.equal(await run('wholeHtml', `<p>One</p><div>${table}</div>`, { level: 'h2' }), `<h2>One</h2><div>${table}</div>`);
  assert.equal(await run('wholeHtml', `<blockquote>Hi${table}</blockquote>`, { level: 'h2' }), `<blockquote><h2>Hi</h2>${table}</blockquote>`);
  assert.equal((await shown(`<h2>One</h2>${table}`)).level, 'h2');
  assert.equal(await run('wholeHtml', 'One<pre>x</pre>', { fontSize: '20px' }), '<p style="font-size: 20px;">One</p><pre style="font-size: 20px;">x</pre>');
});

test('a link\'s colour, an old size and colours written in several ways are read as they are drawn', { skip }, async () => {
  assert.equal((await shown('<h2><a href="/x">One</a></h2>')).color, 'accent');
  assert.equal((await shown('<p style="color: red"><a href="/x">One</a></p>')).color, 'accent own');
  assert.equal((await shown('<p><font size="+1">One</font></p>')).size, '18 own');
  assert.equal((await shown('<p><font color="#AA0000">One</font></p><p style="color: #aa0000">Two</p>')).color, '#aa0000 own');
  assert.equal((await shown('<p style="line-height: normal">One</p>')).line, 'null own');
});
