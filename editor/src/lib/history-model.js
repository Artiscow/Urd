/**
 * The rules of the undo history (state/history.svelte.js): when a change joins the step before it, and how many steps are kept.
 */

/** How many steps the history keeps. */
export const HISTORY_LIMIT = 50;

/** How long after a change the same kind of change still joins its step, in ms, so a slider dragged or a setting changed in a burst is one step. */
export const MERGE_MS = 500;

/** How long after a change a change that follows it as part of it (`<key>:then`) still joins its step, in ms: the preview's measuring after a redraw. */
export const FOLLOW_MS = 3000;

/** What the key of a step taken in from another tab starts with (takeIn in state/history.svelte.js); the pages it holds beside the open one follow. */
export const OTHER_TAB = 'other-tab:';

/** The keys a burst joins within MERGE_MS: the panels' settings, where a slider writes on every tick; an action is one step each however fast they come. */
const TIME_JOINED = new Set(['nav', 'footer', 'theme', 'site', 'legal', 'section-size', 'section-theme', 'section-hover', 'section-anim']);
const TIME_JOINED_PREFIX = ['section-divider-', 'sticky-group:', 'sticky-dock:', 'page-meta:'];

/**
 * Whether a change joins the step before it: the same `edit:`, `grid:`, other-tab or own-step key at any pause, the same panel setting's key within MERGE_MS.
 * @param {{key: string, at: number, closed?: boolean}|null} last The step the history ended on, when it last grew, and whether it went out in a publish, which only its own part joins
 * @param {string} key The change's key
 * @param {number} now The time of the change, in ms
 */
export function joinsLast(last, key, now) {
  // A change that follows another as part of it (`<key>:then`: a preset's heights, measured once it stands drawn) joins it shortly after.
  if (last && key === `${last.key}:then`) return now - last.at < FOLLOW_MS;
  if (!last || last.closed || last.key !== key) return false;
  if (key.startsWith('edit:') || key.startsWith('grid:') || key.startsWith(OTHER_TAB) || OWN_STEP.test(key)) return true;
  if (!TIME_JOINED.has(key) && !TIME_JOINED_PREFIX.some((prefix) => key.startsWith(prefix))) return false;
  return now - last.at < MERGE_MS;
}

/**
 * The key of a step of its own (asOwnStep in state/history.svelte.js): its key with a unique mark, so it never joins another, its start kept for stepKind.
 * @param {string} key The change's own key
 * @param {number} n A number no other such step has
 */
export const ownStepKey = (key, n) => `${key}:own-step-${n}`;
/** The mark a step of its own's key ends with (ownStepKey). */
const OWN_STEP = /:own-step-\d+$/;

/** Whether a step's key is that of «Hide from search engines», which the site file holds: `edit:page-noindex:<page>`, and without the page in an older step. */
export const noindexStep = (key) => key === 'edit:page-noindex' || key.startsWith('edit:page-noindex:');

/** The page whose settings a step's key says it changed, or null where it says none. */
export const settingsPage = (key) => /^(?:page-meta|edit:page-noindex):([^:]+)/.exec(key)?.[1] ?? null;

/**
 * What kind of change a step was, from its key, as the list of steps names it: a dictionary key, an icon, and whether it was made on a page.
 * @param {string} key The step's key (the history's pushHistory)
 * @param {{typed?: boolean}} [step] typed: the step carries a caret, so it was typing
 * @returns {{labelKey: string, icon: string, onPage: boolean}}
 */
export function stepKind(key, { typed = false } = {}) {
  const k = String(key ?? '');
  const kind = (labelKey, icon, onPage) => ({ labelKey: `history.step.${labelKey}`, icon, onPage });
  if (typed) return kind('typed', 'text', true);
  if (k === 'discard') return kind('discard', 'restore', false);
  if (k.startsWith(OTHER_TAB)) return kind('otherTab', 'stack', false);
  if (k === 'use-saved') return kind('useSaved', 'save', false);
  if (k.startsWith('point:')) return kind('point', 'bookmark', false);
  if (k.startsWith('page-meta:') || noindexStep(k)) return kind('pageSettings', 'gear', true);
  if (k === 'pages') return kind('pages', 'panel_pages', false);
  if (k === 'nav' || k.startsWith('nav-') || k.startsWith('edit:nav-')) return kind('nav', 'panel_nav', false);
  if (k === 'footer' || k.startsWith('footer-')) return kind('footer', 'panel_footer', false);
  if (k === 'theme' || k.startsWith('edit:theme-') || k.startsWith('theme-colour-set')) return kind('theme', 'panel_theme', false);
  if (k === 'legal' || k.startsWith('edit:legal-')) return kind('legal', 'panel_legal', false);
  if (k === 'site' || k === 'setup' || k.startsWith('site-') || k === 'grid:site' || k.startsWith('edit:site-')) return kind('site', 'panel_site', false);
  if (k === 'collections' || k.startsWith('collections:') || k.startsWith('collection:') || k.startsWith('edit:collection:')) return kind('collections', 'panel_collections', false);
  if (k === 'templates') return kind('templates', 'bookmark', false);
  if (k === 'plugins') return kind('plugins', 'panel_plugins', false);
  if (k === 'redirects') return kind('redirects', 'redirect', false);
  // The menu's and the footer's logos and the site icon are the site file's pictures, not a page's.
  const sitePicture = /^edit:picture:(nav|footer|icon):\d+(?::own-step-\d+)?$/.exec(k)?.[1];
  if (sitePicture) return sitePicture === 'icon' ? kind('site', 'panel_site', false) : kind(sitePicture, `panel_${sitePicture}`, false);
  if (k.startsWith('edit:picture:')) return kind('picture', 'image', true);
  if (k === 'add-section') return kind('addSection', 'plus', true);
  if (k === 'delete-section') return kind('deleteSection', 'cross', true);
  if (k === 'move-section') return kind('moveSection', 'up', true);
  if (k === 'duplicate-section') return kind('duplicateSection', 'copy', true);
  if (k === 'section-size' || k.startsWith('section-space') || k === 'layout' || k.startsWith('grid:') || k.startsWith('sticky-group:') || k.startsWith('edit:section-') || k.startsWith('section-readable-') || k === 'section-phone-room') return kind('section', 'gridToggle', true);
  if (k === 'add-block' || k === 'add-blocks' || k.endsWith('-item') || k === 'form-field' || k === 'gallery-add') return kind('addBlock', 'plus', true);
  if (k === 'delete-block' || k === 'gallery-remove') return kind('deleteBlock', 'cross', true);
  if (k === 'move-block' || k === 'gallery-move' || /^edit:(z-|multi-|place-|align-|nudge)/.test(k)) return kind('moveBlock', 'fit', true);
  if (k === 'mobile-reset' || k === 'phone-unpin' || k === 'mobile-order' || k.startsWith('edit:mobile-order-') || k === 'phone-place' || k.startsWith('edit:phone-place-') || k.startsWith('edit:phone-order:') || k === 'phone-order' || k === 'phone-follows' || k === 'phone-custom' || k === 'phone-layout' || k === 'phone-layout:then' || k.startsWith('edit:phone-step-') || k.startsWith('edit:phone-cells-') || k.startsWith('edit:phone-height-') || k.startsWith('edit:phone-words-') || k === 'review-done' || k === 'hide-mobile' || k === 'hide-desktop' || k.startsWith('edit:entrance-mobile-') || k.startsWith('edit:sticky-phone-')) return kind('phone', 'phone', true);
  return kind('block', 'pencil', true);
}

/**
 * The steps to undo past before the state changes: from the end, every step whose state is the state now (a change that changed nothing).
 * @param {Array<{snap: string}>} steps The history, oldest first
 * @param {string} now The state now, as a snapshot
 * @returns {number} How many steps at the end hold the state now
 */
export function emptyTail(steps, now) {
  let n = 0;
  for (let i = steps.length - 1; i >= 0 && steps[i].snap === now; i -= 1) n += 1;
  return n;
}

/**
 * A line in the list of changes after steps were taken out from under it or over it; it stands over the nearest step left.
 * @param {{over: number}|null} line `over`: how many steps, done and undone, lie under the line
 * @param {number} from How many steps lie under the first one taken out
 * @param {number} gone How many were taken out
 */
export function lineAfter(line, from, gone) {
  if (!line || line.over <= from) return line;
  return { ...line, over: Math.max(from, line.over - gone) };
}

/** A line after the oldest step dropped off: gone once the list begins after it, since the changes before the list are then not all published. */
export const lineAfterDrop = (line) => (line?.over ? { ...line, over: line.over - 1 } : null);

/**
 * The rows of the list of changes, the newest first and the site before the first of them last; none where nothing was changed.
 * @param {{undo: Array<object>, redo: Array<object>, published?: {at: number, over: number}|null}} steps The steps done, the newest first, those undone, the nearest first, and the line of the last publish
 * @returns {Array<{id: number, step: object|null, undone: boolean, now: boolean, way: 'back'|'forward', count: number, published: number}>} `id` counts from the oldest, so a row is the same as it is undone and redone; `published`: when the publish whose line stands over the row was made, or 0
 */
export function stepRows({ undo, redo, published = null }) {
  const done = undo.length;
  if (!done && !redo.length) return [];
  const ahead = redo.map((step, i) => ({ id: done + i + 1, step, undone: true, now: false, way: 'forward', count: i + 1 }));
  const behind = [...undo, null].map((step, i) => ({ id: done - i, step, undone: false, now: i === 0, way: 'back', count: i }));
  return [...ahead.reverse(), ...behind].map((row) => ({ ...row, published: published?.over === row.id ? published.at : 0 }));
}

/**
 * The rows with the open page's changes alone: each run of the others is one row that counts them, parted by a point, a publish's line and what is undone.
 * @param {Array<object>} rows The list's rows, a point's among them (rowsWithPoints in saved-points.js)
 * @param {string} pageId The open page
 * @returns {Array<object>} A row that counts has the number as `hidden`, and `now` where the site stands on the newest of them
 */
export function rowsOnPage(rows, pageId) {
  const out = [];
  for (const row of rows) {
    const last = out.at(-1);
    if (!row.step || madeOn(row.step, pageId)) out.push(row);
    else if (last?.hidden && last.undone === row.undone && !row.published) last.hidden += 1;
    else out.push({ id: `hidden-${row.id}`, hidden: 1, undone: row.undone, now: row.now, published: row.published });
  }
  return out;
}

/** Whether a step was typing: its own mark, or for a step kept by an older session, its view's caret. */
export const stepTyped = (step) => !!(step.typed ?? step.view?.caret);

/** The page a step was made on: its own mark, or its view's. */
export const stepPage = (step) => step.pageId ?? step.view?.pageId ?? null;

/** Whether a change was made on a page: in it, or in its settings, which may be changed while another page is open. */
export function madeOn(step, pageId) {
  if (!stepKind(step.key, { typed: stepTyped(step) }).onPage) return false;
  return (settingsPage(step.key) ?? stepPage(step)) === pageId;
}

/** The page a change is seen on; null for one seen on no page, such as the theme's, or a page's own settings. */
export function stepHome(step) {
  const kind = step && stepKind(step.key, { typed: stepTyped(step) });
  return kind?.onPage && kind.labelKey !== 'history.step.pageSettings' ? stepPage(step) : null;
}

/**
 * The pages beside the open one a state holds as it is passed by a step: those the step wrote, and the one it was made on, so a redo finds the change again.
 * @param {{pages?: string[], pageId?: string|null, view?: object}} step
 * @param {string|null} openId The page open in that state
 */
export function heldPages(step, openId) {
  const own = stepPage(step);
  const pages = step.pages ?? [];
  return !own || !openId || own === openId || pages.includes(own) ? pages : [...pages, own];
}

/** What a step is told by, carried as it goes between the undo and the redo steps. */
export const stepTold = (step) => ({ pages: step.pages, key: step.key, at: step.at, made: step.made, typed: stepTyped(step), pageId: stepPage(step), name: step.name ?? null, setting: step.setting ?? null, about: step.about ?? [] });

/**
 * A jump in the list of steps as a walk over a stack (goSteps): the other stack's entries, and the state and view to put back with each page a passed step wrote.
 * @param {Array<{snap: string, view: object, pages?: string[], key: string, at: number, typed?: boolean, pageId?: string, name?: object|null}>} steps The steps in the order the walk passes them, the nearest first
 * @param {{state: string, view: object, from?: object}} start The state and the view the walk starts from, and the commits its drafts were begun from
 * @param {(id: string) => any} readDraft A page's draft as stored now
 * @param {(value: any) => string} [stringify] How a state is written as text: the history's, which keeps its pictures as tokens (lib/history-media.js)
 * @returns {{passed: Array<object>, state: string, view: object, from?: object}} passed: the entries for the other stack, in the order they go onto it
 */
export function walkSteps(steps, start, readDraft, stringify = JSON.stringify) {
  const drafts = {};
  const draftOf = (id) => (id in drafts ? drafts[id] : readDraft(id));
  // A state holding these pages' drafts as the walk stands, in the shape a snapshot of them has.
  const withPages = (snap, pages) => {
    const state = JSON.parse(snap);
    delete state.others;
    if (pages?.length) state.others = Object.fromEntries(pages.map((id) => [id, draftOf(id)]));
    return stringify(state);
  };
  let { state, view, from } = start;
  let open = JSON.parse(state);
  const passed = [];
  for (const step of steps) {
    const pages = heldPages(step, open.pageId);
    passed.push({ snap: withPages(state, pages), view, from, ...stepTold(step), pages });
    const next = JSON.parse(step.snap);
    // A page the walk put back and now leaves keeps what it was put back to.
    if (state !== start.state && open.pageId && open.pageId !== next.pageId) drafts[open.pageId] = open.page;
    for (const [id, doc] of Object.entries(next.others ?? {})) drafts[id] = doc;
    state = step.snap;
    open = next;
    view = step.view;
    from = step.from;
  }
  return { passed, state: withPages(state, Object.keys(drafts).filter((id) => id !== open.pageId)), view, from };
}

/**
 * Whether the steps kept from the last session lead to the drafts as they stand (loadKept in state/history.svelte.js), by the mark's step counts and state hashes.
 * @param {{steps: number, top: number, redo: number, redoTop: number, pageId: string, page: string, rest: string, draft: string}} mark
 * @param {{history: Array<{made?: number}>, redoStack: Array<{made?: number}>}} kept The steps as IndexedDB kept them
 * @param {{pageId: string, page: string, rest: string, draftOf: (id: string) => string}} now The state now, hashed the same way
 */
export function keptHolds(mark, kept, now) {
  if (!mark || !kept) return false;
  // The kept steps are the ones the mark was taken with: a step made after the last write is missing from them.
  if (mark.steps !== kept.history.length || mark.top !== (kept.history.at(-1)?.made ?? 0)) return false;
  if (mark.redo !== kept.redoStack.length || mark.redoTop !== (kept.redoStack.at(-1)?.made ?? 0)) return false;
  if (mark.rest !== now.rest) return false;
  return mark.pageId === now.pageId ? mark.page === now.page : mark.draft === now.draftOf(mark.pageId);
}

