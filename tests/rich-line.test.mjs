/**
 * An entry's title in the Collections panel (editor/src/lib/kit/RichLine.svelte): rich text shown as it reads, never as its markup (ADR-0007 decision 4).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { trimLine } from '../editor/src/lib/rich-line.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('a line\'s markup is kept, without the spaces and breaks an editable line can begin or end with', () => {
  assert.equal(trimLine('Sommerfest <b>flyttes</b>'), 'Sommerfest <b>flyttes</b>');
  assert.equal(trimLine(' Sommerfest&nbsp;<br>'), 'Sommerfest');
  assert.equal(trimLine('<br>'), '');
  assert.equal(trimLine('A &amp; B<br>C'), 'A &amp; B<br>C', 'a break inside the title is the owner\'s');
});

test('the Title field draws the title through the allowlist and never puts its HTML in a plain field', () => {
  const fields = read('../editor/src/panels/collections/EntryFields.svelte');
  assert.match(fields, /<RichLine value=\{entry\.title\}/);
  assert.doesNotMatch(fields, /<(?:input|textarea)[^>]*value=\{entry\.title\}/);
  const line = read('../editor/src/lib/kit/RichLine.svelte');
  assert.match(line, /setRichHtml\(line, html\)/);
  assert.doesNotMatch(line, /\{@html|\.innerHTML\s*=[^=]/, 'no markup is written past the allowlist');
});

test('the line gives its markup on when it changed, the empty name when it holds no words, and a pasted picture changes nothing', () => {
  const line = read('../editor/src/lib/kit/RichLine.svelte');
  const part = (name) => {
    const start = line.indexOf(`  function ${name}(`);
    return line.slice(start, line.indexOf('\n  }\n', start) + 4);
  };
  const given = [];
  const typed = [];
  const el = { innerHTML: 'Kake' };
  const plain = (html) => html.split(/<[^>]*>/).join(' ').trim();
  const [draw, commit, paste] = new Function('line', 'setRichHtml', 'plainText', 'trimLine', 'empty', 'onchange', 'document',
    `let held = null; let markup = '';\n${['draw', 'commit', 'insert', 'onPaste'].map(part).join('\n')}\nreturn [draw, commit, onPaste];`)(
    el, (node, html) => { node.innerHTML = html; }, plain, trimLine, 'Untitled', (html) => given.push(html), { execCommand: (...args) => typed.push(args) });
  draw('Kake');
  commit();
  assert.deepEqual(given, [], 'a line left as it was gives nothing on');
  el.innerHTML = 'Kake <b>i dag</b><br>';
  commit();
  el.innerHTML = '<b></b><br>';
  commit();
  assert.deepEqual([given, el.innerHTML], [['Kake <b>i dag</b>', 'Untitled'], 'Untitled']);
  const clipboard = (text) => ({ preventDefault() {}, clipboardData: { getData: () => text } });
  paste(clipboard(''));
  assert.deepEqual(typed, [], 'a picture has no words to put in');
  paste(clipboard('To\n linjer'));
  assert.deepEqual(typed, [['insertText', false, 'To linjer']]);
});

test('the schema and its description call an entry\'s title and text rich text in one voice', () => {
  const { title, text } = JSON.parse(read('../schema/collection.schema.json')).properties.entries.items.properties;
  assert.match(title.description, /^Rich text/);
  assert.match(text.description, /^Rich text/);
  assert.doesNotMatch(`${title.description} ${text.description}`, /always plain/);
  assert.match(read('../docs/SCHEMA.md'), /The entries' `title` and `text` are rich text/);
});
