/**
 * The panels rendered in node (0.7.26.3 and 0.7.26.4): the twelve panels
 * under editor/src/panels/ and the background editor under editor/src/section/
 * are compiled for the server through tests/_svelte-loader.mjs and drawn with
 * the template's own site.json and a stand-in for the editor handle, so a
 * name a split left behind fails here instead of in the browser. No DOM:
 * effects and event handlers do not run.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { readFileSync } from 'node:fs';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window = globalThis;
globalThis.innerWidth = 1600;
globalThis.innerHeight = 900;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

const { render } = await import('svelte/server');
const { liftSiteFile } = await import('$engine/migrate.js');
const { contrastRatio } = await import('$engine/theme.js');
const NAMES = ['Pages', 'Nav', 'Site', 'Theme', 'Footer', 'Blocks', 'Properties', 'Collections', 'Plugins', 'Access', 'History', 'Update'];
const panels = Object.fromEntries(await Promise.all(NAMES.map(async (name) => [name, (await import(`../editor/src/panels/${name}Panel.svelte`)).default])));
const { default: BackgroundEditor } = await import('../editor/src/section/BackgroundEditor.svelte');
const { default: Dropdown } = await import('../editor/src/lib/kit/Dropdown.svelte');
const layerDefs = Object.fromEntries(await Promise.all([
  ['color', 'colorLayer'], ['gradient', 'gradientLayer'], ['glow', 'glowLayer'], ['image', 'imageLayer'],
  ['slideshow', 'slideshowLayer'], ['video', 'videoLayer'], ['pattern', 'patternLayer'], ['grain', 'grainLayer'],
].map(async ([type, name]) => [type, (await import(`$engine/backgrounds/${type}.js`))[name]])));

const site = liftSiteFile(JSON.parse(readFileSync(new URL('../template/content/site.json', import.meta.url), 'utf8')));
const noop = () => {};
const BG_TYPES = Object.entries(layerDefs);
const BG_DEFS = layerDefs;
/** One layer of each type, at the type's own defaults. */
const allLayers = () => BG_TYPES.map(([type, def]) => ({ type, version: def.version, props: def.defaults() }));

const textBlock = { sectionId: 'sec-1', blockId: 'b1', type: 'text', decor: false, hideMobile: false, props: { align: 'center' }, frame: { x: 10, y: 20, w: 40, h: 120, z: 1, rot: 0 }, animation: null, hover: null, sticky: null, height: null };

/** The handle as the panels see it: the template's site as the draft, one page open, nothing in flight. */
function handleFor(panel, siteDraft, extra = {}) {
  const calendars = siteDraft.site?.calendars ?? [];
  return {
    activePanel: panel,
    site: siteDraft,
    siteDraft,
    shopBlocksOn: () => true,
    grid: { size: 16, snap: true },
    pageId: siteDraft.pages[0]?.id ?? 'hjem',
    bridge: null,
    auth: { allowed: true, login: 'owner' },
    viewMode: 'desktop',
    iframeEl: null,
    sections: [{ id: 'sec-1', blocks: [] }],
    // Pages
    pageSettingsFor: null, pageSettingsForm: 'dialog', pageMetas: {},
    // Site
    TITLE_FORMAT_OPTIONS: [['page-site', 'Page - Site'], ['site-page', 'Site - Page'], ['page', 'Page']], setTitleFormat: noop,
    NAV_HIDE_MODE_OPTIONS: [['hidden', 'Hidden'], ['hover', 'Hover'], ['ghost', 'Ghost'], ['tab', 'Tab']],
    templateIds: [],
    templateStores: {},
    newPageTitle: '',
    newPageTemplate: null,
    // Site
    openSiteCalendar: calendars[0]?.id ?? null,
    siteCalendarsOpen: true,
    siteZoneBad: false,
    bindsFrom: 1637,
    layoutWidth: siteDraft.layout?.contentWidth ?? 1440,
    layoutGutter: siteDraft.layout?.gutter ?? 6,
    previewPalette: siteDraft.theme?.tokens?.color ?? {},
    // The backgrounds
    navBgCtx: { mutate: noop, keyPrefix: 'navbg', keyId: 'nav' },
    footerBgCtx: { mutate: noop, keyPrefix: 'footerbg', keyId: 'footer' },
    sectionBgCtx: { mutate: noop, keyPrefix: 'bg', keyId: 'sec-1' },
    sectionReadable: { phone: true, desktop: true },
    sectionPhoneRoom: { top: null, bottom: null },
    setSectionReadable: noop,
    BG_TYPES,
    BG_DEFS,
    secBox: { w: 1200, h: 600 },
    sectionBg: [],
    // The section
    selectedBlock: null,
    activeSectionId: 'sec-1',
    sectionGrid: null,
    sectionMinHeight: '',
    sectionMaxWidth: '',
    setSectionWidth: () => {},
    sectionAnim: null,
    sectionHover: null,
    sectionTheme: '',
    sectionDivider: {},
    BLOCK_LABELS: { text: 'Text' },
    ENTRANCE_OPTIONS: [['', 'None'], ['fade-in', 'Fade']],
    HOVER_OPTIONS: [['', 'None'], ['lift', 'Lift']],
    isEntrance: (a) => a?.type === 'fade-in',
    animObj: (type) => ({ type, version: 1, props: { duration: 300, delay: 0 } }),
    normalizeAnim: noop,
    // Blocks
    pluginBlocks: [{ type: 'plugin-thing', label: 'Thing', fields: [] }],
    designPicker: null,
    // Collections
    collectionIds: ['news', 'shop'],
    collectionsView: { news: { name: 'News', kind: 'posts', entries: [] }, shop: { name: 'Shop', kind: 'products', entries: [] } },
    collectionStores: {},
    activeCollection: null,
    newCollectionName: '',
    newCollectionKind: 'news',
    // Plugins
    pluginsView: { enabled: ['lang-sv'], disabled: [] },
    pluginInfo: { 'lang-sv': { manifest: { name: 'Svenska', version: '1.0.0', languages: ['sv'] }, errors: [] } },
    pluginEngine: '0.7.4',
    pluginsFound: ['found-one'],
    pluginDiscovery: 'done',
    liveCsp: null,
    knownPlugins: () => ['lang-sv'],
    // Access
    access: { logins: [{ login: 'owner', last: '2026-10-14T10:00:00Z', standing: 'writes' }], kept: 15, whole: true, repo: 'owner/site', owner: { login: 'owner', kind: 'person' } },
    accessError: null, accessLocal: false, retryAccess: noop,
    // History and the updater
    historyList: [{ sha: 'abc1234', message: 'Publish', date: '2026-10-14T10:00:00Z', author: 'owner' }],
    historyError: '',
    baseSha: 'abc1234',
    revertedSinceLoad: false,
    updateInfo: null,
    updateError: '',
    updateBusy: false,
    updateSkip: new Set(),
    // Functions
    themeSwatches: () => Object.entries(siteDraft.theme?.tokens?.color ?? {}),
    themeHex: (v, pal) => (v && pal && pal[v] ? pal[v] : v),
    readableOn: (bg) => ((contrastRatio(bg, '#ffffff') ?? 22) >= (contrastRatio(bg, '#000000') ?? 0) ? '#ffffff' : '#000000'),
    siteCalendars: () => calendars,
    siteLinks: () => site.site.links ?? [],
    addSiteLink: noop, removeSiteLink: noop, moveSiteLink: noop, setSiteLink: noop, focusSiteLink: null,
    siteCalendarById: (id) => calendars.find((c) => c.id === id) ?? null,
    siteLangOptions: () => [['nb', 'Norsk bokmål'], ['en-GB', 'English']],
    siteLangValue: () => siteDraft.site?.lang ?? 'nb',
    blockLabel: (t) => t,
    blockEntranceOptions: () => [['', 'None'], ['fade-in', 'Fade']],
    blockHoverOptions: () => [['', 'None'], ['lift', 'Lift']],
    buttonTargets: () => [['hjem', 'Hjem'], ['__href', 'Link']],
    designWidth: () => 1440,
    shapePx: (p) => Math.round(p * 14.4),
    canStretch: () => true,
    newSeed: () => 1,
    plainTitle: (s) => String(s ?? ''),
    imageErrorText: () => '',
    addPage: noop, deletePage: noop, renamePage: noop, savePageAsTemplate: noop, selectPage: noop, handleDeleteTemplate: noop,
    setPageNoindex: noop, setPageSlug: noop,
    pageFieldValue: (entry, field) => (field === 'title' ? entry.title : entry.path.slice(1)), pageFieldError: () => null,
    typePageField: noop, commitPageField: noop, dropTypedPageFields: noop, showPageFields: noop,
    redirectRules: [], openRedirects: noop, mutateRedirects: noop, setPageHidden: noop, publishedPathOf: () => null,
    keepsOldAddress: () => false, setKeepOldAddress: noop, hiddenTargetOf: () => null, setHiddenTarget: noop,
    siteMutate: noop, footerMutate: noop, mutateSection: noop, addSiteCalendar: noop, setGrid: noop, setStatus: noop,
    compressOrTrim: noop, svgAutoTrim: noop, compressMany: noop, reportUpload: noop, readVideoFile: noop,
    setSectionGrid: noop, setSectionHeight: noop, toggleSectionGrid: noop,
    buildBlock: () => ({}), requestPlacement: noop, addCalendarDesign: noop,
    blockStarts: (type, flag) => ['shape', 'icon'].includes(type) && ['decor', 'hideMobile'].includes(flag),
    propStarts: (type, key) => (type === 'map' && key === 'zoom' ? 15 : undefined),
    addCollection: noop, addCollectionEntry: noop, mutateCollection: noop, removeCollection: noop, createCatalogForBlock: noop,
    loadPluginInfo: noop, removePlugin: noop, setPluginEnabled: noop,
    askConfirm: async () => true, loadHistory: noop, refreshBaseSha: async () => null, loadUpdateCheck: noop,
    mutateBlock: noop, setBlockProp: noop, setBlockProps: noop, setBlockFrame: noop, setBlockFit: noop, setBlockFitMin: noop,
    setBlockSize: noop, endSizeGesture: noop, setBlockSizeBound: noop, setBlockHeightMode: noop, setBlockHeightAlign: noop,
    setBlockAnchor: noop, setSectionAnchor: noop, anchorsTaken: () => new Set(), pageEntry: () => ({ id: 'hjem', path: '/' }),
    setBlockHideMobile: noop, setBlockDecor: noop, setBlockAnimation: noop, setBlockHover: noop, setBlockAnimProp: noop,
    setShapeSizePx: noop, setBoxStyle: noop, setButtonTarget: noop, openImageEditor: noop,
    setBlockVideoFile: noop, setBlockVideoPoster: noop, addGalleryImages: noop, moveGalleryImage: noop, removeGalleryImage: noop, setGalleryImageField: noop,
    openPanel: noop, openCollection: noop, openDesignPicker: noop,
    savedRows: [], savedAvailable: false, saveCount: 0, savedCount: 0, savedBusy: false, saveDrafts: noop, useSaved: noop, whenSaved: (iso) => iso,
    ...extra,
  };
}

const draw = (Panel, panel, siteDraft, extra = {}, props = {}) => render(Panel, { props, context: new Map([['urd-editor', handleFor(panel, siteDraft, extra)]]) }).body;

for (const name of NAMES) {
  test(`the ${name} panel renders with the template's site`, () => {
    const body = draw(panels[name], name.toLowerCase(), structuredClone(site));
    assert.match(body, /panel-body/, `${name}: the panel body is drawn`);
  });
}

test('the Media group stands only while files wait at the root, and its tidy stays pressable while changes wait, since its first press says why and its second publishes them with it', () => {
  const tidy = (extra) => draw(panels.Update, 'update', structuredClone(site), { updateInfo: { upToDate: true, target: 'v0.7.4', changes: [] }, mediaRootCount: 19, mediaBusy: false, updateBusy: false, ...extra })
    .match(/<button[^>]*data-tip="tip\.media\.tidy(?:Dirty)?"[^>]*>/)?.[0];
  const waiting = tidy({ dirty: true, unpublished: [{ kind: 'page', id: 'hjem' }] });
  assert.ok(waiting, 'the tidy is drawn');
  assert.doesNotMatch(waiting, /\sdisabled/, 'pressable with a change waiting');
  assert.equal(tidy({ dirty: false, unpublished: [], mediaRootCount: 0 }), undefined, 'nothing at the root: no group');
  assert.equal(tidy({ dirty: false, unpublished: [], mediaRootCount: null }), undefined, 'not listed yet, or no publishing layer: no group');
});

test('History\'s «Not published yet» stands in bands where the drafts are saved, with a part saved elsewhere told under its row', () => {
  const rows = [
    { kind: 'page', id: 'hjem', name: 'Hjem', part: 'page-hjem', band: 'browser', draft: true, elsewhere: { savedAt: '2026-11-11T10:00:00Z', saver: 'other' } },
    { kind: 'site', part: 'site', band: 'saved', draft: true, elsewhere: null },
  ];
  const body = draw(panels.History, 'history', structuredClone(site), { dirty: true, unpublished: rows, savedRows: rows, savedAvailable: true, historyList: [], steps: { undo: [], redo: [] }, whenSaved: () => 'just now' });
  assert.match(body, /class="mini-label unpub-band[^"]*"[^>]*>[^<]*· 1/, 'the band «In this browser» with its count');
  assert.match(body, /class="mini-label unpub-band[^"]*saved"/, 'the band «Saved»');
  assert.match(body, /class="unpub-elsewhere/, 'a part saved elsewhere says so');
  const plain = draw(panels.History, 'history', structuredClone(site), { dirty: true, unpublished: rows, savedRows: rows, savedAvailable: false, historyList: [], steps: { undo: [], redo: [] } });
  assert.doesNotMatch(plain, /unpub-band/, 'no bands where the drafts are not saved');
});

test('History\'s rows carry the publish ticks: a part kept for later unticked and dimmed, one that goes with another ticked, fixed and naming it', () => {
  const rows = [
    { kind: 'page', id: 'kaker', name: 'Kaker', part: 'page-kaker', band: 'browser', draft: true, elsewhere: null },
    { kind: 'page', id: 'hjem', name: 'Hjem', part: 'page-hjem', band: 'browser', draft: true, elsewhere: null },
    { kind: 'site', part: 'site', band: 'browser', draft: true, elsewhere: null },
  ];
  const body = draw(panels.History, 'history', structuredClone(site), {
    dirty: true, unpublished: rows, savedRows: rows, savedAvailable: false, historyList: [], steps: { undo: [], redo: [] },
    draftsLater: ['page-hjem', 'site'], publishForced: new Map([['site', 'page-kaker']]), toggleLater: noop,
  });
  const item = (name) => body.match(new RegExp(`<div class="unpub-item[^"]*"[^>]*>(?:(?!unpub-item)[\\s\\S])*?>${name}<[\\s\\S]*?</button>`))?.[0] ?? '';
  assert.match(item('Kaker'), /<input type="checkbox"(?=[^>]* class="kit tick-box unpub-tick)[^>]*checked/, 'a ticked part');
  assert.doesNotMatch(item('Kaker'), /disabled/, 'which the owner can untick');
  assert.match(item('Hjem'), /class="unpub-item[^"]*\blater\b/, 'kept for later: dimmed');
  assert.doesNotMatch(item('Hjem'), /checked/, 'kept for later: unticked');
  assert.match(item('Hjem'), /class="unpub-kind[^"]*">drafts\.later</, 'and saying so');
  const fixed = body.match(/<input type="checkbox"(?=[^>]* class="kit tick-box unpub-tick)[^>]*disabled[^>]*>(?:(?!unpub-item)[\s\S])*?<\/button>/)?.[0] ?? '';
  assert.match(fixed, /checked/, 'the site settings, going with the new page: ticked and fixed');
  assert.match(fixed, /class="unpub-kind[^"]*">publish\.forced</, 'naming the part it goes with');
  const plain = draw(panels.History, 'history', structuredClone(site), { dirty: true, unpublished: rows, savedRows: rows, savedAvailable: false, historyList: [], steps: { undo: [], redo: [] } });
  assert.doesNotMatch(plain, /unpub-tick/, 'no ticks without a way to set them');
});

test('the Saved tab\'s rows: a page\'s picture, «New» where unseen, where and by whom it was saved, the note, and open, «Open here» or a check with a bin', async () => {
  const { default: SavedRows } = await import('../editor/src/lib/SavedRows.svelte');
  const rows = [
    { kind: 'page', id: 'om-oss', name: 'Om oss', part: 'page-om-oss', savedAt: '2026-11-11T12:00:00Z', saver: 'other', note: 'New opening text', device: 'Laptop', hash: 'h1', here: 'none', fresh: true },
    { kind: 'site', part: 'site', savedAt: '2026-11-11T11:00:00Z', saver: 'owner', note: '', device: '', hash: 'h2', here: 'same', fresh: false },
  ];
  const page = { sections: [{ id: 's1', size: { minHeight: 400 }, blocks: [{ id: 'b1', type: 'text', frames: { desktop: { x: 10, y: 20, w: 50, h: 40 } } }] }] };
  const props = { rows, docOf: (name) => (name === 'page-om-oss' ? page : null), whenOf: () => 'just now', onopen() {}, onremove() {} };
  const closed = render(SavedRows, { props }).body;
  assert.match(closed, /class="saved-pic[^"]*drawn[^"]*"[^>]*>[^]*?<svg/, 'the saved page drawn as a picture');
  assert.equal((closed.match(/class="saved-new/g) ?? []).length, 1, '«New» on the unseen one alone');
  assert.match(closed, /<small[^>]*>Laptop · other · just now<\/small>/, 'the browser it came from, who saved it and when');
  assert.equal((closed.match(/class="saved-note[^"]*"[^>]*>New opening text</g) ?? []).length, 1, 'the note where one was written');
  assert.doesNotMatch(closed, /class="saved-acts/, 'closed, the acts wait');
  const open = (part) => render(SavedRows, { props: { ...props, opened: part } }).body;
  assert.match(open('page-om-oss'), /<button[^>]*class="kit btn btn-plain[^>]*>[^]*?>saved\.open</, '«Open here» where this browser does not hold it as saved');
  assert.match(open('site'), /class="saved-here/, 'a check where it is held as saved');
  for (const part of ['page-om-oss', 'site']) assert.equal((open(part).match(/btn-icon[^"]*danger/g) ?? []).length, 1, 'a bin in the open row');
});

test('the Nav and Footer panels draw the background editor', () => {
  for (const name of ['Nav', 'Footer']) {
    const draft = structuredClone(site);
    draft.nav.style = { ...(draft.nav.style ?? {}), background: { version: 1, layers: allLayers() } };
    draft.footer = { ...(draft.footer ?? { version: 1, show: true, text: '', align: 'center' }), background: { version: 1, layers: allLayers() } };
    const body = draw(panels[name], name.toLowerCase(), draft);
    assert.match(body, /<div class="card [^"]*" role="listitem"/, `${name}: the layers are drawn`);
  }
});

test('the Nav panel renders every variant, with a launcher and an announcement', () => {
  for (const variant of ['bar', 'floating', 'floating-square', 'floating-tab', 'side-left', 'side-right']) {
    const draft = structuredClone(site);
    draft.nav.variant = variant;
    draft.nav.style = { ...(draft.nav.style ?? {}), launcher: { show: true, links: [{ label: 'A', href: 'https://a' }] }, hover: 'lift', mobile: { size: 'lg' } };
    draft.nav.announcement = { text: 'Hello', href: '/x' };
    draft.nav.items = [{ label: 'Home', page: draft.pages[0]?.id }, { label: 'More', href: 'https://b', children: [{ label: 'Child', page: draft.pages[0]?.id }] }];
    assert.match(draw(panels.Nav, 'nav', draft), /panel-body/, `${variant}: drawn`);
  }
});

test('the Footer panel renders a footer with columns, social links and a call to action', () => {
  const draft = structuredClone(site);
  draft.footer = {
    version: 1, show: true, text: 'Foot', align: 'center', brand: { mode: 'logo', logoHeight: 40 }, columns: [{ title: 'Col', links: [{ label: 'L', page: draft.pages[0]?.id }, { label: 'X', href: 'https://x' }] }],
    social: [{ icon: 'facebook', url: 'https://f' }], cta: { title: 'Join', page: draft.pages[0]?.id }, linkRow: [{ label: 'R', href: '/r' }], baseline: [{ label: 'B', href: '/b' }], background: { version: 1, layers: [] },
  };
  assert.match(draw(panels.Footer, 'footer', draft), /panel-body/);
});

test('the Theme panel opens on a summary of the site\'s look: the fonts in themselves, the palette in light and in dark, and the corners', () => {
  const draft = structuredClone(site);
  draft.theme.tokens.color = { bg: '#101010', surface: '#202020', text: '#eeeeee', accent: '#33bbaa' };
  draft.theme.alt = { tokens: { color: { bg: '#fafafa', surface: '#ffffff', text: '#111111' } } };
  draft.theme.scheme = 'dark';
  /** The summary as drawn, and each strip's colours from left to right. */
  const summaryOf = (d, extra) => {
    const html = draw(panels.Theme, 'theme', d, extra);
    const card = html.slice(html.indexOf('<div class="site-look'), html.indexOf('data-fold="presets"'));
    return { card, strips: card.split(/class="strip/).slice(1).map((strip) => [...strip.split('</span>')[0].matchAll(/background:\s*([^;"]+)/g)].map((m) => m[1])) };
  };
  const { card, strips } = summaryOf(draft);
  // A site that is dark first keeps its dark colours as the main ones, and the light strip still stands first.
  assert.deepEqual(strips, [['#fafafa', '#ffffff', '#111111', '#33bbaa', '#000000'], ['#101010', '#202020', '#eeeeee', '#33bbaa', '#000000']]);
  for (const [name, value] of [['heading', draft.theme.tokens.font.heading], ['body', draft.theme.tokens.font.body], ['sm', draft.theme.tokens.radius.sm], ['md', draft.theme.tokens.radius.md]]) {
    assert.ok(card.includes(`--look-${name}:${value}`), `${name}: ${value}`);
  }
  delete draft.theme.alt;
  delete draft.theme.scheme;
  assert.equal(summaryOf(draft).strips.length, 1, 'no dark theme: one strip');
  // The card stands in the colours the page shows, and its own words are readable on them, whatever way the background is written.
  for (const [bg, ground, ink] of [['#101010', '#101010', '#ffffff'], ['#fafafa', '#fafafa', '#000000'], ['#fafafae6', '#fafafa', '#000000'], ['#fffe', '#fff', '#000000'], ['rgb(250, 250, 250)', 'rgb(250, 250, 250)', '#123456']]) {
    const { card: shown } = summaryOf(draft, { previewPalette: { bg, surface: '#ffffff', text: '#123456', accent: '#33bbaa' } });
    assert.ok(shown.includes(`--look-bg:${ground};`) && shown.includes(`--look-ink:${ink};`), `${bg}: words in ${ink}`);
  }
});

test('each part of the summary leads to a group of the Theme panel that holds the row it names', () => {
  const read = (name) => readFileSync(new URL(`../editor/src/panels/${name}.svelte`, import.meta.url), 'utf8');
  const folds = Object.fromEntries([...read('ThemePanel').matchAll(/<Group (?:bare )?id="([\w-]+)"[\s\S]*?<\/Group>/g)].map((m) => [m[1], m[0].replace('<ThemeColours />', read('theme/ThemeColours'))]));
  const parts = [...read('ThemeSummary').matchAll(/ed\.showHere\('([\w-]+)'(?:, ta\('([\w.]+)'\))?\)/g)];
  assert.equal(parts.length, 5);
  for (const [, fold, row] of parts) {
    assert.ok(folds[fold], `the group ${fold}`);
    if (row) assert.ok(folds[fold].includes(`label={ta('${row}')}`), `${row} in ${fold}`);
  }
});

test('the Theme panel draws the choices a site\'s modes ask for', () => {
  const light = structuredClone(site);
  delete light.theme.alt;
  const both = (alt) => ({ ...structuredClone(light), theme: { ...structuredClone(light.theme), alt } });
  const drawn = (draft) => {
    const html = draw(panels.Theme, 'theme', draft);
    return { rows: [...html.matchAll(/class="row-label[^"]*"[^>]*>(?:<!--[^>]*-->)*([^<]+)/g)].map((m) => m[1]), accents: html.split('class="kit swatches').length - 1, html };
  };
  const one = drawn(light);
  assert.ok(!one.rows.includes('lbl.shownFirst') && !one.rows.includes('lbl.darkColors'), 'one mode: neither of the two');
  assert.equal(one.accents, 1);
  const following = drawn(both({ auto: true, tokens: { color: { bg: '#000000' } } }));
  assert.ok(following.rows.includes('lbl.shownFirst') && following.rows.includes('lbl.darkColors'));
  assert.equal(following.accents, 1, 'dark colours that follow: the light accent alone');
  assert.match(following.html, /theme\.darkFollows/);
  const own = drawn(both({ tokens: { color: { bg: '#000000' } } }));
  assert.equal(own.accents, 2, 'dark colours of the owner\'s: an accent for each mode');
  assert.doesNotMatch(own.html, /theme\.darkFollows/);
});

test('the Theme panel shows its fonts in themselves', () => {
  // The font fields show the chosen face's name drawn in that face.
  const html = draw(panels.Theme, 'theme', structuredClone(site));
  const heading = site.theme.tokens.font.heading;
  const faced = [...html.matchAll(/class="dd-value[^"]*">(?:<!--[^>]*-->)*<span style="font-family: ([^;"]+);/g)].map((m) => m[1]);
  assert.ok(faced.includes(heading), 'the heading field draws its name in the heading face');
});

test('the Properties panel renders a section with every setting on, and a selected block with the element menu', () => {
  const section = {
    sectionGrid: { size: 24 }, sectionMinHeight: '600px', sectionMaxWidth: '900px', sectionTheme: 'accent',
    sectionAnim: { type: 'stagger', version: 1, props: { duration: 400, delay: 0, effect: 'slide-up', step: 90, pattern: 'rows' } },
    sectionHover: { type: 'lift', version: 1, props: {} },
    sectionDivider: { top: { shape: 'wave', height: 80, color: 'bg', flip: true }, bottom: { shape: 'tilt' } },
    sectionBg: allLayers(),
  };
  let body = draw(panels.Properties, 'properties', structuredClone(site), section);
  assert.match(body, /panel-body/);
  assert.match(body, /<div class="card [^"]*" role="listitem"/, 'the background layers are drawn');
  assert.match(body, /900 px/, 'the section\'s own width stands in its group and beside its slider');
  assert.match(body, /type="range" min="320" max="1920" step="10" value="900"/, 'the own width has its slider');
  // On a full-width site «Full width» is the site's own, and is not offered; the content width stands in the phone view as well, since every setting shows in both views.
  const fullSite = structuredClone(site);
  fullSite.layout = { ...(fullSite.layout ?? {}), contentWidth: 'full' };
  const onFull = draw(panels.Properties, 'properties', fullSite, { ...section, sectionMaxWidth: '' });
  assert.match(onFull, />opt\.sectionWidth\.own</);
  assert.doesNotMatch(onFull, />opt\.sectionWidth\.full</);
  assert.match(draw(panels.Properties, 'properties', structuredClone(site), section), />opt\.sectionWidth\.full</);
  const onPhone = draw(panels.Properties, 'properties', structuredClone(site), { ...section, viewMode: 'mobile' });
  assert.match(onPhone, />opt\.sectionWidth\.own</, 'the content width shows in the phone view');
  assert.match(onPhone, />lbl\.mobileGap</, 'the space between blocks on the phone shows in the phone view');
  assert.match(body, />lbl\.mobileGap</, 'the space between blocks on the phone shows in the desktop view');
  body = draw(panels.Properties, 'properties', structuredClone(site), { selectedBlock: textBlock });
  assert.match(body, /emenu-area/, 'the element menu is drawn for the selected block');
  assert.equal([...body.matchAll(/<section class="emenu-col emenu-area"[^>]*><header class="emenu-head">/g)].length, 3, 'the three areas stand under each other with a heading each');
  for (const [head] of body.matchAll(/<header class="emenu-head">.*?<\/header>/gs)) assert.doesNotMatch(head, /help-mark/, 'the areas\' headings carry no «?»');
});

test('the dropdown draws a face\'s name in its typeface, and a decorative face\'s in the UI font with its sample beside it', () => {
  const options = [['', 'Inherit'], ['Georgia, serif', 'Georgia', null, { font: 'Georgia, serif' }], ['cursive', 'Script', null, { font: 'cursive', sample: 'Ag' }]];
  const plain = render(Dropdown, { props: { value: 'Georgia, serif', options } }).body;
  assert.match(plain, /class="dd-value[^"]*">(?:<!--[^>]*-->)*<span style="font-family: Georgia, serif;">Georgia<\/span>/);
  const decorative = render(Dropdown, { props: { value: 'cursive', options } }).body;
  assert.match(decorative, /class="dd-value[^"]*">(?:<!--[^>]*-->)*Script<span class="dd-sample[^"]*" aria-hidden="true" style="font-family: cursive;">Ag<\/span>/);
  const none = render(Dropdown, { props: { value: '', options } }).body;
  assert.match(none, /class="dd-value[^"]*">(?:<!--[^>]*-->)*Inherit/);
  // A fourth entry without a font name is no face: the label stands in the UI's font.
  const odd = render(Dropdown, { props: { value: 'x', options: [['x', 'Plain', null, 'an-id']] } }).body;
  assert.match(odd, /class="dd-value[^"]*">(?:<!--[^>]*-->)*Plain(?:<!--[^>]*-->)*<\/span>/);
});

test('the dropdown\'s list opens with the chosen option in its middle, takes no tooltip from the row around it, and stays open after a choice where asked', () => {
  const source = readFileSync(new URL('../editor/src/lib/kit/Dropdown.svelte', import.meta.url), 'utf8');
  assert.match(source, /function centred\(node\) \{\s*if \(node\.dataset\.value !== untrack\(\(\) => key\(value\)\)\) return;\s*const list = node\.closest\('\.pop'\);\s*list\.scrollTop = node\.offsetTop - \(list\.clientHeight - node\.offsetHeight\) \/ 2;/, 'read as the option is drawn, so a choice in an open list moves nothing');
  assert.match(source, /data-value=\{key\(v\)\} \{@attach centred\}/);
  const pop = readFileSync(new URL('../editor/src/lib/kit/PopUp.svelte', import.meta.url), 'utf8');
  assert.equal((pop.match(/<div class="pop [^\n]* data-tip=""/g) ?? []).length, 2, 'an empty title on the pop-up in both branches: the row\'s tooltip names the setting, not each choice');
  assert.match(source, /function pick\(v\) \{\s*if \(!stay\) pop\?\.close\(\);\s*onchange\?\.\(v\);/);
  const image = readFileSync(new URL('../editor/src/menu/families/Image.svelte', import.meta.url), 'utf8');
  assert.match(image, /<DropdownRow stay label=\{ta\('lbl\.blend'\)\}/, 'the blends are tried one after another against the canvas');
});

test('the section Properties draws its link name, with a suggestion from its first heading while it has none', () => {
  const sections = [{ id: 'sec-1', blocks: [{ id: 'blk-1', type: 'text', props: { html: '<h2>Våre priser</h2>' }, frames: { desktop: { y: 0 } } }] }];
  let body = draw(panels.Properties, 'properties', structuredClone(site), { sections, sectionAnchor: '' });
  assert.match(body, /placeholder="vare-priser"/, 'the suggestion stands in the empty field');
  assert.match(body, /data-tip="tip.anchorSuggest"/, 'and a button gives it');
  body = draw(panels.Properties, 'properties', structuredClone(site), { sections, sectionAnchor: 'priser' });
  assert.match(body, /value="priser"/);
  assert.doesNotMatch(body, /tip.anchorSuggest/, 'a named section offers no suggestion');
});

test('the background editor renders a layer of every type, with the sizes, the stops and the folder', () => {
  const layers = allLayers();
  const image = layers.find((l) => l.type === 'image');
  image.props.src = '/media/a.webp';
  image.props.size = 120;
  const gradient = layers.find((l) => l.type === 'gradient');
  gradient.props.stops = [{ color: '#000', at: 0 }, { color: '#fff', at: 100 }];
  const slideshow = layers.find((l) => l.type === 'slideshow');
  slideshow.props.images = [{ src: '/media/a.webp' }, { src: '/media/b.webp' }];
  slideshow.props.source = 'folder';
  const video = layers.find((l) => l.type === 'video');
  video.props.src = '/media/v.mp4';
  const body = render(BackgroundEditor, {
    props: { bg: { mutate: noop, keyPrefix: 'bg', keyId: 'sec-1' }, layers },
    context: new Map([['urd-editor', handleFor('properties', structuredClone(site), { sectionBg: layers })]]),
  }).body;
  assert.equal([...body.matchAll(/<div class="card [^"]*" role="listitem"/g)].length, layers.length, 'one card per layer');
});

test('the Collections, Plugins, History and Update panels render with content', () => {
  const draft = structuredClone(site);
  let body = draw(panels.Collections, 'collections', draft, {
    activeCollection: 'shop',
    collectionStores: { shop: { data: { name: 'Shop', kind: 'products', entries: [{ id: 'e1', title: 'Cake', price: 120, image: '/media/c.webp', sizes: ['S', 'M'], colors: [{ name: 'Red', hex: '#f00' }] }] } } },
  });
  assert.match(body, /panel-body/);
  body = draw(panels.Plugins, 'plugins', draft, { liveCsp: "default-src 'self'", pluginInfo: { 'lang-sv': { manifest: { name: 'Svenska', version: '1.0.0', languages: ['sv'], csp: { frameSrc: ['https://x'] } }, errors: [] } } });
  assert.match(body, /panel-body/);
  body = draw(panels.History, 'history', draft, { historyList: null });
  assert.match(body, /panel-body/);
  body = draw(panels.History, 'history', draft, { historyList: [], historyError: 'No' });
  assert.match(body, /panel-body/);
  body = draw(panels.Update, 'update', draft, { updateInfo: { upToDate: false, target: 'v0.7.5', head: 'abc', notes: 'Notes', headers: { upstream: 'x' }, changes: [{ path: 'assets/engine/0.7.5/x.js', action: 'add', atom: true }, { path: 'content/x.json', action: 'delete', conflict: 'local' }] }, updateSkip: new Set(['content/x.json']) });
  assert.match(body, /panel-body/);
  body = draw(panels.Update, 'update', draft, { updateInfo: { upToDate: true, target: 'v0.7.4', changes: [] } });
  assert.match(body, /panel-body/);
  body = draw(panels.Blocks, 'blocks', draft, { templateIds: ['t1'], templateStores: { t1: { data: { mal: { name: 'T', kind: 'section' } } } } });
  assert.match(body, /panel-body/);
});

test('a background\'s layer rows are kept by their place, so a change to a layer keeps its row, and the colour picker open in it, standing', () => {
  // A section's layers reach the editor as a fresh copy at every change (syncSectionMirrors in state/page.svelte.js), so a row kept by its layer's own object would be made anew at each one.
  const source = readFileSync(new URL('../editor/src/section/BackgroundEditor.svelte', import.meta.url), 'utf8');
  assert.match(source, /<CardList items=\{layers\} label=\{ta\('lbl\.background'\)\} key=\{\(layer, i\) => i\}/);
  assert.match(readFileSync(new URL('../editor/src/state/page.svelte.js', import.meta.url), 'utf8'), /sectionBg = copyJSON\(section\?\.background\?\.layers \?\? \[\]\);/);
});

test('Escape closes a list or a colour picker open inside the floating menu first, and the menu at the next one', () => {
  const pop = readFileSync(new URL('../editor/src/lib/kit/PopUp.svelte', import.meta.url), 'utf8');
  assert.match(pop, /event\.stopPropagation\(\);[\s\S]*document\.addEventListener\('keydown', onKey, true\);/, 'the pop-up keeps the key from the shell');
  assert.match(readFileSync(new URL('../editor/src/App.svelte', import.meta.url), 'utf8'), /<svelte:window [^>]*onkeydown=/, 'which hears it last, on the window');
});

test('no rule of the panels reaches the parts of a label, so a number field in the colour picker keeps its own look, and the live phone\'s toggle shows when it is on', () => {
  const css = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /\.panel-body[^{,]*\blabel\b[^{,]*[>{]/);
  const phone = readFileSync(new URL('../editor/src/shell/LivePhone.svelte', import.meta.url), 'utf8');
  const icon = readFileSync(new URL('../editor/src/lib/kit/IconButton.svelte', import.meta.url), 'utf8');
  assert.match(icon, /\.btn-icon\.btn-icon:is\(\[aria-pressed='true'\], \[aria-expanded='true'\]\) \{[^}]*background: var\(--urd-color-chosen\);/, 'a toggle that is on stands on the fill of what is chosen');
  assert.equal((phone.match(/label=\{ta\('ui\.livePhoneFollow'\)\} pressed=\{look\.follow\}/g) ?? []).length, 2, 'the toggle in the column\'s bar and in the floating one');
});


/** A function of a component's script as its own text, from its line to the closing brace at its indent. */
function scriptFunction(source, name) {
  const start = source.search(new RegExp(`\\n {2}(?:async )?function ${name}\\(`)) + 1;
  assert.ok(start > 0, `${name} is found`);
  return source.slice(start, source.indexOf('\n  }\n', start) + 4);
}

/** A value as a $state proxy holds it, deeply: structured cloning one throws, as postMessage does. */
const proxied = (value) => (value && typeof value === 'object' ? new Proxy(value, { get: (target, key) => proxied(Reflect.get(target, key)) }) : value);
/** $state.snapshot as it acts: plain copies read through the proxies. */
const snapshot = (value) => (value && typeof value === 'object'
  ? (Array.isArray(value) ? value.map(snapshot) : Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, snapshot(inner)])))
  : value);

test('a block added from the field contract is placed as plain data, its entry and its props snapshotted before they are posted', () => {
  assert.throws(() => structuredClone(proxied({ defaults: { centre: { lat: 1 } } })), { name: 'DataCloneError' }, 'the stand-in proxy cannot be posted');
  const source = readFileSync(new URL('../editor/src/panels/BlocksPanel.svelte', import.meta.url), 'utf8');
  const placed = [];
  // requestPlacement posts the block to the preview: a structured clone, as postMessage makes.
  const addPluginBlock = new Function('$state', 'requestPlacement', 'makeId', `${scriptFunction(source, 'addPluginBlock')}\nreturn addPluginBlock;`)(
    { snapshot }, (block) => placed.push(structuredClone(block)), (prefix) => `${prefix}-1`);
  const entry = proxied({ type: 'plugin-map', version: 2, defaults: { zoom: 12, centre: { lat: 63.43, lon: 10.39 }, layers: ['osm'] } });
  addPluginBlock(entry, proxied({ title: { text: 'Kart' } }));
  addPluginBlock(entry);
  assert.equal(placed.length, 2);
  assert.deepEqual(placed[0].props, { zoom: 12, centre: { lat: 63.43, lon: 10.39 }, layers: ['osm'], title: { text: 'Kart' } });
  assert.deepEqual([placed[0].type, placed[0].version, placed[0].id], ['plugin-map', 2, 'blk-1']);
  assert.deepEqual(placed[1].props, { zoom: 12, centre: { lat: 63.43, lon: 10.39 }, layers: ['osm'] });
});

test('taking away a background\'s last layer takes the background away, never leaving an empty list of layers', () => {
  const source = readFileSync(new URL('../editor/src/section/BackgroundEditor.svelte', import.meta.url), 'utf8');
  const opened = { 'sec-1': [true, false] };
  const removeBgLayer = new Function('opened', `${scriptFunction(source, 'removeBgLayer')}\nreturn removeBgLayer;`)(opened);
  const section = { id: 'sec-1', background: { version: 1, layers: [{ type: 'color', version: 1, props: {} }, { type: 'grain', version: 1, props: {} }] } };
  const bg = { keyPrefix: 'bg', keyId: 'sec-1', mutate: (key, change) => change(section) };
  removeBgLayer(bg, 1);
  assert.deepEqual(section.background.layers.map((l) => l.type), ['color'], 'a layer goes, the rest stand');
  assert.deepEqual(opened['sec-1'], [true], 'its open state goes with it');
  removeBgLayer(bg, 0);
  assert.equal('background' in section, false, 'the last layer takes the background with it');
});
