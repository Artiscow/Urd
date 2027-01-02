/**
 * A text's own size, font and letter spacing taken away by emptying its field (preview-edit.js, text-whole.js): run in a headless browser as the preview writes it,
 * since the marking is the browser's own. Skipped on a machine without a Chromium-family browser.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_DIR } from './_engine.mjs';
import { findBrowser, openPage } from './_browser.mjs';

const BROWSER = findBrowser();
const edit = readFileSync(new URL('preview-edit.js', ENGINE_DIR), 'utf8');
const cut = edit.slice(edit.indexOf("  const SENTINEL = 'urd-marker';"), edit.indexOf('  // Size per run (A-up'));
const whole = readFileSync(new URL('text-whole.js', ENGINE_DIR), 'utf8').replace(/^export /gm, '');

test('a size, a font or a letter spacing emptied lets the words take the paragraph\'s, and the words beside them keep theirs', { skip: BROWSER ? false : 'no Chromium-family browser on this machine' }, async () => {
  assert.ok(cut.includes('const applyInlineStyle = '), 'the marking and what it writes are read');
  const page = await openPage(BROWSER, `<!doctype html><meta charset="utf-8"><div id="t" contenteditable style="font-size: 16px"></div><script>
    ${whole}
    const activeText = document.getElementById('t');
    const exec = (name, value) => document.execCommand(name, false, value);
    ${cut}
    const heard = [];
    activeText.addEventListener('input', () => heard.push(activeText.innerHTML));
    /** The words marked in this text, their value written, and then the text and how often it was told. */
    function written(html, words, prop, value) {
      activeText.innerHTML = html;
      heard.length = 0;
      const walk = document.createTreeWalker(activeText, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const at = walk.currentNode.data.indexOf(words);
        if (at < 0) continue;
        activeText.focus();
        getSelection().setBaseAndExtent(walk.currentNode, at, walk.currentNode, at + words.length);
        break;
      }
      applyInlineStyle(prop, value);
      return [activeText.innerHTML, heard.length, heard.at(-1) === activeText.innerHTML];
    }</script>`);
  try {
    const written = (...args) => page.evaluate(`written(...${JSON.stringify(args)})`);
    assert.deepEqual(await written('<p>one <span style="font-size: 30px;">two</span></p>', 'two', 'fontSize', ''), ['<p>one two</p>', 1, true], 'the whole of it, told once');
    assert.deepEqual(await written('<p><span style="font-size: 30px;">one two three</span></p>', 'two', 'fontSize', ''),
      ['<p><span style="font-size: 30px;">one </span>two<span style="font-size: 30px;"> three</span></p>', 1, true], 'a word of it');
    assert.deepEqual(await written('<p><span style="font-size: 30px;"><b>one two</b> three</span></p>', 'two', 'fontSize', ''),
      ['<p><b><span style="font-size: 30px;">one </span>two</b><span style="font-size: 30px;"> three</span></p>', 1, true], 'a word of it in bold');
    assert.deepEqual(await written('<p><span style="font-size: 30px; color: red;">one</span></p>', 'one', 'fontSize', ''), ['<p><span style="color: red;">one</span></p>', 1, true], 'its colour stays');
    assert.deepEqual(await written('<p><span style="font-family: serif;">one</span></p>', 'one', 'fontFamily', ''), ['<p>one</p>', 1, true], 'a font');
    assert.deepEqual(await written('<p><span style="letter-spacing: 2px;">one</span></p>', 'one', 'letterSpacing', null), ['<p>one</p>', 1, true], 'a letter spacing');
    assert.deepEqual(await written('<p><font style="color: red;">one</font></p>', 'one', 'letterSpacing', '2px'), ['<p><span style="color: red; letter-spacing: 2px;">one</span></p>', 1, true], 'a colour stays under a letter spacing');
    assert.deepEqual(await written('<p><font color="#c81d25">one</font></p>', 'one', 'letterSpacing', '2px'), ['<p><span style="color: rgb(200, 29, 37); letter-spacing: 2px;">one</span></p>', 1, true], 'a colour of the owner\'s own too, which stands as an attribute');
    const [unmarked] = await written('<p><span style="font-family: urd-marker; color: red;">one</span></p>', 'one', 'fontSize', '20px');
    assert.doesNotMatch(unmarked, /urd-marker/, 'the marker\'s name is never kept as a font');
    assert.match(unmarked, /color: red;.*font-size: 20px;/);
    assert.deepEqual(await written('<p>one two</p>', 'two', 'fontSize', '20px'), ['<p>one <span style="font-size: 20px;">two</span></p>', 1, true], 'a size given is written as before');
  } finally {
    await page.close();
  }
});

test('an emptied size is an undo step of its own, and a typed one joins the text\'s', () => {
  const source = readFileSync(new URL('../editor/src/lib/TextTools.svelte', import.meta.url), 'utf8');
  const start = source.indexOf('\n  function setSize(') + 1;
  const ownStep = source.match(/const ownStep = .*/)[0];
  assert.ok(start > 0, 'the field writes through setSize');
  for (const [viewMode, key] of [['desktop', 'edit:b1'], ['mobile', 'edit:phone-words-b1']]) {
    const did = [];
    const setSize = new Function('ed', 'bar', 'sel', `${ownStep}\n${source.slice(start, source.indexOf('\n  }\n', start) + 4)}\nreturn setSize;`)(
      { viewMode, ownStepNext: (name) => did.push(name) }, { blockId: 'b1', run: (...args) => did.push(args.join(' ')) }, {});
    setSize(20);
    assert.deepEqual(did, ['size 20']);
    setSize(null);
    assert.deepEqual(did.slice(1), [key, 'size ']);
  }
});
