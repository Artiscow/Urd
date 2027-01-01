/**
 * The top bar's search: its list's state, what it finds across the site, the suggestions for the selection, and the opening of what is chosen.
 */
import { ta } from '$engine/i18n.js';
import { toTopOf } from '$engine/totop.js';
import { SEARCH_FOLDS } from '../lib/search-index.js';
import { SECTION_SUGGESTED, blockSuggestions } from '../lib/search-suggestions.js';
import { DESTINATIONS, LOOSE_PANELS } from '../lib/destinations.js';
import { visibleGroups } from '../lib/settings-model.js';
import { readRecentEntries, rememberEntry, RECENT_KEY } from '../lib/site-search.js';
import { settingsContext } from './settings.svelte.js';
import { paletteState } from './palette.svelte.js';
import { shellState } from './shell.svelte.js';
import { pageState } from './page.svelte.js';
import { previewState } from './preview.svelte.js';
import { pluginsState } from './plugins.svelte.js';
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

/** The way to a place, its parts named in the order they are pressed. */
const way = (...parts) => parts.join(' › ');

/** Where a panel stands: `dest` its destination's word, and `place` with its tab's where the destination has tabs. */
function placeOf(panel) {
  const dest = DESTINATIONS.find((d) => d.tabs.includes(panel));
  const word = dest ? ta(`shell.${dest.id}`) : shellState.PANEL_LABELS[panel] ?? '';
  return { dest: word, place: dest?.tabs.length > 1 ? way(word, shellState.PANEL_LABELS[panel]) : word };
}

/** The folds a panel draws only while another choice asks for them, by `panel:fold`; tests/search-index.test.mjs holds them to the panels' {#if}. */
const FOLD_WHEN = {
  'phone:nav-phone-logo': (ed) => ed.siteDraft?.nav?.logo?.show !== false,
  'phone:totop-phone': (ed) => toTopOf(ed.siteDraft).show,
  'legal:terms': (ed) => Boolean(ed.legal?.terms?.shown),
  'access:how': (ed) => Boolean(ed.auth?.allowed),
};

/** The panels' folds and their rows, those drawn now, each opening its panel on its tab with the fold, or the row, marked. */
function panelEntries(ed) {
  const list = [];
  for (const f of SEARCH_FOLDS) {
    if (FOLD_WHEN[`${f.panel}:${f.fold}`] && !FOLD_WHEN[`${f.panel}:${f.fold}`](ed)) continue;
    const label = ta(f.key);
    const where = placeOf(f.panel);
    list.push({ id: `fold:${f.panel}:${f.fold}`, kind: 'setting', label, ...where, names: otherNames(`search.names.${f.panel}.${f.fold}`),
      run: () => shellState.showFold(f.panel, f.fold) });
    for (const key of f.rows) {
      const row = ta(key);
      if (!row || row === key || row === label) continue;
      list.push({ id: `row:${f.panel}:${f.fold}:${key}`, kind: 'setting', label: row, ...where, detail: label,
        run: () => shellState.showFold(f.panel, f.fold, { row }) });
    }
  }
  return list;
}

/** Each destination's tabs as places of their own, then the panels outside them and the Drafts window. */
function tabEntries() {
  const panel = (id, place) => ({ id: `panel:${id}`, kind: 'setting', label: shellState.PANEL_LABELS[id], dest: place, place, run: () => { shellState.activePanel = id; }, pin: true });
  return [
    ...DESTINATIONS.flatMap((dest) => dest.tabs.map((id) => panel(id, ta(`shell.${dest.id}`)))),
    ...LOOSE_PANELS.map((id) => panel(id, '')),
    ...(pageState.selectedBlock || pageState.activeSectionId ? [{ ...panel('properties', ''), run: pageState.openSelection }] : []),
    { id: 'panel:drafts', kind: 'setting', label: ta('panel.drafts'), run: () => draftsState.openDrafts(), pin: true },
  ];
}

/** Urd settings' rows, those shown now, each opening the settings at its row. */
function urdEntries(ed) {
  const c = settingsContext(ed);
  const title = ta('settings.title');
  return visibleGroups('', c).flatMap((group) => group.settings.filter((row) => !row.coming).map((row) => ({
    id: `urd:${row.id}`, kind: 'setting', label: ta(row.labelKey), dest: title, place: way(title, ta(group.labelKey)),
    names: otherNames(`search.names.urd.${row.id}`), run: () => shellState.openSettingsAt(row.id),
  })));
}

/** The palette's commands by kind: pages, things to add and actions; the panels stand above as places. */
const COMMAND_KINDS = { actions: 'action', pages: 'page', blocks: 'add', sections: 'add', plugins: 'action' };
const ADD_PLACES = { blocks: 'search.place.block', sections: 'search.place.section' };

function commandEntries() {
  return paletteState.buildCommands().filter((cmd) => COMMAND_KINDS[cmd.group]).map((cmd) => ({
    id: cmd.id, kind: COMMAND_KINDS[cmd.group], label: cmd.label, detail: ADD_PLACES[cmd.group] ? ta(ADD_PLACES[cmd.group]) : cmd.hint ?? '', run: cmd.run,
    pin: true,
  }));
}

/**
 * Every entry the search finds now: a setting with the place it stands in, and each with a `detail` told where two would read the same.
 * @param {object} ed The editor handle
 */
function buildEntries(ed) {
  return [...tabEntries(), ...panelEntries(ed), ...urdEntries(ed), ...commandEntries()];
}

/** A kind's name inside a sentence: in small letters, unless it is written in capitals alone. */
const inSentence = (name) => (name === name.toLocaleUpperCase() ? name : name.toLocaleLowerCase());

/** What an act of the selected block runs. */
const ACTS = { design: () => pageState.openDesignPicker(), image: () => pageState.openImageEditor() };

/** A selection's ways in as the list's rows: its acts, and its settings, each opened in its menu. */
const waysIn = (ways, section = false) => ways.map(({ words, label = ta(words), fold = '', act }) => ({
  id: `suggest:${words ?? label}`, kind: act ? 'action' : 'setting', label, run: act ? ACTS[act] : () => pageState.openSetting({ words: label, fold, section }),
}));

/**
 * The ways into what is selected, or into the site and the page with nothing selected; none for several blocks, or while a saved draft is looked at.
 * @param {Array<{ id: string }>} entries The entries the search finds now
 * @returns {Array<{ id: string, name: string, items: Array<object> }>}
 */
function suggestions(entries) {
  const block = pageState.selectedBlock;
  if (pageState.selectedCount > 1 || previewState.looking) return [];
  if (block?.type) {
    const plugins = pluginsState.pluginBlocks;
    const name = blocksState.BLOCK_LABELS[block.type] ?? plugins.find((b) => b.type === block.type)?.label ?? block.type;
    return [{ id: 'selected', name: ta('search.suggest.for', { name: inSentence(name) }), items: waysIn(blockSuggestions(block, plugins)) }];
  }
  if (pageState.activeSectionId) return [{ id: 'selected', name: ta('search.suggest.for', { name: inSentence(ta('lbl.section')) }), items: waysIn(SECTION_SUGGESTED, true) }];
  const { pageId } = pageState;
  return [
    { id: 'site', name: ta('search.suggest.forSite'), items: ['fold:theme:colours', 'fold:theme:typography'].map((id) => entries.find((e) => e.id === id)).filter(Boolean) },
    { id: 'page', name: ta('search.suggest.forPage'), items: pageId ? [{ id: 'suggest:search-title', kind: 'setting', label: ta('lbl.searchTitle'), run: () => pageSettingsState.openSearchTitle(pageId) }] : [] },
  ];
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
