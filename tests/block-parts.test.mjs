/**
 * The parts of a block that open from a row in Design (editor/src/menu/parts.js) and from a press on the page (the engine's block-parts.js): both name the same parts, every row says what the part is set to, and an open part takes the tabs' place with its way back.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { readFileSync } from 'node:fs';
import { engineImport, ENGINE_DIR } from './_engine.mjs';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window = globalThis;
globalThis.innerWidth = 1600;
globalThis.innerHeight = 900;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

const { render } = await import('svelte/server');
const { partAt } = await engineImport('block-parts.js');
const { CAL_FIELDS, CAL_DESIGNS, CAL_PHONE_DESIGNS } = await engineImport('calendar-designs.js');
const { setAdminLang, ta } = await engineImport('i18n.js');
const { partsOf, calTexts, calTextPart, calTextValue, ribbonTextValue, ribbonStripesValue, NO_NUMERALS } = await import('../editor/src/menu/parts.js');
const { menu, openPart, partOpen, showTabs, chooseArea } = await import('../editor/src/menu/state.svelte.js');
const { settingsHead } = await import('../editor/src/menu/settings-head.js');
const { keepCapability, dropCapability } = await import('../editor/src/menu/capabilities.svelte.js');
const { default: ElementMenu } = await import('../editor/src/menu/ElementMenu.svelte');

/** An element with these classes, inside another or none, as far as `closest` reads it. */
function el(classes, parent = null) {
  const node = { classList: classes.split(' ').filter(Boolean), parent };
  const fits = (one, selector) => (selector.startsWith('[class*=') ? one.classList.join(' ').includes(/"(.+)"/.exec(selector)[1]) : one.classList.includes(selector.slice(1)));
  node.closest = (selector) => {
    for (let at = node; at; at = at.parent) if (fits(at, selector)) return at;
    return null;
  };
  return node;
}

test('a press on a ribbon\'s words or stripes and on a calendar\'s text names a part the settings have', () => {
  const band = el('urd-ribbon');
  const word = el('urd-ribbon-item', el('urd-ribbon-track', el('urd-ribbon-band urd-ribbon-main', band)));
  const stripe = el('urd-ribbon-item', el('urd-ribbon-track', el('urd-ribbon-band urd-ribbon-thin', band)));
  assert.equal(partAt('ribbon', word), 'ribbon-text');
  assert.equal(partAt('ribbon', stripe), 'ribbon-stripes', 'a stripe that holds the words is a stripe');
  assert.equal(partAt('ribbon', band), null);
  for (const field of CAL_FIELDS) assert.equal(partAt('calendar', el('', el(`urd-cal-row-x urd-cal-f-${field}`))), calTextPart(field));
  assert.equal(partAt('calendar', el('urd-cal-row')), null);
  assert.equal(partAt('text', word), null);
  assert.equal(partAt('ribbon', null), null);
  const ids = (type) => partsOf({ type }).map((part) => part.id);
  assert.deepEqual(ids('ribbon'), ['ribbon-text', 'ribbon-stripes']);
  assert.deepEqual(ids('calendar'), CAL_FIELDS.map(calTextPart));
  assert.deepEqual(ids('text'), []);
  // The classes the press is read by are those the blocks draw.
  const source = (name) => readFileSync(new URL(name, ENGINE_DIR), 'utf8');
  assert.match(source('blocks/ribbon.js'), /urd-ribbon-thin/);
  assert.match(source('blocks/ribbon.js'), /urd-ribbon-track/);
  assert.match(source('blocks/calendar.js'), /urd-cal-f-\$\{key\}/);
});

test('every part has its name and its scope line in the three core dictionaries', async () => {
  for (const lang of ['nb', 'en-GB', 'tr']) {
    const words = (await engineImport(`locales/admin/${lang}.js`)).default;
    const dict = words.strings ?? words;
    for (const type of ['ribbon', 'calendar']) for (const part of partsOf({ type })) for (const key of [part.name, part.scope]) assert.ok(dict[key], `${lang}: ${key}`);
  }
});

test('a calendar has a row for its large numerals only where something draws them, or they hold a style', () => {
  const designs = new Set((Array.isArray(CAL_DESIGNS) ? CAL_DESIGNS : Object.values(CAL_DESIGNS)).map((def) => def.id));
  const phone = new Set(CAL_PHONE_DESIGNS.map((def) => def.id));
  for (const id of NO_NUMERALS) assert.ok(designs.has(id) || phone.has(id) || id === 'month', `${id} is a design`);
  const has = (props) => calTexts(props).includes('number');
  assert.ok(has({}) && has({ view: 'agenda' }) && has({ design: 'bento' }));
  assert.ok(!has({ view: 'cards' }) && !has({ view: 'month' }) && !has({ design: 'receipt' }));
  assert.ok(has({ design: 'receipt', fieldStyle: { number: { size: 30 } } }));
  assert.ok(has({ view: 'cards', switcher: true }) && !has({ view: 'cards', switcher: true, switcherViews: { week: 'layers', month: 'month' } }), 'the designs behind the view switcher');
  assert.ok(has({ design: 'receipt', phoneView: 'plain' }) && !has({ design: 'receipt', phoneView: 'agenda' }) && !has({ design: 'receipt', phoneDesign: false }), 'the phone\'s design');
  assert.equal(calTexts({ design: 'receipt' }).length, CAL_FIELDS.length - 1);
});

test('a part\'s row says what it is set to', () => {
  setAdminLang?.('en-GB');
  const small = (key) => ta(key).charAt(0).toLowerCase() + ta(key).slice(1);
  assert.equal(calTextValue({ size: 24, bold: true }), `24 px, ${small('format.bold')}`);
  assert.equal(calTextValue({ color: '#ff0000' }), small('cp.tab.custom'));
  assert.equal(calTextValue({}), ta('part.sameAsDesign'));
  assert.equal(calTextValue(undefined), ta('part.sameAsDesign'));
  assert.equal(ribbonTextValue({}), `${ta('opt.size.md')}, ${small('palette.accentText')}`);
  assert.equal(ribbonTextValue({ size: 'lg', variant: 'plain' }), `${ta('opt.size.lg')}, ${small('color.text')}`);
  assert.equal(ribbonStripesValue({}), ta('common.none'));
  assert.equal(ribbonStripesValue({ above: 'plain' }), ta('part.stripes.above'));
  assert.equal(ribbonStripesValue({ below: 'marks' }), ta('part.stripes.below'));
  assert.equal(ribbonStripesValue({ above: 'plain', below: 'marks' }), ta('part.stripes.both'));
  assert.equal(ribbonStripesValue({ main: 'marks' }), ta('opt.ribbonStripe.marks'));
});

const noop = () => {};
const edFor = (type, props) => ({
  selectedBlock: { sectionId: 's1', blockId: 'b1', type, props, frame: { x: 0, y: 0, w: 40, h: 100, z: 1, rot: 0 }, animation: null, hover: null, sticky: null, height: null },
  siteDraft: { pages: [], site: {}, theme: { tokens: { color: {} } } }, sections: [{ id: 's1', blocks: [] }], collectionIds: [], collectionsView: {}, pluginBlocks: [], viewMode: 'desktop',
  blockLabel: (t) => (t === 'ribbon' ? 'Ribbon' : t), blockEntranceOptions: () => [], blockHoverOptions: () => [], isEntrance: () => false, themeSwatches: () => [], blockStarts: () => false, propStarts: noop,
  siteCalendars: () => [], siteCalendarById: noop, siteLinks: () => [], anchorsTaken: () => new Set(), pageEntry: () => ({ id: 'a', path: '/' }), designWidth: () => 1440, canStretch: () => true,
  setBlockProp: noop, setBlockProps: noop, mutateBlock: noop, setBlockFit: noop, setBlockSize: noop, endSizeGesture: noop,
});
const draw = (ed, query = '') => render(ElementMenu, { props: { query }, context: new Map([['urd-editor', ed]]) }).body;

test('an open part stands alone in the tabs\' place, with the way back to the block and its removal and reset at its foot', () => {
  const ed = edFor('ribbon', { items: ['a'], above: 'plain', size: 'lg' });
  const design = draw(ed);
  assert.match(design, /data-part="ribbon-text"/);
  assert.match(design, /data-part="ribbon-stripes"/);
  assert.match(design, /emenu-tabs/);
  openPart('b1', 'ribbon-stripes');
  assert.equal(menu.tab, 'style');
  const stripes = draw(ed);
  assert.match(stripes, /data-fold="ribbon-stripes"/);
  for (const gone of [/emenu-tabs/, /menu-search/, /phone-row/, /data-part=/]) assert.doesNotMatch(stripes, gone);
  assert.match(stripes, /btn-danger/);
  assert.match(stripes, /btn-outlined/);
  const head = settingsHead(ed);
  assert.deepEqual([head.name, head.detail, head.back.name], [ta('lbl.ribbonStripes'), ta('scope.line', { what: ta('scope.of.ribbonStripes') }), 'Ribbon']);
  openPart('b1', 'ribbon-text');
  assert.doesNotMatch(draw(ed), /btn-danger/, 'the words are not taken off a ribbon');
  assert.doesNotMatch(draw(edFor('ribbon', { items: ['a'] })), /btn-outlined/, 'nothing to reset');
  assert.equal(partOpen({ ...ed.selectedBlock, blockId: 'b2' }), null, 'another block has none open');
  showTabs();
  assert.equal(settingsHead(ed).back, undefined);
});

test('the stripes have no row before they are added, and the search reads every part as a group', () => {
  const ed = edFor('ribbon', { items: ['a'] });
  assert.doesNotMatch(draw(ed), /data-part="ribbon-stripes"/);
  assert.match(draw(ed, 'stripe'), /data-fold="ribbon-stripes"/);
  keepCapability('b1', 'ribbon-stripes');
  assert.match(draw(ed), /data-part="ribbon-stripes"/);
  dropCapability('b1', 'ribbon-stripes');
});

test('a calendar\'s texts stand as rows in one group, and one opens with its own settings', () => {
  const ed = edFor('calendar', { sources: [], view: 'cards', fieldStyle: { title: { size: 24 } } });
  const rows = [...draw(ed).matchAll(/data-part="cal-text-(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(rows, CAL_FIELDS.filter((field) => field !== 'number'));
  openPart('b1', 'cal-text-title');
  const title = draw(ed);
  assert.match(title, /data-fold="cal-text-title"/);
  assert.doesNotMatch(title, /data-fold="cal-text-date"/);
  assert.match(title, /btn-outlined/);
  // A tab asked for from the page leaves the part.
  globalThis.requestAnimationFrame ??= noop;
  chooseArea('content');
  assert.equal(menu.partFor, null);
});
