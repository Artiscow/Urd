/**
 * The Urd settings (editor/src/settings/), rendered in node through tests/_svelte-loader.mjs: a search answers with the same list on a phone and a computer, each setting found with its place,
 * a closed group says its values under its name on a phone, a row that acts in one layout only says where after its name,
 * and on a tablet the groups are rows beside the open group's page, or alone.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { engineImport } from './_engine.mjs';
import { markupOf } from './_markup.mjs';

globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.window = globalThis;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
const { render } = await import('svelte/server');
const { default: SettingsBody } = await import('../editor/src/settings/SettingsBody.svelte');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { ta } = await engineImport('i18n.js');
const { default: SettingsTablet } = await import('../editor/src/settings/SettingsTablet.svelte');

/** «Layout» as the layout's own state gives it (layout.svelte.js). */
const LAYOUT = { LAYOUT_OPTIONS: { value: [['window', 'By the window'], ['phone', 'Phone layout']] }, layoutChoice: { value: 'window' }, SELECTION_PLACE_OPTIONS: { value: [['card', 'A card when narrow'], ['docked', 'Always docked']] }, selectionPlace: { value: 'card' } };
/** The settings drawn with `query` typed, in the phone layout or a computer's. */
function drawn(query, phoneLayout) {
  const ed = Object.create(shellState, { phoneLayout: { value: phoneLayout }, siteDraft: { value: { admin: {}, analytics: {} } }, grid: { value: { size: 16, snap: true } }, ...LAYOUT, adminLangOptions: { value: () => [['nb', 'Norsk bokmål']] } });
  return markupOf(render(SettingsBody, { props: { query }, context: new Map([['urd-editor', ed]]) }).body);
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

test('«Layout» says after its name that this browser alone keeps it, and no other row does', () => {
  const html = drawn('', false);
  const row = html.slice(html.indexOf('data-st-row="layout"'));
  assert.ok(row.indexOf(ta('settings.thisBrowser')) > 0 && row.indexOf(ta('settings.thisBrowser')) < row.indexOf('By the window'));
  assert.equal(html.split(`</svg>${ta('settings.thisBrowser')}</span>`).length, 2);
});

/** The tablet layout's settings at a group, beside its page, or `alone` with the page in the list's place where `inside`. */
function onTablet(group, { alone = false, inside = false, own = {} } = {}) {
  const ed = Object.create(shellState, {
    touchLayout: { value: true }, phoneLayout: { value: false }, settingsAlone: { value: alone }, settingsInside: { value: inside }, settingsGroup: { value: group },
    settingsPage: { value: alone && !inside ? null : group }, siteDraft: { value: { admin: {}, analytics: {} } }, grid: { value: { size: 16, snap: true } }, ...LAYOUT, adminLangOptions: { value: () => [['nb', 'Norsk bokmål']] },
    ...Object.fromEntries(Object.entries(own).map(([key, value]) => [key, { value }])),
  });
  return markupOf(render(SettingsTablet, { context: new Map([['urd-editor', ed]]) }).body);
}
const marked = (html) => [...html.matchAll(/data-st-page="(\w+)"[^>]*><button[^>]*?(aria-current="true")?[^>]*>/g)].filter(([row]) => row.includes('aria-current="true"')).map(([, id]) => id);

test('on a tablet the groups stand as rows beside the open group\'s page, whose row alone is marked, Updates among them', () => {
  const html = onTablet('size');
  assert.deepEqual(marked(html), ['size']);
  assert.match(html, /data-st-row="density"/);
  assert.doesNotMatch(html, /data-st-row="corners"|<details/, 'no other group\'s settings, and no fold');
  assert.deepEqual(marked(onTablet('update')), ['update']);
});

test('«Reset group» stands at the page\'s foot while the group holds a value of its own', () => {
  assert.doesNotMatch(onTablet('editing'), /st-page-foot/);
  assert.match(plain(onTablet('editing', { own: { dragMark: 'line' } }).split('st-page-foot')[1]), new RegExp(ta('menu.reset')));
});

test('in a narrower window the list stands alone with no row marked, and a page in its place with the way back', () => {
  const list = onTablet('look', { alone: true });
  assert.deepEqual(marked(list), []);
  assert.doesNotMatch(list, /class="st-page |column-back/);
  const page = onTablet('look', { alone: true, inside: true });
  assert.match(page, /<div class="st-side[^"]*\bout\b[^>]*inert/);
  assert.match(plain(page.slice(page.indexOf('class="st-page '))), new RegExp(`^[^>]*> ${ta('settings.title')}`));
});
