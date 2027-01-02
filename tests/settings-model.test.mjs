/**
 * The Urd settings as data (editor/src/lib/settings-model.js) and their pictures (settings-pictures.js): the groups of «You» and the site's own, every row's words in the three
 * full dictionaries, a default for every row «Restore defaults» sets back, what a closed group says, the search, and a picture for every pictured choice.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SETTINGS_GROUPS, groupOfRow, groupValue, holdsOwn, rowsToReset, settingMatches, visibleGroups } from '../editor/src/lib/settings-model.js';
import { engineImport } from './_engine.mjs';
import './_svelte-loader.mjs';

// The pictures read the guide colours' shades from the engine, through the editor's $engine alias.
const { settingPicture, picturedIds, THEME_SWATCHES } = await import('../editor/src/lib/settings-pictures.js');
const { CUSTOM_OFFERED } = await import('../editor/src/lib/admin-themes.js');
const { BLOCKS_FIRST } = await engineImport('block-palette.js');

const DICTS = Object.fromEntries(await Promise.all(['nb', 'en-GB', 'tr'].map(async (lang) => [lang, (await engineImport(`locales/admin/${lang}.js`)).default.strings])));
const ROWS = SETTINGS_GROUPS.flatMap((g) => g.settings);
const row = (id) => ROWS.find((s) => s.id === id);
const pairs = (...ids) => ids.map((id) => [id, id]);

/** A context with the editor fields the rows read, every row at its default. */
function ctx(over = {}) {
  const ed = {
    ADMIN_THEMES: pairs(...Object.keys(THEME_SWATCHES), ...(CUSTOM_OFFERED ? ['custom'] : [])), adminTheme: 'grey', adminCustom: null, adminFive: THEME_SWATCHES.grey.dark,
    ADMIN_SCHEMES: pairs('system', 'light', 'dark'), adminScheme: 'system',
    SELECTION_COLOUR_OPTIONS: pairs('blue', 'accent'), selectionColour: 'blue',
    CORNERS_OPTIONS: pairs('none', 'small', 'medium', 'large', 'full'), adminCorners: 'medium',
    PRESS_OPTIONS: pairs('ripple', 'press', 'nudge', 'sink', 'ring', 'spring'), pressFeel: 'ripple',
    CANVAS_COVER_OPTIONS: pairs('circle', 'stave', 'tiles', 'stone'), canvasCover: 'circle',
    PHONE_VIEW_OPTIONS: pairs('plain', 'outline', 'island'), phoneView: 'outline',
    adminTextSize: 100, adminTextSizeMost: 200, get adminTextSizeChosen() { return this.adminTextSize; },
    DENSITY_OPTIONS: pairs('comfortable', 'compact'), adminDensity: 'comfortable',
    MORE_CONTRAST_OPTIONS: pairs('system', 'on'), moreContrast: 'system',
    SMALL_TABS_OPTIONS: pairs('grey', 'accent'), smallTabs: 'grey',
    PANEL_HOVER_OPTIONS: pairs('rest', 'off'), panelHover: 'rest',
    SELECTION_PLACE_OPTIONS: pairs('card', 'docked'), selectionPlace: 'card',
    SEARCH_PLACE_OPTIONS: pairs('middle', 'left'), searchPlace: 'middle', TEXT_TOOLS_OPTIONS: pairs('strip', 'over'), textTools: 'strip', TEXT_EDITOR_OPTIONS: pairs('solid', 'see'), textEditor: 'solid',
    PANELS_PREF_OPTIONS: pairs('remember', 'reset', 'fixed'), panelsPref: 'remember',
    PANELS_START_OPTIONS: pairs('pages', 'site'), panelsStart: 'pages',
    LAYOUT_OPTIONS: pairs('window', 'phone', 'tablet', 'computer'), layoutChoice: 'window',
    DRAG_MARK_OPTIONS: pairs('slot', 'line'), dragMark: 'slot',
    spellcheckPref: 'on',
    BLOCKS_FIRST_OPTIONS: pairs(...BLOCKS_FIRST), blocksFirst: 'suggested',
    GRID_LOOK_OPTIONS: pairs('lines', 'dots', 'drag'), gridLook: 'lines',
    GAP_LOOK_OPTIONS: pairs('measures', 'boxes'), gapLook: 'measures',
    GUIDE_COLOUR_OPTIONS: pairs('quiet', 'cyan', 'blue', 'violet', 'magenta', 'orange'), guideColour: 'quiet',
    GUIDE_STRENGTH_OPTIONS: pairs('faint', 'medium', 'strong'), guideStrength: 'medium',
    SNAP_COLOUR_OPTIONS: pairs('auto', 'magenta', 'violet', 'blue', 'cyan', 'orange'), snapColour: 'auto', snapState: { auto: 'magenta', near: new Map() },
    adminLangOptions: () => [['nb', 'Norsk bokmål']], adminLangChoice: 'auto',
    UPDATE_NOTICE_OPTIONS: pairs('dot', 'none'), siteDraft: { admin: {}, analytics: {} }, grid: { size: 16, snap: true },
    ...over,
  };
  return { ed, ta: (k) => k };
}
const idsOf = (groups) => groups.map((g) => [g.id, g.settings.map((s) => s.id)]);

test('six groups are the person\'s and two the site\'s, at most six rows in each and a name of its own for every row, in nb, en-GB and tr', () => {
  assert.deepEqual(SETTINGS_GROUPS.map((g) => [g.id, Boolean(g.shared)]), [['look', false], ['size', false], ['panels', false], ['editing', false], ['guides', false], ['language', false], ['site', true], ['grid', true]]);
  assert.equal(new Set(ROWS.map((s) => s.id)).size, ROWS.length);
  for (const group of SETTINGS_GROUPS) {
    // A row under another counts with it.
    assert.ok(group.settings.filter((s) => !s.parent).length <= 6, group.id);
    for (const s of group.settings) assert.equal(groupOfRow(s.id), group);
    for (const id of group.values) assert.ok(group.settings.some((s) => s.id === id && !s.coming), `${group.id} says ${id}`);
  }
  for (const [lang, dict] of Object.entries(DICTS)) {
    for (const key of [...SETTINGS_GROUPS.map((g) => g.labelKey), ...ROWS.flatMap((s) => [s.labelKey, s.whereKey, s.tipKey, s.placeholderKey])].filter(Boolean)) assert.ok(dict[key], `${lang}: ${key}`);
  }
});

test('a row that stands in this version has its kind and its value, and one that comes later its version alone', () => {
  const c = ctx();
  for (const s of ROWS) {
    if (s.coming) {
      assert.match(s.coming, /^v0\.7\.\d+$/, s.id);
      assert.deepEqual(Object.keys(s).filter((key) => key !== 'whereKey').sort(), ['coming', 'id', 'labelKey'], s.id);
      continue;
    }
    assert.ok(['look', 'choice', 'seg', 'range', 'text', 'custom'].includes(s.kind), s.id);
    assert.notEqual(s.get(c), undefined, `${s.id} reads a value`);
    if (s.options) assert.ok(s.options(c).length >= 2, `${s.id} offers a choice`);
  }
});

test('a row that acts in one layout or with one device only says where, and no other does', () => {
  const said = Object.fromEntries(ROWS.filter((s) => s.whereKey).map((s) => [s.id, DICTS['en-GB'][s.whereKey]]));
  assert.deepEqual(said, {
    phoneView: 'on a tablet or a computer', panelHover: 'with a mouse', selectionPlace: 'on a computer', searchPlace: 'on a computer',
    textTools: 'on a tablet or a computer',
  });
});

test('«Restore defaults» reaches every row of «You» but Custom\'s colours, each default one of the row\'s own values, and never a row of the site\'s', () => {
  const c = ctx();
  const back = rowsToReset().map((s) => s.id);
  assert.deepEqual(ROWS.filter((s) => !s.coming && !back.includes(s.id)).map((s) => s.id), ['customColours', 'updateNotice', 'analytics', 'gridSize', 'gridSnap']);
  for (const s of rowsToReset()) if (s.options) assert.ok(s.options(c).some(([id]) => id === s.standard), `${s.id}: ${s.standard}`);
  assert.ok(!SETTINGS_GROUPS.some((g) => holdsOwn(g.id, c)), 'nothing chosen: no group holds a value of its own');
  const own = ctx({ dragMark: 'line', grid: { size: 24, snap: true } });
  assert.deepEqual(SETTINGS_GROUPS.filter((g) => holdsOwn(g.id, own)).map((g) => g.id), ['editing'], 'the site\'s grid is no value of the person\'s');
  assert.equal(rowsToReset().filter((s) => s.reloads).length, 1, 'one row, the language, loads the admin again');
});

test('a closed group says the values it names, those shown now, divided by dots', () => {
  const said = (id, over) => groupValue(SETTINGS_GROUPS.find((g) => g.id === id), ctx(over));
  assert.equal(said('look'), 'grey · system · medium');
  assert.equal(said('look', { adminTheme: 'custom' }), 'custom · medium', 'Custom has no light and dark to say');
  assert.equal(said('size', { adminTextSize: 110 }), '110 % · comfortable');
  assert.equal(said('editing'), 'slot · settings.said.spellcheck.on');
  assert.equal(said('grid', { grid: { size: 24, snap: false } }), '24 px · settings.said.snap.off');
  for (const dict of Object.values(DICTS)) for (const key of ['spellcheck.on', 'spellcheck.off', 'snap.on', 'snap.off']) assert.ok(dict[`settings.said.${key}`], key);
});

test('every option of a pictured setting has its picture, and no picture is drawn for an option that is gone', () => {
  const c = ctx();
  for (const s of ROWS.filter((one) => one.look)) {
    const ids = s.options(c).map(([id]) => id);
    for (const id of ids) assert.match(settingPicture(s.look, id, s.pictureState?.(c)), /^<svg [^>]*aria-hidden="true"/, `${s.look}/${id}`);
    assert.deepEqual(picturedIds(s.look).sort(), [...ids].sort(), `${s.look} draws exactly its options`);
  }
  assert.equal(settingPicture('dragMark', 'nonsense'), null);
});

test('the search keeps the rows a word names, in any language it has, and a group\'s own name brings all of it', () => {
  const c = ctx();
  assert.ok(settingMatches(row('theme'), 'settings.THEME', c));
  assert.ok(!settingMatches(row('theme'), 'nothing-here', c));
  assert.ok(settingMatches(row('theme'), 'tema', { ...c, match: (text, q) => q === 'tema' && text === row('theme').labelKey }));
  assert.deepEqual(visibleGroups('', c).map((g) => g.id), SETTINGS_GROUPS.map((g) => g.id));
  assert.deepEqual(idsOf(visibleGroups('spellcheck', c)), [['editing', ['spellcheck']]]);
  assert.equal(visibleGroups('settings.group.size', c)[0].settings.length, SETTINGS_GROUPS[1].settings.length);
  // The grid's size and snapping are the site's, and how it is drawn the person's: a search for the grid finds all three.
  assert.deepEqual(idsOf(visibleGroups('settings.grid', c)), [['guides', ['gridLook']], ['grid', ['gridSize']]]);
  assert.ok(!visibleGroups('', ctx({ siteDraft: null })).some((g) => g.shared), 'the site\'s groups stand once the site is read');
});

test('the panel to start with stands under its choice only while «Always the same panel» is chosen, and a search for either shows both', () => {
  const ids = (q, over) => visibleGroups(q, ctx(over)).find((g) => g.id === 'panels')?.settings.map((s) => s.id);
  assert.ok(!ids('').includes('panelsStart'));
  assert.ok(ids('', { panelsPref: 'fixed' }).includes('panelsStart'));
  for (const q of ['settings.panelsStart', 'settings.panels']) assert.deepEqual(ids(q, { panelsPref: 'fixed' }), ['panels', 'panelsStart'], q);
});

test('«Custom» shows its colours and hides «Light and dark», and a theme of Urd\'s the reverse; its row writes through setCustomColour', () => {
  const shown = (adminTheme) => visibleGroups('', ctx({ adminTheme })).flatMap((g) => g.settings).map((s) => s.id);
  assert.ok(shown('custom').includes('customColours') && !shown('custom').includes('scheme'));
  assert.ok(!shown('grey').includes('customColours') && shown('grey').includes('scheme'));
  const calls = [];
  row('customColours').set(ctx({ setCustomColour: (...a) => calls.push(a) }), [2, '#eeeeee']);
  assert.deepEqual(calls, [[2, '#eeeeee']]);
});

test('the rail\'s word for the settings is their name in every language, with no more than a place to break it', async () => {
  const plugin = (await import('../template/plugins/lang-sv/locales/admin/sv.js')).default;
  const dicts = await Promise.all(['nb', 'nn', 'se', 'en-GB', 'tr'].map(async (lang) => (await engineImport(`locales/admin/${lang}.js`)).default));
  for (const { strings } of [...dicts, plugin]) assert.equal(strings['settings.railWord'].replaceAll('\u00ad', ''), strings['settings.title']);
});
