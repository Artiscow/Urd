/**
 * What every block's settings share: when the height is given, the parts later versions bring, what the phone shares, and what the «Phone» row says.
 */
import { DRAWS_NOTHING, followsContent } from '$engine/push-model.js';
import { GRID_VIEWS, galleryView } from '$engine/gallery-model.js';

/** Whether the block's content, its ratio or its grid sets its height, so the frame's own number is not typed. */
export const heightGiven = (block) => followsContent(block) || (block.type === 'gallery' && GRID_VIEWS.includes(galleryView(block.props?.view)));

/** The coming parts, by the tab they stand in, each with the version that brings it. */
const COMING = {
  placement: [{ key: 'coming.lock', version: 'v0.7.47' }, { key: 'coming.alignMatch', version: 'v0.8' }],
  style: [{ key: 'coming.opacity', version: 'v0.7.47' }],
};

/**
 * The coming parts a block's tab shows: a shape's opacity is its shape window's, and a block that draws nothing has none.
 * @param {'placement'|'style'} area
 * @param {{ type: string }} block
 * @returns {{ key: string, version: string }[]}
 */
export function comingIn(area, block) {
  if (area === 'style' && (block.type === 'shape' || DRAWS_NOTHING.has(block.type))) return [];
  return COMING[area] ?? [];
}

/** The groups in Content, by their folds' ids, whose settings a phone shares with the desktop. */
const SHARED = new Set(['btn-link', 'cal-sources', 'cart-checkout', 'checkout-order', 'collection-source', 'contact-parts', 'faq-questions', 'form-fields',
  'gallery-images', 'icon-icon', 'img-image', 'map-place', 'product-catalog', 'ribbon-words', 'share-services', 'table-shape', 'tl-events', 'video-what']);

/** Whether a group says «Shared with the desktop» while the admin is used on a phone. */
export const sharedOnPhone = (id) => SHARED.has(id);

/** What the row says for the one thing that is the phone's own, by the part's id (phone-own.js). */
const ONE = {
  words: 'phone.own.words',
  size: 'phone.own.size',
  height: 'phone.own.height',
  place: 'phone.own.place',
  width: 'phone.own.width',
  order: 'phone.own.order',
  sticky: 'cap.sticky',
  motion: 'phone.own.motion',
  gap: 'phone.own.space',
  above: 'phone.own.space',
  below: 'phone.own.space',
  readable: 'phone.own.readable',
  list: 'phone.own.order',
};

/**
 * The words on the «Phone» row: hidden or shown on phones only, else the one thing that is the phone's own, or how many there are.
 * @param {{ hideMobile?: boolean, hideDesktop?: boolean }} block
 * @param {string[]} own The ids of the parts that are the phone's own
 * @param {string} [design] The phone design's name
 * @returns {{ key?: string, params?: object, text?: string }}
 */
export function phoneSays(block, own, design = '') {
  if (block.hideMobile) return { key: 'lbl.phoneHidden' };
  if (block.hideDesktop) return { key: 'lbl.phoneOnly' };
  const parts = own.filter((id) => (id === 'design' ? design : ONE[id]));
  if (!parts.length) return { key: 'settings.phone.same' };
  if (parts.length > 1) return { key: 'phone.own.count', params: { n: parts.length } };
  return parts[0] === 'design' ? { text: design } : { key: ONE[parts[0]] };
}
