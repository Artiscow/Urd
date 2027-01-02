/**
 * What every block's settings share (editor/src/menu/shared-rows.js): the parts later versions bring, each tab's own, and the words on the «Phone» row.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { engineImport } from './_engine.mjs';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window = globalThis;
globalThis.requestAnimationFrame = () => 0;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

const { render } = await import('svelte/server');
const { default: Placement } = await import('../editor/src/menu/Placement.svelte');
const { default: PhoneSettings } = await import('../editor/src/menu/PhoneSettings.svelte');
const { default: ElementMenu } = await import('../editor/src/menu/ElementMenu.svelte');
const { CAPABILITIES, carries } = await import('../editor/src/menu/capabilities.js');
const { folds } = await import('../editor/src/lib/folds.svelte.js');
const { comingIn, phoneSays, heightGiven, sharedOnPhone } = await import('../editor/src/menu/shared-rows.js');
const { placeWords } = await import('../editor/src/lib/destinations.js');
const DICTS = Object.fromEntries(await Promise.all(['nb', 'en-GB', 'tr'].map(async (lang) => [lang, (await engineImport(`locales/admin/${lang}.js`)).default.strings])));
const en = (key) => DICTS['en-GB'][key] ?? key;

test('every block has «Lock» and «Align and match to other blocks» coming in Placement, and «Opacity» in Design but on a shape and a space', () => {
  for (const type of ['quote', 'table', 'map', 'image', 'shape', 'spacer', 'plugin-thing']) {
    assert.deepEqual(comingIn('placement', { type }).map(({ key, version }) => [en(key), version]), [['Lock', 'v0.7.47'], ['Align and match to other blocks', 'v0.8']], type);
    const opacity = comingIn('style', { type }).map(({ key, version }) => [en(key), version]);
    assert.deepEqual(opacity, ['shape', 'spacer'].includes(type) ? [] : [['Opacity', 'v0.7.47']], type);
  }
  assert.deepEqual(comingIn('content', { type: 'quote' }), []);
});

test('the «Phone» row names the one thing that is the phone\'s own, counts them when there are more, and says when the block is hidden', () => {
  const says = (own, block = {}, design = '') => {
    const { key, params, text } = phoneSays(block, own, design);
    return text ?? en(key).replace('{n}', params?.n);
  };
  assert.equal(says([]), 'Same');
  assert.equal(says(['words']), 'Its own words');
  assert.equal(says(['size']), 'Its own size');
  assert.equal(says(['height']), 'Its own height');
  for (const [id, words] of [['width', 'Its own width'], ['order', 'Its own order'], ['place', 'Its own position']]) assert.equal(says([id]), words, id);
  assert.equal(says(['design'], {}, 'Ribbon'), 'Ribbon', 'a design by its name');
  assert.equal(says(['motion']), 'No animation in');
  assert.equal(says(['design']), 'Same', 'a stored design the block no longer has');
  assert.equal(says(['sticky']), 'Pin while scrolling');
  assert.equal(says(['size', 'words', 'design'], {}, 'Ribbon'), '3 of its own');
  assert.equal(says(['hide', 'size'], { hideMobile: true }), 'Hidden on phones', 'hidden wins over the rest');
  assert.equal(says(['only'], { hideDesktop: true }), 'Only on phones');
  assert.equal(says(['hide'], { hideMobile: false }), 'Same', 'a shape shown on phones is as on the desktop');
});

test('a place is said by its destination and its tab, or by what is named inside it', () => {
  assert.equal(placeWords('legal', en), 'Site › Legal');
  assert.equal(placeWords('site', en), 'Site › Site');
  assert.equal(placeWords('collections', en), 'Content', 'a destination of one tab is said alone');
  assert.equal(placeWords('collections', en, 'Kaker'), 'Content › Kaker');
  assert.equal(placeWords('history', en), en('panel.history'), 'a panel in no destination');
});

test('every word of the shared rows stands in the three core dictionaries', () => {
  const keys = ['ui.moreRows', 'coming.lock', 'coming.alignMatch', 'coming.opacity', 'settings.phone.same', 'phone.own.words', 'phone.own.size', 'phone.own.height', 'phone.own.width', 'phone.own.order', 'phone.own.place', 'phone.own.motion', 'phone.own.count'];
  for (const [lang, words] of Object.entries(DICTS)) for (const key of keys) assert.ok(words[key], `${lang} ${key}`);
});

const noop = () => {};
const block = (type, extra = {}) => ({
  sectionId: 's1', blockId: 'b1', type, decor: false, hideMobile: false, hideDesktop: false, props: {}, mobileRow: null, phoneCells: null, phoneHeight: null, phonePlace: null,
  phoneWordsAble: false, phoneWords: false, entranceMobile: true, frame: { x: 10, y: 20, w: 40, h: 120, z: 1, rot: 0 }, animation: null, hover: null, sticky: null, height: null, oneByOne: false, ...extra,
});
const handle = (selectedBlock, extra = {}) => new Proxy({
  selectedBlock, phoneLayout: false, viewMode: 'desktop', siteDraft: null, sections: [{ id: 's1', blocks: [] }], pluginBlocks: [], collectionIds: [], collectionsView: {}, bridge: null,
  wordsIn: (name) => selectedBlock.props[name] ?? '', blockLabel: (t) => t, blockEntranceOptions: () => [], blockHoverOptions: () => [], isEntrance: (a) => a?.type === 'fade-in', siteCalendars: () => [], siteLinks: () => [],
  blockStarts: (type, flag) => type === 'shape' && ['decor', 'hideMobile'].includes(flag), themeSwatches: () => [], designWidth: () => 1440, canStretch: () => true,
  anchorsTaken: () => new Set(), pageEntry: () => ({ id: 'hjem', path: '/' }), ...extra,
}, { get: (o, k) => (k in o ? o[k] : noop) });
const draw = (Part, selected, { props = {}, ed = {} } = {}) => render(Part, { props, context: new Map([['urd-editor', handle(selected, ed)]]) }).body;
/** The keys among `keys` a drawing holds, in the order it holds them. */
const inOrder = (body, keys) => keys.filter((key) => body.includes(key)).sort((a, b) => body.indexOf(a) - body.indexOf(b));
const ROWS = ['group.frame', 'lbl.scale', 'lbl.height', 'lbl.heightAlign', 'lbl.fit', 'lbl.fitMin', 'lbl.showsAtOnce', 'coming.lock', 'coming.alignMatch'];

test('Placement has the same rows in the same order on every block: the frame, the size, the height, the narrower screens and what comes later', () => {
  assert.deepEqual(inOrder(draw(Placement, block('quote')), ROWS), ['group.frame', 'lbl.scale', 'lbl.height', 'lbl.fit', 'coming.lock', 'coming.alignMatch']);
  assert.deepEqual(inOrder(draw(Placement, block('quote', { height: { mode: 'own' }, fit: 'both', oneByOne: true })), ROWS), ROWS, 'each with what belongs to it');
  for (const type of ['image', 'video', 'shape', 'icon']) {
    const body = draw(Placement, block(type, { decor: type === 'shape' }));
    assert.deepEqual(inOrder(body, ROWS), ['group.frame', 'lbl.fit', 'coming.lock', 'coming.alignMatch'], type);
    assert.ok(body.includes('quick.fit.fluid') && body.includes('quick.fit.floor'), `${type}: «Follow» and «Floor»`);
  }
  assert.deepEqual(inOrder(draw(Placement, block('spacer', { oneByOne: true })), ROWS), ['group.frame', 'coming.lock', 'coming.alignMatch'], 'a space');
});

test('the names at Placement\'s foot are the two choices of hiding, the pinning and the link name, and a space has no pinning', () => {
  const names = (type) => CAPABILITIES.filter((cap) => cap.area === 'placement' && carries(cap, block(type), handle(block(type)))).map((cap) => en(`cap.${cap.id}`));
  assert.deepEqual(names('quote'), ['Hide on phones', 'Only on phones', 'Pin while scrolling', 'Link name']);
  assert.deepEqual(names('spacer'), ['Hide on phones', 'Only on phones', 'Link name']);
});

test('the frame\'s height is not typed while the content, a ratio or a grid gives it', () => {
  const given = [['quote', {}], ['video', { props: { aspect: '16:9' } }], ['gallery', { props: { view: 'grid' } }], ['gallery', { props: { view: 'mosaic' } }]];
  for (const [type, extra] of given) assert.equal(heightGiven(block(type, extra)), true, `${type} ${JSON.stringify(extra)}`);
  for (const [type, extra] of [['quote', { height: { mode: 'own' } }], ['video', {}], ['map', {}], ['spacer', {}], ['gallery', { props: { view: 'carousel' } }], ['gallery', { props: { view: 'ribbon' } }]]) {
    assert.equal(heightGiven(block(type, extra)), false, `${type} ${JSON.stringify(extra)}`);
  }
  const off = (body) => (body.match(/step-field[^"]* off/g) ?? []).length;
  assert.equal(off(draw(Placement, block('quote'))), 1, 'one of the six is grey');
  assert.equal(off(draw(Placement, block('map'))), 0);
});

test('«Opacity» stands in Design just before the motion', () => {
  for (const type of ['quote', 'table', 'map']) {
    const body = draw(ElementMenu, block(type, { animation: { type: 'fade-in', props: {} } }), { props: { layout: 'wide' } });
    const style = body.slice(body.indexOf('data-area="style"'), body.indexOf('data-area="placement"'));
    assert.ok(style.indexOf('coming.opacity') > 0 && style.indexOf('coming.opacity') < style.indexOf('data-cap="motion"'), type);
    assert.doesNotMatch(style.slice(style.indexOf('coming.opacity') - 200, style.indexOf('coming.opacity')), /<button[^>]*>[^<]*$/, 'an outline, no button');
  }
});

test('the phone\'s rows stand in one order, closed on their values, and one pinned to a row has neither width, height nor order', () => {
  const rows = ['lbl.hideMobile', 'lbl.phoneOnly', 'lbl.phoneSize', 'lbl.phoneWidth', 'lbl.phoneHeight', 'lbl.phonePlacement', 'lbl.phoneWords', 'lbl.entranceMobile'];
  const full = draw(PhoneSettings, block('quote', { phoneWordsAble: true, animation: { type: 'fade-in', props: {} } }));
  assert.deepEqual(inOrder(full, rows), rows);
  assert.ok(!full.includes('choice-seg'), 'no choice stands open');
  assert.ok(full.includes('phone.placeHint') && full.includes('phone.wordsHint'), 'the two changed on the page say so');
  const pinned = draw(PhoneSettings, block('quote', { mobileRow: 3 }));
  assert.ok(pinned.includes('phone.atRow') && !pinned.includes('phone.placeHint'));
  for (const key of ['lbl.phoneWidth', 'lbl.phoneHeight', 'lbl.phoneOrder']) assert.ok(!pinned.includes(key), key);
});

test('on a phone, what the phone cannot have of its own says it is shared with the desktop', () => {
  const menu = (type, phoneLayout, extra) => draw(ElementMenu, block(type, extra), { props: { layout: 'tabs' }, ed: { phoneLayout } });
  for (const id of ['btn-link', 'quote-words', 'stat-number']) folds.set('menu', id, true);
  const said = (body) => (body.match(/phone\.shared/g) ?? []).length;
  assert.equal(said(menu('button', true)), 1, 'the group with the button\'s words');
  assert.equal(said(menu('button', false)), 0, 'and nothing of it on a computer');
  assert.equal(said(menu('quote', true)), 0, 'a quote\'s words can be the phone\'s own');
  assert.equal(said(menu('stats', true)), 3, 'the number and its signs, not the label');
  // Every group named is one a block's Content draws.
  const dir = new URL('../editor/src/menu/families/', import.meta.url);
  const ids = new Set(readdirSync(dir).flatMap((file) => [...readFileSync(new URL(file, dir), 'utf8').matchAll(/<Fold id="([a-z-]+)"/g)].map((m) => m[1])));
  const source = readFileSync(new URL('../editor/src/menu/shared-rows.js', import.meta.url), 'utf8');
  const named = [...source.slice(source.indexOf('const SHARED'), source.indexOf(']);', source.indexOf('const SHARED'))).matchAll(/'([a-z-]+)'/g)].map((m) => m[1]);
  assert.ok(named.length > 15);
  for (const id of named) assert.ok(ids.has(id) && sharedOnPhone(id), id);
});

test('«Shows at once» stands also where no wave runs, on a block that holds another value than its type starts with', () => {
  assert.ok(draw(Placement, block('quote', { decor: true })).includes('lbl.showsAtOnce'));
  assert.ok(!draw(Placement, block('quote')).includes('lbl.showsAtOnce'));
  assert.ok(!draw(Placement, block('shape', { decor: true })).includes('lbl.showsAtOnce'), 'a shape starts so');
});

test('a space takes no pinning, and one that is pinned keeps the group that lets it go', () => {
  const sticky = { offset: 16, until: null };
  assert.ok(!draw(Placement, block('spacer')).includes('data-cap="sticky"'));
  assert.ok(draw(Placement, block('spacer', { sticky })).includes('data-cap="sticky"'));
});
