/**
 * The page a collection is shown on, where its feed leads.
 */

const shows = (page, id) => (page?.sections ?? []).some((section) => (section.blocks ?? []).some((block) => block.type === 'collection' && block.props?.collection === id));

/**
 * The first shown page, in the order of the pages list, with a block that shows the collection; null for none.
 * @param {string} id
 * @param {Array<{id: string, path: string, hidden?: boolean}>} pages
 * @param {(entry: object) => Promise<object|null>} read A page's data as it goes out
 * @returns {Promise<object|null>} The page's entry
 */
export async function pageOfCollection(id, pages, read) {
  const shown = pages.filter((entry) => !entry.hidden);
  const data = await Promise.all(shown.map((entry) => read(entry).catch(() => null)));
  return shown.find((entry, i) => shows(data[i], id)) ?? null;
}
