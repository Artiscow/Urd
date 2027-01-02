/** The points the owner keeps in the list of changes: every draft as it stands, under a name, kept in this browser for every tab of the admin. */
import { ta, adminLang } from '$engine/i18n.js';
import { liftPageFile, liftSiteFile } from '$engine/migrate.js';
import { sameJSON } from '../lib/json-copy.js';
import { materializeState } from '../lib/materialize.js';
import { withMoves } from '../lib/media-tidy.js';
import { backFrom, picturesSent } from '../lib/sent-files.js';
import { addPoint, changePoint, dropPoint, keepSent, readPoints, readSent } from '../lib/point-store.js';
import { keysIn } from '../lib/publish-base.js';
import { freeName, nameTaken, POINT_LIMIT } from '../lib/saved-points.js';
import { dayAndClock } from '../lib/time-ago.js';
import { collectionsState } from './collections.svelte.js';
import { historyState } from './history.svelte.js';
import { pageState } from './page.svelte.js';
import { publishState } from './publish.svelte.js';
import { shellState } from './shell.svelte.js';
import { siteState } from './site.svelte.js';

/** The points, each `{ id, name, at, after, openId, from, snap }`: `after` is when the change under it was made, `snap` the drafts as text. */
let points = $state.raw([]);

/** What reads and writes the points, one after another. */
let work = Promise.resolve();
const inOrder = (fn) => (work = work.then(fn, fn));

/** The pictures a state holds as tokens, by token. */
const picturesOf = (snap) => Object.fromEntries(historyState.media.tokensIn(snap).map((token) => [token, historyState.media.get(token)]));

/** Takes a point's pictures into the history's table, and leaves the point without them. */
function held({ pictures, ...point }) {
  for (const [token, address] of Object.entries(pictures ?? {})) if (address) historyState.media.set(token, address);
  return point;
}

/** Reads the points as they are kept, another tab's among them; one the browser could not keep as it is now stands as it is here. */
async function refresh() {
  const kept = await readPoints();
  if (!kept) return;
  const here = new Map(points.filter((point) => point.here).map((point) => [point.id, point]));
  points = [...kept.filter((point) => !here.has(point.id)).map(held), ...here.values()];
}

/** Writes a change to a point; where the browser cannot keep it, it stands here alone, and the owner is told. */
async function write(point, change) {
  const { here = false, ...next } = { ...point, ...change };
  // Read before the wait, in which the table may let go of them.
  const pictures = picturesOf(next.snap);
  const kept = here ? await addPoint({ ...next, pictures }) : await changePoint(point.id, 'snap' in change ? { ...change, pictures } : change);
  points = points.map((one) => (one.id === point.id ? held({ ...next, pictures, ...(kept ? {} : { here: true }) }) : one));
  if (!kept) shellState.setStatus(ta('points.notKept', { name: next.name }), 'error');
}
const loadPoints = () => inOrder(refresh);

/** The name a point gets where the owner gives none: the day and the time. */
const pointName = () => freeName(points, dayAndClock(Date.now(), adminLang()));

/**
 * Keeps the drafts as they stand now under a name; the next change is then a step of its own.
 * @param {string} name
 * @returns {Promise<string|null>} The point's id; null where the name is taken or no more points are kept
 */
function keepPoint(name) {
  const now = historyState.allDrafts();
  // While the media tidy's moves wait, the files lie where they did: the point holds those paths, and is led along as it is gone back to.
  const moves = publishState.pendingMoves;
  if (moves.length) now.snap = historyState.media.stringify(backFrom(historyState.media.parse(now.snap), { pictures: {}, moves }));
  const point = { id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`, name: name.trim(), at: Date.now(), ...now, pictures: picturesOf(now.snap) };
  return inOrder(async () => {
    await refresh();
    point.name ||= pointName();
    if (points.length >= POINT_LIMIT || nameTaken(points, point.name)) return null;
    const kept = await addPoint(point);
    points = [...points, kept ? held(point) : { ...held(point), here: true }];
    if (!kept) shellState.setStatus(ta('points.notKept', { name: point.name }), 'error');
    return point.id;
  });
}

/** Gives a point another name; false where another has it. */
function renamePoint(id, name) {
  return inOrder(async () => {
    await refresh();
    if (!name.trim() || nameTaken(points, name, id)) return false;
    const point = points.find((one) => one.id === id);
    if (point) await write(point, { name: name.trim() });
    return true;
  });
}

function deletePoint(id) {
  return inOrder(async () => {
    await dropPoint(id);
    points = points.filter((point) => point.id !== id);
  });
}

/** A point's drafts in the current format, since the site may have been updated after it was kept. */
function draftsOf(point) {
  const then = historyState.media.parse(point.snap);
  then.site = liftSiteFile(then.site);
  then.others = Object.fromEntries(Object.entries(then.others).map(([id, page]) => [id, liftPageFile(page, then.site)]));
  return then;
}

/**
 * The site's own files of the pages a point has a draft of, by id; of every page while the media tidy's moves wait, since the drafts follow those.
 * @returns {Promise<Map<string, object|null>|null>} null where a page that has to follow the moves could not be read, which is told
 */
async function publishedUnder(point, moves) {
  const { site, others } = JSON.parse(point.snap);
  const entries = site.pages.filter((entry) => moves.length || others[entry.id]);
  const read = await Promise.all(entries.map(async (entry) => [entry, await pageState.readPageFile(entry)]));
  const lost = moves.length ? read.find(([, page]) => page === undefined) : null;
  if (!lost) return new Map(read.filter(([, page]) => page !== undefined).map(([entry, page]) => [entry.id, page]));
  pageState.sayUnreadable(lost[0]);
  return null;
}

/** A point's drafts as they go in now: led to where the waiting moves take the files, and without a draft that is the page as it is published. */
function draftsNow(point, published, moves) {
  const then = withMoves(draftsOf(point), moves);
  for (const [id, page] of published) {
    const draft = then.others[id] ?? (page && withMoves(page, moves));
    if (!draft || sameJSON(draft, page)) delete then.others[id];
    else then.others[id] = draft;
  }
  return then;
}

/** Puts the site back as a point holds it, as a change of its own; the page that is open stays open where the point has it. */
function putBack(point, published, moves) {
  const { site, others, ...rest } = draftsNow(point, published, moves);
  const now = historyState.stateObject();
  const open = now.pageId;
  const page = others[open] ?? pageState.store.published();
  // Every page either of the two has a draft of, where the drafts differ.
  const ids = new Set([...siteState.siteDraft.pages, ...site.pages].map((entry) => entry.id));
  ids.delete(open);
  const pages = [...ids].filter((id) => !sameJSON(historyState.readDraft(id), others[id] ?? null));
  const same = !pages.length && sameJSON(page, now.page) && sameJSON(site, now.site)
    && Object.entries(rest).every(([part, value]) => value === null || now[part] === null || sameJSON(value, now[part]));
  if (same) {
    shellState.setStatus(ta('points.same', { name: point.name }), 'ok', null, { about: 'step' });
    return;
  }
  pageState.dropFits();
  historyState.pushHistory(`point:${point.id}`, { pages, name: { act: 'wentBack', of: 'point', name: point.name } });
  const step = historyState.history.at(-1);
  const state = { pageId: open, page, site, ...rest, others: Object.fromEntries(pages.map((id) => [id, others[id] ?? null])) };
  // A page put back as it is published was begun from nothing of the point's.
  const plain = new Set([...pages, open].filter((id) => !others[id]).map((id) => `urd-draft-${id}`));
  historyState.restoreOn(historyState.media.stringify(state), site.pages.some((entry) => entry.id === open) ? open : point.openId, point.from, keysIn(state).filter((key) => !plain.has(key)));
  historyState.atNextStep(shellState.setStatus(ta('history.name.point.wentBack', { name: point.name }), 'ok', { label: ta('ui.undo'), run: () => historyState.undo(step) }, { about: 'step' }));
}

/** Goes back to a point, as it is kept now. */
async function goToPoint(id) {
  await loadPoints();
  const asked = points.find((one) => one.id === id);
  if (!asked) return;
  const moves = publishState.pendingMoves;
  const published = await publishedUnder(asked, moves);
  if (!published) return;
  await historyState.inTurn(() => {
    // Deleted before its turn came.
    const point = points.find((one) => one.id === id);
    if (point) putBack(point, published, moves);
  });
}

/** Whether a point has a page it holds no draft of: it stands there as it was published. */
const asPublished = (state, id) => !state.others[id] && state.site.pages.some((entry) => entry.id === id);

/**
 * The pages a publish is about to send or delete as the site has them before it, where a point holds one as it was published.
 * @param {Array<{id: string, file: string}>} entries
 * @returns {Promise<Map<string, object>>} By id; one that could not be read is left out
 */
async function pagesBefore(entries) {
  await loadPoints();
  const states = points.map((point) => JSON.parse(point.snap));
  const wanted = entries.filter((entry) => states.some((state) => asPublished(state, entry.id)));
  const read = await Promise.all(wanted.map(async (entry) => [entry.id, await pageState.readPageFile(entry)]));
  return new Map(read.filter(([, page]) => page));
}

/** Writes each point as `next` makes its drafts, where that differs; the pages it held as published are filled in from `pages`. */
async function rewrite(pages, next) {
  await refresh();
  const { media } = historyState;
  for (const point of points) {
    const state = media.parse(point.snap);
    for (const [id, page] of pages) if (asPublished(state, id)) state.others[id] = page;
    const snap = media.stringify(next(state));
    if (snap !== point.snap) await write(point, { snap });
  }
}

/** What the last publish sent, which an undo of it takes from the site: `{ sha, pictures, moves }`. */
let sent = null;

/**
 * A publish went out: the points hold the pages it changed as they were before it, and the pictures it sent or moved by their paths.
 * @param {{sha: string, pages: Map<string, object>, paths: Set<string>, moves: Array<{from: string, to: string}>}} publish
 */
async function pointsPublished({ sha, pages, paths, moves }) {
  const pictures = picturesSent(historyState.everyDraft(), paths, collectionsState.plainTitle);
  return inOrder(async () => {
    await rewrite(pages, (state) => {
      Object.assign(pictures, picturesSent(state, paths, collectionsState.plainTitle));
      materializeState(state, paths, collectionsState.plainTitle);
      return withMoves(state, moves);
    });
    sent = { sha, pictures, moves };
    await keepSent(sent);
  });
}

/**
 * The last publish is about to be undone: reads what the points need of the site as it is.
 * @param {string} sha The commit that is undone
 * @returns {Promise<() => Promise<void>>} To call once it is undone: the points then hold what the undo takes from the site; a publish from another browser changes none
 */
async function beforeRevert(sha) {
  // A publish that just went out is followed first.
  await loadPoints();
  const last = [sent, await readSent()].find((one) => one?.sha && one.sha === sha);
  if (!last) return async () => {};
  const pages = await pagesBefore(siteState.site.pages);
  return () => inOrder(() => rewrite(pages, (state) => backFrom(state, last)));
}

export const savedPointsState = {
  /** The points as the list shows them. */
  get savedPoints() { return points; },
  get pointsFull() { return points.length >= POINT_LIMIT; },
  /** The pictures the points hold, which stay in the history's table. */
  pointPictures: () => points.flatMap((point) => historyState.media.tokensIn(point.snap)),
  loadPoints,
  pointName,
  keepPoint,
  renamePoint,
  deletePoint,
  goToPoint,
  pagesBefore,
  pointsPublished,
  beforeRevert,
};
