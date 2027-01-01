/**
 * The content of the pages a publish deleted, kept beside the undo history for an undo to bring back; it is no draft, so nothing waits.
 */
const KEY = 'urd-removed-';
/** The ones kept in this tab, by id, which hold where the storage is full or another tab lets go of its own. */
const here = new Map();

const storedIds = () => Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter((key) => key?.startsWith(KEY)).map((key) => key.slice(KEY.length));

/** Keeps a deleted page's content, as text. */
export function keepRemovedPage(id, text) {
  here.set(id, text);
  try {
    localStorage.setItem(KEY + id, text);
  } catch { /* a full storage: it is kept until the tab is closed */ }
}

/** The deleted pages kept, as [id, text]. */
export const removedPages = () => [...new Set([...here.keys(), ...storedIds()])].map((id) => [id, here.get(id) ?? localStorage.getItem(KEY + id)]);

/** Lets go of them all, as the steps that could bring them back are gone. */
export function forgetRemovedPages() {
  here.clear();
  for (const id of storedIds()) localStorage.removeItem(KEY + id);
}
