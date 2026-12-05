/**
 * The top bar's search: its list's state, what it finds across the site, the suggestions for the selection, and the opening of what is chosen.
 */
import { ta } from '$engine/i18n.js';
import { BLOCK_DESIGNS } from '$engine/block-designs.js';
import { toTopOf } from '$engine/totop.js';
import { SEARCH_FOLDS } from '../lib/search-index.js';
import { foldValue } from '../lib/fold-values.js';
import { DESTINATIONS, LOOSE_PANELS } from '../lib/destinations.js';
import { visibleGroups } from '../lib/settings-model.js';
import { readRecentEntries, rememberEntry, RECENT_KEY } from '../lib/site-search.js';
import { settingsContext } from './admin-design.svelte.js';
import { paletteState } from './palette.svelte.js';
import { shellState } from './shell.svelte.js';
import { pageState } from './page.svelte.js';
import { previewState } from './preview.svelte.js';
import { bridgeState } from './bridge.svelte.js';
import { blocksState } from './blocks.svelte.js';
import { pageSettingsState } from './page-settings.svelte.js';
import { draftsState } from './drafts.svelte.js';

/** Whether the list stands open under the field, what is typed, and the tab shown. */
let open = $state(false);
let query = $state('');
let tab = $state('all');
/** The entries opened last, newest first, kept per browser. */
let recent = $state(readRecentEntries(typeof localStorage === 'undefined' ? { getItem: () => null } : localStorage));

/** A dictionary entry's words, or none where the key has no words of its own. */
const wordsOf = (key) => {
  const text = ta(key);
  return text && text !== key ? text : '';
};

/** Other names written for an entry in the admin language, comma separated. */
const otherNames = (key) => wordsOf(key).split(',').map((name) => name.trim()).filter(Boolean);

/** Where a panel stands: its destination's word, and its tab's where the destination has tabs. */
function placeOf(panel) {
  const dest = DESTINATIONS.find((d) => d.tabs.includes(panel));
  if (!dest) return shellState.PANEL_LABELS[panel] ?? '';
  return dest.tabs.length > 1 ? `${ta(`shell.${dest.id}`)} · ${shellState.PANEL_LABELS[panel]}` : ta(`shell.${dest.id}`);
}

/** The folds a panel draws only while another choice asks for them, by `panel:fold`; tests/search-index.test.mjs holds them to the panels' {#if}. */
const FOLD_WHEN = {
  'phone:nav-phone-logo': (ed) => ed.siteDraft?.nav?.logo?.show !== false,
  'phone:totop-phone': (ed) => toTopOf(ed.siteDraft).show,
  'legal:terms': (ed) => Boolean(ed.legal?.terms?.shown),
};

/** The panels' folds and their rows, those drawn now, each opening its panel on its tab with the fold, or the row, marked. */
function panelEntries(ed) {
  const list = [];
  for (const f of SEARCH_FOLDS) {
    if (FOLD_WHEN[`${f.panel}:${f.fold}`] && !FOLD_WHEN[`${f.panel}:${f.fold}`](ed)) continue;
    const label = ta(f.key);
    const place = placeOf(f.panel);
    list.push({ id: `fold:${f.panel}:${f.fold}`, kind: 'setting', label, place, value: foldValue(f.panel, f.fold, ed), names: otherNames(`search.names.${f.panel}.${f.fold}`),
      run: () => shellState.showFold(f.panel, f.fold) });
    for (const key of f.rows) {
      const row = ta(key);
      if (!row || row === key || row === label) continue;
      list.push({ id: `row:${f.panel}:${f.fold}:${key}`, kind: 'setting', label: row, place: `${place} · ${label}`,
        run: () => shellState.showFold(f.panel, f.fold, { row }) });
    }
  }
  return list;
}

/** Each destination's tabs as places of their own, then the panels outside them and the Drafts window. */
function tabEntries() {
  const panel = (id, place) => ({ id: `panel:${id}`, kind: 'setting', label: shellState.PANEL_LABELS[id], place, run: () => { shellState.activePanel = id; }, pin: true });
  return [
    ...DESTINATIONS.flatMap((dest) => dest.tabs.map((id) => panel(id, ta(`shell.${dest.id}`)))),
    ...[...LOOSE_PANELS, 'properties'].map((id) => panel(id, '')),
    { id: 'panel:drafts', kind: 'setting', label: ta('panel.drafts'), place: '', run: () => draftsState.openDrafts(), pin: true },
  ];
}

/** A row's value in Urd settings, as its choice reads, a number or a word. */
function settingValue(row, c) {
  try {
    const now = row.get?.(c);
    if (now === undefined || now === null) return '';
    const options = typeof row.options === 'function' ? row.options(c) : null;
    const option = options?.find((o) => (Array.isArray(o) ? o[0] : o) === now);
    if (option) return Array.isArray(option) ? String(option[1]) : String(option);
    return typeof now === 'boolean' ? ta(now ? 'common.on' : 'common.off') : String(now);
  } catch {
    return '';
  }
}

/** Urd settings' rows, those shown now, each opening the settings at its row. */
function urdEntries(ed) {
  const c = settingsContext(ed);
  const title = ta('settings.title');
  return visibleGroups('', null, c).flatMap((group) => group.settings.map((row) => ({
    id: `urd:${row.id}`, kind: 'setting', label: ta(row.labelKey), place: `${title} · ${ta(group.labelKey)}`, value: settingValue(row, c),
    names: otherNames(`search.names.urd.${row.id}`), run: () => shellState.openSettingsAt(row.id),
  })));
}

/** The palette's commands by kind: pages, things to add and actions; the panels stand above as places. */
const COMMAND_KINDS = { actions: 'action', pages: 'page', blocks: 'add', sections: 'add', plugins: 'action' };
const ADD_PLACES = { blocks: 'search.place.block', sections: 'search.place.section' };

function commandEntries() {
  return paletteState.buildCommands().filter((cmd) => COMMAND_KINDS[cmd.group]).map((cmd) => ({
    id: cmd.id, kind: COMMAND_KINDS[cmd.group], label: cmd.label, place: ADD_PLACES[cmd.group] ? ta(ADD_PLACES[cmd.group]) : cmd.hint ?? '', run: cmd.run,
    pin: true,
  }));
}

/**
 * Every entry the search finds now.
 * @param {object} ed The editor handle
 */
function buildEntries(ed) {
  return [...tabEntries(), ...panelEntries(ed), ...urdEntries(ed), ...commandEntries()];
}

/** Opens Add on one of its tabs. */
function openAdd(tabId) {
  shellState.destTabs.add = tabId;
  shellState.openDestination('add');
}

/**
 * Up to three things to do with what is selected, or with the page where nothing is, with the words of their heading.
 * @returns {{ title: string, items: Array<{ id: string, kind: string, label: string, run: () => void }> }}
 */
function suggestions() {
  const block = pageState.selectedBlock;
  const sectionId = block?.sectionId ?? pageState.activeSectionId;
  const items = [];
  const add = (id, label, run) => items.push({ id: `suggest:${id}`, kind: 'action', label, run });
  if (block?.type) {
    const name = blocksState.BLOCK_LABELS[block.type] ?? block.type;
    if (BLOCK_DESIGNS[block.type]) add('design', ta('search.suggest.design'), () => { pageState.designPicker = { kind: 'block', blockId: block.blockId }; });
    add('duplicate', ta('canvas.ctx.duplicate'), () => previewState.bridge?.sendDuplicate());
    add('phone', ta('search.suggest.phone'), () => shellState.lookOnPhone(pageState.pageId, block.sectionId));
    return { title: ta('search.suggest.for', { name: name.toLocaleLowerCase() }), items };
  }
  if (sectionId) {
    add('block', ta('search.suggest.addBlock'), () => openAdd('blocks'));
    add('duplicate-section', ta('search.suggest.duplicateSection'), () => bridgeState.handleDuplicateSection({ sectionId }));
    add('phone', ta('search.suggest.phone'), () => shellState.lookOnPhone(pageState.pageId, sectionId));
    return { title: ta('search.suggest.forSection'), items };
  }
  if (pageState.pageId) add('page-settings', ta('ui.pageSettings'), () => pageSettingsState.openPageSettings(pageState.pageId));
  add('section', ta('search.suggest.addSection'), () => openAdd('sections'));
  add('preview', ta('ui.preview'), () => previewState.toggleChrome());
  return { title: ta('search.suggest.forPage'), items };
}

/** Remembers the entry and opens it; the list closes and the field lets the focus go first. */
function openEntry(entry) {
  if (!entry) return;
  if (!entry.id.startsWith('suggest:')) {
    recent = rememberEntry(recent, entry.id);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
    } catch { /* a full store keeps no recent list */ }
  }
  open = false;
  query = '';
  tab = 'all';
  entry.run?.();
}

export const searchState = {
  get searchOpen() { return open; },
  /** Closing the list empties the field and goes back to «All». */
  set searchOpen(v) {
    open = Boolean(v);
    if (!open) {
      query = '';
      tab = 'all';
    }
  },
  get searchQuery() { return query; },
  set searchQuery(v) { query = String(v ?? ''); },
  get searchTab() { return tab; },
  set searchTab(v) { tab = v; },
  get searchRecent() { return recent; },
  buildSearchEntries: buildEntries,
  searchSuggestions: suggestions,
  openSearchEntry: openEntry,
};
