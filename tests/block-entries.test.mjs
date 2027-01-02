/**
 * The entries of a block's list (editor/src/menu/entries.js): one line each in Content, and a press, there or on the page, gives the entry the whole settings column.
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
const { ENTRY, partAt } = await engineImport('block-parts.js');
const { setAdminLang, ta } = await engineImport('i18n.js');
const { entriesOf, seenIn, placeNow, settingsOf, isEntry, calSource, fileName } = await import('../editor/src/menu/entries.js');
const { menu, followEntry, openEntry, openPart, partOpen, showTabs } = await import('../editor/src/menu/state.svelte.js');
const { settingsHead } = await import('../editor/src/menu/settings-head.js');
const { default: ElementMenu } = await import('../editor/src/menu/ElementMenu.svelte');
setAdminLang?.('en-GB');

const BLOCKS = {
  timeline: { items: [{ year: '1978', title: 'Founded', text: 'In a garage.' }, { year: '1999', title: '', text: '' }] },
  form: { fields: [{ id: 'n', label: 'Name', type: 'text', required: true }, { id: 'c', label: '', type: 'select', options: ['A', 'B'] }], recipient: 'a@example.org' },
  gallery: { images: [{ src: '/content/images/boat.webp', alt: 'A boat' }, { src: '/content/images/sea.webp?v=2', alt: '' }, { src: 'data:image/png;base64,AA', alt: '' }] },
  share: { links: [{ id: 'l1', label: 'Shop', url: '/shop', icon: 'mail' }, { id: 'l2', label: '', url: '', icon: '', image: '/content/images/mark.png' }], show: {} },
  calendar: { sources: [{ calendar: 'club' }, 'https://example.org/a.ics', { url: '', name: 'Mine', color: '#ff0000' }], view: 'agenda' },
};
const noop = () => {};
const edFor = (type, more = {}) => ({
  selectedBlock: { sectionId: 's1', blockId: 'b1', type, props: BLOCKS[type], frame: { x: 0, y: 0, w: 40, h: 100, z: 1, rot: 0 }, animation: null, hover: null, sticky: null, height: null },
  siteDraft: { pages: [], site: {}, theme: { tokens: { color: {} } } }, sections: [{ id: 's1', blocks: [] }], collectionIds: [], collectionsView: {}, pluginBlocks: [], viewMode: 'desktop',
  blockLabel: (t) => ta(`blocks.${t}`), blockEntranceOptions: () => [], blockHoverOptions: () => [], isEntrance: () => false, themeSwatches: () => [], blockStarts: () => false, propStarts: noop,
  siteCalendars: () => [{ id: 'club', name: 'The club', url: 'https://example.org/c.ics' }], siteCalendarById: noop, siteLinks: () => [], anchorsTaken: () => new Set(), pageEntry: () => ({ id: 'a', path: '/' }), designWidth: () => 1440, canStretch: () => true,
  imageUrl: (src) => src, setBlockProp: noop, setBlockProps: noop, mutateBlock: noop, setBlockFit: noop, setBlockSize: noop, endSizeGesture: noop, ...more,
});
const draw = (ed, query = '') => render(ElementMenu, { props: { query }, context: new Map([['urd-editor', ed]]) }).body;
const rowsIn = (html) => [...html.matchAll(/data-part="(entry:[^"]*)"/g)].map((m) => m[1]);

test('a row shows an entry by its own first words, and in grey what it is where it has none', () => {
  const of = (type) => entriesOf(edFor(type).selectedBlock);
  const [first, second] = of('timeline');
  assert.deepEqual([first.before, first.name, first.faint], ['1978', 'Founded', undefined]);
  assert.deepEqual([second.before, second.name, second.faint], ['1999', ta('entry.event'), true]);
  assert.deepEqual(of('form').map((row) => [row.id, row.name, row.detail]), [['entry:n', 'Name', ta('form.typeText')], ['entry:c', ta('form.fieldFallback'), ta('form.typeSelect')]]);
  assert.deepEqual(of('gallery').map((row) => [row.name, row.lacks]), [['A boat', ''], ['sea.webp', ta('menu.noAlt')], [ta('blocks.image'), ta('menu.noAlt')]]);
  assert.deepEqual(of('share').map((row) => [row.id, row.name, row.needs, row.src]), [['entry:l1', 'Shop', '', ''], ['entry:l2', ta('lbl.link'), ta('entry.noAddress'), '/content/images/mark.png']]);
  // A reference to one of the site's calendars is a switch of its own, and the block's own keep their place in the prop.
  assert.deepEqual(of('calendar').map((row) => [row.index, row.name, row.needs]), [[1, 'https://example.org/a.ics', ''], [2, 'Mine', ta('entry.noAddress')]]);
  assert.deepEqual(entriesOf({ type: 'text', props: {} }), []);
  assert.deepEqual(entriesOf(null), []);
  assert.deepEqual(calSource(undefined), { ref: '', url: '', name: '', color: '' });
  assert.equal(fileName('blob:x'), '');
});

test('the list stands as one line for each entry, with neither a grip nor a bin, and «Add» under it', () => {
  const added = { timeline: 'ui.addTlItem', form: 'form.addField', gallery: 'ui.addImages', share: 'ui.addSiteLink', calendar: 'ui.addCalendar' };
  for (const type of Object.keys(BLOCKS)) {
    showTabs();
    menu.tab = 'content';
    const html = draw(edFor(type));
    assert.deepEqual(rowsIn(html), entriesOf(edFor(type).selectedBlock).map((row) => row.id), type);
    const list = html.slice(html.indexOf('class="open-list'));
    assert.doesNotMatch(list.slice(0, list.indexOf('class="add')), /data-grip|btn-danger|class="[^"]*\bgrip\b/, type);
    assert.match(list, new RegExp(ta(added[type]).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${type}: ${ta(added[type])}`);
  }
});

test('an open entry stands alone in the tabs\' place, with its name, its scope line, the way back and «Remove» last', () => {
  for (const type of Object.keys(BLOCKS)) {
    const ed = edFor(type);
    const { selectedBlock: block } = ed;
    for (const entry of entriesOf(block)) {
      openPart(block.blockId, 'x');
      openEntry(block, entry.id);
      assert.equal(menu.tab, 'content');
      const html = draw(ed);
      for (const gone of [/emenu-tabs/, /menu-search/, /phone-row/, /open-list/, /data-part=/]) assert.doesNotMatch(html, gone, `${type} ${entry.id}`);
      assert.equal([...html.matchAll(/btn-danger/g)].length, 1, `${type} ${entry.id}: one «Remove»`);
      assert.doesNotMatch(html.slice(html.indexOf('btn-danger')), /<(input|textarea|select)\b/, '«Remove» is last');
      const head = settingsHead(ed);
      assert.deepEqual([head.name, head.detail, head.note, head.back.name], [entry.name, ta('scope.line', { what: ta(entry.scope) }), '', ta(`blocks.${type}`)]);
      assert.equal(settingsHead({ ...ed, phoneLayout: true }).note, ta('phone.shared'));
    }
  }
  showTabs();
});

test('an entry known by its place is followed as its list changes, and let go once it is gone', () => {
  const at = (was, now, place) => placeNow([...was], [...now], place);
  assert.equal(at('abc', 'abcd', 0), 0, 'more added last');
  assert.equal(at('cab', 'abc', 0), 2, 'moved back by an undo');
  assert.equal(at('abc', 'aXc', 1), 1, 'changed itself');
  assert.equal(at('abc', 'bc', 0), -1, 'removed');
  assert.equal(at('abc', 'ac', 2), 1, 'one over it removed');
  assert.equal(at('aba', 'aaxba', 2), 1, 'of two alike the nearest');

  const { selectedBlock: timeline } = edFor('timeline');
  const [first, second] = timeline.props.items;
  const withItems = (...items) => ({ ...timeline, props: { ...timeline.props, items } });
  openEntry(timeline, 'entry:1', { focus: true, fresh: true });
  assert.equal(partOpen(timeline)?.index, 1);
  assert.equal(partOpen({ ...timeline, blockId: 'b2' }), null, 'another block has none open');
  followEntry(timeline);
  assert.equal(menu.partFor.focus, true, 'nothing changed');
  const moved = withItems(second, first);
  assert.equal(partOpen(moved)?.index, 0);
  followEntry(moved);
  assert.deepEqual([menu.partFor.id, menu.partFor.focus, menu.partFor.fresh], ['entry:0', false, false]);
  const typed = withItems({ ...second, title: 'Typed' }, first);
  followEntry(typed);
  assert.equal(partOpen(withItems({ year: '1900' }, { ...second, title: 'Typed' }, first))?.index, 1, 'followed after words were typed in it');
  followEntry(withItems(first));
  assert.equal(menu.partFor, null, 'a redo brings the event back without opening it');
});

test('an entry known by its id is open as long as it is there', () => {
  const { selectedBlock: form } = edFor('form');
  assert.equal(seenIn(form), null);
  openEntry(form, 'entry:c');
  assert.equal(partOpen({ ...form, props: { fields: [{ id: 'z' }, ...form.props.fields] } })?.index, 2);
  followEntry({ ...form, props: { fields: [form.props.fields[0]] } });
  assert.equal(menu.partFor, null, 'a removed field is not open');
});

test('a list is found by the names of the settings its entries have', async () => {
  const words = (await engineImport('locales/admin/en-GB.js')).default;
  const dict = words.strings ?? words;
  for (const type of Object.keys(BLOCKS)) {
    const names = settingsOf(edFor(type).selectedBlock);
    // Without a dictionary loaded a word is its key.
    for (const key of names.split(' ')) assert.ok(dict[key], `${type}: ${key}`);
    showTabs();
    menu.tab = 'content';
    assert.ok(draw(edFor(type)).includes(`data-words="${names}"`), type);
  }
  assert.match(readFileSync(new URL('../editor/src/lib/menu-search.js', import.meta.url), 'utf8'), /words\.push\(el\.dataset\.words\)/);
});

test('a press on the page names the entry in Content, by what each block writes on it', () => {
  const tile = { dataset: { entry: '3' } };
  const target = { closest: (selector) => (selector === '[data-entry]' ? tile : null) };
  assert.equal(partAt('gallery', target, 'content'), `${ENTRY}3`);
  assert.equal(partAt('gallery', target), null, 'in Design a gallery has no part');
  assert.equal(partAt('gallery', { closest: () => null }, 'content'), null);
  assert.equal(partAt('gallery', null, 'content'), null);
  assert.ok(isEntry(`${ENTRY}3`) && !isEntry('ribbon-text') && !isEntry(undefined));
  const source = (name) => readFileSync(new URL(name, ENGINE_DIR), 'utf8');
  for (const [name, entry] of [['timeline', /dataset\.entry = /], ['form', /dataset\.entry = /], ['gallery', /dataset\.entry = /], ['share', /dataset\.entry = /]]) assert.match(source(`blocks/${name}.js`), entry, name);
});

test('the gallery\'s views that show a part of their pictures bring the open one into view', () => {
  for (const name of ['blocks/gallery.js', 'blocks/gallery-ribbon.js']) {
    const source = readFileSync(new URL(name, ENGINE_DIR), 'utf8');
    assert.match(source, /if \(ctx\.preview\)[ {\n]+(track|host)\.addEventListener\('urd-entry-show'/, name);
  }
  // The held band is moved only where the editing holds it, so Clean view rolls it from its start.
  const held = /body\.urd-preview:not\(\.urd-chrome-off\)[^{]*\.urd-ribbon-track \{([^}]*)\}/.exec(readFileSync(new URL('preview.css', ENGINE_DIR), 'utf8'));
  assert.match(held[1], /animation: none;[\s\S]*translate: var\(--urd-entry-shift, 0px\)/);
});

test('every list\'s words stand in the three core dictionaries, and its button says «Add»', async () => {
  const keys = ['event', 'field', 'galleryImage', 'link', 'ownCalendar'].map((one) => `scope.of.${one}`)
    .concat(['event', 'calendar', 'text', 'onPage', 'noAddress', 'notShown', 'own'].map((one) => `entry.${one}`));
  const adds = ['ui.addTlItem', 'form.addField', 'ui.addImages', 'ui.addSiteLink', 'ui.addCalendar', 'ui.addColumnLink', 'ui.addRowLink', 'ui.addBaselineLink', 'ui.addFooterColumn', 'ui.addQuestion', 'ui.addLauncherLink', 'ui.addRibbonItem', 'ui.addMenuItem', 'ui.addContactPoint', 'ui.addSiteCalendar'];
  for (const [lang, word] of [['nb', /^Legg til /], ['en-GB', /^Add /], ['tr', / ekle$/]]) {
    const words = (await engineImport(`locales/admin/${lang}.js`)).default;
    const dict = words.strings ?? words;
    for (const key of keys) assert.ok(dict[key], `${lang}: ${key}`);
    for (const key of adds) assert.match(dict[key] ?? '', word, `${lang}: ${key}`);
  }
});
