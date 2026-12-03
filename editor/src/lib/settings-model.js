/**
 * The Urd settings as data, drawn by each window they open in: the groups, their sections, and each setting's kind and the fields it reads and writes.
 */
import { panelsPrefIn } from './panels-start.js';
import { MENU_FORMS, FOLDS_MODES, EXTRA_MODES, SHORTCUTS_MODES, DESIGN_CHOICES, TOOLBAR_FORMS, TOOLBAR_LOOKS, AREA_LOOKS, TOOL_FORMS, TOOLBAR_SIZES, TOOLBAR_DESIGNS, TOOLBAR_PHONE_PLACES, CAP_LISTS, CAP_ADD_FORMS, CAP_ADD_LISTS } from '../menu/forms.js';

/** The element menu's forms as the settings show them: the three beside the block, then the two docked. */
const MENU_FORM_ORDER = ['wide', 'narrow', 'tabs', 'docked', 'docked-tabs'].filter((id) => MENU_FORMS.includes(id));

/** The bar's looks as the settings show them, by kind: glass, dark, white, the filled and large ones, the ones set apart by area, and the captions. */
const TOOLBAR_LOOK_ORDER = ['glass-accent', 'glass', 'glass-capsule', 'strip', 'capsule', 'white', 'squares', 'large', 'large-capsule', 'soft', 'areas', 'capsule-areas', 'captions'].filter((id) => TOOLBAR_LOOKS.includes(id));

/** Where the settings open: a dialog with the groups down its left, a panel in the panel column, or a sheet with the look choices left and the rest right. */
export const SETTINGS_PLACES = ['dialog', 'panel', 'sheet'];

/** The stored place, the dialog for anything else. */
export function settingsPlace(raw) {
  return SETTINGS_PLACES.includes(raw) ? raw : 'dialog';
}

/** How a look choice is shown: as a picture of each choice, or as words in a dropdown. */
export function settingsPictures(raw) {
  return raw === 'words' ? 'words' : 'pictures';
}

/**
 * The window's three groups, in the list's order: the admin layout (ADR-0030), the settings kept in this browser, and the site's own, shared by everyone.
 */
export const SETTINGS_BANDS = [
  { id: 'design', labelKey: 'settings.band.design', tipKey: 'tip.settings.band.design' },
  { id: 'local', labelKey: 'settings.band.local', tipKey: 'tip.settings.band.local' },
  { id: 'site', labelKey: 'settings.group.site', tipKey: 'tip.settings.shared', shared: true },
];

/** Whether the layout opens menus of folds, so their look and «After a pick» have something to set. */
const menusShown = (c) => {
  if (c.ed.adminLayout === 'panel-tabs') return c.ed.panelTabMenus === true;
  if (c.ed.adminLayout === 'sidebar') return c.ed.sidebarFolds === 'flyout';
  return true;
};

/** The sections, each in its group (`band`): `kind` is choice, seg, range, text or custom, `parent` draws one under its own, `part` marks an admin design's part. */
export const SETTINGS_GROUPS = [
  {
    id: 'design',
    band: 'design',
    labelKey: 'adminDesign.row',
    tipKey: 'tip.settings.band.design',
    settings: [
      { id: 'adminDesign', design: true, labelKey: 'adminDesign.row', tipKey: 'tip.adminDesign.row', kind: 'choice', look: 'adminDesign',
        options: (c) => c.designs.options, get: (c) => c.designs.state.design, set: (c, v) => c.designs.apply(v) },
    ],
  },
  {
    id: 'menu',
    band: 'design',
    labelKey: 'settings.group.menu',
    tipKey: 'tip.settings.group.menu',
    settings: [
      // Where the menu opens, the beside-the-block forms first and the docked ones after them.
      { id: 'menuWidth', part: true, labelKey: 'settings.menuWidth', tipKey: 'tip.settings.menuWidth', kind: 'choice', look: 'menuWidth',
        options: (c) => MENU_FORM_ORDER.map((id) => [id, c.ta(`opt.menuForm.${id}`)]),
        get: (c) => c.menu.formPref, set: (c, v) => c.setMenuFormPref(v) },
      // The chips jump between areas that stand under each other, so a form with tabs offers them only while they are chosen.
      { id: 'shortcuts', part: true, labelKey: 'adminPart.shortcuts', tipKey: 'tip.adminPart.shortcuts', kind: 'choice', look: 'shortcuts',
        options: (c) => SHORTCUTS_MODES.filter((id) => id !== 'chips' || !['tabs', 'docked-tabs'].includes(c.menu.formPref) || c.menu.shortcutsPref === 'chips')
          .map((id) => [id, c.ta(`opt.shortcuts.${id}`)]),
        get: (c) => c.menu.shortcutsPref, set: (c, v) => c.setShortcutsPref(v) },
      { id: 'folds', part: true, labelKey: 'adminPart.folds', tipKey: 'tip.adminPart.folds', kind: 'seg',
        options: (c) => FOLDS_MODES.map((id) => [id, c.ta(`opt.folds.${id}`), c.ta(`tip.opt.folds.${id}`)]),
        get: (c) => c.menu.foldsPref, set: (c, v) => c.setFoldsPref(v) },
      { id: 'extra', part: true, labelKey: 'adminPart.extra', tipKey: 'tip.adminPart.extra', kind: 'seg',
        options: (c) => EXTRA_MODES.map((id) => [id, c.ta(`opt.extraSettings.${id}`), c.ta(`tip.opt.extraSettings.${id}`)]),
        get: (c) => c.menu.extraPref, set: (c, v) => c.setExtraPref(v) },
      // The way to add a capability (ADR-0031), and under it how the list it opens is drawn, for the ways that open one.
      { id: 'capAdd', part: true, labelKey: 'adminPart.capAdd', tipKey: 'tip.adminPart.capAdd', kind: 'choice', look: 'capAdd',
        options: (c) => CAP_ADD_FORMS.map((id) => [id, c.ta(`opt.capAdd.${id}`)]),
        get: (c) => c.menu.capAddPref, set: (c, v) => c.setCapAddPref(v) },
      { id: 'capList', part: true, parent: 'capAdd', labelKey: 'adminPart.capList', tipKey: 'tip.adminPart.capList', kind: 'seg',
        when: (c) => CAP_ADD_LISTS.includes(c.menu.capAddPref),
        options: (c) => CAP_LISTS.map((id) => [id, c.ta(`opt.capList.${id}`)]),
        get: (c) => c.menu.capListPref, set: (c, v) => c.setCapListPref(v) },
      { id: 'designs', part: true, labelKey: 'adminPart.designs', tipKey: 'tip.adminPart.designs', kind: 'choice', look: 'designs',
        options: (c) => DESIGN_CHOICES.map((id) => [id, c.ta(`opt.designChoice.${id}`)]),
        get: (c) => c.menu.designsPref, set: (c, v) => c.setDesignsPref(v) },
    ],
  },
  {
    id: 'panels',
    band: 'design',
    labelKey: 'settings.group.panels',
    tipKey: 'tip.settings.group.panels',
    settings: [
      { id: 'layout', part: true, labelKey: 'settings.layout', tipKey: 'tip.settings.layout', kind: 'choice', look: 'layout',
        options: (c) => c.ed.ADMIN_LAYOUT_OPTIONS, get: (c) => c.ed.adminLayout, set: (c, v) => c.ed.setAdminLayout(v) },
      // The sidebar of words shows a panel's folds under the open panel's word, or beside each word.
      { id: 'sidebarFolds', part: true, parent: 'layout', labelKey: 'settings.sidebarFolds', tipKey: 'tip.settings.sidebarFolds', kind: 'choice', look: 'sidebarFolds',
        when: (c) => c.ed.adminLayout === 'sidebar',
        options: (c) => c.ed.SIDEBAR_FOLDS_OPTIONS, get: (c) => c.ed.sidebarFolds, set: (c, v) => c.ed.setSidebarFolds(v) },
      // The panel's own tabs open no menus unless they are switched on.
      { id: 'panelTabMenus', part: true, parent: 'layout', labelKey: 'settings.panelTabMenus', tipKey: 'tip.settings.panelTabMenus', kind: 'seg',
        when: (c) => c.ed.adminLayout === 'panel-tabs',
        options: (c) => [['on', c.ta('common.on')], ['off', c.ta('common.off')]],
        get: (c) => (c.ed.panelTabMenus ? 'on' : 'off'), set: (c, v) => c.ed.setPanelTabMenus(v) },
      // The menus of folds, wherever the layout opens them (menusShown).
      { id: 'tabMenus', part: true, labelKey: 'settings.tabMenus', tipKey: 'tip.settings.tabMenus', kind: 'choice', look: 'tabMenus',
        when: menusShown,
        options: (c) => c.ed.TAB_MENU_OPTIONS, get: (c) => c.ed.tabMenus, set: (c, v) => c.ed.setTabMenus(v) },
      { id: 'tabMenuStay', part: true, parent: 'tabMenus', labelKey: 'settings.tabMenuStay', tipKey: 'tip.settings.tabMenuStay', kind: 'seg',
        when: menusShown,
        options: (c) => [['close', c.ta('opt.tabMenuStay.close')], ['stay', c.ta('opt.tabMenuStay.stay')]],
        get: (c) => c.ed.tabMenuStay, set: (c, v) => c.ed.setTabMenuStay(v) },
    ],
  },
  {
    id: 'open',
    band: 'design',
    labelKey: 'settings.group.open',
    tipKey: 'tip.settings.group.open',
    settings: [
      { id: 'linkEditor', part: true, labelKey: 'settings.linkEditor', tipKey: 'tip.settings.linkEditor', kind: 'choice', look: 'linkEditor',
        options: (c) => [['dialog', c.ta('opt.linkEditor.dialog')], ['popover', c.ta('opt.linkEditor.popover')]],
        get: (c) => c.ed.linkEditorPref, set: (c, v) => c.ed.setLinkEditor(v) },
      { id: 'pageSettings', part: true, labelKey: 'settings.pageSettings', tipKey: 'tip.settings.pageSettings', kind: 'choice', look: 'pageSettings',
        options: (c) => c.ed.PAGE_SETTINGS_OPTIONS, get: (c) => c.ed.pageSettingsPref, set: (c, v) => c.ed.setPageSettingsPref(v) },
      { id: 'collectionsLayout', part: true, labelKey: 'settings.collectionsLayout', tipKey: 'tip.settings.collectionsLayout', kind: 'choice', look: 'collectionsLayout',
        options: (c) => c.ed.COLLECTIONS_LAYOUT_OPTIONS, get: (c) => c.ed.collectionsLayout, set: (c, v) => c.ed.setCollectionsLayout(v) },
      { id: 'csvPreview', part: true, labelKey: 'settings.csvPreview', tipKey: 'tip.settings.csvPreview', kind: 'choice', look: 'csvPreview',
        options: (c) => c.ed.CSV_PREVIEW_OPTIONS, get: (c) => c.ed.csvPreviewPref, set: (c, v) => c.ed.setCsvPreview(v) },
      // The Phone panel's blocks in their order: in a column of their own at the stage's right edge, by default, first in the panel, or in a fold under its settings.
      { id: 'phonePanel', part: true, labelKey: 'settings.phonePanel', tipKey: 'tip.settings.phonePanel', kind: 'choice', look: 'phonePanel',
        options: (c) => c.ed.PHONE_PANEL_OPTIONS, get: (c) => c.ed.phonePanelPref, set: (c, v) => c.ed.setPhonePanel(v) },
      // How the column on the right is drawn, while the order stands there.
      { id: 'phoneColumn', part: true, parent: 'phonePanel', labelKey: 'settings.phoneColumn', tipKey: 'tip.settings.phoneColumn', kind: 'choice', look: 'phoneColumn',
        when: (c) => c.ed.phonePanelPref === 'dock',
        options: (c) => c.ed.PHONE_COLUMN_OPTIONS, get: (c) => c.ed.phoneColumnPref, set: (c, v) => c.ed.setPhoneColumn(v) },
      { id: 'place', part: true, labelKey: 'settings.place', tipKey: 'tip.settings.place', kind: 'choice', look: 'place',
        options: (c) => c.ed.SETTINGS_PLACE_OPTIONS, get: (c) => c.ed.settingsPlace, set: (c, v) => c.ed.setSettingsPlace(v) },
    ],
  },
  {
    id: 'canvas',
    band: 'design',
    labelKey: 'settings.group.canvas',
    tipKey: 'tip.settings.group.canvas',
    settings: [
      { id: 'toolbar', part: true, labelKey: 'adminPart.toolbar', tipKey: 'tip.adminPart.toolbar', kind: 'choice', look: 'toolbar',
        options: (c) => TOOLBAR_FORMS.map((id) => [id, c.ta(`opt.toolbar.${id}`)]), get: (c) => c.ed.toolbarPref, set: (c, v) => c.ed.setToolbar(v) },
      // The looks that set the tools apart by area are offered with the forms whose tools belong to areas, or while chosen; they stand by kind (TOOLBAR_LOOK_ORDER).
      { id: 'toolbarLook', part: true, parent: 'toolbar', labelKey: 'adminPart.toolbarLook', tipKey: 'tip.adminPart.toolbarLook', kind: 'choice', look: 'toolbarLook',
        options: (c) => TOOLBAR_LOOK_ORDER.filter((id) => !AREA_LOOKS.includes(id) || TOOL_FORMS.includes(c.ed.toolbarPref) || c.ed.toolbarLookPref === id)
          .map((id) => [id, c.ta(`opt.toolbarLook.${id}`)]),
        get: (c) => c.ed.toolbarLookPref, set: (c, v) => c.ed.setToolbarLook(v) },
      { id: 'toolbarSize', part: true, parent: 'toolbar', labelKey: 'settings.toolbarSize', tipKey: 'tip.settings.toolbarSize', kind: 'seg',
        options: (c) => ['small', 'regular', 'medium', 'large'].filter((id) => TOOLBAR_SIZES.includes(id)).map((id) => [id, c.ta(`opt.toolbarSize.${id}`)]), get: (c) => c.ed.toolbarSizePref, set: (c, v) => c.ed.setToolbarSize(v) },
      // What the design button on a block's bar opens, on every form of the bar: the small window by default or the full one, the full one first.
      { id: 'toolbarDesign', part: true, parent: 'toolbar', labelKey: 'adminPart.toolbarDesign', tipKey: 'tip.adminPart.toolbarDesign', kind: 'seg',
        options: (c) => ['full', 'small'].filter((id) => TOOLBAR_DESIGNS.includes(id)).map((id) => [id, c.ta(`opt.toolbarDesign.${id}`)]), get: (c) => c.ed.toolbarDesignPref, set: (c, v) => c.ed.setToolbarDesign(v) },
      // The gear on a bar whose tools open the settings themselves; the other forms always have it.
      { id: 'toolbarGear', part: true, parent: 'toolbar', labelKey: 'adminPart.toolbarGear', tipKey: 'tip.adminPart.toolbarGear', kind: 'seg',
        when: (c) => TOOL_FORMS.includes(c.ed.toolbarPref),
        options: (c) => [['on', c.ta('opt.showHide.show')], ['off', c.ta('opt.showHide.hide')]], get: (c) => c.ed.toolbarGearPref, set: (c, v) => c.ed.setToolbarGear(v) },
      // The phone button on every bar but the full bar of actions, which always has it.
      { id: 'toolbarPhone', part: true, parent: 'toolbar', labelKey: 'adminPart.toolbarPhone', tipKey: 'tip.adminPart.toolbarPhone', kind: 'seg',
        when: (c) => c.ed.toolbarPref !== 'full',
        options: (c) => [['on', c.ta('opt.showHide.show')], ['off', c.ta('opt.showHide.hide')]], get: (c) => c.ed.toolbarPhonePref, set: (c, v) => c.ed.setToolbarPhone(v) },
      // Where the bars stand in the phone view: on the page as on the desktop, by default, beside the phone, or in both places at once.
      { id: 'toolbarPhonePlace', part: true, parent: 'toolbar', labelKey: 'adminPart.toolbarPhonePlace', tipKey: 'tip.adminPart.toolbarPhonePlace', kind: 'seg',
        options: (c) => TOOLBAR_PHONE_PLACES.map((id) => [id, c.ta(`opt.toolbarPhonePlace.${id}`)]), get: (c) => c.ed.toolbarPhonePlacePref, set: (c, v) => c.ed.setToolbarPhonePlace(v) },
      { id: 'addBlockMenu', part: true, labelKey: 'settings.addBlockMenu', tipKey: 'tip.settings.addBlockMenu', kind: 'choice', look: 'addBlock',
        options: (c) => [['side', c.ta('settings.addBlockMenuSide')], ['slim', c.ta('settings.addBlockMenuSlim')]],
        get: (c) => c.ed.addBlockMenuPref, set: (c, v) => c.ed.setAddBlockMenu(v) },
      { id: 'layoutPicker', part: true, labelKey: 'settings.layoutPicker', tipKey: 'tip.settings.layoutPicker', kind: 'choice', look: 'layoutPicker',
        options: (c) => [['strip', c.ta('settings.layoutPickerStrip')], ['menu', c.ta('settings.layoutPickerMenu')]],
        get: (c) => c.ed.layoutPickerPref, set: (c, v) => c.ed.setLayoutPicker(v) },
    ],
  },
  {
    id: 'look',
    band: 'local',
    labelKey: 'settings.group.look',
    settings: [
      { id: 'theme', labelKey: 'settings.theme', tipKey: 'topbar.adminTheme.title', kind: 'choice', look: 'theme', pictureState: (c) => ({ custom: c.ed.adminCustom ?? c.ed.adminFive }),
        options: (c) => c.ed.ADMIN_THEMES, get: (c) => c.ed.adminTheme, set: (c, v) => { c.ed.adminTheme = v; } },
      { id: 'customColours', parent: 'theme', labelKey: 'settings.customColours', tipKey: 'tip.settings.customColours', kind: 'custom', when: (c) => c.ed.adminTheme === 'custom',
        get: (c) => c.ed.adminCustom ?? c.ed.adminFive, set: (c, [index, hex]) => c.ed.setCustomColour(index, hex) },
      { id: 'scheme', parent: 'theme', labelKey: 'settings.scheme', tipKey: 'tip.settings.scheme', kind: 'seg', when: (c) => c.ed.adminTheme !== 'custom',
        options: (c) => c.ed.ADMIN_SCHEMES, get: (c) => c.ed.adminScheme, set: (c, v) => { c.ed.adminScheme = v; } },
      { id: 'textSize', labelKey: 'settings.textSize', tipKey: 'tip.settings.textSize', kind: 'range', min: 100, max: 200, step: 10, unit: '%', onRelease: true,
        get: (c) => c.ed.adminTextSize, set: (c, v) => { c.ed.adminTextSize = v; } },
      { id: 'density', labelKey: 'settings.density', tipKey: 'tip.settings.density', kind: 'seg',
        options: (c) => c.ed.DENSITY_OPTIONS, get: (c) => c.ed.adminDensity, set: (c, v) => { c.ed.adminDensity = v; } },
      { id: 'corners', labelKey: 'settings.corners', tipKey: 'tip.settings.corners', kind: 'seg',
        options: (c) => c.ed.CORNERS_OPTIONS, get: (c) => c.ed.adminCorners, set: (c, v) => { c.ed.adminCorners = v; } },
      { id: 'moreContrast', labelKey: 'settings.moreContrast', tipKey: 'tip.settings.moreContrast', kind: 'seg',
        options: (c) => c.ed.MORE_CONTRAST_OPTIONS, get: (c) => c.ed.moreContrast, set: (c, v) => { c.ed.moreContrast = v; } },
      { id: 'selectionColour', labelKey: 'settings.selectionColour', tipKey: 'tip.settings.selectionColour', kind: 'seg',
        options: (c) => c.ed.SELECTION_COLOUR_OPTIONS, get: (c) => c.ed.selectionColour, set: (c, v) => { c.ed.selectionColour = v; } },
      { id: 'language', labelKey: 'settings.language', tipKey: 'topbar.language.title', kind: 'choice',
        options: (c) => [['auto', c.ta('lang.auto')], ...c.ed.adminLangOptions()], get: (c) => c.ed.adminLangChoice, set: (c, v) => c.ed.setAdminLang(v) },
      { id: 'press', labelKey: 'settings.press', tipKey: 'tip.settings.press', kind: 'choice', look: 'press',
        options: (c) => c.ed.PRESS_OPTIONS, get: (c) => c.ed.pressFeel, set: (c, v) => c.ed.setPressFeel(v) },
      { id: 'canvasCover', labelKey: 'settings.canvasCover', tipKey: 'tip.settings.canvasCover', kind: 'choice', look: 'canvasCover',
        options: (c) => c.ed.CANVAS_COVER_OPTIONS, get: (c) => c.ed.canvasCover, set: (c, v) => c.ed.setCanvasCover(v) },
      { id: 'phoneView', labelKey: 'settings.phoneView', tipKey: 'tip.settings.phoneView', kind: 'choice', look: 'phoneView',
        options: (c) => c.ed.PHONE_VIEW_OPTIONS, get: (c) => c.ed.phoneView, set: (c, v) => { c.ed.phoneView = v; } },
      { id: 'pictures', labelKey: 'settings.pictures', tipKey: 'tip.settings.pictures', kind: 'seg',
        options: (c) => c.ed.SETTINGS_PICTURES_OPTIONS, get: (c) => c.ed.settingsPictures, set: (c, v) => c.ed.setSettingsPictures(v) },
    ],
  },
  {
    id: 'editing',
    band: 'local',
    labelKey: 'settings.group.editing',
    settings: [
      { id: 'spellcheck', labelKey: 'settings.spellcheck', tipKey: 'tip.settings.spellcheck', kind: 'seg',
        options: (c) => [['on', c.ta('common.on')], ['off', c.ta('common.off')]],
        get: (c) => c.ed.spellcheckPref, set: (c, v) => c.ed.setSpellcheck(v) },
      { id: 'dragMark', labelKey: 'settings.dragMark', tipKey: 'tip.settings.dragMark', kind: 'choice', look: 'dragMark',
        options: (c) => c.ed.DRAG_MARK_OPTIONS, get: (c) => c.ed.dragMark, set: (c, v) => c.ed.setDragMark(v) },
      { id: 'gridLook', labelKey: 'settings.gridLook', tipKey: 'tip.gridLook', kind: 'choice', look: 'gridLook',
        options: (c) => c.ed.GRID_LOOK_OPTIONS, get: (c) => c.ed.gridLook, set: (c, v) => c.ed.setGridLook(v) },
      // The canvas's guides and a drag's marks (guide-colours.js): how equal gaps show, the guides' colour and strength, and the snap colour.
      { id: 'gapLook', labelKey: 'settings.gapLook', tipKey: 'tip.settings.gapLook', kind: 'choice', look: 'gapLook',
        options: (c) => c.ed.GAP_LOOK_OPTIONS, get: (c) => c.ed.gapLook, set: (c, v) => c.ed.setGapLook(v) },
      { id: 'guideColour', labelKey: 'settings.guideColour', tipKey: 'tip.settings.guideColour', kind: 'choice', look: 'guideColour',
        options: (c) => c.ed.GUIDE_COLOUR_OPTIONS, get: (c) => c.ed.guideColour, set: (c, v) => c.ed.setGuideColour(v) },
      { id: 'guideStrength', parent: 'guideColour', labelKey: 'settings.guideStrength', tipKey: 'tip.settings.guideStrength', kind: 'choice', look: 'guideStrength',
        options: (c) => c.ed.GUIDE_STRENGTH_OPTIONS, get: (c) => c.ed.guideStrength, set: (c, v) => c.ed.setGuideStrength(v) },
      // Auto's tile shows the colour it picks here, and a colour close to one of the site's carries a mark (settings-pictures.js).
      { id: 'snapColour', labelKey: 'settings.snapColour', tipKey: 'tip.settings.snapColour', kind: 'choice', look: 'snapColour', pictureState: (c) => c.ed.snapState,
        options: (c) => c.ed.SNAP_COLOUR_OPTIONS, get: (c) => c.ed.snapColour, set: (c, v) => c.ed.setSnapColour(v) },
    ],
  },
  {
    id: 'window',
    band: 'local',
    labelKey: 'settings.group.window',
    settings: [
      { id: 'panels', labelKey: 'settings.panels', tipKey: 'tip.settings.panels', kind: 'choice',
        options: (c) => c.ed.PANELS_PREF_OPTIONS, get: (c) => panelsPrefIn(c.ed.panelsPref, c.ed.adminLayout), set: (c, v) => c.ed.setPanelsPref(v) },
      { id: 'panelsStart', parent: 'panels', labelKey: 'settings.panelsStart', tipKey: 'tip.settings.panelsStart', kind: 'choice',
        when: (c) => c.ed.panelsPref === 'fixed',
        options: (c) => c.ed.PANELS_START_OPTIONS, get: (c) => c.ed.panelsStart, set: (c, v) => c.ed.setPanelsStart(v) },
    ],
  },
  {
    id: 'site',
    band: 'site',
    labelKey: 'settings.group.site',
    tipKey: 'tip.settings.shared',
    shared: true,
    when: (c) => !!c.ed.siteDraft,
    settings: [
      { id: 'updateNotice', labelKey: 'settings.updateNotice', tipKey: 'tip.settings.updateNotice', kind: 'choice', look: 'updateNotice',
        options: (c) => c.ed.UPDATE_NOTICE_OPTIONS, get: (c) => c.ed.siteDraft?.admin?.updateNotice ?? 'dot', set: (c, v) => c.ed.setUpdateNotice(v) },
      { id: 'analytics', labelKey: 'lbl.analyticsToken', tipKey: 'tip.analytics', kind: 'text', placeholderKey: 'ph.analyticsToken',
        get: (c) => c.ed.siteDraft?.analytics?.token ?? '', set: (c, v) => c.ed.setAnalyticsToken(v) },
    ],
  },
  {
    id: 'grid',
    band: 'site',
    labelKey: 'settings.group.grid',
    tipKey: 'tip.settings.shared',
    shared: true,
    when: (c) => !!c.ed.siteDraft,
    settings: [
      { id: 'gridSize', labelKey: 'settings.gridSize', tipKey: 'tip.settings.gridSize', kind: 'range', min: 4, max: 96, step: 2, unit: 'px',
        get: (c) => c.ed.grid?.size ?? 16, set: (c, v) => c.ed.setGrid('size', v) },
      { id: 'gridSnap', labelKey: 'lbl.gridSnap', tipKey: 'tip.gridSnap', kind: 'seg',
        options: (c) => [['on', c.ta('common.on')], ['off', c.ta('common.off')]],
        get: (c) => (c.ed.grid?.snap === false ? 'off' : 'on'), set: (c, v) => c.ed.setGrid('snap', v === 'on') },
    ],
  },
];

/** Whether a setting has a picture per option: a `look` and the pictures on. */
export function pictured(setting, pictures) {
  return setting.kind === 'choice' && !!setting.look && pictures === 'pictures';
}

/** Whether a setting answers to a search: the query in its name or one of its options, through `c.match` where the context has it, else as typed. */
export function settingMatches(setting, query, c) {
  const q = (query ?? '').trim().toLowerCase();
  if (!q) return true;
  const words = [c.ta(setting.labelKey), ...(setting.options ? setting.options(c).map(([, label]) => label) : [])];
  return words.some((w) => (c.match ? c.match(String(w), q) : String(w).toLowerCase().includes(q)));
}

/**
 * The sections whose settings answer the search, on the side `only` asks for ('look', 'plain' or null).
 * A setting stands and falls with its parent.
 */
export function visibleGroups(query, only, c) {
  const out = [];
  for (const group of SETTINGS_GROUPS) {
    if (group.when && !group.when(c)) continue;
    const live = group.settings.filter((s) => !s.when || s.when(c));
    const keep = new Set();
    for (const s of live) {
      if (only === 'look' && !s.look) continue;
      if (only === 'plain' && s.look) continue;
      if (!settingMatches(s, query, c)) continue;
      keep.add(s.id);
      if (s.parent) keep.add(s.parent);
    }
    for (const s of live) if (s.parent && keep.has(s.parent)) keep.add(s.id);
    const settings = live.filter((s) => keep.has(s.id));
    if (settings.length) out.push({ ...group, settings });
  }
  return out;
}

/** The sections as their groups hold them, in the groups' order; a group with no section left is dropped. */
export function inBands(groups) {
  return SETTINGS_BANDS.map((band) => ({ ...band, groups: groups.filter((g) => g.band === band.id) })).filter((b) => b.groups.length);
}
