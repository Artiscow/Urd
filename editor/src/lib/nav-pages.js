/**
 * The menu's items as the site's pages come and go, at every level of its submenus. Pure.
 */

/**
 * The menu without a page: its items go, one with a submenu staying as its opener; a submenu left empty goes, and with it an opener without a link.
 * @param {Array<object>} items The items of a level, changed in place below it
 * @param {string} id The page's id
 * @returns {Array<object>} The level's items that stay
 */
export function withoutPage(items, id) {
  return items.filter((item) => {
    const linked = item.page === id;
    const opened = Boolean(item.children?.length);
    if (linked) {
      delete item.page;
      delete item.target;
    }
    if (item.children) {
      item.children = withoutPage(item.children, id);
      if (!item.children.length) delete item.children;
    }
    // An item the page has no part in stays as it is.
    return item.children || !(linked || opened) || item.page || item.href || item.target;
  });
}

/**
 * The page's items that carry its old name take its new one, in place.
 * @param {Array<object>} items
 * @param {string} id
 * @param {string} old
 * @param {string} title
 */
export function renameItems(items, id, old, title) {
  for (const item of items) {
    if (item.page === id && item.label === old) item.label = title;
    if (item.children) renameItems(item.children, id, old, title);
  }
}

/** Takes a page out of the list of pages a part is hidden on (`hideOn`); an empty list leaves the file. */
export function unhideOn(part, id) {
  if (!part?.hideOn?.includes(id)) return;
  part.hideOn = part.hideOn.filter((one) => one !== id);
  if (!part.hideOn.length) delete part.hideOn;
}
