/**
 * A section's settings (editor/src/section/SectionMenu.svelte): its groups in their order, what stands only with a choice, the ways back, the edges' pictures, and what the «Phone» row counts.
 * The menu is drawn for the server through tests/_svelte-loader.mjs.
 */
import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { engineImport } from './_engine.mjs';

const store = new Map();
globalThis.localStorage ??= { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window ??= globalThis;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location ??= { search: '', hash: '', origin: 'http://localhost', href: 'http://localhost/' };
globalThis.document ??= { documentElement: { dataset: {}, style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} } }, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

const { render } = await import('svelte/server');
const { default: SectionMenu } = await import('../editor/src/section/SectionMenu.svelte');
const { default: PhoneRow } = await import('../editor/src/menu/PhoneRow.svelte');
const { default: PhoneScopeLine } = await import('../editor/src/shell/PhoneScopeLine.svelte');
const { edgePicture, sameColour, themePicture } = await import('../editor/src/section/section-pictures.js');
const { sectionPhoneOwn } = await import('../editor/src/menu/phone-own.js');
const { menu } = await import('../editor/src/menu/state.svelte.js');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { settingsHead } = await import('../editor/src/menu/settings-head.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { DIVIDER_SHAPES } = await engineImport('divider-model.js');
const { SECTION_TOOLS } = await engineImport('bar-tools.js');

const noop = () => {};
const handle = (extra = {}) => new Proxy({
  activeSectionId: 's1', selectedBlock: null, selectedSet: null, sections: [{ id: 's1', blocks: [], size: {} }], sectionsDrawn: {}, edits: 0, restores: 0, pageId: 'p', viewMode: 'desktop', chromeVisible: true,
  sectionAnim: null, sectionHover: null, sectionBlocksHover: null, sectionBg: [], sectionBgCtx: { add: noop }, sectionDivider: {}, sectionGrid: null, sectionMinHeight: '', sectionMaxWidth: '', sectionTheme: '',
  sectionAnchor: '', sectionMobileGap: null, sectionPhoneRoom: { top: null, bottom: null }, sectionPhoneOrder: 'top', sectionPhoneFollows: true, sectionReadable: { phone: true, desktop: true },
  previewPalette: { bg: '#ffffff', surface: '#eeeeee', text: '#111111', accent: '#008877' }, themeHex: (v, pal) => pal[v] ?? v, themeSwatches: () => [], readableOn: () => '#ffffff',
  BG_TYPES: [], ENTRANCE_OPTIONS: [['', 'None'], ['stagger', 'Stagger'], ['fade-in', 'Fade in']], HOVER_OPTIONS: [['', 'None'], ['lift', 'Lift']], isEntrance: (a) => Boolean(a) && a.type !== 'lift',
  anchorsTaken: () => new Set(), pageEntry: () => ({ path: '/' }), siteDraft: null, collectionIds: [], pluginBlocks: [], bridge: null, ...extra,
}, { get: (o, k) => (k in o ? o[k] : noop) });
const draw = (Part, ed = {}, props = {}) => render(Part, { props, context: new Map([['urd-editor', handle(ed)]]) }).body;
/** The markup of one group, up to the next one. */
const group = (body, id) => body.slice(body.indexOf(`data-fold="${id}"`)).split('data-fold="')[1];

afterEach(() => { menu.phoneFor = null; menu.tab = 'style'; });

test('the groups stand open in their order: Design from its space to its motion, Placement from its size to its name, and «Phone» last', () => {
  const body = draw(SectionMenu);
  const ids = [...body.matchAll(/data-fold="(sec-[a-z]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, ['sec-space', 'sec-bg', 'sec-theme', 'sec-edges', 'sec-motion', 'sec-size', 'sec-link']);
  assert.deepEqual(SECTION_TOOLS.map(({ only }) => only), ids.map((id) => `fold:${id}`), 'the tools on its bar come in the same order');
  assert.ok(body.lastIndexOf('class="phone-row') > body.lastIndexOf('data-fold="sec-link"'));
  assert.doesNotMatch(body, /canvas\.ctx\.(?:deleteSection|duplicateSection|sectionUp)/, 'its moves, copy and deletion stand on the page');
});

test('what acts only with another choice stands only with it', () => {
  const bare = draw(SectionMenu);
  const full = draw(SectionMenu, { sectionMaxWidth: '900px', sectionGrid: { size: 24 }, sectionAnim: { type: 'stagger', props: { duration: 400 } } });
  for (const key of ['lbl.widthFree', 'lbl.gridSize', 'ui.playEntrance', 'lbl.duration', 'lbl.delay', 'lbl.staggerEffect', 'lbl.step', 'lbl.pattern']) {
    assert.ok(!bare.includes(`>${key}<`), `${key} without its choice`);
    assert.ok(full.includes(`>${key}<`), `${key} with its choice`);
  }
  assert.ok(!draw(SectionMenu, { sectionAnim: { type: 'fade-in', props: { duration: 400 } } }).includes('>lbl.staggerEffect<'));
});

test('a group that holds a value of its own has «Reset group», and no other', () => {
  const holds = { 'sec-theme': { sectionTheme: 'accent' }, 'sec-edges': { sectionDivider: { top: { shape: 'wave' } } }, 'sec-motion': { sectionHover: { type: 'lift', props: {} } }, 'sec-size': { sectionMinHeight: '400px' } };
  for (const [id, ed] of Object.entries(holds)) {
    assert.doesNotMatch(group(draw(SectionMenu), id), /menu\.reset</, `${id} at its standard`);
    assert.match(group(draw(SectionMenu, ed), id), /menu\.reset</, id);
  }
  for (const ed of [{ sectionMaxWidth: '900px' }, { sectionGrid: { size: 24 } }, { sectionReadable: { phone: true, desktop: false } }]) assert.match(group(draw(SectionMenu, ed), 'sec-size'), /menu\.reset</);
});

test('an edge says its shape and is found by the settings that open from it, and its picture is drawn in the colours given, each shape its own', () => {
  const edges = group(draw(SectionMenu, { sectionDivider: { bottom: { shape: 'wave' } } }), 'sec-edges');
  assert.match(edges, /common\.none/);
  assert.match(edges, /opt\.divider\.wave/);
  assert.match(edges, /data-words="[^"]*lbl\.patternInvert/);
  assert.equal((edges.match(/aria-haspopup="dialog"/g) ?? []).length, 2);
  const colours = { section: '#123456', meets: '#abcdef' };
  const pictures = ['', ...DIVIDER_SHAPES].flatMap((shape) => ['top', 'bottom'].map((edge) => edgePicture(shape, edge, colours)));
  assert.equal(new Set(pictures).size, 1 + DIVIDER_SHAPES.length * 2, 'without a shape both edges are the section alone');
  for (const picture of pictures) assert.ok(picture.includes('fill:#123456'));
  assert.ok(pictures[2].includes('fill:#abcdef'));
  assert.ok(sameColour('#FFF', '#ffffff') && sameColour('#008877', '#087') && !sameColour('#ffffff', '#fffffe'));
  const odd = themePicture({ bg: '"/><script>', surface: 'red', text: 'red', accent: 'red' });
  assert.ok(!odd.includes('<script') && !odd.includes('fill:"'), 'a colour ends no attribute');
});

test('the «Phone» row counts the section\'s own, one of them by its name, and its settings take the tabs\' place with the line over the page', () => {
  const section = { id: 's1', blocks: [{ id: 'b', phoneCells: { col: 1, span: 4 } }], size: {} };
  assert.deepEqual(sectionPhoneOwn(section), [], 'its blocks\' own are not counted');
  assert.deepEqual(sectionPhoneOwn(null), []);
  const own = { ...section, phoneOrder: 'left', phoneList: ['b'], size: { mobileGap: 8, mobilePadTop: 0, mobilePadBottom: 12, readablePhone: false } };
  assert.deepEqual(sectionPhoneOwn(own), ['gap', 'above', 'below', 'readable', 'order', 'list']);
  const says = (ids) => draw(PhoneRow, {}, { own: ids, onopen: noop });
  assert.match(says([]), /settings\.phone\.same/);
  for (const id of sectionPhoneOwn(own)) assert.match(says([id]), /phone\.own\.(?:space|readable|order)/, id);
  assert.match(says(['above', 'below']), /phone\.own\.count/);

  assert.doesNotMatch(draw(SectionMenu), /lbl\.phoneRoomTop/);
  assert.doesNotMatch(draw(PhoneScopeLine), /scope\.overPage/);
  menu.phoneFor = 'section:s1';
  const phone = draw(SectionMenu);
  assert.match(phone, /lbl\.phoneRoomTop/);
  assert.doesNotMatch(phone, /role="tablist"|class="phone-row/);
  assert.match(draw(PhoneScopeLine), /scope\.overPage/);
  menu.phoneFor = null;
  assert.match(draw(SectionMenu, {}, { query: 'x' }), /data-area="phone"/, 'the search reads them too');
});

test('the section themes stand as pictures, five with the one in use among them, and «See all» opens the eight', () => {
  for (const sectionTheme of ['', 'highlighted']) {
    const themes = group(draw(SectionMenu, { sectionTheme }), 'sec-theme');
    assert.equal((themes.match(/data-look\b/g) ?? []).length, 5);
    assert.equal((themes.match(/aria-pressed="true"/g) ?? []).length, 1);
    assert.match(themes, /aria-haspopup="dialog" aria-expanded="false"[^>]*>lookChoice\.all</);
  }
});

test('the head names the section by its place, read again as the page changes, and a picker that covers the settings by its own name', () => {
  const read = new Set();
  const ed = new Proxy(handle({ sections: [{ id: 's0' }, { id: 's1' }] }), { get: (o, k) => { read.add(k); return o[k]; } });
  const head = settingsHead(ed);
  assert.match(head.name, /^link\.section/);
  assert.equal(head.back, undefined);
  for (const key of ['edits', 'restores', 'pageId']) assert.ok(read.has(key), `${key}: a move, an undo and a page loaded change the number`);
  menu.covered = { name: 'Edge', go: noop };
  assert.deepEqual(settingsHead(ed), { name: 'Edge', detail: '', back: { name: head.name, go: noop } });
  menu.covered = null;
});

test('an emptied minimum height gives the height back to the blocks, and a bare number is px', () => {
  const section = { id: 's1', blocks: [], size: { minHeight: '400px', maxWidth: '900px' } };
  siteState.siteStore = { data: { site: {}, theme: {}, pages: [] }, save() {}, hasDraft: () => false };
  pageState.pageId = 'p';
  pageState.store = { data: { id: 'p', sections: [section] }, save() {}, hasDraft: () => false };
  pageState.activeSectionId = 's1';
  const sizeNow = () => pageState.store.data.sections[0].size;
  pageState.setSectionHeight(' 520 ');
  assert.deepEqual(sizeNow(), { maxWidth: '900px', minHeight: '520px' });
  pageState.setSectionHeight('');
  assert.deepEqual(sizeNow(), { maxWidth: '900px' });
  pageState.activeSectionId = null;
});
