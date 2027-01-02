/**
 * The text strip's reckoning (editor/src/lib/text-strip.js) and what it puts into a text (text-place.js), the latter in a headless browser, since the heights are drawn.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_DIR } from './_engine.mjs';
import { findBrowser, openPage } from './_browser.mjs';

const { LAST_STEP, wordsAt, inMore, boxWords, nameSize, standClear, faceName } = await import('../editor/src/lib/text-strip.js');

test('as the strip narrows the words turn to marks one at a time, then the names are cut, and only then do tools go into «⋯»', () => {
  const words = (step) => ['line', 'spacing', 'insert', 'writing'].filter((name) => wordsAt(step)[name]);
  assert.deepEqual([0, 1, 2, 3, 4].map(words), [['line', 'spacing', 'insert', 'writing'], ['spacing', 'insert', 'writing'], ['insert', 'writing'], ['writing'], []]);
  assert.deepEqual([3, 4, 5].map((step) => wordsAt(step).cut), [false, false, true]);
  for (let step = 0; step <= 5; step += 1) assert.deepEqual(wordsAt(step).away, [], `every tool stands on the strip at step ${step}`);
  for (let step = 0; step < LAST_STEP; step += 1) assert.equal(wordsAt(step).rows, false, `step ${step} is one row`);
  assert.equal(wordsAt(LAST_STEP).wraps, true, 'the last step fits any width');
});

test('clear formatting and the quote go into «⋯» together, and the next tools one at a time, the least used first', () => {
  const went = [];
  for (let step = 6; step < LAST_STEP; step += 1) went.push(wordsAt(step).away.slice(wordsAt(step - 1).away.length));
  assert.deepEqual(went, [['clear', 'quote'], ['indents'], ['scripts'], ['strike'], ['spacing'], ['line'], ['insert'], ['highlight'], ['numbers'], ['align'], ['bullets'], ['font']]);
  assert.deepEqual(inMore(8), ['scripts', 'indents', 'quote', 'clear'], 'the likeliest stands first in the menu');
  assert.deepEqual(inMore(5), []);
  assert.deepEqual(inMore(LAST_STEP), inMore(LAST_STEP - 1));
});

test('each tool that goes into «⋯» is hidden on the strip and has its row in the menu', () => {
  const source = readFileSync(new URL('../editor/src/lib/TextTools.svelte', import.meta.url), 'utf8');
  const rows = source.slice(source.indexOf('{#snippet moreRow(tool)}'), source.indexOf('{#snippet arrowRight()}'));
  const toggles = source.match(/const TOGGLES = \{(.*)\};/)[1];
  for (const tool of inMore(LAST_STEP)) {
    assert.ok(rows.includes(`tool === '${tool}'`) || toggles.includes(`${tool}: `), `${tool} has a row`);
    if (!['bullets', 'numbers'].includes(tool)) assert.ok(source.includes(`away('${tool}')}`), `${tool} is hidden on the strip`);
  }
  assert.match(source, /\{#each LISTS as [^}]*\}<BarTool [^/]*hidden=\{away\(icon\)\}/, 'the two lists go by their icons\' names');
});

test('the box over the text stands in two rows, and runs on from line to line in a narrow place', () => {
  assert.equal(boxWords(900).rows, true);
  assert.deepEqual(boxWords(374).away, [], 'the box holds every tool');
  assert.equal(boxWords(900).wraps, false);
  assert.equal(boxWords(374).wraps, true);
});

test('a level\'s name is drawn in the site\'s own size, brought together where the largest is larger than the menu takes', () => {
  assert.equal(nameSize(24, 26), 24);
  assert.equal(nameSize(60, 60), 28);
  assert.ok(nameSize(40, 60) > nameSize(30, 60), 'the order between them is kept');
  assert.equal(nameSize(9, 20), 13, 'never too small to read');
  assert.equal(nameSize(undefined, 20), 15);
});

test('the page stands clear of the strip: scrolled as far as it goes, and slid down for the rest', () => {
  const at = { foot: 92, top: 200, scrolled: 0, slide: 0, moved: true };
  assert.deepEqual(standClear(at), { scroll: 0, slide: 0 }, 'a line clear of it moves nothing');
  assert.deepEqual(standClear({ ...at, top: 81 }), { scroll: 0, slide: 23 }, 'at the top of the page it slides');
  assert.deepEqual(standClear({ ...at, top: 81, scrolled: 300 }), { scroll: 23, slide: 0 }, 'elsewhere it is scrolled');
  assert.deepEqual(standClear({ ...at, top: 64, scrolled: 30 }), { scroll: 30, slide: 10 });
  assert.deepEqual(standClear({ ...at, top: 150, slide: 23 }), { scroll: 0, slide: 23 }, 'the slide holds while the text is written');
  assert.deepEqual(standClear({ ...at, top: 20, scrolled: 300, slide: 23, moved: false }), { scroll: 0, slide: 0 }, 'a page scrolled past it lets it go, and is left where it is');
});

test('a font is named by its face among the choices, else by the first family', () => {
  const faces = [['', 'From theme'], ["Georgia, 'Times New Roman', serif", 'Georgia']];
  assert.equal(faceName('Georgia, serif', faces), 'Georgia');
  assert.equal(faceName('"My Face", sans-serif', faces), 'My Face');
  assert.equal(faceName(undefined, faces), '');
});

const BROWSER = findBrowser();
const place = readFileSync(new URL('text-place.js', ENGINE_DIR), 'utf8').replace(/^import .*$/m, '').replace(/^export /gm, '');

test('the text is cut after the caret\'s line, a rule lands there, and a list counts as one line', { skip: BROWSER ? false : 'no Chromium-family browser on this machine' }, async () => {
  const page = await openPage(BROWSER, `<!doctype html><meta charset="utf-8"><style>body { margin: 0 } p, ul, hr { margin: 0; line-height: 20px } hr { border: 0; height: 10px }</style>
    <div id="t" style="padding: 5px 0; width: 300px"></div><script>
    const storedDocHtml = (el) => el.innerHTML;
    ${place}
    const field = document.getElementById('t');
    /** The node whose words begin with these. */
    const find = (words) => { const walk = document.createTreeWalker(field, NodeFilter.SHOW_TEXT); while (walk.nextNode()) if (walk.currentNode.data.startsWith(words)) return walk.currentNode; return null; };
    const at = (html, words) => { field.innerHTML = html; return lineOf(field, words === null ? field.children[1] : find(words)); };
    const cut = (html, words) => cutAfter(field, at(html, words));
    const rule = (html, words) => { const under = putRule(field, at(html, words)); return [field.innerHTML, [...field.childNodes].indexOf(under)]; };</script>`);
  try {
    const run = (name, ...args) => page.evaluate(`${name}(...${JSON.stringify(args)})`);
    assert.deepEqual(await run('cut', '<p>one</p><p>two</p><p>three</p>', 'one'), { keep: '<p>one</p>', rest: '<p>two</p><p>three</p>', keepH: 30, restH: 50 }, 'each part with the text\'s own padding');
    assert.deepEqual(await run('cut', '<p>one</p>\n<p>two</p>\n', 'one'), { keep: '<p>one</p>', rest: '<p>two</p>\n', keepH: 30, restH: 30 }, 'the space between and after the lines counts for nothing');
    assert.equal(await run('cut', '<p>one</p><p>two</p>', 'two'), null, 'nothing stands after the last line');
    assert.equal(await run('cut', '<p>one</p><p><br></p>', 'one'), null, 'an empty line is nothing');
    assert.deepEqual(await run('cut', '<p>one</p><p><br></p><p>two</p>', null), { keep: '<p>one</p>', rest: '<p>two</p>', keepH: 30, restH: 30 }, 'an empty line gives its place');
    assert.equal((await run('cut', '<ul><li>one</li><li>two</li></ul><p>three</p>', 'one')).keep, '<ul><li>one</li><li>two</li></ul>', 'a list stays whole');
    assert.deepEqual(await run('rule', '<p>one</p><p>two</p>', 'one'), ['<p>one</p><hr><p>two</p>', 2]);
    assert.deepEqual(await run('rule', '<p>one</p>', 'one'), ['<p>one</p><hr><p><br></p>', 2], 'a line to go on in after the last');
    assert.deepEqual(await run('rule', '<p>one</p><p><br></p><p>two</p>', null), ['<p>one</p><hr><p>two</p>', 2], 'in an empty line\'s place');
  } finally {
    await page.close();
  }
});

const edit = readFileSync(new URL('preview-edit.js', ENGINE_DIR), 'utf8');
const caretPath = readFileSync(new URL('caret-path.js', ENGINE_DIR), 'utf8').replace(/^export /gm, '');
const keeping = edit.slice(edit.indexOf('export function keepTyping'), edit.indexOf('\n}\n', edit.indexOf('export function keepTyping')) + 3).replace('export ', '');

test('a text drawn again while it is written in keeps its words, and takes the drawn ones after an undo asked for from it', { skip: BROWSER ? false : 'no Chromium-family browser on this machine' }, async () => {
  const page = await openPage(BROWSER, `<!doctype html><meta charset="utf-8"><div id="room"></div><script>
    document.hasFocus = () => true;
    const EDITABLE_TEXT = '[contenteditable="true"]';
    const undoAsked = new WeakSet();
    ${caretPath}
    ${keeping}
    const room = document.getElementById('room');
    const draw = (words) => { room.innerHTML = '<div class="urd-block" data-block-id="b"><div contenteditable="true"><p>' + words + '</p></div></div>'; };
    const field = () => room.querySelector('[contenteditable]');
    let told = 0;
    room.addEventListener('input', () => { told += 1; });
    function drawn(asked) {
      draw('one more');
      field().focus();
      told = 0;
      if (asked) undoAsked.add(field());
      keepTyping(() => draw('one'));
      return [field().textContent, told, document.activeElement === field()];
    }</script>`);
  try {
    assert.deepEqual(await page.evaluate('drawn(false)'), ['one more', 1, true]);
    assert.deepEqual(await page.evaluate('drawn(true)'), ['one', 0, true]);
  } finally {
    await page.close();
  }
});
