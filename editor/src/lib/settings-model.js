/**
 * The Urd settings as data (ADR-0030), drawn by each place they open in: the groups of «You» and the site's own, each setting's kind, default and field.
 */
import { TEXT_SIZE } from './layout.js';
import { PANELS_START_DEFAULT } from './panels-start.js';
import { DEFAULT_THEME } from './admin-themes.js';

const SOON = 'v0.7.43';

/** A setting's word for its value, among its options. */
const wordFor = (setting, c) => setting.options?.(c).find(([id]) => id === setting.get(c))?.[1] ?? '';

/**
 * The groups, those with `shared` the site's own and the others the person's («You»); `values` names the rows a closed group says.
 */
export const SETTINGS_GROUPS = [
  // `standard` is the default a row goes back to, `parent` sets it in under another, `inside` draws it in there, `coming` is its version, `whereKey` where it acts.
  {
    id: 'look',
    labelKey: 'settings.group.look',
    values: ['theme', 'scheme', 'corners'],
    settings: [
      { id: 'theme', labelKey: 'settings.theme', tipKey: 'topbar.adminTheme.title', kind: 'look', look: 'theme', standard: DEFAULT_THEME, pictureState: (c) => ({ custom: c.ed.adminCustom ?? c.ed.adminFive }),
        options: (c) => c.ed.ADMIN_THEMES, get: (c) => c.ed.adminTheme, set: (c, v) => { c.ed.adminTheme = v; } },
      { id: 'scheme', parent: 'theme', inside: true, labelKey: 'settings.scheme', kind: 'seg', standard: 'system', when: (c) => c.ed.adminTheme !== 'custom',
        options: (c) => c.ed.ADMIN_SCHEMES, get: (c) => c.ed.adminScheme, set: (c, v) => { c.ed.adminScheme = v; } },
      // Custom's colours have no default to go back to: they are kept, and stand again once Custom is chosen again.
      { id: 'customColours', parent: 'theme', labelKey: 'settings.customColours', tipKey: 'tip.settings.customColours', kind: 'custom', when: (c) => c.ed.adminTheme === 'custom',
        get: (c) => c.ed.adminCustom ?? c.ed.adminFive, set: (c, [index, hex]) => c.ed.setCustomColour(index, hex) },
      { id: 'selectionColour', labelKey: 'settings.selectionColour', tipKey: 'tip.settings.selectionColour', kind: 'seg', standard: 'blue',
        options: (c) => c.ed.SELECTION_COLOUR_OPTIONS, get: (c) => c.ed.selectionColour, set: (c, v) => { c.ed.selectionColour = v; } },
      { id: 'corners', labelKey: 'settings.corners', tipKey: 'tip.settings.corners', kind: 'seg', standard: 'medium',
        options: (c) => c.ed.CORNERS_OPTIONS, get: (c) => c.ed.adminCorners, set: (c, v) => { c.ed.adminCorners = v; } },
      { id: 'press', labelKey: 'settings.press', tipKey: 'tip.settings.press', kind: 'look', look: 'press', standard: 'ripple',
        options: (c) => c.ed.PRESS_OPTIONS, get: (c) => c.ed.pressFeel, set: (c, v) => c.ed.setPressFeel(v) },
      { id: 'canvasCover', labelKey: 'settings.canvasCover', tipKey: 'tip.settings.canvasCover', kind: 'look', look: 'canvasCover', standard: 'circle',
        options: (c) => c.ed.CANVAS_COVER_OPTIONS, get: (c) => c.ed.canvasCover, set: (c, v) => c.ed.setCanvasCover(v) },
      { id: 'phoneView', labelKey: 'settings.phoneView', whereKey: 'settings.where.tabletOrComputer', tipKey: 'tip.settings.phoneView', kind: 'look', look: 'phoneView', standard: 'outline',
        options: (c) => c.ed.PHONE_VIEW_OPTIONS, get: (c) => c.ed.phoneView, set: (c, v) => { c.ed.phoneView = v; } },
    ],
  },
  {
    id: 'size',
    labelKey: 'settings.group.size',
    values: ['textSize', 'density'],
    settings: [
      { id: 'textSize', labelKey: 'settings.textSize', tipKey: 'tip.settings.textSize', kind: 'range', standard: TEXT_SIZE.min, min: TEXT_SIZE.min, max: TEXT_SIZE.max, step: TEXT_SIZE.step, unit: '%', onRelease: true,
        most: (c) => c.ed.adminTextSizeMost,
        get: (c) => c.ed.adminTextSize, chosen: (c) => c.ed.adminTextSizeChosen, set: (c, v) => { c.ed.adminTextSize = v; } },
      { id: 'density', labelKey: 'settings.density', tipKey: 'tip.settings.density', kind: 'seg', standard: 'comfortable',
        options: (c) => c.ed.DENSITY_OPTIONS, get: (c) => c.ed.adminDensity, set: (c, v) => { c.ed.adminDensity = v; } },
      { id: 'moreContrast', labelKey: 'settings.moreContrast', tipKey: 'tip.settings.moreContrast', kind: 'seg', standard: 'system',
        options: (c) => c.ed.MORE_CONTRAST_OPTIONS, get: (c) => c.ed.moreContrast, set: (c, v) => { c.ed.moreContrast = v; } },
      { id: 'smallTabs', labelKey: 'settings.smallTabs', tipKey: 'tip.settings.smallTabs', kind: 'seg', standard: 'grey',
        options: (c) => c.ed.SMALL_TABS_OPTIONS, get: (c) => c.ed.smallTabs, set: (c, v) => { c.ed.smallTabs = v; } },
    ],
  },
  {
    id: 'panels',
    labelKey: 'settings.group.panels',
    values: ['panelHover', 'searchPlace'],
    settings: [
      { id: 'panelHover', labelKey: 'settings.panelHover', whereKey: 'settings.where.mouse', tipKey: 'tip.settings.panelHover', kind: 'seg', standard: 'rest',
        options: (c) => c.ed.PANEL_HOVER_OPTIONS, get: (c) => c.ed.panelHover, set: (c, v) => c.ed.setPanelHover(v) },
      { id: 'selectionPlace', labelKey: 'settings.selectionPlace', whereKey: 'settings.where.computer', tipKey: 'tip.settings.selectionPlace', kind: 'seg', standard: 'card',
        options: (c) => c.ed.SELECTION_PLACE_OPTIONS, get: (c) => c.ed.selectionPlace, set: (c, v) => c.ed.setSelectionPlace(v) },
      { id: 'searchPlace', labelKey: 'settings.searchPlace', whereKey: 'settings.where.computer', tipKey: 'tip.settings.searchPlace', kind: 'seg', standard: 'middle',
        options: (c) => c.ed.SEARCH_PLACE_OPTIONS, get: (c) => c.ed.searchPlace, set: (c, v) => c.ed.setSearchPlace(v) },
      { id: 'panels', labelKey: 'settings.panels', tipKey: 'tip.settings.panels', kind: 'choice', standard: 'remember',
        options: (c) => c.ed.PANELS_PREF_OPTIONS, get: (c) => c.ed.panelsPref, set: (c, v) => c.ed.setPanelsPref(v) },
      { id: 'panelsStart', parent: 'panels', labelKey: 'settings.panelsStart', tipKey: 'tip.settings.panelsStart', kind: 'choice', standard: PANELS_START_DEFAULT,
        when: (c) => c.ed.panelsPref === 'fixed',
        options: (c) => c.ed.PANELS_START_OPTIONS, get: (c) => c.ed.panelsStart, set: (c, v) => c.ed.setPanelsStart(v) },
      /* `perBrowser`: each browser keeps its own choice, which the row says. */
      { id: 'layout', labelKey: 'settings.layout', perBrowser: true, kind: 'choice', standard: 'window',
        options: (c) => c.ed.LAYOUT_OPTIONS, get: (c) => c.ed.layoutChoice, set: (c, v) => { c.ed.layoutChoice = v; } },
    ],
  },
  {
    id: 'editing',
    labelKey: 'settings.group.editing',
    values: ['dragMark', 'spellcheck'],
    settings: [
      { id: 'textTools', labelKey: 'settings.textTools', whereKey: 'settings.where.tabletOrComputer', kind: 'seg', standard: 'strip',
        options: (c) => c.ed.TEXT_TOOLS_OPTIONS, get: (c) => c.ed.textTools, set: (c, v) => c.ed.setTextTools(v) },
      { id: 'textEditor', parent: 'textTools', labelKey: 'settings.textEditor', kind: 'seg', standard: 'solid', when: (c) => c.ed.textTools === 'strip',
        options: (c) => c.ed.TEXT_EDITOR_OPTIONS, get: (c) => c.ed.textEditor, set: (c, v) => c.ed.setTextEditor(v) },
      { id: 'numbers', labelKey: 'settings.numbers', coming: SOON },
      { id: 'dragMark', labelKey: 'settings.dragMark', tipKey: 'tip.settings.dragMark', kind: 'look', look: 'dragMark', standard: 'slot',
        options: (c) => c.ed.DRAG_MARK_OPTIONS, get: (c) => c.ed.dragMark, set: (c, v) => c.ed.setDragMark(v) },
      { id: 'spellcheck', labelKey: 'settings.spellcheck', tipKey: 'tip.settings.spellcheck', kind: 'seg', standard: 'on',
        options: (c) => [['on', c.ta('common.on')], ['off', c.ta('common.off')]], word: (c) => c.ta(`settings.said.spellcheck.${c.ed.spellcheckPref}`),
        get: (c) => c.ed.spellcheckPref, set: (c, v) => c.ed.setSpellcheck(v) },
      { id: 'blocksFirst', labelKey: 'settings.blocksFirst', tipKey: 'hint.settings.blocksFirst', kind: 'choice', standard: 'suggested',
        options: (c) => c.ed.BLOCKS_FIRST_OPTIONS, get: (c) => c.ed.blocksFirst, set: (c, v) => c.ed.setBlocksFirst(v) },
    ],
  },
  {
    id: 'guides',
    labelKey: 'settings.group.guides',
    values: ['gridLook', 'guideColour', 'snapColour'],
    settings: [
      { id: 'gridLook', labelKey: 'settings.gridLook', tipKey: 'tip.gridLook', kind: 'look', look: 'gridLook', standard: 'lines',
        options: (c) => c.ed.GRID_LOOK_OPTIONS, get: (c) => c.ed.gridLook, set: (c, v) => c.ed.setGridLook(v) },
      { id: 'gapLook', labelKey: 'settings.gapLook', tipKey: 'tip.settings.gapLook', kind: 'look', look: 'gapLook', standard: 'measures',
        options: (c) => c.ed.GAP_LOOK_OPTIONS, get: (c) => c.ed.gapLook, set: (c, v) => c.ed.setGapLook(v) },
      { id: 'guideColour', labelKey: 'settings.guideColour', tipKey: 'tip.settings.guideColour', kind: 'look', look: 'guideColour', standard: 'quiet',
        options: (c) => c.ed.GUIDE_COLOUR_OPTIONS, get: (c) => c.ed.guideColour, set: (c, v) => c.ed.setGuideColour(v) },
      { id: 'guideStrength', parent: 'guideColour', labelKey: 'settings.guideStrength', tipKey: 'tip.settings.guideStrength', kind: 'look', look: 'guideStrength', standard: 'medium',
        options: (c) => c.ed.GUIDE_STRENGTH_OPTIONS, get: (c) => c.ed.guideStrength, set: (c, v) => c.ed.setGuideStrength(v) },
      // Auto's tile shows the colour it picks here, and a colour close to one of the site's carries a mark (settings-pictures.js).
      { id: 'snapColour', labelKey: 'settings.snapColour', tipKey: 'tip.settings.snapColour', kind: 'look', look: 'snapColour', standard: 'auto', pictureState: (c) => c.ed.snapState,
        options: (c) => c.ed.SNAP_COLOUR_OPTIONS, get: (c) => c.ed.snapColour, set: (c, v) => c.ed.setSnapColour(v) },
    ],
  },
  {
    id: 'language',
    labelKey: 'settings.group.language',
    values: ['language'],
    settings: [
      // A language is a reload, so it is set after every other row (state/settings.svelte.js).
      { id: 'language', labelKey: 'settings.language', tipKey: 'topbar.language.title', kind: 'choice', standard: 'auto', reloads: true,
        options: (c) => [['auto', c.ta('lang.auto')], ...c.ed.adminLangOptions()], get: (c) => c.ed.adminLangChoice, set: (c, v) => c.ed.setAdminLang(v) },
      { id: 'weekNumbers', labelKey: 'settings.weekNumbers', coming: SOON },
      { id: 'singleKeys', labelKey: 'settings.singleKeys', coming: 'v0.7.49' },
    ],
  },
  {
    id: 'site',
    labelKey: 'settings.group.site',
    values: ['updateNotice'],
    shared: true,
    when: (c) => !!c.ed.siteDraft,
    settings: [
      { id: 'updateNotice', labelKey: 'settings.updateNotice', tipKey: 'tip.settings.updateNotice', kind: 'look', look: 'updateNotice',
        options: (c) => c.ed.UPDATE_NOTICE_OPTIONS, get: (c) => (c.ed.siteDraft?.admin?.updateNotice === 'none' ? 'none' : 'dot'), set: (c, v) => c.ed.setUpdateNotice(v) },
      { id: 'analytics', labelKey: 'lbl.analyticsToken', tipKey: 'tip.analytics', kind: 'text', placeholderKey: 'ph.analyticsToken',
        get: (c) => c.ed.siteDraft?.analytics?.token ?? '', set: (c, v) => c.ed.setAnalyticsToken(v) },
    ],
  },
  {
    id: 'grid',
    labelKey: 'settings.group.grid',
    values: ['gridSize', 'gridSnap'],
    shared: true,
    when: (c) => !!c.ed.siteDraft,
    settings: [
      { id: 'gridSize', labelKey: 'settings.gridSize', tipKey: 'tip.settings.gridSize', kind: 'range', min: 4, max: 96, step: 2, unit: 'px',
        get: (c) => c.ed.grid?.size ?? 16, set: (c, v) => c.ed.setGrid('size', v) },
      { id: 'gridSnap', labelKey: 'lbl.gridSnap', tipKey: 'tip.gridSnap', kind: 'seg', word: (c) => c.ta(`settings.said.snap.${c.ed.grid?.snap === false ? 'off' : 'on'}`),
        options: (c) => [['on', c.ta('common.on')], ['off', c.ta('common.off')]],
        get: (c) => (c.ed.grid?.snap === false ? 'off' : 'on'), set: (c, v) => c.ed.setGrid('snap', v === 'on') },
    ],
  },
];

/** A setting's name, and where it acts. */
export const nameOf = (setting, c) => [setting.labelKey, setting.whereKey].filter(Boolean).map((key) => c.ta(key)).join(' · ');

/** The group a row stands in. */
export const groupOfRow = (id) => SETTINGS_GROUPS.find((g) => g.settings.some((s) => s.id === id)) ?? null;

/** The rows of «You» that have a default to go back to: all of them, or those of one group. */
export const rowsToReset = (groupId = null) => SETTINGS_GROUPS.filter((g) => !g.shared && (!groupId || g.id === groupId)).flatMap((g) => g.settings).filter((s) => 'standard' in s);

/** A row's value as the owner chose it, where the window can draw another (`chosen`). */
export const chosenValue = (row, c) => (row.chosen ?? row.get)(c);

/** Whether a group holds a value of its own. */
export const holdsOwn = (groupId, c) => rowsToReset(groupId).some((s) => chosenValue(s, c) !== s.standard);

/** What a closed group says of itself: the words of the rows it names, those shown now, divided by dots. */
export function groupValue(group, c) {
  return group.values.map((id) => group.settings.find((s) => s.id === id)).filter((s) => s && (!s.when || s.when(c)))
    .map((s) => (s.word ? s.word(c) : s.kind === 'range' ? `${s.get(c)} ${s.unit}` : wordFor(s, c))).filter(Boolean).join(' · ');
}

/** Whether a setting answers to a search: the query in its name or one of its options, through `c.match` where the context has it, else as typed. */
export function settingMatches(setting, query, c) {
  const q = (query ?? '').trim().toLowerCase();
  if (!q) return true;
  const words = [c.ta(setting.labelKey), ...(setting.options ? setting.options(c).map(([, label]) => label) : [])];
  return words.some((w) => (c.match ? c.match(String(w), q) : String(w).toLowerCase().includes(q)));
}

/**
 * The groups whose settings answer the search, each with those rows alone; a group's own name brings all of it.
 * A setting stands and falls with its parent.
 */
export function visibleGroups(query, c) {
  const out = [];
  for (const group of SETTINGS_GROUPS) {
    if (group.when && !group.when(c)) continue;
    const live = group.settings.filter((s) => !s.when || s.when(c));
    const all = settingMatches({ labelKey: group.labelKey }, query, c);
    const keep = new Set();
    for (const s of live) {
      if (!all && !settingMatches(s, query, c)) continue;
      keep.add(s.id);
      if (s.parent) keep.add(s.parent);
    }
    for (const s of live) if (s.parent && keep.has(s.parent)) keep.add(s.id);
    const settings = live.filter((s) => keep.has(s.id));
    if (settings.length) out.push({ ...group, settings });
  }
  return out;
}
