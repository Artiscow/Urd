/**
 * The settings of several selected blocks (editor/src/menu/SetMenu.svelte): the head counts them, the marks on their bar stand in words, and «Phone» holds what they can do there.
 */
import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { readFileSync } from 'node:fs';
import { engineImport, ENGINE_DIR } from './_engine.mjs';

const kept = new Map();
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k) };
globalThis.window = globalThis;
globalThis.innerWidth = 1600;
globalThis.innerHeight = 900;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

const { render } = await import('svelte/server');
const { addAdminDict } = await engineImport('i18n.js');
const DICTS = Object.fromEntries(await Promise.all(['nb', 'en-GB', 'tr'].map(async (lang) => [lang, (await engineImport(`locales/admin/${lang}.js`)).default])));
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { menu, openSetPhone, setPhoneOpen } = await import('../editor/src/menu/state.svelte.js');
const { settingsHead } = await import('../editor/src/menu/settings-head.js');
const { setOnPhones, ownOnPhones } = await import('../editor/src/menu/set-phone.js');
const { default: PropertiesPanel } = await import('../editor/src/panels/PropertiesPanel.svelte');
addAdminDict(DICTS['en-GB'].strings ?? DICTS['en-GB']);

const block = (id, y, extra = {}) => ({ id, type: 'text', version: 1, props: { html: '<p>A</p>' }, frames: { desktop: { x: 0, y, w: 40, h: 40, z: 1, rot: 0 } }, ...extra });
const cells = (col, cols) => ({ frames: { desktop: { x: 0, y: 0, w: 40, h: 40, z: 1, rot: 0 }, mobile: { col, cols } } });
const section = (...blocks) => ({ id: 's2', blocks });
const noop = () => {};
/** The settings drawn for a set, as the panel they stand in draws them. */
const edFor = (sec, ids, more = {}) => ({
  selectedSet: { section: sec, blocks: sec.blocks.filter((b) => ids.includes(b.id)) }, selectedBlock: null, sections: [{ id: 's1', blocks: [] }, sec], viewMode: 'desktop',
  blockView: pageState.blockView, blockStarts: () => false, isEntrance: () => false, pluginBlocks: [], ...more,
});
const draw = (ed) => render(PropertiesPanel, { context: new Map([['urd-editor', ed]]) }).body;
/** Whether the button with this name, in a tile, a button or a row, is drawn and can be pressed: true, false, or null where there is none. */
function pressable(html, name) {
  const buttons = [...html.matchAll(/<button([^>]*)>([^]*?)<\/button>/g)].map((m) => [m[1], m[2].replace(/<[^>]*>/g, '').trim()]);
  const tile = buttons.find(([, words]) => words === name);
  if (tile) return !/\bdisabled\b/.test(tile[0]);
  const row = html.match(new RegExp(`id="([^"]+)-name"[^>]*>(?:<!--[^>]*-->)*${name}<`));
  if (!row) return null;
  const press = buttons.find(([attrs]) => attrs.includes(`${row[1]}-name`));
  return press ? !/\bdisabled\b/.test(press[0]) : null;
}

afterEach(() => { menu.phoneFor = null; });

test('the page keeps the set the canvas tells of, and counts only the blocks that are there', () => {
  pageState.store = { data: { sections: [section(block('a', 0), block('b', 100), block('c', 200))] }, save: noop };
  const ids = () => pageState.selectedSet?.blocks.map((b) => b.id) ?? null;
  pageState.onSelectSet({ sectionId: 's2', blockIds: ['a', 'b', 'c'] });
  assert.deepEqual(ids(), ['a', 'b', 'c']);
  pageState.onSelectSet({ sectionId: 's2', blockIds: ['a', 'b', 'gone'] });
  assert.deepEqual(ids(), ['a', 'b'], 'a block an undo took away');
  pageState.onSelectSet({ sectionId: 's2', blockIds: ['a', 'gone'] });
  assert.equal(ids(), null, 'one block left is no set');
  pageState.store.data.sections[0].blocks[2].hideDesktop = true;
  pageState.onSelectSet({ sectionId: 's2', blockIds: ['a', 'b', 'c'] });
  assert.deepEqual(ids(), ['a', 'b'], 'the desktop draws no block that shows on phones only');
  pageState.onSelectSet({ blockIds: [] });
  assert.equal(ids(), null);
});

test('the head says how many blocks there are and where, and from their phone settings the way back', () => {
  const ed = edFor(section(block('a', 0), block('b', 100), block('c', 200)), ['a', 'b', 'c']);
  assert.deepEqual(settingsHead(ed), { name: '3 selected', detail: 'Blocks in Section 2' });
  openSetPhone();
  const head = settingsHead(ed);
  assert.deepEqual([head.name, head.detail, head.back.name], ['3 selected · Phone', 'Changes these blocks on phones only', '3 selected']);
  head.back.go();
  assert.equal(setPhoneOpen(), false);
});

test('the marks on the bar stand in words, with neither tabs nor a search over them', () => {
  const html = draw(edFor(section(block('a', 0), block('b', 100), block('c', 200)), ['a', 'b', 'c']));
  for (const name of ['Left', 'Centre', 'Right', 'Top', 'Middle', 'Bottom', 'Across', 'Down', 'Duplicate', 'Save as template', 'Phone']) assert.equal(pressable(html, name), true, name);
  assert.match(html, /Pin as one group/);
  assert.match(html, /One setting for all of them/);
  assert.ok(!html.includes('role="tablist"') && !html.includes('type="search"'));
  assert.ok(html.indexOf('phone-row') > html.indexOf('One setting for all of them'), 'the «Phone» row last');
});

test('what does nothing is greyed: two blocks have one space between them, and the phone draws no places of the desktop\'s', () => {
  const sec = section(block('a', 0), block('b', 100), block('c', 200));
  const two = draw(edFor(sec, ['a', 'b']));
  assert.deepEqual(['Left', 'Across', 'Down'].map((name) => pressable(two, name)), [true, false, false]);
  const phone = draw(edFor(sec, ['a', 'b', 'c'], { viewMode: 'mobile' }));
  assert.deepEqual(['Left', 'Bottom', 'Across', 'Duplicate', 'Save as template'].map((name) => pressable(phone, name)), [false, false, false, true, true]);
});

test('the presses go to the page as the bar\'s own do, and the switch says whether the blocks are pinned as one', () => {
  const pinned = { sticky: { offset: 16, until: null, group: 'g1' } };
  const on = (...blocks) => /<input[^>]*type="checkbox"[^>]*checked/.test(draw(edFor(section(...blocks), ['a', 'b'])));
  assert.equal(on(block('a', 0, pinned), block('b', 100, pinned)), true);
  assert.equal(on(block('a', 0, pinned), block('b', 100)), false);
  const engine = readFileSync(new URL('urd.js', ENGINE_DIR), 'utf8');
  const bridge = readFileSync(new URL('../editor/src/lib/previewBridge.js', import.meta.url), 'utf8');
  assert.match(bridge, /type: 'urd-place-set', \.\.\.how/);
  assert.match(engine, /'urd-place-set'\) \{\s*(?:\/\/[^\n]*\s*)*window\.UrdPreviewEdit\?\.placeSelection/);
});

test('«Phone» says whether the set has something of its own there, and opens what it can do', () => {
  const plain = section(block('a', 0), block('b', 100));
  assert.equal(ownOnPhones({ section: plain, blocks: plain.blocks }, edFor(plain, ['a', 'b'])), false);
  assert.match(draw(edFor(plain, ['a', 'b'])), /class="value[^>]*>(?:<!--[^>]*-->)*Same</);
  const sized = section(block('a', 0), block('b', 100, { phoneSize: 1.3 }));
  assert.equal(ownOnPhones({ section: sized, blocks: sized.blocks }, edFor(sized, ['a', 'b'])), true);
  const grouped = { ...plain, phoneStacks: [['a', 'b']] };
  assert.equal(ownOnPhones({ section: grouped, blocks: grouped.blocks }, edFor(grouped, ['a', 'b'])), true, 'grouped there by the owner');
  openSetPhone();
  const html = draw(edFor(plain, ['a', 'b']));
  assert.equal(pressable(html, 'Group on phones'), true);
  assert.equal(pressable(html, 'Ungroup on phones'), null);
  assert.ok(html.includes('In the row') && !html.includes('Save as template') && !html.includes('phone-row'));
});

test('what a set can do on phones is null where it would change nothing', () => {
  const across = setOnPhones(section(block('a', 0), block('b', 100)), ['a', 'b']);
  assert.deepEqual([across.aligns, across.side, across.sides.length, across.front, across.back], [false, '', 3, null, null], 'blocks across the whole row, none of them pinned');
  const half = setOnPhones(section(block('a', 0, cells(1, 4)), block('b', 100, cells(1, 4))), ['a', 'b']);
  assert.deepEqual([half.aligns, half.side, half.align.left], [true, 'left', null]);
  assert.deepEqual(half.align.right.cells, { a: { col: 5, cols: 4 }, b: { col: 5, cols: 4 } });
  const apart = setOnPhones(section(block('a', 0, cells(1, 4)), block('b', 100, cells(5, 4))), ['a', 'b']);
  assert.equal(apart.side, '', 'blocks at two sides have none in common');
  const at = (...blocks) => { const { side, sides } = setOnPhones(section(...blocks), blocks.map((b) => b.id)); return [side, sides]; };
  assert.deepEqual(at(block('a', 0, cells(2, 7)), block('b', 100, { ...cells(1, 4), hideMobile: true })), ['right', ['left', 'right']], 'a hidden block has no say');
  assert.deepEqual(at(block('a', 0, cells(2, 7)), block('b', 100, cells(3, 4))), ['', ['left', 'right']], 'one at the right and one in the middle stand apart, and «Centre» would move neither');
  assert.deepEqual(at(block('a', 0, cells(3, 4)), block('b', 100, cells(3, 4))), ['middle', ['left', 'middle', 'right']]);
  const row = (z) => ({ frames: { desktop: { x: 0, y: 0, w: 40, h: 40, z: 1, rot: 0 }, mobile: { row: 0, z } } });
  const layered = setOnPhones(section(block('a', 0, row(1)), block('b', 100, row(2)), block('c', 200, row(3))), ['a', 'b']);
  assert.deepEqual([layered.front, layered.back], [{ layers: { a: 4, b: 5 } }, null], 'pinned blocks behind another come to the front, and stand at the back already');
  assert.deepEqual(setOnPhones(section(block('a', 0, cells(1, 7)), block('b', 100, cells(1, 7))), ['a', 'b']).sides, ['left', 'right'], 'one of seven columns has no middle');
});

test('every word is there in the three languages the admin is whole in', () => {
  const keys = ['set.in', 'set.distribute', 'set.across', 'set.down', 'set.pin', 'tip.set.pin', 'set.phoneOwn', 'set.groupPhones', 'set.ungroupPhones', 'set.inRow', 'scope.of.set', 'coming.setSetting'];
  for (const [lang, dict] of Object.entries(DICTS)) assert.deepEqual(keys.filter((key) => !(dict.strings ?? dict)[key]), [], lang);
});
