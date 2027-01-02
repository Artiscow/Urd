/**
 * The saved points kept in this browser's IndexedDB, beside the undo history, a record each that holds its own pictures.
 */
import { openKept, result, STORE } from './history-store.js';

const KEY = 'point:';
const SENT = 'points-sent';

/** Runs `fn` on the store in one transaction; whether what it wrote is kept. */
async function inStore(fn) {
  const db = await openKept();
  if (!db) return false;
  try {
    const tx = db.transaction(STORE, 'readwrite');
    const done = new Promise((resolve) => {
      tx.oncomplete = () => resolve(true);
      tx.onerror = tx.onabort = () => resolve(false);
    });
    await fn(tx.objectStore(STORE));
    return await done;
  } catch {
    return false;
  }
}

/** Every point kept, as the last tab to change them left them; null where they cannot be read. */
export async function readPoints() {
  const db = await openKept();
  if (!db) return null;
  try {
    const store = db.transaction(STORE, 'readonly').objectStore(STORE);
    const keys = ((await result(store.getAllKeys())) ?? []).filter((key) => typeof key === 'string' && key.startsWith(KEY));
    return (await Promise.all(keys.map((key) => result(store.get(key))))).filter(Boolean);
  } catch {
    return null;
  }
}

/** Keeps a new point; whether it is kept over a reload. */
export const addPoint = (point) => inStore((store) => { store.put(point, KEY + point.id); });

/** Writes what has changed in a point; one another tab has deleted stays away. */
export const changePoint = (id, change) => inStore(async (store) => {
  const point = await result(store.get(KEY + id));
  if (point) store.put({ ...point, ...change }, KEY + id);
});

export const dropPoint = (id) => inStore((store) => { store.delete(KEY + id); });

/** What the last publish sent, kept until the next one. */
export const keepSent = (sent) => inStore((store) => { store.put(sent, SENT); });

/** What `keepSent` kept last; null where there is none or it cannot be read. */
export async function readSent() {
  const db = await openKept();
  if (!db) return null;
  try {
    return (await result(db.transaction(STORE, 'readonly').objectStore(STORE).get(SENT))) ?? null;
  } catch {
    return null;
  }
}
