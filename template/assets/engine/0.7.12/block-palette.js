/**
 * The block palette: the kinds a new block can be, in the groups and order the Blocks panel and the canvas's «+ New block» menu share.
 */

import { adminIcon } from './admin-icons.js';

/** Every kind with its label, tooltip and picture; `files` adds its block from pictures on the computer, `action: 'designs'` opens the calendar's picker. */
export const PALETTE_KINDS = {
  'text': { labelKey: 'blocks.text', picture: adminIcon('textLines') },
  'text-box': { labelKey: 'ui.textBox', tipKey: 'tip.blocks.textBox', picture: adminIcon('textBox') },
  'button': { labelKey: 'blocks.button', picture: adminIcon('button') },
  'quote': { labelKey: 'blocks.quote', tipKey: 'tip.blocks.quote', picture: adminIcon('quote') },
  'icon': { labelKey: 'blocks.icon', tipKey: 'tip.blocks.icon', picture: adminIcon('star') },
  'image': { labelKey: 'blocks.image', tipKey: 'tip.webpAuto', files: 'one', picture: adminIcon('image') },
  'gallery': { labelKey: 'blocks.gallery', tipKey: 'tip.blocks.gallery', picture: adminIcon('gallery') },
  'gallery-images': { labelKey: 'ui.galleryWithImages', tipKey: 'tip.blocks.galleryImages', files: 'many', block: 'gallery', picture: adminIcon('galleryImages') },
  'video': { labelKey: 'blocks.video', tipKey: 'tip.blocks.video', picture: adminIcon('video') },
  'audio': { labelKey: 'blocks.audio', tipKey: 'tip.blocks.audio', picture: adminIcon('audio') },
  'faq': { labelKey: 'blocks.faq', tipKey: 'tip.blocks.faq', picture: adminIcon('faq') },
  'timeline': { labelKey: 'blocks.timeline', tipKey: 'tip.blocks.timeline', picture: adminIcon('timeline') },
  'stats': { labelKey: 'blocks.stats', tipKey: 'tip.blocks.stats', picture: adminIcon('stats') },
  'table': { labelKey: 'blocks.table', tipKey: 'tip.blocks.table', picture: adminIcon('table') },
  'collection': { labelKey: 'blocks.collection', tipKey: 'tip.blocks.collection', picture: adminIcon('collection') },
  'calendar': { labelKey: 'blocks.calendar', tipKey: 'tip.blocks.calendar', picture: adminIcon('calendar') },
  'calendar-designs': { labelKey: 'ui.calendarDesigns', tipKey: 'tip.calendar.picker.open', action: 'designs', picture: adminIcon('calendarDesigns') },
  'map': { labelKey: 'blocks.map', tipKey: 'tip.blocks.map', picture: adminIcon('map') },
  'countdown': { labelKey: 'blocks.countdown', tipKey: 'tip.blocks.countdown', picture: adminIcon('countdown') },
  'form': { labelKey: 'blocks.form', tipKey: 'tip.blocks.form', picture: adminIcon('form') },
  'contact': { labelKey: 'blocks.contact', tipKey: 'tip.blocks.contact', picture: adminIcon('contact') },
  'privacy': { labelKey: 'blocks.privacy', tipKey: 'tip.blocks.privacy', picture: adminIcon('privacy') },
  'terms': { labelKey: 'blocks.terms', tipKey: 'tip.blocks.terms', picture: adminIcon('terms') },
  'share': { labelKey: 'blocks.share', tipKey: 'tip.blocks.share', picture: adminIcon('share') },
  'product': { labelKey: 'blocks.product', tipKey: 'tip.blocks.product', picture: adminIcon('product') },
  'cart': { labelKey: 'blocks.cart', tipKey: 'tip.blocks.cart', picture: adminIcon('cart') },
  'checkout': { labelKey: 'blocks.checkout', tipKey: 'tip.blocks.checkout', picture: adminIcon('card') },
  'ribbon': { labelKey: 'blocks.ribbon', tipKey: 'tip.blocks.ribbon', picture: adminIcon('ribbon') },
  'spacer': { labelKey: 'blocks.spacer', tipKey: 'tip.blocks.spacer', picture: adminIcon('spacer') },
  'shape-line': { labelKey: 'shape.line', picture: adminIcon('shapeLine') },
  'shape-arrow': { labelKey: 'shape.arrow', picture: adminIcon('shapeArrow') },
  'shape-circle': { labelKey: 'shape.circle', picture: adminIcon('shapeCircle') },
  'shape-rect': { labelKey: 'shape.rect', picture: adminIcon('shapeRect') },
  'shape-triangle': { labelKey: 'shape.triangle', picture: adminIcon('shapeTriangle') },
};

/** The groups in their order, each with its kinds in theirs; a group's picture in the canvas menu is its `icon` kind's. */
export const PALETTE_GROUPS = [
  { id: 'text', labelKey: 'blockGroup.text', icon: 'text', kinds: ['text', 'text-box', 'button', 'quote', 'icon'] },
  { id: 'media', labelKey: 'blockGroup.media', icon: 'image', kinds: ['image', 'gallery', 'gallery-images', 'video', 'audio'] },
  { id: 'facts', labelKey: 'blockGroup.facts', icon: 'stats', kinds: ['faq', 'timeline', 'stats', 'table', 'collection'] },
  { id: 'events', labelKey: 'blockGroup.events', icon: 'calendar', kinds: ['calendar', 'calendar-designs', 'map', 'countdown'] },
  { id: 'contact', labelKey: 'blockGroup.contact', icon: 'form', kinds: ['form', 'contact', 'share', 'privacy', 'terms'] },
  { id: 'shop', labelKey: 'blockGroup.shop', icon: 'cart', kinds: ['product', 'cart', 'checkout'] },
  { id: 'decor', labelKey: 'blockGroup.decor', icon: 'shape-circle', kinds: ['ribbon', 'shape-line', 'shape-arrow', 'shape-circle', 'shape-rect', 'shape-triangle', 'spacer'] },
];

/**
 * Whether the block lists offer the shop's blocks: the site's own choice (site.commerce.shop) when set, else whether it has a product catalogue.
 * @param {{commerce?: {shop?: boolean}}|undefined} siteSettings The `site` part of site.json
 * @param {boolean} hasProducts Whether a collection of kind products exists
 * @returns {boolean}
 */
export function shopOn(siteSettings, hasProducts) {
  const own = siteSettings?.commerce?.shop;
  return typeof own === 'boolean' ? own : Boolean(hasProducts);
}

/**
 * The palette's groups as a block list shows them: every group, the shop's only while the shop is on.
 * @param {boolean} shop
 * @returns {typeof PALETTE_GROUPS}
 */
export function paletteGroupsFor(shop) {
  return shop ? PALETTE_GROUPS : PALETTE_GROUPS.filter((g) => g.id !== 'shop');
}

/** The pictures of the two groups the canvas menu adds after the palette's own: the plugins' blocks and the owner's saved block groups. */
export const EXTRA_GROUP_PICTURES = {
  plugins: adminIcon('plugins'),
  templates: adminIcon('blocks'),
};

/** What the block lists begin with («Blocks shown first» in the Urd settings), the default first, and where the choice is stored. */
export const BLOCKS_FIRST = ['suggested', 'recent', 'off'];
export const BLOCKS_FIRST_KEY = 'urd-blocks-first';

/** Where this browser keeps the kinds added, newest first, each as often as it was added. */
export const ADDED_KEY = 'urd-recent-blocks';

/** How many additions are kept, and what one counts for each that came after it. */
const ADDED_KEPT = 30;
const ADDED_WEIGHT = 0.93;

/** The stored choice, or the default where it is none of them. */
export const blocksFirstOf = (raw) => (BLOCKS_FIRST.includes(raw) ? raw : BLOCKS_FIRST[0]);

/** The kinds of a stored list the palette holds; the list may be anything. */
const heldKinds = (list) => (Array.isArray(list) ? list.filter((kind) => typeof kind === 'string' && Object.hasOwn(PALETTE_KINDS, kind)) : []);

/**
 * The kinds added last, newest first, each once.
 * @param {unknown} list The additions as stored
 * @returns {string[]}
 */
export const recentKinds = (list) => [...new Set(heldKinds(list))];

/**
 * The kinds added most and most lately: each addition counts less the more that came after it, and of two alike the last added stands first.
 * @param {unknown} list The additions as stored
 * @returns {string[]}
 */
export function suggestedKinds(list) {
  const score = new Map();
  heldKinds(list).forEach((kind, i) => score.set(kind, (score.get(kind) ?? 0) + ADDED_WEIGHT ** i));
  return [...score].sort((a, b) => b[1] - a[1]).map(([kind]) => kind);
}

/** The additions after `kind` was added: the kind first, then those before it. */
export const rememberKind = (list, kind) => heldKinds([kind, ...heldKinds(list)]).slice(0, ADDED_KEPT);

/** The additions this browser keeps; none without storage. */
export function addedKinds() {
  try {
    return heldKinds(JSON.parse(localStorage.getItem(ADDED_KEY) ?? '[]'));
  } catch {
    return [];
  }
}

/** Keeps one more addition in this browser. */
export function noteKind(kind) {
  try {
    localStorage.setItem(ADDED_KEY, JSON.stringify(rememberKind(addedKinds(), kind)));
  } catch {
    // Without storage the lists begin with their groups.
  }
}

/** The choice as this browser keeps it. */
export function blocksFirst() {
  try {
    return blocksFirstOf(localStorage.getItem(BLOCKS_FIRST_KEY));
  } catch {
    return BLOCKS_FIRST[0];
  }
}

/**
 * The row over the groups: its heading's key and at most three kinds, or null while there is nothing to show.
 * @param {string} choice One of BLOCKS_FIRST
 * @param {unknown} list The additions as stored
 * @param {boolean} shop Whether the shop's kinds are offered
 * @returns {{ headingKey: string, kinds: string[] } | null}
 */
export function firstKinds(choice, list, shop) {
  if (choice === 'off') return null;
  const offered = new Set(paletteGroupsFor(shop).flatMap((g) => g.kinds));
  const kinds = (choice === 'recent' ? recentKinds(list) : suggestedKinds(list)).filter((kind) => offered.has(kind)).slice(0, 3);
  return kinds.length ? { headingKey: choice === 'recent' ? 'canvas.recent' : 'canvas.suggested', kinds } : null;
}

/** A kind's picture, or an empty string for a kind the palette does not hold. */
export function palettePicture(kind) {
  return PALETTE_KINDS[kind]?.picture ?? '';
}
