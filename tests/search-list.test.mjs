/**
 * The search's list as drawn (0.7.43.1): what it offers for each selection with nothing typed, its pins, its marked row and the outline under «Pages».
 * The words are their keys in node. No DOM: the effects do not run.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import './_svelte-loader.mjs';
import { findBrowser, openPage } from './_browser.mjs';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window = globalThis;
globalThis.innerWidth = 1440;
globalThis.innerHeight = 900;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location ??= { search: '', origin: 'http://localhost', href: 'http://localhost/admin/' };
globalThis.navigator ??= { language: 'nb' };
const page = { clientWidth: 1440, clientHeight: 900, dataset: {}, style: { setProperty() {}, getPropertyValue: () => '' }, classList: { add() {}, remove() {}, toggle() {} } };
globalThis.document = { documentElement: page, activeElement: null, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

const { render } = await import('svelte/server');
const { compile } = await import(new URL('../editor/node_modules/svelte/src/compiler/index.js', import.meta.url).href);
const BROWSER = findBrowser();
const { default: SearchBar } = await import('../editor/src/shell/SearchBar.svelte');
const { default: SearchList } = await import('../editor/src/lib/kit/SearchList.svelte');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { pluginsState } = await import('../editor/src/state/plugins.svelte.js');
const { searchState } = await import('../editor/src/state/search.svelte.js');
const { previewState } = await import('../editor/src/state/preview.svelte.js');
const { liftSiteFile, liftPageFile } = await import('$engine/migrate.js');

const site = liftSiteFile(JSON.parse(readFileSync(new URL('../template/content/site.json', import.meta.url), 'utf8')));
siteState.site = site;
siteState.siteDraft = { ...structuredClone(site), shortcuts: [] };
const frames = { desktop: { x: 0, y: 0, w: 40, h: 40, z: 1 }, mobile: {} };
const block = (type, props = {}) => ({ id: `b-${type}`, type, version: 1, frames: structuredClone(frames), props });
const blocks = [block('button', { label: 'Go' }), block('image', { src: 'x' }), block('faq', { variant: 'list', items: [] }), block('spacer'), block('thing'), block('text')];
pageState.pageId = site.pages[0].id;
pageState.store = { data: liftPageFile({ schemaVersion: 1, id: site.pages[0].id, title: 'Hjem', sections: [{ id: 's1', blocks }] }), save() {} };
pluginsState.pluginBlocks = [{ type: 'thing', label: 'A thing', fields: ['One', 'Two', 'Three', 'Four'].map((label) => ({ label })) }];

/** What the app hands the search, from the states it joins. */
const ed = {
  get siteDraft() { return siteState.siteDraft; },
  searchPlace: 'middle', searchAsked: 0, toggleShortcut() {},
  get searchOpen() { return searchState.searchOpen; }, get searchQuery() { return searchState.searchQuery; }, get searchTab() { return searchState.searchTab; },
  get searchRecent() { return searchState.searchRecent; }, buildSearchEntries: searchState.buildSearchEntries, searchSuggestions: searchState.searchSuggestions,
};
const text = (html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
/** The list with these words typed under this tab: its headings and rows in order, as «name | kind», a heading alone. */
function list({ words = '', tab = 'all', ...props } = {}) {
  searchState.searchOpen = true;
  searchState.searchQuery = words;
  searchState.searchTab = tab;
  const html = render(SearchBar, { props, context: new Map([['urd-editor', ed]]) }).body;
  searchState.searchOpen = false;
  const read = [...html.matchAll(/<p class="head[^>]*>([^]*?)<\/p>|<span class="names[^>]*>([^]*?)<\/span>\s*(?:<!--[^>]*-->)*\s*<span class="kind[^>]*>([^]*?)<\/span>/g)]
    .map((m) => (m[1] !== undefined ? text(m[1]) : `${text(m[2])} | ${text(m[3])}`));
  return { html, read };
}
const select = (type) => pageState.onSelectBlock(type ? { sectionId: 's1', blockId: `b-${type}` } : {});
const setting = 'search.kind.setting';
const action = 'search.kind.action';

test('with nothing typed a selection has its three ways in, the same each time for its kind', () => {
  select('button');
  assert.deepEqual(list().read, ['search.suggest.for', `search.suggest.design | ${action}`, `cap.btn-colours | ${setting}`, `lbl.goesTo | ${setting}`]);
  select('image');
  assert.deepEqual(list().read, ['search.suggest.for', `canvas.bar.editImage | ${action}`, `group.corners | ${setting}`, `lbl.altText | ${setting}`]);
  select('thing');
  assert.deepEqual(list().read, ['search.suggest.for', `One | ${setting}`, `Two | ${setting}`, `Three | ${setting}`], 'a plugin\'s own first three fields');
  pluginsState.pluginBlocks = [{ type: 'thing', label: 'A thing', fields: ['One', 'One', 'Two'].map((label) => ({ label })) }];
  assert.deepEqual(list().read, ['search.suggest.for', `One | ${setting}`, `Two | ${setting}`], 'two fields of one name are one way in');
  select('spacer');
  assert.deepEqual(list().read, [], 'a spacer has none');
  assert.match(list().html, /role="status">search\.empty</);
  select('button');
  const looking = Object.getOwnPropertyDescriptor(previewState, 'looking');
  Object.defineProperty(previewState, 'looking', { value: { name: 'Saved' }, configurable: true });
  assert.deepEqual(list().read, [], 'a saved draft looked at has none, since its settings do not open');
  Object.defineProperty(previewState, 'looking', looking);
  select(null);
  pageState.activeSectionId = 's1';
  assert.deepEqual(list().read, ['search.suggest.for', `group.space | ${setting}`, `lbl.background | ${setting}`, `lbl.sectionTheme | ${setting}`]);
  pageState.activeSectionId = null;
  const none = ['search.suggest.forSite', 'theme.allColours | shell.design › panel.theme', 'theme.fonts | shell.design › panel.theme', 'search.suggest.forPage', `lbl.searchTitle | ${setting}`];
  assert.deepEqual(list().read, none.map((row) => row.replace(/shell\.design.*/, setting)), 'nothing selected: the site and the page, each under its heading');
});

test('several blocks selected have «Recent» alone, and with nothing recent the list says what to do', () => {
  select('button');
  pageState.onSelectSet({ sectionId: 's1', blockIds: ['b-button', 'b-image'] });
  assert.deepEqual(list().read, []);
  assert.match(list().html, /role="status">search\.empty</);
  searchState.openSearchEntry({ id: 'panel:nav' });
  searchState.openSearchEntry({ id: 'undo' });
  assert.deepEqual(list().read, ['search.group.recent', `shortcuts.undo | ${action}`, 'panel.nav | shell.design'], 'a setting with its destination, the newest first');
  pageState.onSelectSet({ sectionId: null, blockIds: [] });
  assert.equal(list().read.at(-4), 'search.suggest.for', 'one block again');
});

test('the marked row has the pin, filled for a shared shortcut, and an act of the selection and a setting found have none', () => {
  const pins = (html) => [...html.matchAll(/aria-label="search\.(pin|unpin)"/g)].map((m) => m[1]);
  select('button');
  assert.deepEqual(pins(list().html), ['pin'], 'the first recent row is the marked one');
  siteState.siteDraft.shortcuts = ['undo', 'panel:nav'];
  assert.deepEqual(pins(list().html), ['unpin'], 'a shared shortcut\'s is filled, on the marked row alone');
  assert.deepEqual(pins(list({ sheet: true }).html), ['unpin', 'unpin'], 'where no row is marked each shared shortcut can be let go');
  siteState.siteDraft.shortcuts = [];
  assert.deepEqual(pins(list({ words: 'theme.fonts' }).html), [], 'a setting found');
  searchState.searchRecent.length = 0;
  assert.deepEqual(pins(list().html), [], 'an act of the selected block');
});

test('on a phone no row is marked, and in the bar and the pop-up the first is', () => {
  const marked = (html) => (html.match(/role="option" aria-selected="true"/g) ?? []).length;
  select('button');
  assert.equal(marked(list({ sheet: true }).html), 0);
  assert.doesNotMatch(list({ sheet: true }).html, /aria-activedescendant/);
  assert.equal(marked(list().html), 1);
  assert.match(list().html, /aria-activedescendant/);
});

test('words typed end the tab «Pages» in the outline of what comes, and no other tab, nor «Pages» with nothing typed', () => {
  const comes = ({ html }) => /class="kit coming[^]*?search\.pageWords[^]*?v0\.7\.49/.test(html);
  for (const tab of ['all', 'setting', 'page', 'add', 'action']) {
    assert.equal(comes(list({ words: 'dugnad', tab })), tab === 'page', tab);
    assert.equal(comes(list({ tab })), false, `${tab} with nothing typed`);
  }
  assert.doesNotMatch(readFileSync(new URL('../editor/src/lib/kit/Coming.svelte', import.meta.url), 'utf8'), /<button|onclick/, 'which cannot be pressed');
});

test('a setting is looked for in the menu, never in the search\'s own sheet as it closes', () => {
  assert.match(readFileSync(new URL('../editor/src/state/page.svelte.js', import.meta.url), 'utf8'), /const fullMenu = \(\) => [^\n]*'\[data-selection-settings\]'/);
});

test('rows that read the same say under their name what tells them apart', () => {
  const props = { label: 'S', tabs: [['all', 'All']], tab: 'all', groups: [{ id: 'a', label: 'A', rows: [{ id: 'x', name: 'X', note: 'A block', via: 'ex' }, { id: 'more:a', name: 'See all', quiet: true }] }], oninput() {}, ontab() {}, onpick() {}, onclose() {} };
  const { body } = render(SearchList, { props });
  assert.match(body, /X.*?<span class="via[^>]*> \(ex\)<\/span>.*?<small[^>]*>A block<\/small>/s);
  assert.match(body, /class="found-row[^"]*quiet/);
  const { read } = list({ words: 'blocks.', tab: 'add' });
  assert.equal(new Set(read).size, read.length, 'no two rows in the list read alike');
});

test('the list is as high as it will stand while it opens, so its rows never scroll on the way', { skip: BROWSER ? false : 'no Chromium-family browser on this machine' }, async () => {
  const path = new URL('../editor/src/lib/kit/', import.meta.url);
  const css = ['SearchList', 'ScrollArea', 'SearchField', 'Tabs'].map((name) => {
    const filename = fileURLToPath(new URL(`${name}.svelte`, path));
    return compile(readFileSync(filename, 'utf8'), { generate: 'server', filename }).css.code;
  });
  const rows = (count) => [{ id: 'a', name: 'A', rows: Array.from({ length: count }, (_, i) => ({ id: `r${i}`, name: `Row ${i}` })) }];
  const drawn = (count) => render(SearchList, { props: { label: 'S', tabs: [['all', 'All']], tab: 'all', groups: rows(count), oninput() {}, ontab() {}, onpick() {}, onclose() {} } }).body;
  const page = await openPage(BROWSER, `<!doctype html><meta charset="utf-8"><style>${readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8')}${css.join('')}</style><div id="few">${drawn(6)}</div><div id="many">${drawn(40)}</div>`);
  try {
    const scrolls = (id) => page.evaluate(`[60, 160, null].map((high) => {
      const found = document.querySelector('#${id} .found');
      Object.assign(found.style, { height: high ? high + 'px' : '', overflow: high ? 'hidden' : '' });
      const list = document.querySelector('#${id} .search-rows');
      return list.scrollHeight > list.clientHeight;
    })`);
    assert.deepEqual(await scrolls('few'), [false, false, false], 'a short list, part open and open');
    assert.deepEqual(await scrolls('many'), [true, true, true], 'a list too long for the window scrolls from the first moment');
    assert.ok(await page.evaluate("document.querySelector('#many .search-list').offsetHeight <= 560"), 'and keeps to its height');
  } finally {
    await page.close();
  }
});
