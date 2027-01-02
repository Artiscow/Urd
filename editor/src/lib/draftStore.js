/**
 * A localStorage draft compared against the published state: its key exists only while the draft differs, and save() writes once the changes pause.
 */

/** The stores with a change waiting to be written. */
const waiting = new Set();
/** The time the waiting writes go out, and when the first of them was asked for. */
let timer = 0;
let firstAt = 0;
const QUIET_MS = 250;
const LONGEST_MS = 2000;
/** What a publish on its way sent, by draft key: what is measured meanwhile goes into it as into the baseline (amendBaseline). */
export const onItsWay = new Map();
/** Told once waiting writes have gone out, so the marks of what waits to be published follow what was written. */
const writtenListeners = new Set();
/** Told the key of a draft that is gone: discarded, deleted, or back at the published state. */
const goneListeners = new Set();
const tellGone = (key) => { for (const listener of goneListeners) listener(key); };
/** Told the key of a draft each time it is stored. */
const storedListeners = new Set();

/** Stores a draft's text; throws where the browser's storage is full or blocked. */
export function writeDraft(key, text) {
  localStorage.setItem(key, text);
  for (const listener of storedListeners) listener(key);
}

function schedule() {
  const now = Date.now();
  if (!timer) firstAt = now;
  clearTimeout(timer);
  timer = setTimeout(flushDrafts, Math.max(0, Math.min(QUIET_MS, firstAt + LONGEST_MS - now)));
}

/** Writes every store with a change waiting, at once. */
export function flushDrafts() {
  clearTimeout(timer);
  timer = 0;
  if (!waiting.size) return;
  for (const store of [...waiting]) store.saveNow();
  for (const listener of writtenListeners) listener();
}

/** Removes a stored draft, and the write a store still has waiting for it, so a draft deleted (a collection, a template, a revert) is never written back. */
export function dropDraft(key) {
  for (const store of [...waiting]) if (store.key === key) store.cancel();
  localStorage.removeItem(key);
  tellGone(key);
}

/**
 * Lets go of the waiting writes, as the drafts are discarded as a whole (a revert of the site) or another tab has stored them.
 * @param {string[]} [keys] The drafts whose writes go, or none for all of them
 */
export function cancelWaitingDrafts(keys) {
  for (const store of [...waiting]) if (!keys || keys.includes(store.key)) store.cancel(Boolean(keys));
  if (waiting.size) return;
  clearTimeout(timer);
  timer = 0;
}

/** Calls `fn` each time waiting writes have gone out; returns the way to stop. */
export function onDraftsWritten(fn) {
  writtenListeners.add(fn);
  return () => writtenListeners.delete(fn);
}

/** Calls `fn` with the key of each draft as it is stored. */
export function onDraftStored(fn) {
  storedListeners.add(fn);
}

/** Calls `fn` with the key of each draft that is gone. */
export function onDraftGone(fn) {
  goneListeners.add(fn);
}

/**
 * @param {string} key localStorage key, e.g. 'urd-draft-hjem'
 * @param {() => object} loadPublished Returns the published state (parsed JSON)
 * @param {(err: Error) => void} [onSaveError] Called when persisting fails (typically a full quota)
 * @param {string} [legacyKey] The key name from before ADR-0021; a draft under it is moved to `key` on read
 * @returns {{data: object, save(): void, saveNow(): boolean, reset(): object, hasDraft(): boolean}}
 */
export function createDraftStore(key, loadPublished, onSaveError, legacyKey) {
  // A store made for a key reads what is stored: a change another store still has waiting is written first.
  flushDrafts();
  // A draft under the legacy key (ADR-0021) moves to `key` once; a draft already under `key` wins.
  if (legacyKey) {
    const old = localStorage.getItem(legacyKey);
    if (old !== null) {
      if (localStorage.getItem(key) === null) {
        try { localStorage.setItem(key, old); } catch { /* full quota: the draft stays under the legacy key */ }
      }
      if (localStorage.getItem(key) !== null) localStorage.removeItem(legacyKey);
    }
  }
  // Copied through JSON, which reads Svelte's state proxies.
  const published = loadPublished();
  let baseline = JSON.stringify(published);

  let data = JSON.parse(baseline);
  const raw = localStorage.getItem(key);
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      localStorage.removeItem(key); // corrupt draft: fall back to published
    }
  }

  /** True while the draft holds changes that could not be stored (a full quota): they live in memory until they are published or stored. */
  let held = false;
  /** True while a change waits to be written (save). */
  let due = false;

  const store = {
    key,
    get data() {
      return data;
    },
    /** Lets go of a waiting write (dropDraft); `over`: also of changes that could not be stored, as another tab's stand in their place. */
    cancel(over = false) {
      due = false;
      if (over) held = false;
      waiting.delete(store);
    },
    /** Marks the draft changed: it is written with the other waiting stores once the changes pause (flushDrafts). */
    save() {
      due = true;
      waiting.add(store);
      schedule();
    },
    /** Writes the draft now, or deletes the key when it equals the published state; a failed write reports onSaveError, keeps the data and returns false. */
    saveNow() {
      due = false;
      waiting.delete(store);
      const now = JSON.stringify(data);
      if (now === baseline) {
        localStorage.removeItem(key);
        held = false;
        tellGone(key);
        return true;
      }
      try {
        writeDraft(key, now);
        held = false;
        return true;
      } catch (err) {
        held = true;
        onSaveError?.(err);
        return false;
      }
    },
    /** Discard the draft and go back to the published state. */
    reset() {
      due = false;
      waiting.delete(store);
      localStorage.removeItem(key);
      held = false;
      tellGone(key);
      data = JSON.parse(baseline);
      return data;
    },
    /** Replace the whole draft (used by undo/redo). Remember to save() afterwards. */
    replace(next) {
      data = next;
      return data;
    },
    /** Changes the baseline through `fn` on a copy, for measurements mirrored in draft and baseline so they alone never count as unpublished changes. */
    amendBaseline(fn) {
      const base = JSON.parse(baseline);
      fn(base);
      baseline = JSON.stringify(base);
      if (onItsWay.has(key)) fn(onItsWay.get(key));
    },
    /** Takes another published state to compare against; the draft stands. */
    rebase(next) {
      baseline = JSON.stringify(next);
    },
    /** The published state the draft is compared against, as a fresh object. */
    published() {
      return JSON.parse(baseline);
    },
    /** Whether there is a draft to publish: stored, waiting to be written, or held in memory when it could not be stored. */
    hasDraft() {
      return held || due || localStorage.getItem(key) !== null;
    },
  };
  return store;
}

/**
 * The store a part goes on with once its publish is in: what went is the published state, and a change made since is its draft.
 * @param {string} key
 * @param {object} went What the publish sent
 * @param {object} data The part as it stands
 * @param {(err: Error) => void} [onSaveError]
 * @param {string} [legacyKey]
 */
export function storeAfterPublish(key, went, data, onSaveError, legacyKey) {
  const store = createDraftStore(key, () => went, onSaveError, legacyKey);
  store.replace(data);
  store.saveNow();
  return store;
}

// The page going (a reload, a closed tab) or hidden (another app) writes what waits, so no change is lost.
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function' && typeof document !== 'undefined') {
  window.addEventListener('pagehide', flushDrafts);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushDrafts();
  });
}
