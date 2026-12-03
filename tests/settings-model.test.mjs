/**
 * The Urd settings as data (editor/src/lib/settings-model.js) and their pictures (settings-pictures.js): every setting's keys exist in the admin base, every pictured option has its picture, the stored place and picture choice are normalised, the sections stand in their three groups with the admin design's parts in its own, and the search and the sheet's sides filter the sections.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SETTINGS_BANDS, SETTINGS_GROUPS, SETTINGS_PLACES, settingsPlace, settingsPictures, pictured, settingMatches, visibleGroups, inBands } from '../editor/src/lib/settings-model.js';
import { engineImport } from './_engine.mjs';
import './_svelte-loader.mjs';

// The pictures read the guide colours' shades from the engine, through the editor's $engine alias.
const { settingPicture, picturedIds, THEME_SWATCHES } = await import('../editor/src/lib/settings-pictures.js');
const { CUSTOM_OFFERED } = await import('../editor/src/lib/admin-themes.js');

const dict = (await engineImport('locales/admin/nb.js')).default.strings;

/** A context with the editor fields the settings read, as the windows pass it. */
function ctx() {
  const ed = {
    ADMIN_THEMES: [...Object.keys(THEME_SWATCHES), ...(CUSTOM_OFFERED ? ['custom'] : [])].map((id) => [id, id]),
    ADMIN_SCHEMES: [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']],
    adminScheme: 'system',
    MORE_CONTRAST_OPTIONS: [['system', 'Follow the computer'], ['on', 'On']],
    moreContrast: 'system',
    SELECTION_COLOUR_OPTIONS: [['blue', 'Blue'], ['accent', 'Theme accent']],
    selectionColour: 'blue',
    adminTextSize: 100,
    DENSITY_OPTIONS: [['comfortable', 'Comfortable'], ['compact', 'Compact']],
    adminDensity: 'comfortable',
    CORNERS_OPTIONS: ['none', 'small', 'medium', 'large', 'full'].map((id) => [id, id]),
    adminCorners: 'medium',
    adminCustom: null,
    adminFive: THEME_SWATCHES.grey.dark,
    ADMIN_LAYOUT_OPTIONS: ['rail', 'sidebar', 'panel-tabs', 'top-tabs', 'page-tabs'].map((id) => [id, id]),
    SETTINGS_PLACE_OPTIONS: SETTINGS_PLACES.map((id) => [id, id]),
    SETTINGS_PICTURES_OPTIONS: [['pictures', 'Pictures'], ['words', 'Words']],
    UPDATE_NOTICE_OPTIONS: [['dot', 'Dot'], ['pill', 'Pill']],
    PANELS_PREF_OPTIONS: [['remember', 'Remember'], ['reset', 'None'], ['fixed', 'Same']],
    PANELS_START_OPTIONS: [['pages', 'Pages'], ['site', 'Site']],
    panelsStart: 'pages',
    COLLECTIONS_LAYOUT_OPTIONS: [['drill', 'Step in'], ['columns', 'Two columns'], ['table', 'Table']],
    collectionsLayout: 'drill',
    CSV_PREVIEW_OPTIONS: [['dialog', 'Dialog'], ['panel', 'In the panel'], ['table', 'Table']],
    csvPreviewPref: 'dialog',
    PHONE_PANEL_OPTIONS: [['dock', 'Order on the right'], ['top', 'Order first'], ['fold', 'Order in a fold']],
    phonePanelPref: 'dock',
    PHONE_COLUMN_OPTIONS: [['table', 'Table'], ['flat', 'Flat'], ['boxes', 'Boxes']],
    phoneColumnPref: 'table',
    PAGE_SETTINGS_OPTIONS: [['dialog', 'Dialog'], ['step', 'In the panel'], ['table', 'Table']],
    pageSettingsPref: 'dialog',
    PRESS_OPTIONS: ['ripple', 'press', 'nudge', 'sink', 'ring', 'spring'].map((id) => [id, id]),
    pressFeel: 'ripple',
    CANVAS_COVER_OPTIONS: ['circle', 'stave', 'tiles', 'stone'].map((id) => [id, id]),
    canvasCover: 'circle',
    PHONE_VIEW_OPTIONS: ['plain', 'outline', 'island'].map((id) => [id, id]),
    phoneView: 'outline',
    DRAG_MARK_OPTIONS: [['slot', 'Slot'], ['line', 'Line']],
    dragMark: 'slot',
    GRID_LOOK_OPTIONS: ['lines', 'dots', 'drag'].map((id) => [id, id]),
    gridLook: 'lines',
    GAP_LOOK_OPTIONS: [['measures', 'Measures'], ['boxes', 'Boxes']],
    gapLook: 'measures',
    GUIDE_COLOUR_OPTIONS: ['quiet', 'cyan', 'blue', 'violet', 'magenta', 'orange'].map((id) => [id, id]),
    guideColour: 'quiet',
    GUIDE_STRENGTH_OPTIONS: ['faint', 'medium', 'strong'].map((id) => [id, id]),
    guideStrength: 'medium',
    SNAP_COLOUR_OPTIONS: ['auto', 'magenta', 'violet', 'blue', 'cyan', 'orange'].map((id) => [id, id]),
    snapColour: 'auto',
    snapState: { auto: 'magenta', near: new Map() },
    grid: { size: 16, snap: true },
    TAB_MENU_OPTIONS: ['groups', 'lines', 'plain'].map((id) => [id, id]),
    tabMenus: 'groups',
    tabMenuStay: 'stay',
    SIDEBAR_FOLDS_OPTIONS: [['tree', 'tree'], ['hover', 'hover'], ['flyout', 'flyout']],
    sidebarFolds: 'tree',
    panelTabMenus: false,
    adminLangOptions: () => [['nb', 'Norsk bokmål']],
    adminTheme: 'grey', adminLayout: 'rail', settingsPlace: 'dialog', settingsPictures: 'pictures', adminLangChoice: 'auto',
    addBlockMenuPref: 'side', toolbarPref: 'groups', toolbarLookPref: 'squares', toolbarGearPref: 'off', toolbarPhonePref: 'on', toolbarPhonePlacePref: 'canvas', toolbarDesignPref: 'small', toolbarSizePref: 'regular', layoutPickerPref: 'strip', linkEditorPref: 'dialog', spellcheckPref: 'on', panelsPref: 'remember',
    siteDraft: { admin: {}, analytics: {} },
  };
  const designs = { options: [['floating', 'Floating menu'], ['panels', 'Small panels'], ['side', 'Side panel'], ['column', 'One column']], values: {}, state: { design: 'floating', changed: [] }, apply() {} };
  return { ed, ta: (k) => k, menu: { formPref: 'wide', foldsPref: 'left', extraPref: 'shown', capListPref: 'list', capAddPref: 'head', shortcutsPref: 'pinned', designsPref: 'row' }, setMenuFormPref() {}, setFoldsPref() {}, setExtraPref() {}, setCapListPref() {}, setCapAddPref() {}, setShortcutsPref() {}, setDesignsPref() {}, designs };
}

/** A setting by its id. */
const row = (id) => SETTINGS_GROUPS.flatMap((g) => g.settings).find((s) => s.id === id);

test('every setting names keys the admin base holds, and reads its value through the context', () => {
  const c = ctx();
  for (const band of SETTINGS_BANDS) {
    assert.ok(dict[band.labelKey], `${band.id}: ${band.labelKey}`);
    assert.ok(dict[band.tipKey], `${band.id}: ${band.tipKey}`);
  }
  for (const group of SETTINGS_GROUPS) {
    assert.ok(dict[group.labelKey], `${group.id}: ${group.labelKey}`);
    if (group.tipKey) assert.ok(dict[group.tipKey], `${group.id}: ${group.tipKey}`);
    for (const s of group.settings) {
      assert.ok(dict[s.labelKey], `${s.id}: ${s.labelKey}`);
      assert.ok(dict[s.tipKey], `${s.id}: ${s.tipKey}`);
      if (s.placeholderKey) assert.ok(dict[s.placeholderKey], `${s.id}: ${s.placeholderKey}`);
      assert.notEqual(s.get(c), undefined, `${s.id} reads a value`);
      if (s.options) assert.ok(s.options(c).length >= 2, `${s.id} offers a choice`);
    }
  }
});

test('every option of a pictured setting has its picture, and no picture is drawn for an option that is gone', () => {
  const c = ctx();
  for (const group of SETTINGS_GROUPS) {
    for (const s of group.settings) {
      if (!s.look) continue;
      const ids = s.options(c).map(([id]) => id);
      for (const id of ids) assert.ok(settingPicture(s.look, id), `${s.look}/${id}`);
      assert.deepEqual(picturedIds(s.look).sort(), [...ids].sort(), `${s.look} draws exactly its options`);
    }
  }
  assert.equal(settingPicture('layout', 'nonsense'), null);
  // The looks that set the tools apart by area are offered only with a form whose tools belong to areas, or while chosen.
  const looks = (form, chosen = 'squares') => SETTINGS_GROUPS.flatMap((g) => g.settings).find((x) => x.id === 'toolbarLook').options({ ...c, ed: { ...c.ed, toolbarPref: form, toolbarLookPref: chosen } }).map(([id]) => id);
  assert.ok(!looks('full').includes('areas') && looks('groups').includes('areas') && looks('panels').includes('capsule-areas'));
  assert.ok(looks('short', 'areas').includes('areas'));
  assert.ok(pictured(row('theme'), 'pictures'));
  assert.ok(!pictured(row('theme'), 'words'));
  assert.ok(pictured(row('adminDesign'), 'pictures'), 'the admin designs are chosen as the other looks are, from their pictures');
});

test('the stored place and picture choice fall to the dialog and to pictures', () => {
  assert.equal(settingsPlace(null), 'dialog');
  assert.equal(settingsPlace('panel'), 'panel');
  assert.equal(settingsPlace('sheet'), 'sheet');
  assert.equal(settingsPlace('popover'), 'dialog');
  assert.equal(settingsPictures(undefined), 'pictures');
  assert.equal(settingsPictures('words'), 'words');
});

test('the search keeps the settings a word of the query names, and the sheet splits the look from the rest', () => {
  const c = ctx();
  assert.ok(settingMatches(row('theme'), 'settings.THEME', c));
  assert.ok(!settingMatches(row('theme'), 'nothing-here', c));
  // With the search in every language, the context's match decides: a word of another language finds the setting.
  assert.ok(settingMatches(row('theme'), 'tema', { ...c, match: (text, q) => q === 'tema' && text === c.ta(row('theme').labelKey) }));
  // The admin design is found by a design's name.
  assert.deepEqual(visibleGroups('small panels', null, c).map((g) => g.id), ['design']);
  const all = visibleGroups('', null, c);
  assert.deepEqual(all.map((g) => g.id), ['design', 'menu', 'panels', 'open', 'canvas', 'look', 'editing', 'window', 'site', 'grid']);
  // A setting under another (`parent`) stands with it, so «After a pick» goes with «Panel menus» into the look and brings it into the rest.
  const look = visibleGroups('', 'look', c).flatMap((g) => g.settings);
  assert.ok(look.every((s) => s.look || look.some((p) => p.id === s.parent)));
  assert.ok(look.some((s) => s.design), 'the admin design stands with the looks');
  const plain = visibleGroups('', 'plain', c).flatMap((g) => g.settings);
  // A pictured setting stands on the plain side only beside its family: as the parent of a plain setting there, or as a child of that parent.
  assert.ok(plain.every((s) => !s.look || plain.some((child) => child.parent === s.id) || plain.some((p) => p.id === s.parent)));
  assert.deepEqual(new Set([...look, ...plain].map((s) => s.id)), new Set(all.flatMap((g) => g.settings).map((s) => s.id)));
  assert.deepEqual(visibleGroups('spellcheck', null, c).map((g) => [g.id, g.settings.map((s) => s.id)]), [['editing', ['spellcheck']]]);
  // The grid's size and snapping are the site's, shared, and how it is drawn this browser's own; a search for the grid finds all three.
  assert.deepEqual(visibleGroups('grid', null, c).map((g) => [g.id, g.settings.map((s) => s.id)]), [['editing', ['gridLook']], ['grid', ['gridSize', 'gridSnap']]]);
  assert.equal(row('gridSize').get(c), 16);
  assert.equal(row('gridSnap').get({ ...c, ed: { ...c.ed, grid: { size: 16, snap: false } } }), 'off');
  c.ed.siteDraft = null;
  assert.ok(!visibleGroups('', null, c).some((g) => g.id === 'site' || g.id === 'grid'));
});

test('the panel to start with stands under its choice only while «Always the same panel» is chosen, and a search for either shows both', () => {
  const c = ctx();
  const ids = (q) => visibleGroups(q, null, c).find((g) => g.id === 'window')?.settings.map((s) => s.id);
  assert.deepEqual(ids(''), ['panels']);
  c.ed.panelsPref = 'fixed';
  assert.deepEqual(ids(''), ['panels', 'panelsStart']);
  assert.deepEqual(ids('settings.panelsStart'), ['panels', 'panelsStart']);
  assert.deepEqual(ids('settings.panels'), ['panels', 'panelsStart']);
  c.ed.panelsPref = 'folded';
  c.ed.adminLayout = 'rail';
  const panels = SETTINGS_GROUPS.find((g) => g.id === 'window').settings.find((s) => s.id === 'panels');
  assert.equal(panels.get(c), 'reset', 'the folded column reads as no panel in a layout without the column');
});

test('the sections stand in three groups: the admin design with every part, Local settings with none, and This site, shared', () => {
  const c = ctx();
  assert.deepEqual(SETTINGS_BANDS.map((b) => b.id), ['design', 'local', 'site']);
  for (const group of SETTINGS_GROUPS) assert.ok(SETTINGS_BANDS.some((b) => b.id === group.band), `${group.id} stands in a group`);
  const bands = inBands(visibleGroups('', null, c));
  assert.deepEqual(bands.map((b) => [b.id, b.groups.map((g) => g.id)]), [['design', ['design', 'menu', 'panels', 'open', 'canvas']], ['local', ['look', 'editing', 'window']], ['site', ['site', 'grid']]]);
  const settings = (band) => SETTINGS_GROUPS.filter((g) => g.band === band).flatMap((g) => g.settings);
  assert.ok(settings('design')[0].design, 'the admin design stands first');
  assert.ok(settings('design').slice(1).every((s) => s.part), 'every row under the admin design is one of its parts');
  assert.ok(!settings('local').some((s) => s.part) && !settings('site').some((s) => s.part), 'no design sets a local or a shared setting');
  assert.ok(SETTINGS_GROUPS.filter((g) => g.band === 'site').every((g) => g.shared));
  // A search that leaves one section keeps its group alone.
  assert.deepEqual(inBands(visibleGroups('spellcheck', null, c)).map((b) => b.id), ['local']);
});

test('the element menu\'s «Folds» and «Settings in a group» say what each choice does in a tooltip of its own, and a choice without one shows none of its row\'s', () => {
  const c = ctx();
  for (const id of ['folds', 'extra']) {
    for (const [value, word, tip] of row(id).options(c)) {
      assert.ok(tip && tip !== word, `${id}: ${value} has a tooltip of its own`);
      assert.ok(dict[tip], `${id}: ${tip} in the admin base`);
      assert.notEqual(tip, row(id).tipKey, `${id}: ${value} is not the row\'s tooltip`);
    }
  }
  const choice = readFileSync(new URL('../editor/src/lib/Choice.svelte', import.meta.url), 'utf8');
  assert.match(choice, /aria-pressed=\{key\(v\) === key\(value\)\} data-tip=\{tip \?\? ''\}/, 'an empty data-tip stops the row\'s tooltip from showing over the option');
});


test('«Custom» shows its colours and hides «Light and dark», and a theme of Urd\'s the reverse; its row writes through setCustomColour', () => {
  const c = ctx();
  const shown = (theme) => visibleGroups('', null, { ...c, ed: { ...c.ed, adminTheme: theme } }).flatMap((g) => g.settings).map((s) => s.id);
  assert.ok(shown('custom').includes('customColours') && !shown('custom').includes('scheme'));
  assert.ok(!shown('grey').includes('customColours') && shown('grey').includes('scheme'));
  const calls = [];
  row('customColours').set({ ...c, ed: { ...c.ed, setCustomColour: (...a) => calls.push(a) } }, [2, '#eeeeee']);
  assert.deepEqual(calls, [[2, '#eeeeee']]);
});
