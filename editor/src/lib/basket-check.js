/**
 * Whether a site's baskets lead to a checkout, for the settings and the question before a publish.
 */
import { visitorLink, toHiddenPage } from '$engine/nav-model.js';
import { holdsCheckout } from '$engine/shop.js';
import { linkOf, hasLink } from './link-edit.js';

/** Whether a basket's checkout page is chosen, by its own link or the menu basket's, which a basket on a page follows; a page hidden from visitors is not. */
export const checkoutChosen = (own, menu, pages = []) => [own, menu].some((from) => hasLink(linkOf(from)) && !toHiddenPage(from, pages));

/** Whether a page's data holds a basket with no checkout page of its own. */
const looseBasket = (page, pages) => (page?.sections ?? []).some((section) =>
  (section.blocks ?? []).some((block) => block.type === 'cart' && visitorLink(block.props ?? {}, pages).missing));

/**
 * Whether visitors meet a basket that leads nowhere: neither it nor the menu's names a checkout page visitors can open, and no shown page holds one.
 * @param {object} site The site as it goes out
 * @param {(entry: object) => Promise<object|null>} read A page's data as it goes out
 * @returns {Promise<boolean>}
 */
export async function basketLeadsNowhere(site, read) {
  const pages = site?.pages ?? [];
  const menu = site?.nav?.cart ?? {};
  if (!visitorLink(menu, pages).missing) return false;
  const shown = await Promise.all(pages.filter((entry) => !entry.hidden).map((entry) => read(entry).catch(() => null)));
  if (shown.some(holdsCheckout)) return false;
  return menu.show === true || shown.some((page) => looseBasket(page, pages));
}
