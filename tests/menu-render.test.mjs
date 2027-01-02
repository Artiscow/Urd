/**
 * The element menu rendered in node for every block type (0.7.26.2): the
 * menu components (editor/src/menu/) are compiled for the server through
 * tests/_svelte-loader.mjs and drawn with a stand-in for the editor handle,
 * so a name the split left behind, or a family that throws on a block's
 * props, fails here instead of in the browser. No DOM: effects, attachments
 * and event handlers do not run.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { readFileSync } from 'node:fs';
import { engineImport } from './_engine.mjs';
import { findBrowser, openPage } from './_browser.mjs';

// The browser globals the menu's modules touch when they load.
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window = globalThis;
globalThis.innerWidth = 1600;
globalThis.innerHeight = 900;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

const { render } = await import('svelte/server');
const { capabilityOfPin, capability } = await import('../editor/src/menu/capabilities.js');
const { keepCapability, dropCapability } = await import('../editor/src/menu/capabilities.svelte.js');
const { default: CapabilityAdd } = await import('../editor/src/menu/CapabilityAdd.svelte');
const { default: ElementMenu } = await import('../editor/src/menu/ElementMenu.svelte');
const { default: FloatingMenu } = await import('../editor/src/menu/FloatingMenu.svelte');
const { default: PhoneSettings } = await import('../editor/src/menu/PhoneSettings.svelte');
const { setQuickChoice, menu: menuState, MENU_SMALL_W, MENU_CARD_W } = await import('../editor/src/menu/state.svelte.js');
// The menu opens on its search field and adds a capability from the quiet line of names; these tests draw Pinned and the head's «+», so they set those two.
assert.equal(menuState.shortcutsPref, 'search', 'the menu opens on its search field');
assert.equal(menuState.capAddPref, 'folded', 'and adds from the names');
menuState.shortcutsPref = 'pinned';
menuState.capAddPref = 'head';
const { NO_CHOICE } = await import('../editor/src/lib/quick-row.js');
const { folds } = await import('../editor/src/lib/folds.svelte.js');
// The rows a text's group folds away behind «+ 4 more» are drawn, so every test reads them too.
folds.set('extra', 'whole-text', true);
const { DESIGN_BLOCK_TYPES, blockDesignFamilies } = await engineImport('block-designs.js');
const { LOOKS_SHOWN, lookForm } = await import('../editor/src/lib/look-choice.js');

const noop = () => {};

/** Props per block type: a plain block, and one with the settings that open the most controls. */
const BLOCKS = {
  text: [{}, { align: 'center', box: true, boxStyle: { shadow: 'soft', border: { color: 'accent', width: 2 } } }],
  button: [{ label: 'Go', style: 'primary', page: null, href: '#' }, { label: 'Go', style: 'secondary', page: 'hjem' }],
  image: [{ src: 'x', alt: '' }, { src: 'x', href: 'https://a', fit: 'contain', x: 0.2, radius: 'sm' }, { src: 'x', lightbox: true }],
  video: [{ source: 'embed', url: '' }, { source: 'file', src: 'x', muted: true, autoplay: true }, { source: 'embed', url: 'https://v', poster: 'p' }, { source: 'embed', url: 'https://v', askFirst: false }],
  icon: [{ glyph: '★' }, { icon: 'heart', image: 'data:x', size: 64, color: 'text' }],
  shape: [{ kind: 'line', color: 'accent', thickness: 2 }, { kind: 'circle', color: 'text', thickness: 4, fill: 'text' }],
  gallery: [{ images: [], view: 'grid' }, { images: [{ src: 'a' }, { src: 'b' }], view: 'ribbon', rows: 2, width: 'page' }, { images: [{ src: 'a' }], view: 'mosaic' }, { images: [{ src: 'a' }], view: 'polaroid', tilt: 0 }, { images: [], view: 'slides' }, { images: [{ src: 'a' }], view: 'carousel' }],
  ribbon: [{ items: ['a', 'b'] }, { items: ['a'], motion: 'step', sep: 'custom', above: 'marks', below: 'plain', variant: 'plain', width: 'content' }],
  calendar: [
    { sources: [] },
    { sources: ['https://x', { calendar: 'c1' }, { calendar: 'gone' }, { url: 'https://y', name: 'Y', color: '#fff' }], view: 'next', switcher: true, nextCount: 2, laterCount: 2 },
    { sources: [], design: 'bento', notice: { show: true, as: 'band', href: 'https://z' }, colors: { bg: '#000' }, stripe: { show: true, color: '#111' }, fieldStyle: { title: { bold: true, italic: true } }, options: {}, texts: { noticeTitle: 'A<br>B' } },
    { sources: [], view: 'agenda', showSearch: true, showEarlier: true, emptyIcon: 'none', emptyText: 'None', limit: 12, showMore: false, clock: '12', weekStart: 'mon', showSignup: true },
  ],
  form: [{ fields: [{ id: 'f1', label: 'A', type: 'select', options: ['x'], required: true }], mode: 'endpoint', endpoint: 'https://e' }, { fields: [], mode: 'mailto' }],
  faq: [{ items: [{ q: 'Q', a: 'A' }], variant: 'list' }, { items: [], multi: true, boxStyle: { glass: true } }],
  timeline: [{ items: [{ year: '2020', title: 'T', text: '' }], variant: 'alternating', marker: 'ring' }],
  quote: [{ text: 'q', variant: 'short', image: 'x' }, { text: 'q', card: true, accent: '#f00' }],
  stats: [{ value: '4', variant: 'cards', countUp: false }],
  table: [{ rows: [['a']], header: true, lines: 'grid', striped: true }],
  share: [{ services: ['x', 'copy'], variant: 'labels', size: 40 }],
  countdown: [{ target: '', variant: 'plain', showSeconds: false, doneText: 'Done' }],
  contact: [{ design: 'lines' }, { design: 'card', vcard: true, dock: true, phoneDesign: 'icons' }],
  privacy: [{ design: 'long' }, { design: 'ledger', heading: true, phoneDesign: 'long', accent: '#f00' }],
  terms: [{ html: '<h2>A</h2><p>B</p>' }, { html: '', design: 'clauses', phoneDesign: 'long' }],
  audio: [{ src: 'x', loop: true, title: 'T' }, {}],
  collection: [{ collection: 'news', limit: 3, view: 'list' }, { collection: null }],
  product: [{ collection: 'shop', columns: 3 }, { collection: null }],
  cart: [{ href: '/checkout', variant: 'icon' }],
  checkout: [{ recipient: 'a@b', vippsCheckout: true }],
  map: [{ location: 'Oslo', zoom: 12 }],
  'plugin-thing': [{ where: 'Here', n: 3, on: true, sel: 'a', t: 'x', more: { page: 'hjem', target: 'kontakt' } }, { where: '', more: null }],
  'plugin-bare': [{}],
};

/** The block-level settings that open the most of Placement. */
const PLACEMENTS = [
  {},
  { fit: 'shrink', fitMin: 0.5, size: 1.2, sizeMin: 10, sticky: { offset: 16, until: null, mode: 'scroll' }, height: { mode: 'own', align: 'stretch' }, animation: { type: 'fade-in', props: { duration: 300, delay: 0 } }, hover: { type: 'lift' }, decor: true, hideMobile: true, anchor: 'priser' },
  { fit: 'both', sticky: { offset: 0, mode: 'screen', dock: 'middle-center' } },
];

function handleFor(selectedBlock, viewMode = 'desktop') {
  const calendars = [{ id: 'c1', name: 'C', url: 'https://c', color: '#f00' }];
  return {
    get selectedBlock() { return selectedBlock; },
    wordsIn: (name) => selectedBlock.props[name] ?? '', wordsNote: () => '', setWords: noop, writeOnPage: noop,
    siteDraft: { pages: [{ id: 'hjem', title: 'Hjem', path: '/' }], site: { calendars }, theme: { tokens: { color: {} } } },
    viewMode,
    sections: [{ id: 's1', blocks: [] }, { id: 's2', blocks: [] }],
    collectionIds: ['news', 'shop'],
    collectionsView: { news: { name: 'News', kind: 'posts' }, shop: { name: 'Shop', kind: 'products' } },
    pluginBlocks: [{ type: 'plugin-thing', defaults: { n: 2, on: false, sel: 'a' }, fields: [{ key: 'where', type: 'place', label: 'Where' }, { key: 'n', type: 'number', label: 'N', min: 1, max: 5 }, { key: 'on', type: 'toggle', label: 'On' }, { key: 'sel', type: 'select', label: 'S', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }] }, { key: 't', type: 'text', label: 'T' }, { key: 'more', type: 'link', label: 'More' }] }, { type: 'plugin-bare' }, { type: 'plugin-variant', defaults: { n: 2 }, variants: [{ label: 'Wide', props: { n: 4 } }], fields: [{ key: 'n', type: 'number', label: 'N', min: 1, max: 5 }] }],
    bridge: null,
    blockLabel: (t) => t,
    blockEntranceOptions: () => [['', 'None'], ['fade-in', 'Fade']],
    blockHoverOptions: () => [['', 'None'], ['lift', 'Lift']],
    isEntrance: (a) => a?.type === 'fade-in',
    themeSwatches: () => [['accent', '#7c5cff']],
    blockStarts: (type, flag) => ['shape', 'icon'].includes(type) && ['decor', 'hideMobile'].includes(flag),
    propStarts: (type, key) => (type === 'map' && key === 'zoom' ? 15 : undefined),
    siteCalendars: () => calendars,
    siteLinks: () => [],
    siteCalendarById: (id) => calendars.find((c) => c.id === id) ?? null,
    addSiteCalendar: noop,
    newSeed: () => 1,
    setStatus: noop,
    mutateBlock: noop, setBlockProp: noop, setBlockProps: noop, setBlockFrame: noop, setBlockFit: noop, setBlockFitMin: noop,
    setBlockSize: noop, setBlockPhoneSize: noop, endSizeGesture: noop, setBlockSizeBound: noop, setBlockHeightMode: noop, setBlockHeightAlign: noop,
    setBlockAnchor: noop, setSectionAnchor: noop, anchorsTaken: () => new Set(), pageEntry: () => ({ id: 'hjem', path: '/' }),
    canStretch: () => true, setBlockHideMobile: noop, setBlockDecor: noop, setBlockAnimation: noop, setBlockHover: noop, setBlockAnimProp: noop,
    designWidth: () => 1440, shapePx: (p) => Math.round(p * 14.4), setShapeSizePx: noop, setBoxStyle: noop,
    buttonTargets: () => [['hjem', 'Hjem'], ['__href', 'Link']], setButtonTarget: noop, openImageEditor: noop,
    compressOrTrim: noop, imageErrorText: () => '', setBlockVideoFile: noop, setBlockVideoPoster: noop,
    addGalleryImages: noop, moveGalleryImage: noop, removeGalleryImage: noop, setGalleryImageField: noop,
    addCollectionEntry: noop, createCatalogForBlock: noop, openPanel: noop, openCollection: noop, openDesignPicker: noop, openBlockDesignPicker: noop, openPhonePicker: noop,
  };
}

const block = (type, props, extra) => ({
  sectionId: 's1', blockId: 'b1', type, decor: false, hideMobile: false, props,
  frame: { x: 10, y: 20, w: 40, h: 120, z: 1, rot: 0 }, animation: null, hover: null, sticky: null, height: null, ...extra,
});

for (const [type, propsList] of Object.entries(BLOCKS)) {
  test(`the element menu renders a ${type} block with and without a search, in both views, and its card`, () => {
    for (const props of propsList) {
      for (const extra of PLACEMENTS) {
        for (const viewMode of ['desktop', 'mobile']) {
          const context = new Map([['urd-editor', handleFor(block(type, props, extra), viewMode)]]);
          for (const query of ['', 'colour', 'x']) {
            const { body } = render(ElementMenu, { props: { query }, context });
            if (query) assert.match(body, /emenu-search/, `${type}: the search draws its copy of the areas`);
            else assert.match(body, /emenu-pinned/, `${type}: Pinned is drawn`);
            assert.match(body, /menu-pin/, `${type}: a pin is drawn`);
          }
          const floating = render(FloatingMenu, { props: { pos: { left: 10, top: 10 }, onclose: noop }, context });
          assert.match(floating.body, /card-handle/);
        }
      }
    }
  });
}

test('a small window names its tool with the bar\'s drawing and holds the way to the full menu, with no grip, and its design row leaves its way back to the head', () => {
  const context = new Map([['urd-editor', handleFor(block('calendar', { sources: [], design: 'bento' }, {}))]]);
  const small = render(FloatingMenu, { props: { pos: { left: 10, top: 10, only: 'look:design', title: 'Design', icon: 'design' } }, context }).body;
  const full = render(FloatingMenu, { props: { pos: { left: 10, top: 10 } }, context }).body;
  for (const body of [small, full]) assert.doesNotMatch(body, /block-menu-grip/, 'no grip: the head itself is held and dragged');
  assert.match(small, /class="block-menu-icon"[^>]*>(<!---->)?<svg/, 'the tool\'s drawing names the window');
  assert.match(small, /class="[^"]*menu-full/, 'the way to the full menu');
  assert.doesNotMatch(full, /menu-full|block-menu-icon/, 'the full menu has neither');
  const row = find(parseHtml(small), (n) => n.attrs['data-pin'] === 'design')[0];
  assert.ok(row && row.attrs['data-own'] !== undefined, 'the design row holds a design of its own');
  assert.ok(!wayBackIn(row), 'its way back stands in the head, not over the pictures');
});

test('«Settings in a group» stands in a fold\'s foot in the full menu, under the rows, and a small window shows the whole group', () => {
  const fold = readFileSync(new URL('../editor/src/lib/kit/Fold.svelte', import.meta.url), 'utf8');
  assert.match(fold, /const menued = \$derived\([^\n]*&& !small\);/, 'a small window hides none of its group');
  const markup = fold.slice(fold.indexOf('<div class="fold-rows"'));
  assert.ok(markup.indexOf('{@render children()}') < markup.indexOf('class="foot"'), 'the foot stands under the rows');
  const list = fold.slice(fold.indexOf('  .extra {'), fold.indexOf('}', fold.indexOf('  .extra {')));
  assert.ok(list && !/position:\s*absolute/.test(list), 'the list opens in place, pushing what follows down');
  // The list takes an added row away again: the row's own way back first, asked for by an event the row answers, then hidden.
  assert.match(fold, /onclick=\{\(\) => takeAway\(name\)\}/, 'an added row is listed to take away');
  assert.match(fold, /dispatchEvent\(new CustomEvent\('setting-back'\)\)[\s\S]*folds\.hide\(surface, id, name\)/, 'taken away: back to the standard, then hidden');
  assert.match(readFileSync(new URL('../editor/src/lib/kit/Setting.svelte', import.meta.url), 'utf8'), /const asked = \(\) => \{ if \(own\) back\(\); \};\s*node\.addEventListener\('setting-back', asked\);/, 'a setting row answers with its own way back');
  // A mouse resting on the chip opens the list; a touch does not (docs/CODE-RULES.md, hybrid devices).
  assert.match(fold, /function hoverIn\(event\) \{\s*if \(event\.pointerType !== 'mouse'\) return;/);
});

test('the announcement is an extra: offered while it is off, a card of its settings while it is on', async () => {
  const noticeDesign = (await engineImport('calendar-designs.js')).CAL_DESIGNS.find((d) => d.notice).id;
  for (const show of [false, true]) {
    setQuickChoice('calendar', { pinned: [], removed: PIN_IDS });
    const context = new Map([['urd-editor', handleFor(block('calendar', { sources: [], showSubscribe: false, design: noticeDesign, notice: { show } }, {}))]]);
    const tree = parseHtml(render(ElementMenu, { props: { query: '' }, context }).body);
    setQuickChoice('calendar', NO_CHOICE);
    const card = find(tree, (n) => n.attrs['data-cap'] === 'cal-notice')[0];
    assert.equal(Boolean(card), show, show ? 'on: a card of its settings' : 'off: no card, the add list offers it');
  }
});

test('a plugin block\'s link field draws the link row the core blocks have, with where it goes', () => {
  const context = new Map([['urd-editor', handleFor(block('plugin-thing', { more: { page: 'hjem', target: 'kontakt' } }, {}))]]);
  const { body } = render(ElementMenu, { props: { query: '' }, context });
  assert.match(body, /class="kit link-line[ "]/);
  assert.match(body, /More/);
  assert.match(body, /value="Hjem › #kontakt"/);
});

test('Pinned shows a block type\'s own settings first, then the shared ones', () => {
  const context = new Map([['urd-editor', handleFor(block('ribbon', { items: ['a'], motion: 'roll', speed: 80 }, {}))]]);
  const tree = parseHtml(render(ElementMenu, { props: { query: '' }, context }).body);
  // The ribbon's own motion, with the speed that belongs to it drawn under it, then the shared fit; the size can be pinned but is no default.
  assert.deepEqual(pinsIn(find(tree, (n) => hasClass(n, 'emenu-pinned'))[0]), ['ribbonMotion', 'speed', 'fit']);
  assert.deepEqual(pinsIn(find(tree, (n) => hasClass(n, 'emenu-pinned-item'))[0]), ['ribbonMotion', 'speed'], 'the motion\'s own settings stand under it in Pinned');
});

/* A small walk of the rendered menu: the tags as a tree, so a test can ask what stands inside what. */
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/** The rendered HTML as a tree of { tag, attrs, children, text }. */
function parseHtml(html) {
  const root = { tag: '#root', attrs: {}, children: [], text: '' };
  const stack = [root];
  // An open tag's attributes are one flat run of quoted strings and other characters up to the closing bracket, so no two parts of the pattern can take the same characters.
  const re = /<!--[\s\S]*?-->|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>|([^<]+)/g;
  for (const m of html.matchAll(re)) {
    const top = stack[stack.length - 1];
    if (m[1]) {
      const at = stack.findLastIndex((n) => n.tag === m[1].toLowerCase());
      if (at > 0) stack.length = at;
    } else if (m[2]) {
      const attrs = {};
      const selfClosing = /\/\s*$/.test(m[3]);
      const run = m[3].replace(/\/\s*$/, '');
      for (const a of run.matchAll(/([^\s=\/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+)))?/g)) attrs[a[1]] = a[2] ?? a[3] ?? a[4] ?? '';
      const node = { tag: m[2].toLowerCase(), attrs, children: [], text: '' };
      top.children.push(node);
      if (!selfClosing && !VOID.has(node.tag)) stack.push(node);
    } else if (m[4]) {
      top.text += m[4];
    }
  }
  return root;
}
const hasClass = (node, name) => (node.attrs.class ?? '').split(/\s+/).includes(name);
/** Every node under `node` that `pick` takes, in document order. */
function find(node, pick, out = []) {
  for (const child of node.children) {
    if (pick(child)) out.push(child);
    find(child, pick, out);
  }
  return out;
}
/** The pin ids of the setting rows under `node`, in order. */
const pinsIn = (node) => (node ? find(node, (n) => n.attrs['data-pin'] !== undefined).map((n) => n.attrs['data-pin']) : []);
/** Whether a setting shows its way back: beside the name of the row in it, or beside what it holds where that is no row (Setting.svelte). */
const wayBackIn = (setting) => find(setting, (n) => hasClass(n, 'row-back')).length > 0 || setting.children.some((n) => hasClass(n, 'btn-icon'));
/** A fold's name, and its rows but its foot. */
const foldName = (fold) => find(find(fold, (n) => hasClass(n, 'fold-row'))[0], (n) => hasClass(n, 'name'))[0]?.text.trim();
const foldRows = (fold) => find(fold, (n) => hasClass(n, 'fold-rows'))[0].children.filter((n) => !hasClass(n, 'foot'));
/** Whether a node holds anything a reader would see: words, a control, a picture. */
const holdsSomething = (node) => node.text.trim() !== '' || ['input', 'img', 'svg', 'button', 'textarea', 'select'].includes(node.tag) || node.children.some(holdsSomething);

/** The menu of a block as a tree, and its parts. */
function menuOf(type, props) {
  const context = new Map([['urd-editor', handleFor(block(type, props, {}))]]);
  const tree = parseHtml(render(ElementMenu, { props: { query: '' }, context }).body);
  const areas = find(tree, (n) => hasClass(n, 'emenu-area'));
  const pinned = find(tree, (n) => hasClass(n, 'emenu-pinned'))[0] ?? null;
  return { tree, areas, pinned };
}

/** The phone's settings of a block, as a tree. */
const phoneSettingsOf = (type, props, extra) => parseHtml(render(PhoneSettings, { context: new Map([['urd-editor', handleFor(block(type, props, extra))]]) }).body);

const CORE_TYPES = Object.keys(BLOCKS).filter((type) => !type.startsWith('plugin-'));
/** The core blocks with designs drawn as the first rows of Design; the calendar draws its own two in its family. */
const DESIGN_TYPES = new Set(DESIGN_BLOCK_TYPES);

test('the menu frame: no fold left empty, no area holding an empty part, and no setting drawn twice, with Pinned as it starts, emptied, and holding every setting that can be pinned', () => {
  const css = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8');
  assert.match(css, /\.emenu-cols \.emenu-col:not\(:has\(> :not\(\.emenu-title, \.emenu-none, \.emenu-head\), > \.emenu-head \.cap-icons\)\)\s*\{\s*display: none;/, 'an area with only its heading is not drawn, unless its heading holds the drawings to add');
  for (const type of CORE_TYPES) {
    for (const props of BLOCKS[type]) {
      // Every setting that can stand in Pinned, read from the menu with nothing pinned; each one Pinned can hold stands in an area then, or in a capability the block can add (ADR-0031), so no setting is lost from both.
      setQuickChoice(type, { pinned: [], removed: PIN_IDS });
      const all = [...new Set(pinsIn(menuOf(type, props).tree))];
      setQuickChoice(type, { pinned: PIN_IDS, removed: [] });
      const pinnable = pinsIn(menuOf(type, props).pinned);
      assert.deepEqual(pinnable.filter((id) => !all.includes(id) && !capabilityOfPin(id)), [], `${type} ${JSON.stringify(props).slice(0, 40)}: a setting Pinned can hold stands in no area`);
      for (const choice of [NO_CHOICE, { pinned: [], removed: all }, { pinned: all, removed: [] }]) {
        setQuickChoice(type, choice);
        const { tree, areas, pinned } = menuOf(type, props);
        const where = `${type} ${JSON.stringify(props).slice(0, 40)} ${JSON.stringify(choice)}`;
        const pins = pinsIn(tree);
        assert.deepEqual(pins.filter((id, i) => pins.indexOf(id) !== i), [], `${where}: a setting drawn twice`);
        if (choice.pinned === all) assert.deepEqual(all.filter((id) => !pinsIn(pinned).includes(id)), [], `${where}: every pinned setting stands in Pinned`);
        for (const fold of find(tree, (n) => n.tag === 'details')) {
          assert.ok(foldRows(fold).some(holdsSomething), `${where}: the fold «${foldName(fold)}» stands empty`);
        }
        for (const area of areas) {
          for (const part of area.children.filter((n) => !hasClass(n, 'emenu-head'))) assert.ok(holdsSomething(part), `${where}: an empty ${part.tag}.${part.attrs.class} in an area`);
        }
      }
    }
    setQuickChoice(type, NO_CHOICE);
  }
});

/** The kind of control a setting row draws, as the owner sees and works it. */
function controlOf(node) {
  const all = find({ children: [node] }, () => true);
  const has = (pick) => all.some(pick);
  const cls = (n, c) => (n.attrs.class ?? '').split(/\s+/).includes(c);
  if (has((n) => cls(n, 'row-picture'))) return 'picture';
  if (has((n) => cls(n, 'link-line'))) return 'link';
  if (has((n) => n.tag === 'input' && n.attrs.type === 'checkbox')) return 'switch';
  if (has((n) => cls(n, 'choice-seg') || cls(n, 'tabs'))) return 'segment';
  if (has((n) => cls(n, 'dd'))) return 'dropdown';
  if (has((n) => n.tag === 'input' && n.attrs.type === 'range')) return 'slider';
  if (has((n) => cls(n, 'step-field'))) return 'stepper';
  if (has((n) => cls(n, 'cp'))) return 'colour';
  return 'other';
}

/** Every block type, core and plugin, its menu built from the kit (0.7.30.4 and 0.7.30.5). */
const KIT_TYPES = Object.keys(BLOCKS);
const PIN_IDS = ['fit', 'size', 'design', 'card', 'limit', 'subscribe', 'align', 'textBox', 'goesTo', 'imgFit', 'radius', 'videoSource', 'iconSize', 'iconColor', 'shapeColor', 'thickness', 'columns', 'ribbonMotion', 'speed', 'tableLines', 'sendMode', 'vippsButton', 'paypalButton', 'seconds', 'loop', 'zoom'];

test('a setting draws the same control with the same words, and the same way back, in Pinned as in its area', () => {
  const differ = [];
  for (const type of KIT_TYPES) {
    for (const props of BLOCKS[type]) {
      const kinds = (choice, inPinned) => {
        setQuickChoice(type, choice);
        const { areas, pinned } = menuOf(type, props);
        const where = inPinned ? [pinned].filter(Boolean) : areas;
        // A row's control and its words (its label, its options and its value), and whether it shows its way back
        const wordsOf = (n) => `${n.text} ${n.children.map(wordsOf).join(' ')}`;
        const own = (n) => (wayBackIn(n) ? ' (own)' : '');
        return Object.fromEntries(where.flatMap((n) => find(n, (x) => x.attrs['data-pin'] !== undefined))
          .map((n) => [n.attrs['data-pin'], `${controlOf(n)}${own(n)}: ${wordsOf(n).replace(/\s+/g, ' ').trim()}`]));
      };
      const inAreas = kinds({ pinned: [], removed: PIN_IDS }, false);
      const inPinned = kinds({ pinned: Object.keys(inAreas), removed: [] }, true);
      for (const [id, kind] of Object.entries(inAreas)) {
        if (inPinned[id] && inPinned[id] !== kind) differ.push(`${type} «${id}»: ${kind} in its area, ${inPinned[id]} in Pinned`);
      }
    }
    setQuickChoice(type, NO_CHOICE);
  }
  assert.deepEqual([...new Set(differ)], []);
});

test('no fold holds one setting alone, with nothing pinned or with the defaults pinned; a list counts as many', () => {
  const alone = [];
  for (const type of KIT_TYPES) {
    for (const props of BLOCKS[type]) {
      for (const choice of [{ pinned: [], removed: PIN_IDS }, NO_CHOICE]) {
        setQuickChoice(type, choice);
        for (const viewMode of ['desktop', 'mobile']) {
          const context = new Map([['urd-editor', handleFor(block(type, props, {}), viewMode)]]);
          const tree = parseHtml(render(ElementMenu, { props: { query: '' }, context }).body);
          for (const fold of find(tree, (n) => n.tag === 'details' && !hasClass(n, 'bare'))) {
            const rows = foldRows(fold);
            const list = find(fold, (n) => n.attrs.role === 'list').length > 0;
            // A setting with what belongs to it standing in its row (Setting.svelte) counts as each of the rows it holds, and the frame's numbers as each of them
            const seen = (n) => (hasClass(n, 'setting') ? find(n, (x) => hasClass(x, 'body'))[0]?.children.length ?? 1 : hasClass(n, 'numbers') ? n.children.length : 1);
            if (!list && rows.reduce((sum, n) => sum + seen(n), 0) === 1) alone.push(`${type} ${JSON.stringify(props).slice(0, 40)} ${viewMode} ${choice === NO_CHOICE ? 'defaults' : 'none'} pinned: «${foldName(fold)}»`);
          }
        }
      }
    }
    setQuickChoice(type, NO_CHOICE);
  }
  assert.deepEqual([...new Set(alone)], [], 'folds of one setting');
});

/** The area every block keeps a shared setting in, by the key of its words: what happens on a press (the lightbox), what a visitor agrees to first (ask before loading) and the picture's editor in Content, the fonts in Design. */
const SETTING_AREA = {
  'lbl.lightbox': 0,
  'lbl.embedAskFirst': 0,
  'canvas.bar.editImage': 0,
  'ui.quotePortraitEdit': 0,
  'ui.editCover': 0,
  'lbl.levelSize': 1,
};

test('the lightbox, «Ask before loading» and the image editor stand in Content, and the fonts in Design, on every block that has them', () => {
  const seen = new Set();
  for (const type of KIT_TYPES) {
    for (const props of BLOCKS[type]) {
      setQuickChoice(type, { pinned: [], removed: PIN_IDS });
      const { areas } = menuOf(type, props);
      const textOf = (n) => n.text + n.children.map(textOf).join(' ');
      for (const [words, area] of Object.entries(SETTING_AREA)) {
        for (const [i, node] of areas.entries()) {
          if (!textOf(node).includes(words)) continue;
          seen.add(words);
          assert.equal(i, area, `${type}: «${words}» stands in ${['Content', 'Design', 'Placement'][i]}`);
        }
      }
    }
    setQuickChoice(type, NO_CHOICE);
  }
  assert.deepEqual([...seen].sort(), Object.keys(SETTING_AREA).sort(), 'every shared setting is reached by a fixture');
});

test('each way into a selected block the search offers is a setting its menu draws now, in the group it names, or an act the block has', async () => {
  const { SUGGESTED, SECTION_SUGGESTED, SUGGEST_SHOWN, blockSuggestions } = await import('../editor/src/lib/search-suggestions.js');
  assert.deepEqual(Object.keys(SUGGESTED).filter((type) => !BLOCKS[type]), ['spacer']);
  assert.deepEqual(CORE_TYPES.filter((type) => !SUGGESTED[type]), [], 'every kind has its ways in');
  const words = (n) => [n.text, n.attrs?.['aria-label'] ?? '', ...n.children.map(words)].join('\n');
  for (const [type, propsList] of Object.entries(BLOCKS)) {
    for (const props of propsList) {
      setQuickChoice(type, { pinned: [], removed: PIN_IDS });
      const ways = blockSuggestions({ type, props }, handleFor(null).pluginBlocks);
      assert.equal(ways.length, type === 'plugin-bare' ? 0 : SUGGEST_SHOWN, `${type} ${JSON.stringify(props)}`);
      const folds = ways.map((way) => way.fold).filter((id) => id && capability(id));
      for (const id of folds) keepCapability('b1', id);
      const { areas } = menuOf(type, props);
      for (const { act, fold, words: key, label = key } of ways) {
        if (act) {
          assert.ok(act === 'design' ? type === 'calendar' || DESIGN_BLOCK_TYPES.includes(type) : type === 'image', `${type}: ${act}`);
          if (act === 'design') {
            const stands = areas.flatMap((area) => find(area, (n) => hasClass(n, 'setting') && n.attrs['data-pin'] === 'design'));
            assert.equal(stands.length, 1, `${type} ${JSON.stringify(props)}: the design stands once in the menu`);
            assert.ok(find(stands[0], (n) => 'data-look' in n.attrs).length, `${type}: as pictures`);
          }
          continue;
        }
        const stands = fold ? areas.flatMap((area) => find(area, (n) => n.attrs['data-fold'] === fold)) : areas;
        assert.ok(stands.some((n) => words(n).split('\n').some((line) => line.trim() === label)), `${type} ${JSON.stringify(props)}: «${label}» stands in ${fold || 'the menu'}`);
      }
      for (const id of folds) dropCapability('b1', id);
      setQuickChoice(type, NO_CHOICE);
    }
  }
  assert.deepEqual(blockSuggestions({ type: 'spacer' }), []);
  const button = blockSuggestions({ type: 'button', props: {} });
  assert.deepEqual(button.map((way) => way.words), ['search.suggest.design', 'cap.btn-colours', 'lbl.goesTo']);
  assert.deepEqual(blockSuggestions({ type: 'image', props: {} }).map((way) => way.words), ['canvas.bar.editImage', 'group.corners', 'lbl.altText']);
  const section = readFileSync(new URL('../editor/src/section/SectionMenu.svelte', import.meta.url), 'utf8');
  for (const { fold, words: key } of SECTION_SUGGESTED) assert.ok(section.includes(`<Group id="${fold}" title={ta('${key}')}`), `${fold} of a section`);
});

const BROWSER = findBrowser();

test('a way in found in the drawn menu is its own row or a group with a name, and its first control takes the focus, never a bin', { skip: BROWSER ? false : 'no Chromium-family browser on this machine' }, async () => {
  const { blockSuggestions } = await import('../editor/src/lib/search-suggestions.js');
  const source = ['focus-home', 'setting-row'].map((name) => readFileSync(new URL(`../editor/src/lib/${name}.js`, import.meta.url), 'utf8').replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n');
  const menus = [];
  for (const [type, propsList] of Object.entries(BLOCKS)) {
    for (const props of propsList) {
      setQuickChoice(type, { pinned: [], removed: PIN_IDS });
      const ways = blockSuggestions({ type, props }, handleFor(null).pluginBlocks).filter((way) => !way.act).map(({ words, label, fold }) => ({ words: words ?? label, fold }));
      const caps = ways.map((way) => way.fold).filter((id) => id && capability(id));
      for (const id of caps) keepCapability('b1', id);
      const { body } = render(ElementMenu, { props: { query: '' }, context: new Map([['urd-editor', handleFor(block(type, props, {}))]]) });
      menus.push({ name: `${type} ${JSON.stringify(props).slice(0, 60)}`, ways, body });
      for (const id of caps) dropCapability('b1', id);
      setQuickChoice(type, NO_CHOICE);
    }
  }
  const page = await openPage(BROWSER, `<!doctype html><meta charset="utf-8">${menus.map(({ body }) => `<div class="one-menu">${body}</div>`).join('')}<script>${source}</script>`);
  try {
    const wrong = await page.evaluate(`${JSON.stringify(menus.map(({ name, ways }) => ({ name, ways })))}.flatMap(({ name, ways }, i) => ways.flatMap((way) => {
      const { row, group } = settingIn(document.querySelectorAll('.one-menu')[i], way);
      const target = row ?? group;
      if (!target || (!row && target.matches('.bare'))) return [name + ': ' + way.words + ' stands nowhere'];
      if (way.fold && target.closest('[data-fold]') !== group) return [name + ': ' + way.words + ' stands outside its group'];
      const control = controlOf(target);
      return control && !control.matches('.btn-danger, .danger') ? [] : [name + ': ' + way.words + ' has no control to go to'];
    }))`);
    assert.deepEqual(wrong, []);
    const cover = await page.evaluate(`(() => {
      const home = [...document.querySelectorAll('.one-menu')].find((one) => settingIn(one, { words: 'ui.chooseCover', fold: 'video-play' }).row);
      const { row } = settingIn(home, { words: 'ui.chooseCover', fold: 'video-play' });
      return [row.localName, controlOf(row).type];
    })()`);
    assert.deepEqual(cover, ['label', 'file'], 'the cover\'s own button, not the switch it stands under');
    const touched = await page.evaluate(`(() => {
      document.body.insertAdjacentHTML('beforeend', '<div class="row" id="typed"><input type="text"></div>');
      const at = (touch) => { focusSetting(document.querySelector('#typed'), { touch }); return document.activeElement.id || document.activeElement.type; };
      return [at(false), at(true)];
    })()`);
    assert.deepEqual(touched, ['text', 'typed'], 'a finger gets the row, so no keys come up');
  } finally {
    await page.close();
  }
});

test('the way into a block\'s own editor stands first in Content, and a text, written on the page, has no Content in its menu', () => {
  for (const type of ['text', 'terms']) {
    setQuickChoice(type, { pinned: [], removed: PIN_IDS });
    const content = menuOf(type, BLOCKS[type][0]).areas[0].children.filter((n) => !hasClass(n, 'emenu-head'));
    assert.deepEqual(content, [], `${type}: nothing in Content`);
    setQuickChoice(type, NO_CHOICE);
  }
  for (const [type, props, words] of [['image', { src: 'x', alt: '' }, 'canvas.bar.editImage']]) {
    const content = menuOf(type, props).areas[0].children.filter((n) => !hasClass(n, 'emenu-head'));
    assert.equal(content[0]?.tag, 'button', `${type}: a button first in Content`);
    assert.match(find(content[0], (n) => hasClass(n, 'words'))[0]?.text ?? '', new RegExp(words.replace('.', '\\.')), type);
  }
});

test('a block with designs has its design row first in Design, or in Pinned while it is pinned there', () => {
  for (const type of CORE_TYPES) {
    for (const choice of [NO_CHOICE, { pinned: [], removed: ['design'] }]) {
      setQuickChoice(type, choice);
      const { areas, pinned } = menuOf(type, BLOCKS[type][0]);
      const style = areas[1].children.filter((n) => !hasClass(n, 'emenu-head'));
      const inPinned = pinsIn(pinned).includes('design');
      if (!DESIGN_TYPES.has(type)) {
        assert.ok(!pinsIn({ children: style }).includes('design') && !inPinned || type === 'calendar', `${type}: no block design row`);
        continue;
      }
      if (inPinned) assert.ok(!pinsIn({ children: style }).includes('design'), `${type}: the design stands in Pinned, not again in Design`);
      const first = style[0];
      if (!inPinned) assert.equal(first?.attrs['data-pin'], 'design', `${type}: the design row first in Design`);
      if (inPinned) continue;
      const count = blockDesignFamilies(type).reduce((n, f) => n + f.ids.length, 0);
      const drawn = { none: 0, all: count, some: LOOKS_SHOWN, gallery: 1 }[lookForm(count)];
      assert.equal(find({ children: [first] }, (n) => n.attrs['data-look'] !== undefined).length, drawn, `${type}: ${drawn} of its ${count} designs as pictures`);
      assert.equal(find({ children: [first] }, (n) => hasClass(n, 'see-all')).length, drawn < count ? 1 : 0, `${type}: «See all» where there are more`);
    }
    setQuickChoice(type, NO_CHOICE);
  }
});

test('the rows under a ribbon\'s motion hold their own value in Pinned as in the Motion fold', () => {
  const ownIn = (choice, inPinned) => {
    setQuickChoice('ribbon', choice);
    const { areas, pinned } = menuOf('ribbon', { items: ['a'], direction: 'right', pauseOnHover: false }, true);
    setQuickChoice('ribbon', NO_CHOICE);
    const where = inPinned ? [pinned].filter(Boolean) : areas;
    const rows = where.flatMap((n) => find(n, (x) => ['direction', 'pauseOnHover', 'fade'].includes(x.attrs['data-setting'])));
    return Object.fromEntries(rows.map((n) => [n.attrs['data-setting'], n.attrs['data-own'] !== undefined]));
  };
  const inFold = ownIn({ pinned: [], removed: PIN_IDS }, false);
  const inPinned = ownIn({ pinned: ['ribbonMotion'], removed: [] }, true);
  assert.deepEqual(inFold, { direction: true, pauseOnHover: true, fade: false }, 'in the Motion fold');
  assert.deepEqual(inPinned, inFold, 'in Pinned');
});

test('hiding on phones goes back to what the block type starts with: a shape starts hidden, a text shown', () => {
  const ownOf = (type, hideMobile) => {
    const tree = phoneSettingsOf(type, type === 'shape' ? { kind: 'line' } : {}, { hideMobile, decor: type === 'shape' });
    return find(tree, (n) => hasClass(n, 'setting'))[0].attrs['data-own'] !== undefined;
  };
  assert.equal(ownOf('shape', true), false, 'a shape hidden on phones holds its standard');
  assert.equal(ownOf('shape', false), true, 'a shape shown on phones holds its own value');
  assert.equal(ownOf('text', true), true, 'a text hidden on phones holds its own value');
  assert.equal(ownOf('text', false), false, 'a text shown on phones holds its standard');
});

test('an archive has no «Newest first», which would change nothing in it; the other views have', async () => {
  const { ta } = await import('$engine/i18n.js');
  const shown = (view) => render(ElementMenu, { props: { query: '' }, context: new Map([['urd-editor', handleFor(block('collection', { view }))]]) }).body.includes(ta('lbl.newestFirst'));
  assert.deepEqual(['cards', 'list', 'archive'].map(shown), [true, true, false]);
});

test('the image\'s and the calendar\'s own capabilities stand as cards while the block uses them, and take no room before', () => {
  const cards = (type, props) => {
    setQuickChoice(type, { pinned: [], removed: PIN_IDS });
    const context = new Map([['urd-editor', handleFor(block(type, props, {}))]]);
    const tree = parseHtml(render(ElementMenu, { props: { query: '' }, context }).body);
    setQuickChoice(type, NO_CHOICE);
    return find(tree, (n) => n.attrs['data-cap'] !== undefined).map((n) => n.attrs['data-cap']).filter((id) => /^(img|cal)-/.test(id)).sort();
  };
  assert.deepEqual(cards('image', { src: 'x' }), [], 'a picture with no link and no lightbox');
  assert.deepEqual(cards('image', { src: 'x', lightbox: true }), ['img-link']);
  assert.deepEqual(cards('calendar', { sources: [], showSubscribe: false }), [], 'a new calendar, made with the subscribe button off');
  assert.deepEqual(cards('calendar', { sources: [], view: 'list', switcher: true, clock: '12', showSearch: true, showSignup: true, stripe: { color: '#111111' } }),
    ['cal-buttons', 'cal-colors', 'cal-filter', 'cal-signup', 'cal-switcher', 'cal-time']);
  // The groups they left neither count nor reset them.
  const calendar = readFileSync(new URL('../editor/src/menu/families/Calendar.svelte', import.meta.url), 'utf8');
  const groups = calendar.slice(calendar.indexOf('function calMenu()'), calendar.indexOf('</script>', calendar.indexOf('function calMenu()')));
  for (const key of ['switcher', 'switcherViews', 'clock', 'weekStart', 'showCategories', 'showSearch', 'showEarlier', 'showSignup', 'showSubscribe', 'showRecurring', 'showAdd', 'programHref', 'notice', 'colors', 'stripe']) {
    assert.doesNotMatch(groups, new RegExp(`p\\.${key}\\b|[{,]\\s*${key}:`), `the groups leave ${key} to its card`);
  }
});

test('a capability of one switch is drawn as its switch alone, with no name and bin over it', () => {
  keepCapability('b1', 'phone');
  setQuickChoice('text', { pinned: [], removed: PIN_IDS });
  const draw = (hideMobile) => parseHtml(render(ElementMenu, { props: { query: '' }, context: new Map([['urd-editor', handleFor(block('text', {}, { hideMobile }))]]) }).body);
  for (const hidden of [true, false]) {
    const group = find(draw(hidden), (n) => n.attrs['data-cap'] === 'phone')[0];
    assert.ok(group, 'the group stands');
    const row = find(group, (n) => hasClass(n, 'row-switch'));
    assert.equal(row.length, 1, 'as one row');
    assert.equal(find(row[0], (n) => n.attrs.role === 'switch')[0]?.attrs.checked !== undefined, hidden, `its switch ${hidden ? 'on' : 'off'}`);
    assert.equal(find(group, (n) => hasClass(n, 'group-head') || hasClass(n, 'rows')).length, 0, 'and nothing over or under it');
  }
  setQuickChoice('text', NO_CHOICE);
  dropCapability('b1', 'phone');
});

test('«Size on phones» stands in the phone\'s settings for a type that takes a size, as the desktop\'s or its own with its slider, and not for a frame-sized type', () => {
  const draw = (type, props, extra) => render(PhoneSettings, { context: new Map([['urd-editor', handleFor(block(type, props, extra))]]) }).body;
  const follows = draw('text', {}, {});
  assert.ok(follows.includes('lbl.phoneSize') && follows.includes('settings.phone.same') && !follows.includes('opt.phoneSize.own'), 'as on the desktop, its choice behind a press');
  assert.ok(!follows.includes('80 %'), 'no slider while the phone follows the desktop');
  const own = draw('text', {}, { phoneSize: 0.8 });
  assert.ok(own.includes('80 %'), 'its own size says itself');
  assert.ok(!draw('image', { src: 'x', alt: '' }, {}).includes('lbl.phoneSize'), 'a frame-sized type has no size of the phone\'s own');
});

test('what belongs to the size and the fit stands under their line, in Placement and in Pinned', () => {
  const extra = { fit: 'shrink', fitMin: 0.5, size: 1.2, sizeMin: 14 };
  const draw = (choice) => {
    setQuickChoice('text', choice);
    const context = new Map([['urd-editor', handleFor(block('text', {}, extra))]]);
    return parseHtml(render(ElementMenu, { props: { query: '' }, context }).body);
  };
  /** How many rows under a node are named by a key: the size, its text's bounds, the fit and its smallest scale. */
  const count = (node, key) => find(node, (n) => hasClass(n, 'row-label') && n.text.trim() === key).length;
  // In Placement, with the pins drawn: the size's text bounds and the fit's smallest scale stand in the row, under its line.
  const areas = draw({ pinned: [], removed: PIN_IDS });
  for (const [pin, control, part] of [['size', 'lbl.scale', 'lbl.scaleMin'], ['fit', 'lbl.fit', 'lbl.fitMin']]) {
    const row = find(areas, (n) => n.attrs['data-pin'] === pin)[0];
    assert.ok(row, `the ${pin} row is drawn`);
    const line = find(row, (n) => hasClass(n, 'pin-line'))[0];
    assert.ok(line, `the ${pin} row draws its pin`);
    assert.equal(count(line, control), 1, `the ${pin} row's line holds its control`);
    assert.equal(count(line, part), 0, `what belongs to ${pin} stands under the line, not in it`);
    assert.equal(count(row, part), 1, `what belongs to ${pin} stands in its row`);
  }
  // In Pinned: the pinned size brings its bounds and the pinned fit its smallest scale, each in its own row as in Placement.
  const pinned = find(draw({ pinned: ['size', 'fit'], removed: [] }), (n) => hasClass(n, 'emenu-pinned'))[0];
  assert.ok(pinned, 'Pinned is drawn');
  for (const key of ['lbl.scale', 'lbl.scaleMin', 'lbl.scaleMax', 'lbl.fit', 'lbl.fitMin']) assert.equal(count(pinned, key), 1, `${key} stands in Pinned`);
  for (const [pin, part] of [['size', 'lbl.scaleMin'], ['fit', 'lbl.fitMin']]) {
    const row = find(pinned, (x) => x.attrs['data-pin'] === pin)[0];
    assert.equal(count(row, part), 1, `what belongs to ${pin} stands in its row in Pinned`);
  }
  setQuickChoice('text', NO_CHOICE);
});


test('the text bounds of «Size» stand behind «+ 2 more» until one is set, and are not offered while the size is the block\'s own 100 %', () => {
  setQuickChoice('text', { pinned: [], removed: PIN_IDS });
  const draw = (extra) => render(ElementMenu, { props: { query: '' }, context: new Map([['urd-editor', handleFor(block('text', {}, extra))]]) }).body;
  const rest = draw({});
  assert.ok(!rest.includes('ui.moreRows') && !rest.includes('lbl.scaleMin'), 'nothing at 100 %');
  const sized = draw({ size: 1.3 });
  assert.ok(sized.includes('ui.moreRows') && !sized.includes('lbl.scaleMin'), 'folded behind the count once the size is another');
  const bound = draw({ size: 1.3, sizeMax: 24 });
  assert.ok(!bound.includes('ui.moreRows') && bound.includes('lbl.scaleMin') && bound.includes('lbl.scaleMax'), 'shown while one holds a value of its own');
  setQuickChoice('text', NO_CHOICE);
});

/**
 * The rows that stand as plain rows by rule, with no way back, by the block type (or any, `*`) and the key of their words or of their tooltip: the frame's numbers and sizes, a block's kind, the content a block shows, a picker of what the rows below it edit, and a swatch grid whose swatches clear themselves.
 */
const PLAIN_ROWS = {
  '* tip.frame.x': 'the frame', '* tip.frame.y': 'the frame', '* tip.frame.w': 'the frame', '* tip.frame.h': 'the frame', '* tip.frameZ': 'the frame', '* tip.frame.rot': 'the frame',
  'gallery lbl.ribbonHeight': 'the band\'s height is its frame\'s',
  'shape lbl.length': 'a line\'s length is its frame\'s width',
  'shape lbl.size': 'a shape\'s size is its frame',
  'calendar lbl.view': 'the calendar\'s kind',
  'calendar tip.calendar.useSource': 'the site\'s calendars this block shows, the content it shows',
  'calendar tip.calendar.slot': 'the colour slots, each swatch clearing back to the design\'s colour',
  'collection blocks.collection': 'the content the block shows',
  'product blocks.collection': 'the content the block shows',
};

test('every control in a block\'s menu stands in a setting row, but for a list and the rows plain by rule', () => {
  const wordsOf = (n) => `${n.text} ${n.children.map(wordsOf).join(' ')}`.replace(/\s+/g, ' ').trim();
  const kindOf = (n) => {
    if (n.tag === 'input' && n.attrs.type === 'checkbox') return 'switch';
    if (hasClass(n, 'choice-seg') || hasClass(n, 'tabs')) return 'segment';
    if (hasClass(n, 'dd')) return 'dropdown';
    if (n.tag === 'input' && n.attrs.type === 'range') return 'slider';
    if (hasClass(n, 'step-field')) return 'stepper';
    if (hasClass(n, 'cp')) return 'colour';
    if (hasClass(n, 'row-picture') || hasClass(n, 'look-choice')) return 'picker';
    if (n.tag === 'button' && n.attrs['aria-pressed'] !== undefined) return 'toggle';
    if (n.attrs.role === 'switch') return 'switch';
    return null;
  };
  const loose = new Set();
  // A list's rows are what the owner writes and orders, so the walk leaves a list alone.
  const walk = (n, inside, row, type) => {
    if (n.attrs.role === 'list') return;
    // The areas' own tabs choose what is shown, and set nothing.
    if (hasClass(n, 'emenu-tabs')) return;
    // A capability of one switch is its setting row (AddedGroup.svelte).
    const here = inside || hasClass(n, 'setting') || Boolean(capability(n.attrs['data-cap'])?.single);
    const rowHere = hasClass(n, 'row') || hasClass(n, 'row-slider') ? n : row;
    const kind = kindOf(n);
    if (!kind) {
      for (const c of n.children) walk(c, here, rowHere, type);
      return;
    }
    if (here) return;
    const named = rowHere ?? n;
    const keys = [wordsOf(named).split(' ')[0], (named.attrs['data-tip'] ?? find(named, (x) => x.attrs['data-tip'] !== undefined)[0]?.attrs['data-tip'] ?? '').split(/\s/)[0]];
    if (!keys.some((key) => PLAIN_ROWS[`* ${key}`] || PLAIN_ROWS[`${type} ${key}`])) loose.add(`${type}: ${kind} «${wordsOf(named).slice(0, 60)}»`);
  };
  for (const type of KIT_TYPES) {
    for (const props of BLOCKS[type]) {
      for (const extra of PLACEMENTS) {
        setQuickChoice(type, { pinned: [], removed: PIN_IDS });
        const context = new Map([['urd-editor', handleFor(block(type, props, extra))]]);
        walk(parseHtml(render(ElementMenu, { props: { query: '' }, context }).body), false, null, type);
      }
    }
    setQuickChoice(type, NO_CHOICE);
  }
  assert.deepEqual([...loose].sort(), [], 'controls outside a setting row');
});

test('a plugin block\'s and the map\'s fields go back to what the block starts with', () => {
  const resets = (type, props) => {
    setQuickChoice(type, { pinned: [], removed: PIN_IDS });
    const { areas } = menuOf(type, props);
    setQuickChoice(type, NO_CHOICE);
    return areas.flatMap((a) => find(a, (n) => hasClass(n, 'setting') && n.attrs['data-own'] !== undefined))
      .map((n) => n.attrs['data-setting'] ?? (find(n, (x) => hasClass(x, 'row-label') || hasClass(x, 'row-switch'))[0] ? wordsOf(n).split(' ')[0] : ''))
      .filter((w) => ['N', 'On', 'S', 'zoom', 'lbl.mapZoom'].includes(w)).sort();
  };
  const wordsOf = (n) => `${n.text} ${n.children.map(wordsOf).join(' ')}`.replace(/\s+/g, ' ').trim();
  assert.deepEqual(resets('plugin-thing', { n: 2, on: false, sel: 'a' }), [], 'a plugin block at its defaults');
  assert.deepEqual(resets('plugin-thing', { n: 3, on: true, sel: 'a' }), ['N', 'On'], 'a plugin block with a number and a switch of its own');
  assert.deepEqual(resets('plugin-thing', { n: 2, on: false, sel: 'b' }), ['S'], 'a plugin block with a choice of its own');
  assert.deepEqual(resets('plugin-variant', { n: 4 }), [], 'a field its variants start differently has no standard');
  assert.deepEqual(resets('map', { location: 'Oslo', zoom: 15 }), [], 'a map at its zoom');
  assert.deepEqual(resets('map', { location: 'Oslo', zoom: 12 }).length, 1, 'a map with a zoom of its own');
});

test('a switch is its own way back: its row draws no reset, and still says it holds its own value', () => {
  setQuickChoice('plugin-thing', { pinned: [], removed: PIN_IDS });
  const { areas } = menuOf('plugin-thing', { n: 3, on: true, sel: 'a' }, true);
  setQuickChoice('plugin-thing', NO_CHOICE);
  const rows = areas.flatMap((a) => find(a, (n) => hasClass(n, 'setting') && n.attrs['data-own'] !== undefined));
  const switched = rows.filter((n) => find(n, (x) => hasClass(x, 'row-switch')).length);
  const others = rows.filter((n) => !find(n, (x) => hasClass(x, 'row-switch')).length);
  assert.ok(switched.length && others.length, 'the block holds a switch and a number of its own');
  for (const row of switched) assert.ok(!wayBackIn(row), 'a switch\'s row draws no reset');
  for (const row of others) assert.ok(wayBackIn(row), 'another row draws its reset');
});

test('a capability\'s card stands while the block uses it or took it, in the search\'s copy and in its tool\'s panel, and nowhere else', () => {
  const draw = (props, extra = {}, menuProps = {}) => {
    setQuickChoice('text', { pinned: [], removed: PIN_IDS });
    const context = new Map([['urd-editor', handleFor(block('text', props, extra))]]);
    const tree = parseHtml(render(ElementMenu, { props: { query: '', ...menuProps }, context }).body);
    setQuickChoice('text', NO_CHOICE);
    const card = (id) => find(tree, (n) => n.attrs['data-cap'] === id)[0] ?? null;
    return { card, takes: (id) => Boolean(card(id) && find(card(id), (n) => hasClass(n, 'danger')).length) };
  };
  // Folded cards: the card's name folds it to one line saying its value, kept for the session; the search's copy never folds.
  menuState.capAddPref = 'folded';
  try {
    const motion = { animation: { type: 'fade-in', props: { duration: 600 } } };
    const openCard = draw({}, motion).card('motion');
    assert.equal(find(openCard, (n) => hasClass(n, 'fold'))[0].attrs['aria-expanded'], 'true', 'a group stands open until it is folded');
    assert.ok(find(openCard, (n) => hasClass(n, 'rows')).length, 'with its settings');
    folds.set('cap-folded', 'motion', true);
    const foldedCard = draw({}, motion).card('motion');
    assert.equal(find(foldedCard, (n) => hasClass(n, 'fold'))[0].attrs['aria-expanded'], 'false');
    assert.equal(find(foldedCard, (n) => hasClass(n, 'rows')).length, 0, 'folded to its line');
    assert.equal(find(foldedCard, (n) => hasClass(n, 'value'))[0]?.text.trim(), 'Fade', 'saying its value, the entrance by its name');
    const searched = draw({}, motion, { query: 'motion' }).card('motion');
    assert.equal(find(searched, (n) => hasClass(n, 'fold')).length, 0, 'the search\'s copy never folds');
  } finally {
    folds.set('cap-folded', 'motion', false);
    menuState.capAddPref = 'head';
  }
  // A card added from the add list, and one a tool of the bar opens, stands open where the cards fold.
  assert.match(readFileSync(new URL('../editor/src/menu/CapabilityAdd.svelte', import.meta.url), 'utf8'), /folds\.set\('cap-folded', cap\.id, false\);\s*keepCapability\(taken\.blockId, cap\.id, \{ fresh: true \}\);/);
  assert.match(readFileSync(new URL('../editor/src/state/page.svelte.js', import.meta.url), 'utf8'), /if \(capability\(id\)\) folds\.set\('cap-folded', id, false\);/);
  // Not used and not taken: no card, no room.
  const bare = draw({});
  for (const id of ['motion', 'text-box', 'sticky', 'link-target', 'phone']) assert.equal(bare.card(id), null, `${id}: no card on a block that does not use it`);
  // In use: its card, with the way back.
  const used = draw({ box: true }, { animation: { type: 'fade-in', props: { duration: 600 } }, sticky: { offset: 16, until: null }, anchor: 'priser', hideMobile: true });
  for (const id of ['motion', 'text-box', 'sticky', 'link-target']) assert.ok(used.takes(id), `${id}: a group with its bin while in use`);
  assert.ok(used.card('phone') && !used.takes('phone'), 'a group of one switch is taken back by the switch, so it has no bin');
  // Taken this session but holding nothing yet: its card stays.
  keepCapability('b1', 'motion');
  assert.ok(draw({}).takes('motion'), 'a capability taken this session stands before it holds a value');
  dropCapability('b1', 'motion');
  // The search's copy draws every capability, so its settings are found where they stand, with no way back on one the block has not taken.
  const found = draw({}, {}, { query: 'motion' });
  assert.ok(found.card('motion') && !found.takes('motion'), 'the search finds the motion\'s settings in a block without motion');
  // A tool's small panel opens its capability whether the block uses it or not, and no other.
  const panel = draw({}, {}, { only: 'fold:motion' });
  assert.ok(panel.card('motion'), 'the bar\'s Motion opens the motion\'s card');
  assert.equal(panel.card('phone'), null, 'a small panel draws no other capability');
});

test('one way to add a capability is drawn at a time: the head\'s «+», chips at an area\'s foot, or an area\'s add button, each with the area\'s own', () => {
  const draw = (props = {}) => {
    const context = new Map([['urd-editor', handleFor(block('text', {}))]]);
    return parseHtml(render(CapabilityAdd, { context, props }).body);
  };
  const named = (tree, cls) => find(tree, (n) => hasClass(n, cls));
  const offeredIn = (tree) => find(tree, (n) => n.attrs?.['data-cap-add']).map((n) => n.attrs['data-cap-add']);
  try {
    // The head: its «+» and no area's.
    assert.equal(named(draw(), 'cap-add-head').length, 1);
    assert.equal(named(draw({ form: 'chips', area: 'style' }), 'cap-chips').length, 0, 'no chips while the head is chosen');
    // Chips: the area's own capabilities named at its foot, each added at a press, its line in its tooltip; the head draws none.
    menuState.capAddPref = 'chips';
    assert.equal(named(draw(), 'cap-add-head').length, 0, 'no «+» in the head while the chips are chosen');
    const style = draw({ form: 'chips', area: 'style' });
    assert.deepEqual(offeredIn(style), ['motion'], 'the text\'s Design takes motion; its box stands in Pinned, which holds it');
    assert.ok(find(style, (n) => n.attrs?.['data-cap-add']).every((chip) => chip.attrs['data-tip']), 'each chip says what it does');
    assert.ok(!offeredIn(draw({ form: 'chips', area: 'placement' })).includes('motion'), 'an area offers only its own');
    // The add button: one per area that names the area, and opens its list; no tooltip, since it opens on hover.
    menuState.capAddPref = 'button';
    const button = named(draw({ form: 'button', area: 'placement' }), 'cap-add-line').flatMap((line) => named(line, 'btn'));
    assert.equal(button.length, 1);
    assert.equal(button[0].attrs['data-tip'], undefined, 'a button that opens on hover has no tooltip');
    assert.equal(named(draw({ form: 'chips', area: 'placement' }), 'cap-chips').length, 0);
    // Folded cards: the area's capabilities as a quiet column of names at its foot.
    menuState.capAddPref = 'folded';
    assert.deepEqual(offeredIn(draw({ form: 'folded', area: 'style' })), ['motion']);
    assert.ok(named(draw({ form: 'folded', area: 'style' }), 'cap-names').flatMap((names) => named(names, 'text-link')).every((n) => n.attrs['data-tip']), 'each name says what it does');
    assert.equal(named(draw({ form: 'folded', area: 'style' }), 'text-link').length, 1, 'in quiet words, and no button\'s look');
    // A column in the catalogue's order, where a capability added from it stands as its card in its name's place.
    const names = offeredIn(draw({ form: 'folded', area: 'placement' }));
    assert.ok(names.length >= 3, 'the text\'s Placement offers several');
    const picked = names[1];
    keepCapability('b1', picked);
    try {
      const context = new Map([['urd-editor', handleFor(block('text', {}))]]);
      const tree = parseHtml(render(CapabilityAdd, { context, props: { form: 'folded', area: 'placement', cards: new Map([[picked, { group: null, children: undefined }]]) } }).body);
      const column = named(tree, 'cap-names')[0];
      const order = column.children.filter((n) => n.tag !== '#text').map((n) => n.attrs['data-cap-add'] ?? find(n, (x) => x.attrs?.['data-cap'])[0]?.attrs['data-cap']);
      assert.deepEqual(order, names, 'the card stands where its name stood');
      assert.ok(!offeredIn(tree).includes(picked), 'and its name is gone');
    } finally {
      dropCapability('b1', picked);
    }
    assert.match(readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8'), /\.cap-names \{\s*display: grid;/, 'the names stand under each other');
    // Icons in the headings: every capability of the area as its drawing, added at a press while unused, lit and leading to its card while used.
    menuState.capAddPref = 'icons';
    const icons = named(draw({ form: 'icons', area: 'placement' }), 'btn-icon');
    assert.ok(icons.length >= 3 && icons.every((n) => n.attrs['aria-pressed'] === 'false' && n.attrs['data-cap-add'] && n.attrs['aria-label']), 'unused: each added at a press, each named');
    const usedContext = new Map([['urd-editor', handleFor(block('text', {}, { anchor: 'priser' }))]]);
    const lit = find(parseHtml(render(CapabilityAdd, { context: usedContext, props: { form: 'icons', area: 'placement' } }).body), (n) => hasClass(n, 'btn-icon') && n.attrs['aria-pressed'] === 'true');
    assert.equal(lit.length, 1, 'the link name in use stands lit');
    assert.equal(lit[0].attrs['data-cap-add'], undefined, 'and is not offered again');
  } finally {
    menuState.capAddPref = 'head';
  }
  // A list near the window's foot opens upward where there is more room above, so it never runs past the window.
  const add = readFileSync(new URL('../editor/src/menu/CapabilityAdd.svelte', import.meta.url), 'utf8');
  assert.match(add, /const up = wanted > below && above > below;/);
  assert.match(add, /if \(form === 'button'\) node\.style\.width = `\$\{r\.width\}px`;/, 'an area\'s list as wide as its area');
  assert.match(add, /node\.style\.maxHeight = `min\(calc\(64vh \/ var\(--urd-zoom-here\)\), 30rem, \$\{room\}px\)`;\s*node\.style\.top = `\$\{up \? r\.top - 4 - node\.offsetHeight : r\.bottom \+ 4\}px`;/, 'never taller than its style allows, and above its opener by its real height');
  assert.match(add, /window\.addEventListener\('scroll', away, true\);/, 'placed again as the menu under it scrolls');
  const element = readFileSync(new URL('../editor/src/menu/ElementMenu.svelte', import.meta.url), 'utf8');
  // The heading holds the drawings, so an area holding nothing else still stands, in the tabbed menu too.
  const css = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8');
  assert.match(css, /\.emenu-tabbed \.emenu-head:not\(:has\(\.cap-icons\)\)/);
  assert.match(editorSource('menu/AreaTabs.svelte'), /:scope > \.emenu-head \.cap-icons'\);/, 'and its tab stays');
  // The element menu's own areas end with the way to add; the small panels, the search's copy and a section's menu never draw it.
  assert.equal((element.match(/<MenuArea [^>]*\badds>/g) ?? []).length, 3);
  assert.doesNotMatch(readFileSync(new URL('../editor/src/section/SectionMenu.svelte', import.meta.url), 'utf8'), /<MenuArea[^>]*\badds\b/);
});

test('the menu\'s head offers what the block can take, and nothing when the block can take nothing more', () => {
  const offers = (type, props, extra = {}) => {
    const context = new Map([['urd-editor', handleFor(block(type, props, extra))]]);
    return parseHtml(render(CapabilityAdd, { context }).body);
  };
  const plus = find(offers('text', {}), (n) => hasClass(n, 'cap-add-head'));
  assert.equal(plus.length, 1, 'a new text block can take capabilities');
  // The «+» opens its list under a resting mouse, so it has its name and no tooltip, its empty title keeping the floating menu head's from reaching it; a touch is no hover.
  assert.equal(plus[0].attrs['data-tip'], '', 'a menu that opens on hover shows no tooltip, nor its head\'s');
  assert.ok(plus[0].attrs['aria-label'], 'the «+» is named for a screen reader');
  const add = readFileSync(new URL('../editor/src/menu/CapabilityAdd.svelte', import.meta.url), 'utf8');
  for (const fn of ['hoverIn', 'hoverOut']) assert.match(add, new RegExp(`function ${fn}\\(event\\) \\{\\s*if \\(event\\.pointerType !== 'mouse'\\) return;`), fn);
  const full = offers('text', { box: true }, { animation: { type: 'fade-in', props: {} }, sticky: { offset: 16, until: null }, anchor: 'priser', decor: true, hideMobile: true, hideDesktop: true });
  assert.equal(find(full, (n) => hasClass(n, 'cap-add-head')).length, 0, 'a block that uses every capability is offered none');
});

test('a fold opens once for what asked, and stays as the owner leaves it', () => {
  folds.openOnce('probe', 'fold', 'all');
  assert.equal(folds.isOpen('probe', 'fold'), true, 'opened on its first showing');
  folds.set('probe', 'fold', false);
  folds.openOnce('probe', 'fold', 'all');
  assert.equal(folds.isOpen('probe', 'fold'), false, 'closed by the owner, it stays closed when drawn again');
  // The folds are kept for the tab's life, so a reload opens the same folds.
  assert.match(readFileSync(new URL('../editor/src/lib/folds.svelte.js', import.meta.url), 'utf8'), /sessionStorage\.setItem\(KEY, JSON\.stringify\(\{ open: \[\.\.\.open\], seen: \[\.\.\.seen\] \}\)\)/);
});

const editorSource = (path) => readFileSync(new URL(`../editor/src/${path}`, import.meta.url), 'utf8');

/** A function of a component's script as its own text, from its line to the closing brace at its indent. */
function scriptFunction(source, name) {
  const start = source.search(new RegExp(`\\n {2}(?:async )?function ${name}\\(`)) + 1;
  assert.ok(start > 0, `${name} is found`);
  return source.slice(start, source.indexOf('\n  }\n', start) + 4);
}

test('a small panel stands as wide as the menu places it until it is measured, and the card as wide as its number', () => {
  const css = editorSource('app.css');
  const small = css.match(/\n\s*\.block-menu\.small \{\s*--menu-w: min\(var\(--menu-fit-w, (\d+)px\), /);
  assert.ok(small, 'the small panel\'s width falls back to a number until it is measured');
  assert.equal(Number(small[1]), MENU_SMALL_W);
  const card = css.match(/\n\s*\.block-menu \{\s*--menu-w: min\((\d+)px, /);
  assert.ok(card, 'the card\'s width');
  assert.equal(Number(card[1]), MENU_CARD_W);
  // The menu is placed by the same numbers.
  const page = editorSource('state/page.svelte.js');
  assert.match(page, /small \? \(smallMenuSize\?\.w \?\? MENU_SMALL_W\) : MENU_CARD_W\)/);
});

test('a place found after the selection moved to another block is kept on its own block, never written to the one selected now', async () => {
  const fields = editorSource('menu/families/Fields.svelte');
  const { readPlace } = await import('../editor/src/menu/place.js');
  let selected = { sectionId: 's1', blockId: 'b1', type: 'map', props: {} };
  // The selection as the family reads it: whatever block is selected at the moment it is read.
  const selection = new Proxy({}, { get: (_, key) => selected[key] });
  const written = [];
  const ed = { mutateBlockAt: (section, block, _, change) => { const b = { props: {} }; change(b); written.push([section, block, b.props]); return true; } };
  const drafts = { 'b1:place': 'Trondheim torg' };
  let answer = null;
  const geocode = () => new Promise((resolve) => { answer = resolve; });
  const searchPlace = new Function('selectedBlock', 'ed', 'readPlace', 'placeAsked', 'placeDrafts', 'placeStatus', 'placeBusy', 'fetch', 'ta', 'taApiError', `${scriptFunction(fields, 'searchPlace')}\nreturn searchPlace;`)(
    selection, ed, readPlace, {}, drafts, {}, false, geocode, (key) => key, () => null);
  let run = searchPlace({ key: 'place' });
  answer(Response.json({ lat: 63.43, lon: 10.39 }));
  await run;
  const found = [['s1', 'b1', { place: 'Trondheim torg', lat: 63.43, lon: 10.39 }]];
  assert.deepEqual(written, found, 'a reply for the block still selected is written to it');
  written.length = 0;
  drafts['b1:place'] = 'Trondheim torg';
  run = searchPlace({ key: 'place' });
  selected = { sectionId: 's2', blockId: 'b2', type: 'map', props: { place: 'Bergen' } };
  answer(Response.json({ lat: 63.43, lon: 10.39 }));
  await run;
  assert.deepEqual(written, found, 'the place stands on the block it was typed for');
});

test('a place typed and left is looked up once, a slow reply never takes over from a later one, and the words stand while their page is closed', async () => {
  const fields = editorSource('menu/families/Fields.svelte');
  assert.match(fields, /onblur=\{\(\) => leavePlace\(f\)\}/);
  const { readPlace } = await import('../editor/src/menu/place.js');
  const block = { sectionId: 's1', blockId: 'b1', type: 'map', props: {} };
  const [asked, drafts, status, replies] = [{}, {}, {}, []];
  let onPage = true;
  const ed = { mutateBlockAt: (section, id, _, change) => { if (onPage) change(block); return onPage; } };
  const geocode = (url) => new Promise((resolve) => { replies.push([new URL(url, 'https://x.no').searchParams.get('q'), (lat) => resolve(Response.json({ lat, lon: 10 }))]); });
  const leave = new Function('selectedBlock', 'ed', 'readPlace', 'placeAsked', 'placeDrafts', 'placeStatus', 'placeBusy', 'fetch', 'ta', 'taApiError',
    `${scriptFunction(fields, 'searchPlace')}\n${scriptFunction(fields, 'leavePlace')}\nreturn leavePlace;`)(block, ed, readPlace, asked, drafts, status, false, geocode, (key) => key, () => null);
  const type = (words) => { drafts['b1:place'] = words; leave({ key: 'place' }); };
  const settled = () => new Promise((done) => { setTimeout(done, 5); });
  type('Oslo');
  leave({ key: 'place' });
  assert.deepEqual(replies.map(([q]) => q), ['Oslo'], 'the same words are asked about once');
  type('59.1, 10.2');
  replies[0][1](59.9);
  await settled();
  assert.deepEqual(block.props, { place: '59.1, 10.2', lat: 59.1, lon: 10.2 }, 'the point typed after them stands');
  type('Oslo');
  type('Bergen');
  replies[2][1](60.4);
  await settled();
  replies[1][1](59.9);
  await settled();
  assert.deepEqual(block.props, { place: 'Bergen', lat: 60.4, lon: 10 });
  // After an undo the same words are asked about again.
  block.props = {};
  type('Bergen');
  assert.equal(replies.length, 4);
  onPage = false;
  replies[3][1](60.4);
  await settled();
  assert.deepEqual([block.props, drafts['b1:place']], [{}, 'Bergen'], 'the block is on a page that is closed');
});

test('the fold\'s watch on its rows never watches an attribute its own pass sets, so the pass never calls itself', () => {
  const fold = editorSource('lib/kit/Fold.svelte');
  const names = Object.fromEntries([...fold.matchAll(/const (\w+) = '([\w-]+)';/g)].map((m) => [m[1], m[2]]));
  const attribute = (arg) => (arg.startsWith("'") ? arg.slice(1, -1) : names[arg]);
  const set = [
    ...[...fold.matchAll(/\.(?:toggleAttribute|setAttribute|removeAttribute)\(([\w]+|'[\w-]+')/g)].map((m) => attribute(m[1])),
    ...[...fold.matchAll(/\.dataset\.(\w+) =(?!=)/g)].map((m) => `data-${m[1].replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`),
  ];
  assert.ok(set.length > 0 && set.every(Boolean), `the attributes the pass sets are read: ${set.join(', ')}`);
  const watches = [...fold.matchAll(/new MutationObserver\((\w+)\);\s*\w+\.observe\(\w+, (\{[^}]*\})\);/g)];
  assert.ok(watches.length > 0, 'the fold watches its rows');
  assert.equal(watches.length, (fold.match(/new MutationObserver\(/g) ?? []).length, 'every watch is read');
  for (const [, pass, options] of watches) {
    if (!/\battributes: true\b/.test(options)) continue;
    const filter = options.match(/attributeFilter: \[([^\]]*)\]/);
    assert.ok(filter, `${pass}: a watch on attributes names the ones it watches`);
    const watched = filter[1].split(',').map((entry) => entry.trim()).filter(Boolean).map(attribute);
    assert.ok(watched.length > 0 && watched.every(Boolean), `${pass}: every watched name is read`);
    assert.deepEqual(watched.filter((name) => set.includes(name)), [], `${pass} watches none it sets`);
  }
});

test('a setting\'s way back is an undo step of its own wherever it is pressed, never joined to the change before it', () => {
  const setting = editorSource('lib/kit/Setting.svelte');
  assert.match(setting, /const goBack = \(\) => \(reset \? reset\(\) : group\.resetKey\(key\)\);/, 'the way back is one function');
  const uses = [...setting.matchAll(/[^\n]*\bgoBack\b[^\n]*/g)].map((m) => m[0].trim()).filter((line) => !line.startsWith('const goBack ='));
  assert.ok(uses.length >= 2, 'the one step the rows and the fold ask for, and the small window\'s head');
  for (const line of uses) {
    // Run as a step of its own, or offered to the small window's head, which runs it so.
    const rest = line.replaceAll('historyState.asOwnStep(goBack)', '').replace('head.offer(headOwner, own ? goBack : null)', '');
    assert.doesNotMatch(rest, /\bgoBack\b/, line);
  }
  const floating = editorSource('menu/FloatingMenu.svelte');
  assert.match(floating, /onclick=\{\(\) => historyState\.asOwnStep\(headReset\)\}/);
  const rest = floating.replace(/const headReset = \$derived\([^\n]*\);/, '').replaceAll('historyState.asOwnStep(headReset)', '').replaceAll('{#if headReset}', '');
  assert.doesNotMatch(rest, /\bheadReset\b/, 'the head runs the way it is offered only as a step of its own');
});
