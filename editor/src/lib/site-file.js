/**
 * The site's own JSON files as the editor reads them, a file the site lacks told from one that could not be read.
 */

/** The waits before a read that failed is tried again, in milliseconds. */
export const READ_WAITS = [600, 1800];

/**
 * Reads a file of the site once.
 * @param {string} path From the site's root, with its leading slash
 * @param {typeof fetch} [fetchFn]
 * @returns {Promise<any>} The data; null where the site has no such file, as a 404 or a web page says; undefined where it could not be read
 */
export async function readSiteFile(path, fetchFn = fetch) {
  let text;
  try {
    const res = await fetchFn(path);
    if (res.status === 404 || res.status === 410) return null;
    if (!res.ok) return undefined;
    text = await res.text();
  } catch {
    return undefined;
  }
  try {
    return JSON.parse(text);
  } catch {
    // A host may answer a missing file with its own page and status 200.
    return text.trimStart().startsWith('<') ? null : undefined;
  }
}

/**
 * Reads a file of the site as readSiteFile does, and tries again after each wait while it cannot be read.
 * @param {string} path
 * @param {{fetchFn?: typeof fetch, waits?: number[], wanted?: () => boolean}} [options] wanted: whether the file is still asked for, before each new try
 */
export async function readSiteFileSurely(path, { fetchFn = fetch, waits = READ_WAITS, wanted = () => true } = {}) {
  let data = await readSiteFile(path, fetchFn);
  for (const wait of waits) {
    if (data !== undefined) break;
    await new Promise((done) => setTimeout(done, wait));
    if (!wanted()) break;
    data = await readSiteFile(path, fetchFn);
  }
  return data;
}
