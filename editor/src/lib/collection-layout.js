/**
 * The Collections panel's layouts and shared rules: stepping in to one entry (the default), two columns, or a table with the entry in a drawer.
 */

/** The layouts, the first the default. */
export const COLLECTION_LAYOUTS = ['drill', 'columns', 'table'];

/** The stored layout, the default for anything else. */
export function collectionLayoutOf(raw) {
  return COLLECTION_LAYOUTS.includes(raw) ? raw : 'drill';
}

/** Where a CSV import shows what it will do before it is stored, the first the default: a dialog, a step in the panel, or a table over the page cell by cell. */
export const CSV_PREVIEWS = ['dialog', 'panel', 'table'];

/** The stored import preview, the default for anything else. */
export function csvPreviewOf(raw) {
  return CSV_PREVIEWS.includes(raw) ? raw : 'dialog';
}

/** Whether the page keeps an entry where the panel puts it: a product always, another entry while it has no date, as the collection block sorts by date. */
export function movable(kind, entry) {
  return kind === 'products' || !entry?.date;
}

/** Whether another colour of the entry has the same name, read as a buyer reads it (case and spaces aside). */
export function sameColorName(colors, index) {
  const name = (colors?.[index]?.name ?? '').trim().toLowerCase();
  return Boolean(name) && colors.some((c, j) => j !== index && (c?.name ?? '').trim().toLowerCase() === name);
}

/**
 * Whether an entry answers a search: every word of the query in its title, text, date, badge, sizes or colour names; `plain` turns rich text into words.
 * @param {object} entry
 * @param {string} query
 * @param {(html: string) => string} plain
 */
export function entryMatches(entry, query, plain) {
  const words = String(query ?? '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = [
    plain(entry?.title ?? ''),
    plain(entry?.text ?? ''),
    entry?.date ?? '',
    entry?.badge ?? '',
    ...(Array.isArray(entry?.sizes) ? entry.sizes : []),
    ...(Array.isArray(entry?.colors) ? entry.colors.map((c) => c?.name ?? '') : []),
  ].join(' ').toLowerCase();
  return words.every((w) => hay.includes(w));
}

/**
 * An entry's place among the ids shown: its index, the count and its neighbours, for the arrows that step to the entry before or after.
 * @param {string[]} ids
 * @param {string} id
 * @returns {{index: number, count: number, prev: string|null, next: string|null}|null}
 */
export function entryPosition(ids, id) {
  const index = ids.indexOf(id);
  if (index < 0) return null;
  return { index, count: ids.length, prev: ids[index - 1] ?? null, next: ids[index + 1] ?? null };
}

/** The entry to choose once one is deleted: the one after it, else the one before, else none. */
export function afterRemoval(ids, id) {
  const at = entryPosition(ids, id);
  if (!at) return null;
  return at.next ?? at.prev;
}

/** The table's columns after the picture and title: a product's price, member price, sizes, colours and badge, another kind's date and text. */
export function tableColumns(kind) {
  if (kind === 'products') {
    return [
      { key: 'price', labelKey: 'lbl.price', numeric: true },
      { key: 'memberPrice', labelKey: 'lbl.memberPrice', numeric: true },
      { key: 'sizes', labelKey: 'lbl.sizes' },
      { key: 'colors', labelKey: 'lbl.colors' },
      { key: 'badge', labelKey: 'lbl.productBadge' },
    ];
  }
  return [
    { key: 'date', labelKey: 'lbl.date' },
    { key: 'text', labelKey: 'lbl.text' },
  ];
}

/** A cell's words, empty for a field the entry does not have. */
export function cellText(key, entry, plain) {
  const v = entry?.[key];
  if (v == null || v === '') return '';
  if (key === 'sizes') return Array.isArray(v) ? v.join(', ') : '';
  if (key === 'colors') return Array.isArray(v) ? v.map((c) => c?.name ?? '').filter(Boolean).join(', ') : '';
  if (key === 'text') return plain(String(v));
  return String(v);
}

/**
 * The collections a collection block can show: every one but the products, which the product block draws, and the one it already shows.
 * @param {string[]} ids
 * @param {Record<string, {kind?: string}>} view The collections by id
 * @param {string|null} [own] The block's collection
 */
export const blockSources = (ids, view, own = null) => ids.filter((id) => id === own || view[id]?.kind !== 'products');
