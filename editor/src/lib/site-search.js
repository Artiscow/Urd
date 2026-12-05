/**
 * The search across the site: its tabs, how an entry ranks against what is typed, a word a letter or two off, and the groups its list shows.
 */
import { normalize, rankLabel } from '$engine/palette-search.js';

/** The tabs, «All» first, and the kind of entry each other tab holds. */
export const SEARCH_TABS = ['all', 'setting', 'page', 'add', 'action'];

/** What «All» shows of each kind before its way to the tab. */
export const ALL_SHOWN = { setting: 5, page: 3, add: 3, action: 3 };

/** The rows shown with nothing typed: the entries opened last, and the suggestions for the selection. */
export const RECENT_SHOWN = 3;
export const SUGGEST_SHOWN = 3;

/** The words «Close to it» shows where nothing matches, and how far off a word may be. */
export const CLOSE_SHOWN = 3;
const CLOSE_MAX = 2;
const CLOSE_TYPED_MIN = 3;
const CLOSE_NAME_MIN = 4;

/** Where the entries opened last are kept, and how many. */
export const RECENT_KEY = 'urd-search-recent';
export const RECENT_MAX = 30;

/**
 * The edits between two words, or `max + 1` once it is past `max`.
 * @param {string} a
 * @param {string} b
 * @param {number} [max]
 * @returns {number}
 */
export function editDistance(a, b, max = CLOSE_MAX) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let least = i;
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      least = Math.min(least, row[j]);
    }
    if (least > max) return max + 1;
    prev = row;
  }
  return prev[b.length];
}

/**
 * An entry's rank for what is typed: -1 for its name exactly, then its name's rank, its other names' a half after; null for a miss.
 * @param {{ label: string, names?: string[] }} entry
 * @param {string} query
 * @param {(label: string, query: string) => number} [rank] rankLabel, or the engine's rankAny across the languages
 * @returns {{ rank: number, via: string|null }|null}
 */
export function rankEntry(entry, query, rank = rankLabel) {
  const q = normalize(query).trim();
  if (!q) return null;
  if (normalize(entry.label).trim() === q) return { rank: -1, via: null };
  let best = null;
  const take = (r, via) => {
    if (r >= 0 && (!best || r < best.rank)) best = { rank: r, via };
  };
  const own = rank(entry.label, query);
  take(own, null);
  for (const name of entry.names ?? []) take(normalize(name).trim() === q ? 0 : rank(name, query) + 0.5, name);
  // A name that matches on its own is shown without the other name that found it.
  return best && own >= 0 ? { rank: best.rank, via: null } : best;
}

/** The words of a name worth comparing letter by letter. */
const wordsOf = (text, min) => normalize(text).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= min);

/**
 * The entries whose name holds a word a letter or two off a typed word, the nearest first, at most CLOSE_SHOWN.
 * @template {{ label: string, names?: string[] }} T
 * @param {T[]} entries
 * @param {string} query
 * @returns {T[]}
 */
export function closeTo(entries, query) {
  const typed = wordsOf(query, CLOSE_TYPED_MIN);
  if (!typed.length) return [];
  return entries
    .map((entry, i) => {
      let best = CLOSE_MAX + 1;
      for (const word of [entry.label, ...(entry.names ?? [])].flatMap((name) => wordsOf(name, CLOSE_NAME_MIN))) {
        for (const t of typed) best = Math.min(best, editDistance(t, word));
      }
      return { entry, i, best };
    })
    .filter((x) => x.best > 0 && x.best <= CLOSE_MAX)
    .sort((a, b) => (a.best - b.best) || (a.i - b.i))
    .slice(0, CLOSE_SHOWN)
    .map((x) => x.entry);
}

/**
 * The list's groups: with nothing typed the shortcuts, the recent and the suggestions, or a tab's kind; else the hits by kind, or «Close to it».
 * @template {{ id: string, kind: string, label: string, names?: string[] }} T
 * @param {T[]} entries
 * @param {string} query
 * @param {string} tab
 * @param {{ rank?: (label: string, query: string) => number, recent?: string[], pinned?: string[], suggestions?: T[] }} [opts]
 * @returns {Array<{ id: string, items: Array<T & { via?: string|null }>, more?: number, kind?: string }>}
 */
export function arrangeSearch(entries, query, tab, { rank = rankLabel, recent = [], pinned = [], suggestions = [] } = {}) {
  const byId = new Map(entries.map((e) => [e.id, e]));
  if (!normalize(query).trim()) {
    if (tab !== 'all') {
      const items = entries.filter((e) => e.kind === tab);
      return items.length ? [{ id: tab, kind: tab, items }] : [];
    }
    const groups = [];
    const pins = pinned.map((id) => byId.get(id)).filter(Boolean);
    if (pins.length) groups.push({ id: 'shortcuts', items: pins });
    const last = recent.filter((id) => !pinned.includes(id)).map((id) => byId.get(id)).filter(Boolean).slice(0, RECENT_SHOWN);
    if (last.length) groups.push({ id: 'recent', items: last });
    if (suggestions.length) groups.push({ id: 'suggest', items: suggestions.slice(0, SUGGEST_SHOWN) });
    return groups;
  }
  const hits = entries
    .map((entry, i) => ({ entry, i, hit: rankEntry(entry, query, rank) }))
    .filter((x) => x.hit)
    .sort((a, b) => (a.hit.rank - b.hit.rank) || (a.i - b.i))
    .map((x) => ({ ...x.entry, via: x.hit.via }));
  const kinds = tab === 'all' ? SEARCH_TABS.slice(1) : [tab];
  const groups = [];
  for (const kind of kinds) {
    const all = hits.filter((e) => e.kind === kind);
    if (!all.length) continue;
    const shown = tab === 'all' ? all.slice(0, ALL_SHOWN[kind]) : all;
    groups.push({ id: kind, kind, items: shown, ...(all.length > shown.length ? { more: all.length } : {}) });
  }
  if (!groups.length) {
    const near = closeTo(tab === 'all' ? entries : entries.filter((e) => e.kind === tab), query);
    if (near.length) groups.push({ id: 'close', items: near });
  }
  return groups;
}

/**
 * The entry ids opened last with one more at their head, each once, at most RECENT_MAX.
 * @param {string[]} list
 * @param {string} id
 * @returns {string[]}
 */
export function rememberEntry(list, id) {
  return [id, ...list.filter((x) => x !== id)].slice(0, RECENT_MAX);
}

/**
 * The entry ids kept in a store, newest first; nothing for a store that holds no list.
 * @param {{ getItem: (key: string) => string|null }} storage
 * @returns {string[]}
 */
export function readRecentEntries(storage) {
  try {
    const list = JSON.parse(storage.getItem(RECENT_KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((id) => typeof id === 'string').slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

/**
 * Splits a name at the typed text for its match to be drawn bold: before, the match and after; the whole as before where it does not hold it.
 * @param {string} label
 * @param {string} query
 * @returns {[string, string, string]}
 */
export function matchParts(label, query) {
  const q = normalize(query).trim();
  const n = normalize(label);
  const at = q ? n.indexOf(q) : -1;
  if (at < 0) return [label, '', ''];
  return [label.slice(0, at), label.slice(at, at + q.length), label.slice(at + q.length)];
}
