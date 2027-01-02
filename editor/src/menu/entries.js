/**
 * The entries of a block's list that open from a row in Content: which a block has, and what a row and the settings' head say of each.
 */
import { ta } from '$engine/i18n.js';
import { iconSvg } from '$engine/icons.js';
import { iconName } from '../lib/icons.js';
import { swatchCss } from '../lib/swatch.js';
import { ENTRY } from '$engine/block-parts.js';

/** The kinds a form's field can have, in the order the settings offer them. */
export const FIELD_KINDS = ['text', 'email', 'tel', 'textarea', 'select', 'checkbox', 'radio', 'date'];

/** A field's kind by name. */
export const fieldKind = (type) => {
  const kind = FIELD_KINDS.includes(type) ? type : 'text';
  return ta(`form.type${kind[0].toUpperCase()}${kind.slice(1)}`);
};

/**
 * A calendar's source as the settings edit it: a site calendar's reference, a bare address, or an address with a name or a colour.
 * @param {string|object} src
 * @returns {{ ref: string, url: string, name: string, color: string }}
 */
export function calSource(src) {
  if (src && typeof src === 'object' && 'calendar' in src) return { ref: String(src.calendar ?? ''), url: '', name: '', color: '' };
  if (src && typeof src === 'object') return { ref: '', url: src.url ?? '', name: src.name ?? '', color: src.color ?? '' };
  return { ref: '', url: typeof src === 'string' ? src : '', name: '', color: '' };
}

/** A picture's file by its name, empty for one that is not published yet. */
export const fileName = (src) => (/^(data|blob):/.test(src ?? '') ? '' : (src ?? '').split(/[?#]/)[0].split('/').pop());

/** What an entry without a name of its own is called, in grey. */
const nameless = (name, word) => (name ? { name } : { name: word, faint: true });

/** Each list: its prop, its scope line, the settings of an entry by name, what names an entry (its place without an id), and its face (OpenList.svelte). */
const LISTS = {
  timeline: {
    prop: 'items', scope: 'scope.of.event', words: ['ph.tlYear', 'lbl.title', 'entry.text'],
    face: (item) => ({ before: item.year ?? '', ...nameless(item.title, ta('entry.event')) }),
  },
  form: {
    prop: 'fields', scope: 'scope.of.field', words: ['lbl.linkLabel', 'form.kind', 'form.optionsPh', 'form.required'], key: (field) => field.id,
    face: (field) => ({ ...nameless(field.label, ta('form.fieldFallback')), detail: fieldKind(field.type) }),
  },
  gallery: {
    prop: 'images', scope: 'scope.of.galleryImage', words: ['lbl.altText', 'lbl.link', 'canvas.bar.editImage', 'ui.replaceImage'],
    face: (img) => ({ name: img.alt || fileName(img.src) || ta('blocks.image'), src: img.src, lacks: img.alt ? '' : ta('menu.noAlt') }),
  },
  share: {
    prop: 'links', scope: 'scope.of.link', words: ['blocks.icon', 'lbl.name', 'lbl.link'], key: (link) => link.id,
    face: (link) => ({
      name: link.label || iconName(link.icon) || ta('lbl.link'), faint: !link.url,
      src: link.image || '', icon: link.image ? '' : (iconSvg(link.icon) ?? ''), needs: link.url ? '' : ta('entry.noAddress'),
    }),
  },
  calendar: {
    prop: 'sources', scope: 'scope.of.ownCalendar', words: ['calendar.sourceUrl', 'calendar.sourceName', 'lbl.color', 'calendar.saveToSite'], has: (src) => !calSource(src).ref,
    face: (src) => {
      const { name, url, color } = calSource(src);
      return { ...nameless(name || url, ta('entry.calendar')), swatch: swatchCss(color), needs: url.trim() ? '' : ta('entry.noAddress') };
    },
  },
};

/** Whether what stands open is an entry of a list, by its id. */
export const isEntry = (id) => typeof id === 'string' && id.startsWith(ENTRY);

/**
 * The entries of a block's list in their order, none for a block without one. `index` is an entry's place in the prop.
 * @param {{ type: string, props: object } | null | undefined} block
 * @returns {{ id: string, index: number, scope: string, name: string, before?: string, faint?: boolean, src?: string, swatch?: string, icon?: string, detail?: string, needs?: string, lacks?: string }[]}
 */
export function entriesOf(block) {
  const list = LISTS[block?.type];
  if (!list) return [];
  return (block.props[list.prop] ?? []).flatMap((item, index) => (list.has?.(item) === false ? []
    : [{ id: `${ENTRY}${list.key?.(item) ?? index}`, index, scope: list.scope, ...list.face(item) }]));
}

/** The names of the settings each entry of a block's list has, as one line of words for the menu's search. */
export const settingsOf = (block) => (LISTS[block?.type]?.words ?? []).map((key) => ta(key)).join(' ');

/** A list's entries as they stand, for one that goes by its place: what each holds, a long text by its length and its end. Null where they have ids. */
export function seenIn(block) {
  const list = LISTS[block?.type];
  const short = (_, v) => (typeof v === 'string' && v.length > 200 ? `${v.length} ${v.slice(-60)}` : v);
  return list && !list.key ? (block.props[list.prop] ?? []).map((item) => JSON.stringify(item, short)) : null;
}

/**
 * Where an entry stands after its list has changed: in its place, where it was moved to, or still there while it is the one changed; -1 once it is gone.
 * @param {string[]} was The list as it was seen last (seenIn)
 * @param {string[]} now
 * @param {number} at Its place then
 */
export function placeNow(was, now, at) {
  if (now[at] === was[at]) return at;
  const found = now.flatMap((one, i) => (one === was[at] ? [i] : [])).sort((a, b) => Math.abs(a - at) - Math.abs(b - at));
  return found[0] ?? (now.length === was.length ? at : -1);
}
