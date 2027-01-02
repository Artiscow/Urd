/**
 * A selection's settings from top to foot (ADR-0016): the scope line, the tabs, the search, the groups, and the «Phone» row
 * with the phone's settings behind it and the line over the page while they stand open.
 */
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { readFileSync } from 'node:fs';
import { engineImport } from './_engine.mjs';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window = globalThis;
globalThis.requestAnimationFrame = () => 0;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

const { render } = await import('svelte/server');
const { default: ElementMenu } = await import('../editor/src/menu/ElementMenu.svelte');
const { default: PhoneSettings } = await import('../editor/src/menu/PhoneSettings.svelte');
const { default: PhoneRow } = await import('../editor/src/menu/PhoneRow.svelte');
const { default: PhoneScopeLine } = await import('../editor/src/shell/PhoneScopeLine.svelte');
const { menu, phoneOpen, chooseArea } = await import('../editor/src/menu/state.svelte.js');
const { phoneOwn } = await import('../editor/src/menu/phone-own.js');
const { default: Tabs } = await import('../editor/src/lib/kit/Tabs.svelte');
const { tabStep } = await import('../editor/src/lib/destinations.js');
const { scopeKind, settingsHead } = await import('../editor/src/menu/settings-head.js');
const DICTS = Object.fromEntries(await Promise.all(['nb', 'en-GB', 'tr'].map(async (lang) => [lang, (await engineImport(`locales/admin/${lang}.js`)).default.strings])));

const block = (type = 'text', extra = {}) => ({
  sectionId: 's1', blockId: 'b1', type, decor: false, hideMobile: false, hideDesktop: false, props: {}, mobileRow: null, phoneCells: null, phoneHeight: null, phonePlace: null,
  phoneWordsAble: false, phoneWords: false, entranceMobile: true, frame: { x: 10, y: 20, w: 40, h: 120, z: 1, rot: 0 }, animation: null, hover: null, sticky: null, height: null, ...extra,
});
const noop = () => {};
const handle = (selectedBlock, extra = {}) => new Proxy({
  selectedBlock, selectedSet: null, activeSectionId: 's1', chromeVisible: true, viewMode: 'desktop', siteDraft: null, sections: [], pluginBlocks: [], collectionIds: [], collectionsView: {}, bridge: null,
  wordsIn: (name) => selectedBlock.props[name] ?? '', blockLabel: (t) => `blocks.${t}`, blockEntranceOptions: () => [], blockHoverOptions: () => [], isEntrance: (a) => a?.type === 'fade-in',
  blockStarts: (type, flag) => type === 'shape' && ['decor', 'hideMobile'].includes(flag), themeSwatches: () => [], designWidth: () => 1440, canStretch: () => true, ...extra,
}, { get: (o, k) => (k in o ? o[k] : noop) });
const draw = (Part, selected, props = {}) => render(Part, { props, context: new Map([['urd-editor', handle(selected)]]) }).body;
const settings = (selected, props = {}) => draw(ElementMenu, selected, { query: '', ...props });

afterEach(() => { menu.phoneFor = null; menu.tab = 'content'; });

test('from the top: the tabs in words, the search, the groups, and the «Phone» row last', () => {
  const body = settings(block());
  const order = ['role="tablist"', 'type="search"', 'id="emenu-tab-body"', 'class="phone-row'].map((part) => body.indexOf(part));
  assert.ok(order.every((at) => at >= 0), `every part is drawn: ${order}`);
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  for (const key of ['props.tabContent', 'props.tabStyle', 'props.tabPlacement']) assert.ok(body.includes(key), key);
  assert.deepEqual(['nb', 'en-GB', 'tr'].map((lang) => DICTS[lang]['props.tabStyle']), ['Design', 'Design', 'Tasarım']);
});

test('the search stands over what it finds, in the phone\'s settings too, with no tab chosen and the «Phone» row away', () => {
  const body = settings(block(), { query: 'x' });
  assert.ok(body.includes('emenu-search') && body.includes('data-area="phone"'));
  assert.doesNotMatch(body, /aria-selected="true"/);
  assert.match(body, /role="tab"[^>]*tabindex="0"/, 'and the tabs are reached still');
  assert.ok(!body.includes('phone-row'));
});

test('with no tab open the arrows start from the first one, the Tab stop', () => {
  const source = readFileSync(new URL('../editor/src/lib/kit/Tabs.svelte', import.meta.url), 'utf8');
  assert.match(source, /tabStep\(tabs\.map\(\(\[id\]\) => id\), noneOpen \? tabs\[0\]\?\.\[0\] : value, event\.key\)/);
  assert.equal(tabStep(['content', 'style'], 'content', 'ArrowRight'), 'style');
  const row = render(Tabs, { props: { tabs: [['a', 'A'], ['b', 'B']], value: null, label: 'x', onpick: noop } }).body;
  assert.deepEqual([...row.matchAll(/tabindex="(-?\d)"/g)].map((m) => m[1]), ['0', '-1']);
});

test('a press on «Phone» brings the phone\'s settings in the tabs\' place, and a tab holds of them only the two choices of hiding, by their names at Placement\'s foot', () => {
  const before = settings(block());
  menu.phoneFor = 'b1';
  const open = settings(block());
  for (const key of ['lbl.phoneSize', 'lbl.phonePlacement', 'lbl.phoneWidth', 'lbl.phoneHeight', 'lbl.hideMobile', 'lbl.phoneOnly']) {
    assert.ok(open.includes(key), `${key} in the phone's settings`);
    assert.ok(!before.includes(key), `${key} in no tab`);
  }
  assert.ok(!open.includes('role="tablist"') && !open.includes('phone-row') && open.includes('type="search"'), 'no tabs and no row, the search still');
  // A bar's small window draws its one group, whatever stands open.
  assert.ok(!draw(ElementMenu, block(), { only: 'fold:motion' }).includes('lbl.phoneSize'));
});

test('a block hidden on phones has its two switches there alone', () => {
  const hidden = draw(PhoneSettings, block('text', { hideMobile: true }));
  assert.equal((hidden.match(/role="switch"/g) ?? []).length, 2);
  assert.ok(!hidden.includes('lbl.phonePlacement'));
  assert.ok(draw(PhoneSettings, block()).includes('lbl.phonePlacement'));
  const gallery = draw(PhoneSettings, block('gallery', { hideMobile: true }));
  assert.ok(gallery.includes('lbl.phoneDesign') && !gallery.includes('lbl.phonePlacement'), 'the design drawn wherever it is narrow stays');
  assert.ok(draw(PhoneSettings, block('calendar', { hideMobile: true })).includes('lbl.phoneDesign'));
});

test('the settings a motion and a pinned block have on the phone stand in the phone\'s settings while the block has them', () => {
  const moving = { animation: { type: 'fade-in', props: {} }, sticky: { offset: 16, until: null } };
  assert.ok(['lbl.entranceMobile', 'lbl.stickyPhone'].every((key) => draw(PhoneSettings, block('text', moving)).includes(key)));
  assert.ok(['lbl.entranceMobile', 'lbl.stickyPhone'].every((key) => !draw(PhoneSettings, block()).includes(key)));
  menu.tab = 'placement';
  assert.ok(['lbl.entranceMobile', 'lbl.stickyPhone'].every((key) => settings(block('text', moving)).includes(key)), 'and in the motion\'s and the pinning\'s own groups');
  assert.ok(!draw(PhoneSettings, block('text', { sticky: { offset: 0, mode: 'screen' } })).includes('lbl.stickyPhone'), 'one docked to the screen docks on every screen');
});

test('what a block has of its own for the phone, and the word the row says', () => {
  const ed = handle(null);
  assert.deepEqual(phoneOwn(block(), ed), []);
  assert.deepEqual(phoneOwn(block('shape', { hideMobile: true }), ed), [], 'a shape starts hidden');
  assert.deepEqual(phoneOwn(block('shape'), ed), ['hide'], 'so one that is shown is its own');
  assert.deepEqual(phoneOwn(block('text', { phoneSize: 1.3, phoneWords: true, phoneHeight: 80 }), ed), ['size', 'height', 'words']);
  assert.deepEqual(phoneOwn(block('text', { hideDesktop: true, mobileRow: 0, phoneCells: { col: 1, cols: 4 }, phoneHeight: 80, props: { phoneDesign: 'long' } }), ed), ['only', 'place', 'design'], 'one pinned to a row has no width or height of its own');
  assert.deepEqual(phoneOwn(block('text', { phoneCells: { col: 1, cols: 4 } }), ed), ['width']);
  assert.deepEqual(phoneOwn(block('shape', { hideMobile: true, phoneSize: 1.3, sticky: { phone: true } }), ed), [], 'nothing behind the row where the block is hidden');
  assert.deepEqual(phoneOwn(block('text', { sticky: { phone: true, mode: 'screen' } }), ed), [], 'one docked to the screen');
  const raw = (id, y, extra = {}) => ({ id, type: 'text', props: {}, frames: { desktop: { x: 0, y, w: 50, h: 40, z: 1, rot: 0 } }, ...extra });
  const placed = (order) => handle(null, { sections: [{ id: 's1', ...order, blocks: [raw('b1', 0, { phonePlace: { after: 'b2' } }), raw('b2', 100)] }] });
  assert.deepEqual(phoneOwn(block(), placed({})), ['order']);
  assert.deepEqual(phoneOwn(block(), placed({ phoneList: ['b2', 'b1'] })), [], 'a place left over in a custom order');
  assert.deepEqual(phoneOwn(block('text', { entranceMobile: false }), ed), [], 'an entrance switch without an entrance');
  assert.deepEqual(phoneOwn(block('text', { entranceMobile: false, animation: { type: 'fade-in', props: {} }, sticky: { phone: true } }), ed), ['sticky', 'motion']);
  assert.match(draw(PhoneRow, block(), { onopen: noop }), /settings\.phone\.same/);
  assert.match(draw(PhoneRow, block('text', { phoneSize: 1.3 }), { onopen: noop }), /phone\.own\.size/);
  assert.match(draw(PhoneRow, block('gallery', { props: { view: 'grid', phoneDesign: 'ribbon' } }), { onopen: noop }), /gallery\.view\.ribbon|opt\.\w+\.ribbon|ibbon/, 'a phone design by its name');
});

test('the head says what a change reaches, and names the way back from the phone\'s settings', () => {
  const ed = handle(block('button'));
  assert.deepEqual(settingsHead(ed), { name: 'blocks.button', detail: 'scope.line' });
  menu.phoneFor = 'b1';
  const head = settingsHead(ed);
  assert.deepEqual([head.name, head.detail, head.back.name], ['settings.phone.name', 'scope.phoneLine', 'blocks.button']);
  menu.query = 'width';
  head.back.go();
  assert.equal(menu.query, '', 'what was searched for there is left there');
  assert.equal(menu.phoneFor, null);
  assert.equal(settingsHead(handle(null)).name, 'lbl.section');
  const onPage = { sections: [{ id: 's0', blocks: [] }, { id: 's1', blocks: [] }] };
  assert.equal(settingsHead(handle(null, onPage)).name, 'link.section', 'a section by its number on the page');
  menu.phoneFor = 'section:s1';
  assert.deepEqual([settingsHead(handle(null, onPage)).name, settingsHead(handle(null, onPage)).back.name], ['settings.phone.name', 'link.section']);
  menu.phoneFor = null;
  let gone = 0;
  menu.covered = { name: 'Bottom edge', go: () => { gone += 1; } };
  const covered = settingsHead(handle(null, onPage));
  assert.deepEqual([covered.name, covered.detail, covered.back.name], ['Bottom edge', '', 'link.section'], 'a picker over them by its own name, the way back to them');
  covered.back.go();
  assert.equal(gone, 1);
  menu.covered = null;
  assert.equal(settingsHead(handle(null, { activeSectionId: null })).name, 'panel.properties');
  assert.equal(scopeKind(block('shape', { props: { kind: 'line' } }), ed), 'line');
  const venue = { blockLabel: (type) => type, pluginBlocks: [{ type: 'venue', label: 'Venue' }] };
  assert.equal(scopeKind(block('venue'), handle(null, venue)), 'block');
  assert.equal(settingsHead(handle(block('venue'), venue)).name, 'Venue');
  assert.equal(settingsHead(handle(block('venue'), { ...venue, pluginBlocks: [] })).name, 'venue', 'its plugin switched off');
});

test('every kind of block the admin can add has its words in the scope line, in every language the admin is whole in', () => {
  for (const [lang, strings] of Object.entries(DICTS)) {
    const types = Object.keys(strings).map((key) => key.match(/^blocks\.([a-z]+)$/)?.[1]).filter((type) => type && type !== 'suffix');
    assert.ok(types.length > 20, lang);
    assert.deepEqual(types.filter((type) => !strings[`scope.of.${type}`]), [], `${lang}: a block without its words`);
    for (const key of ['section', 'block', 'line', 'arrow', 'circle', 'rect', 'triangle']) assert.ok(strings[`scope.of.${key}`], `${lang}: ${key}`);
  }
});

test('the line stands over the page while the selected block\'s phone settings are open, and at no other time', () => {
  const line = (ed) => render(PhoneScopeLine, { context: new Map([['urd-editor', ed]]) }).body.includes('scope.overPage');
  assert.equal(line(handle(block())), false);
  menu.phoneFor = 'b1';
  assert.equal(line(handle(block())), true);
  assert.equal(line(handle(block('text', { blockId: 'b2' }))), false, 'another block');
  assert.equal(line(handle(null)), false, 'nothing selected');
  assert.equal(line(handle(block(), { chromeVisible: false })), false, 'in Preview');
  const set = { selectedSet: { section: { id: 's1' }, blocks: [{ id: 'b1' }, { id: 'b2' }] } };
  assert.equal(line(handle(block(), set)), false, 'several blocks selected, with one of them open there before');
  menu.phoneFor = 'set';
  assert.equal(line(handle(block(), set)), true, 'several blocks\' own');
  menu.phoneFor = 'b1';
  assert.equal(phoneOpen(block()), true);
  chooseArea('style');
  assert.equal(phoneOpen(block()), false, 'a tab chosen by its key leaves them');
});

test('another selection leaves the phone\'s settings, and nothing but a press chooses another tab', () => {
  const page = readFileSync(new URL('../editor/src/state/page.svelte.js', import.meta.url), 'utf8');
  assert.match(page, /searchBlockId = id;\s*(?:\/\/[^\n]*\s*)?if \(!\(setPhoneOpen\(\) && selectedSet\)\) menu\.phoneFor = null;/, 'but several blocks\' stay while one joins them');
  const areas = readFileSync(new URL('../editor/src/menu/AreaTabs.svelte', import.meta.url), 'utf8');
  assert.equal((areas.match(/menu\.tab = /g) ?? []).length, 1, 'the tab pressed');
});
