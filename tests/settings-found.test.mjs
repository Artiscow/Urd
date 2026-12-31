/**
 * The Urd settings (editor/src/settings/), rendered in node through tests/_svelte-loader.mjs: a search answers with the same list on a phone and a computer, each setting found with its place,
 * a closed group says its values under its name on a phone, and a row that acts in one layout only says where after its name.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { engineImport } from './_engine.mjs';

globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.window = globalThis;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
const { render } = await import('svelte/server');
const { default: SettingsBody } = await import('../editor/src/settings/SettingsBody.svelte');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { ta } = await engineImport('i18n.js');

/** The settings drawn with `query` typed, in the phone layout or a computer's. */
function drawn(query, phoneLayout) {
  const ed = Object.create(shellState, { phoneLayout: { value: phoneLayout }, siteDraft: { value: { admin: {}, analytics: {} } }, grid: { value: { size: 16, snap: true } }, adminLangOptions: { value: () => [['nb', 'Norsk bokmål']] } });
  return render(SettingsBody, { props: { query }, context: new Map([['urd-editor', ed]]) }).body.replace(/<!--.*?-->/g, '');
}
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('a search lists what it finds with its place and no control, the same on a phone and on a computer', () => {
  const word = ta('settings.panelHover');
  const phone = drawn(word, true);
  assert.match(phone, /class="st-found/);
  assert.ok(plain(phone).includes(`${ta('settings.you')} › ${ta('settings.group.panels')}`), 'its place');
  assert.ok(plain(phone).includes(`${word} · ${ta('settings.where.mouse')}`), 'its name and where it acts');
  assert.doesNotMatch(phone, /role="radio|data-st-row/, 'no control');
  assert.equal(drawn(word, false), phone);
});

test('a setting that comes later stands last among those found, in its outline, and is not counted', () => {
  const html = drawn(ta('settings.textTools'), true);
  assert.match(html, /class="st-later[^>]*><div class="kit coming/);
  assert.match(html, /<p class="st-count[^>]*><\/p>/);
});

test('what a search found is said in one line that stands there from the start, a search without a match included', () => {
  const says = (query) => drawn(query, false).match(/<p class="st-count[^>]*role="status">([^<]*)<\/p>/)?.[1];
  assert.equal(says(''), '', 'there before the first search, and empty');
  assert.equal(says(ta('settings.panelHover')), ta('settings.found.one', { n: 1 }));
  assert.equal(says('zzzz'), ta('settings.noMatch'));
});

test('the site\'s own settings are found under their group alone', () => {
  const html = plain(drawn(ta('settings.gridSize'), true));
  assert.ok(html.includes(ta('settings.group.grid')) && !html.includes(`${ta('settings.you')} ›`));
});

test('a closed group says its values under its name on a phone, and beside it on a computer', () => {
  assert.match(drawn('', true), /<summary class="kit fold-row [^"]*\bbelow\b/);
  assert.doesNotMatch(drawn('', false), /<summary class="kit fold-row [^"]*\bbelow\b/);
});
