/**
 * Undo and redo over every draft, and what waits to be published with the dirty flag that follows it.
 * The other parts reach it through the handle below.
 */
import { untrack } from 'svelte';
import { createDraftStore, dropDraft, flushDrafts, onDraftsWritten } from '../lib/draftStore.js';
import { joinsLast, emptyTail, walkSteps, stepTyped, stepPage, stepHome, stepTold, heldPages, keptHolds, lineAfter, lineAfterDrop, HISTORY_LIMIT, OTHER_TAB, ownStepKey } from '../lib/history-model.js';
import { stepName, draftsFor, namedByPage, stepPlace } from '../lib/step-name.js';
import { passedWords } from '../lib/step-words.js';
import { pressedSetting, watchPresses } from '../lib/pressed-setting.js';
import { readKept, writeKept } from '../lib/history-store.js';
import { createMediaTable } from '../lib/history-media.js';
import { indexPending } from '../lib/collection-index.js';
import { unpublishedParts } from '../lib/unpublished.js';
import { outSite } from '../lib/publish-pick.js';
import { forgetRemovedPages, keepRemovedPage, removedPages } from '../lib/removed-pages.js';
import { readNotLive, stillNotLive } from '../lib/not-live.js';
import { materializeState } from '../lib/materialize.js';
import { partName } from '../lib/saved-model.js';
import { keysIn } from '../lib/publish-base.js';
import { sameJSON } from '../lib/json-copy.js';
import { ta } from '$engine/i18n.js';
import { contentHash } from '$engine/imageTools.js';
import { collectionsState } from './collections.svelte.js';
import { pageState } from './page.svelte.js';
import { pluginsState } from './plugins.svelte.js';
import { previewState } from './preview.svelte.js';
import { shellState } from './shell.svelte.js';
import { siteState } from './site.svelte.js';
import { stepShownState } from './step-shown.svelte.js';
import { templatesState } from './templates.svelte.js';
import { redirectsState } from './redirects.svelte.js';
import { savedPointsState } from './saved-points.svelte.js';
import { updaterState } from './updater.svelte.js';

let dirty = $state(false);
// The marks of what waits to be published follow the drafts as they are written (lib/draftStore.js).
onDraftsWritten(() => updateDirty());
/** What waits to be published, one part per thing a publish would write (lib/unpublished.js); the dirty flag is whether it holds any. */
let unpublished = $state.raw([]);
/** When the last publish of everything from this browser was made, kept over a reload, so a part's row shows only the steps since. */
let publishedAt = $state(Number(localStorage.getItem('urd-published-at')) || 0);
/** When a part last went out in a publish of some parts, by its name (lib/saved-model.js partName), kept over a reload. */
let publishedParts = $state.raw(readPublishedParts());

function readPublishedParts() {
  try {
    const kept = JSON.parse(localStorage.getItem('urd-published-at-parts') ?? 'null');
    return kept && typeof kept === 'object' ? kept : {};
  } catch {
    return {};
  }
}
/** Counts the changes saved this session, so a view that reads the page's own data (which is not reactive) follows every change. */
let edits = $state(0);

/** A publish of everything reads the drafts: its line stands over the changes made by now, and a change after this is a step of its own. */
function publishReads() {
  lines = { ...lines, going: { over: history.length } };
  // The lines set aside come back where the newest step changed nothing, and it is then gone.
  linesAside = { ...linesAside, going: { over: history.length - 1 } };
}

/** A publish has ended, gone through or not: none is on its way. */
function publishEnds() {
  lines = { ...lines, going: null };
  linesAside = { ...linesAside, going: null };
}

/** Takes the last publish's line away, since a revert made the site another than the one it stands for. */
function dropPublishedLine() {
  lines = linesAside = NO_LINES;
  stepsTick += 1;
  scheduleKeep();
}

/**
 * A publish went out: of everything, or of the parts named, so a part kept back still lists the steps made on it before.
 * @param {string[]|null} [parts]
 * @param {{whole?: boolean, readAt?: number}} [opts] `whole`: nothing that waited stayed behind, so it has the line in the list of changes; `readAt`: when the drafts were read, in ms
 */
function markPublished(parts = null, { whole = !parts, readAt = Date.now() } = {}) {
  const now = Date.now();
  if (whole) {
    const landed = ({ going }) => ({ published: going && { at: now, over: going.over }, going: null });
    lines = landed(lines);
    linesAside = landed(linesAside);
    stepsTick += 1;
    scheduleKeep();
  }
  if (!parts) {
    publishedAt = readAt;
    publishedParts = {};
    localStorage.setItem('urd-published-at', String(publishedAt));
    localStorage.removeItem('urd-published-at-parts');
    return;
  }
  // The times of the parts still waiting are kept, the rest pruned, so a part gone (a deleted page) leaves no time behind.
  const waiting = new Set(unpublished.map(partName));
  publishedParts = { ...Object.fromEntries(Object.entries(publishedParts).filter(([name]) => waiting.has(name))), ...Object.fromEntries([...parts].map((name) => [name, readAt])) };
  try {
    localStorage.setItem('urd-published-at-parts', JSON.stringify(publishedParts));
  } catch { /* the storage is full: the times hold for this session */ }
}

/**
 * A publish gave pictures files of their own: the steps hold them by their paths too, as the drafts do from then on.
 * @param {Set<string>} paths The paths the publish sent
 */
function picturesSent(paths) {
  if (![...paths].some((path) => path.startsWith('media/'))) return;
  for (const step of [...history, ...redoStack, ...(redoAside ?? [])]) {
    if (!step.snap.includes('"data:') && !media.tokensIn(step.snap).length) continue;
    const state = media.parse(step.snap);
    materializeState(state, paths, collectionsState.plainTitle);
    const snap = media.stringify(state);
    if (snap === step.snap) continue;
    step.snap = snap;
    rewritten.add(step.id);
  }
  topBefore = { id: null, state: null };
  scheduleKeep();
}

/** When a part last went out, for the steps its row lists. */
const publishedAtOf = (name) => Math.max(publishedAt, publishedParts[name] ?? 0);

/** Whether the site settings wait: a draft that differs from the live settings other than in the hidden entries of pages not live yet. */
function siteWaits() {
  if (!siteState.siteStore?.hasDraft()) return false;
  const kept = stillNotLive(readNotLive(), siteState.site?.pages ?? []);
  if (!kept.size) return true;
  return JSON.stringify(outSite(siteState.siteDraft, kept)) !== JSON.stringify(siteState.site);
}

function updateDirty() {
  // Read without tracking, so an effect that saves never follows its own count.
  edits = untrack(() => edits) + 1;
  nameSoon();
  // Every page's draft counts, the open page's store too; a page waiting for its deploy counts where edited since it went.
  const pages = [...(siteState.siteDraft?.pages ?? [])];
  if (pageState.pageId && !pages.some((p) => p.id === pageState.pageId)) pages.push({ id: pageState.pageId });
  const pageDraft = (id) => (pageState.pendingPublished.has(id)
    ? pageState.pendingChanged(id)
    : localStorage.getItem(`urd-draft-${id}`) !== null || (id === pageState.pageId && Boolean(pageState.store?.hasDraft())));
  unpublished = unpublishedParts({
    pages,
    pageDraft,
    site: siteWaits(),
    collectionsIndex: indexPending(collectionsState.collectionsIndexStore?.hasDraft() ?? false, collectionsState.legacyIndexIds),
    collections: Object.entries(collectionsState.collectionStores)
      // A collection's name is read without tracking, so an effect that saves never follows the view it refreshes.
      .map(([id, st]) => ({ id, name: untrack(() => collectionsState.collectionsView[id]?.name), draft: st.hasDraft() })),
    templates: Boolean(templatesState.templatesIndexStore?.hasDraft() || Object.values(templatesState.templateStores).some((st) => st.hasDraft())),
    plugins: Boolean(pluginsState.pluginsStore?.hasDraft()),
    redirects: Boolean(redirectsState.redirectsStore?.hasDraft()),
  });
  dirty = unpublished.length > 0;
}

/** Takes the owner to a part that waits to be published: the page onto the canvas, the rest to the panel or the dialog that holds it. */
function goToUnpublished(part) {
  if (part.kind === 'page') {
    shellState.showPage();
    // A page saved elsewhere that this browser's site settings do not list has nowhere to go to.
    if (siteState.siteDraft.pages.some((p) => p.id === part.id)) pageState.selectPage(part.id);
  }
  else if (part.kind === 'site') shellState.activePanel = 'site';
  else if (part.kind === 'collections' || part.kind === 'collection') {
    if (part.kind === 'collection') {
      collectionsState.panelCollection = part.id;
      collectionsState.panelEntry = null;
    }
    shellState.activePanel = 'collections';
  } else if (part.kind === 'templates') shellState.showFold('blocks', 'templates');
  else if (part.kind === 'plugins') shellState.activePanel = 'plugins';
  else if (part.kind === 'redirects') redirectsState.openRedirects();
}

/**
 * The undo steps, each the state before a change with its selection, pages, key and times.
 * pushHistory runs before every change.
 */
const history = [];

const redoStack = [];

/** The pictures and films the steps hold, each kept once: a step's state holds a token in an unpublished picture's place (lib/history-media.js). */
const media = createMediaTable();

/** Gives a step the id it is kept under (lib/history-store.js). */
function withId(step) {
  step.id ??= `${(step.made ?? Date.now()).toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return step;
}

let lastHistoryKey = null;

/** While a change runs as a step of its own (asOwnStep), and the number that sets it apart (ownStepKey). */
let ownStepDepth = 0;
let ownSteps = 0;
/** The key of the step of its own running now: its first change's, which every later change in the step takes. */
let ownStepNow = null;

/** Keys whose next change is a step of its own, for a change the preview hands back later (ownStepNext), each with the step's key once the room it takes has come. */
const ownNext = new Map();

/** Runs `fn` as an undo step of its own, which joins neither the change before it nor the next. */
function asOwnStep(fn) {
  if (ownStepDepth === 0) {
    ownSteps += 1;
    ownStepNow = null;
  }
  ownStepDepth += 1;
  try {
    return fn();
  } finally {
    ownStepDepth -= 1;
  }
}

/**
 * One undo step for all that is chosen while a picker stands open, whatever each choice changes.
 * @returns {{ run: (fn: () => unknown) => unknown, cancel: () => void }} `run` makes a change in the step; `cancel` puts every draft back as it was before it
 */
function pickStep() {
  let key = null;
  const isMine = (step) => key !== null && step?.key === key;
  return {
    run(fn) {
      // The step ended by an undo or by another change: what is chosen next begins one of its own.
      if (key !== null && lastHistoryKey !== key) key = null;
      const before = ownStepNow;
      if (ownStepDepth === 0) ownSteps += 1;
      ownStepNow = key;
      ownStepDepth += 1;
      try {
        return fn();
      } finally {
        key = ownStepNow;
        ownStepDepth -= 1;
        ownStepNow = before;
      }
    },
    cancel() {
      if (!isMine(history.at(-1))) return;
      flushDrafts();
      pageState.dropFits();
      const step = history.pop();
      if (redoAside) {
        redoStack.splice(0, redoStack.length, ...redoAside);
        lines = linesAside;
      } else lines = linesAfter(history.length, 1);
      redoAside = null;
      restoreAt(step.snap, step, step.from);
      lastHistoryKey = null;
      stepsChanged();
    },
  };
}

/** Makes the next change under `key` a step of its own, for a change the preview hands back later. */
function ownStepNext(key) {
  ownNext.set(key, null);
}

/** When the step the history ends on last grew, for the window a slider's ticks join in. */
let lastHistoryAt = 0;

/** The redo steps a new step set aside: given back if that step turns out to have changed nothing. */
let redoAside = null;

const NO_LINES = { published: null, going: null };
/** The lines in the list of changes (lib/history-model.js lineAfter): the last publish of everything, and the one on its way, which has read the drafts. */
let lines = NO_LINES;
/** The lines as they stood when the redo steps were set aside, given back with them. */
let linesAside = NO_LINES;
/** Whether the newest step went out in a publish of everything, or is on its way in one, so no later change joins it. */
const topPublished = () => [lines.published, lines.going].some((line) => line?.over === history.length);

/** The lines after steps were taken out of the history or the redo steps. */
const linesAfter = (from, gone) => ({ published: lineAfter(lines.published, from, gone), going: lineAfter(lines.going, from, gone) });
/** Lines after the oldest step dropped off. */
const linesDropped = (held) => ({ published: lineAfterDrop(held.published), going: lineAfterDrop(held.going) });

/** Counts the undos and redos, so a view that caches page data reads it again after one. */
let restores = $state(0);

/** Counts every change to the steps, so the buttons and the list of steps follow them. */
let stepsTick = $state(0);

/** The kept steps are written a moment after they change, so a burst of steps is written once. */
let keepTimer = 0;

/** Whether the steps of the last session have been looked at: until then nothing is kept, so a change during the start never writes over them. */
let keptTaken = false;

/** Keeps the steps a moment after they change; the state they lead to is marked again as the page goes (keepOnLeave). */
function scheduleKeep() {
  if (!keptTaken || takingIn) return;
  clearTimeout(keepTimer);
  keepTimer = setTimeout(keep, 100);
}

/** While what another tab stored is taken in: the steps kept for a reload stay that tab's, until a change is made here. */
let takingIn = false;

/** What runs once, at the next change to the steps: a line's «Undo» stands while its step is the last. */
let nextStep = [];
function atNextStep(run) {
  nextStep.push(run);
}

/** The steps given a new name or other pictures since they were last kept, by id. */
let rewritten = new Set();
/** The drafts the newest step holds, parsed once for its id. */
let topBefore = { id: null, state: null };

/**
 * Names the newest step by what has changed since it was pushed; a step on a page that is not the open one keeps the name it has.
 */
function nameTop() {
  const top = history.at(-1);
  if (!top) return;
  const wanted = draftsFor(top);
  const page = stepPage(top);
  if (namedByPage(top) && (pageState.pageId !== page || pageState.storePage !== page)) return;
  let after = null;
  if (wanted.length) {
    if (topBefore.id !== top.id) topBefore = { id: top.id, state: JSON.parse(top.snap) };
    // A step done again from another page holds that page, which says nothing of what it changed.
    if (namedByPage(top) && topBefore.state.pageId !== page) return;
    const now = stateObject();
    after = JSON.parse(media.stringify(Object.fromEntries(wanted.map((draft) => [draft, now[draft]]))));
  }
  const name = stepName({ key: top.key, view: top.view, setting: top.setting, about: top.about, typed: stepTyped(top), pageId: page, name: top.name }, topBefore.state, after);
  if (name?.of === 'plugin') name.name = pluginsState.pluginInfo[name.name]?.name ?? name.name;
  // A plugin's block without words goes by the plugin's name for it.
  const label = name?.type && pluginsState.pluginBlocks.find((block) => block.type === name.type)?.label;
  if (label) Object.assign(name, { name: label, type: undefined });
  if (sameJSON(name, top.name ?? null)) return;
  top.name = name;
  rewritten.add(top.id);
  stepsTick = untrack(() => stepsTick) + 1;
  scheduleKeep();
}

/** How long after a change its step is named, in ms, so a slider's ticks are compared now and then and not one by one. */
const NAME_MS = 120;
let nameTimer = 0;

/** Names the newest step a moment after a change. */
function nameSoon() {
  if (nameTimer) return;
  nameTimer = setTimeout(() => {
    nameTimer = 0;
    nameTop();
  }, NAME_MS);
}

/** Takes the line of the last undo or redo away: what its button takes back is the last thing done only until the next change. */
let endTold = () => {};

/**
 * Marks the steps changed: the buttons and the list redraw, and the history is kept for a reload.
 * @param {() => () => void} [tell] Says what an undo or a redo did, in the place of the line before, and answers with what takes the line away
 */
function stepsChanged(tell = null) {
  for (const run of nextStep.splice(0)) run();
  if (!tell) endTold();
  endTold = tell?.() ?? (() => {});
  stepsTick += 1;
  scheduleKeep();
}

/** Where the mark of the kept history stands: in localStorage, written at once, so it can be written as the page goes. */
const MARK_KEY = 'urd-history-mark';

/** Writes the steps for the next session in this browser (lib/history-store.js), and the mark of the state they lead to. */
function keep() {
  flushDrafts();
  nameTop();
  clearTimeout(keepTimer);
  keepTimer = 0;
  writeKept({ history, redoStack, rewritten }, media);
  rewritten = new Set();
  // The pictures no step or saved point holds are let go; the redo steps set aside hold theirs, since they come back when that step changed nothing.
  media.keepOnly(new Set([...[...history, ...redoStack, ...(redoAside ?? [])].flatMap((step) => media.tokensIn(step.snap)), ...savedPointsState.pointPictures()]));
  writeMark();
}

/** A page's stored draft, hashed with its pictures as tokens (an empty text where it has none), as the next session hashes it (loadKept). */
function storedDraftHash(pageId) {
  const text = localStorage.getItem(`urd-draft-${pageId}`);
  try {
    return contentHash(text ? media.stringify(JSON.parse(text)) : '');
  } catch {
    return '';
  }
}

/**
 * Writes the mark of the state the steps lead to: the steps, the open page and the rest hashed, and the page's stored draft, read itself where `exact`.
 */
function writeMark(exact = false) {
  const { pageId, page, ...rest } = stateObject();
  const pageHash = contentHash(media.stringify(page));
  const mark = {
    steps: history.length, top: history.at(-1)?.made ?? 0, redo: redoStack.length, redoTop: redoStack.at(-1)?.made ?? 0,
    pageId, page: pageHash, rest: contentHash(media.stringify(rest)), published: lines.published,
    draft: exact ? storedDraftHash(pageId) : pageState.store?.hasDraft() ? pageHash : contentHash(''),
  };
  try {
    localStorage.setItem(MARK_KEY, JSON.stringify(mark));
  } catch { /* storage full: the next session starts its own history */ }
}

/** The page goes or is hidden (a reload, a closed tab, another app): the mark follows the drafts as they stand, the typing that joined a step included. */
function keepOnLeave(event) {
  if (event.type === 'visibilitychange' && document.visibilityState !== 'hidden') return;
  flushDrafts();
  writeMark(true);
}

/**
 * Takes up the steps kept from the last session, once the drafts are loaded, where the drafts are still the ones they were kept with.
 */
async function loadKept() {
  void savedPointsState.loadPoints();
  try {
    const kept = await readKept(media);
    if (!kept || !Array.isArray(kept.history) || !Array.isArray(kept.redoStack)) return;
    let mark = null;
    try { mark = JSON.parse(localStorage.getItem(MARK_KEY) ?? 'null'); } catch { /* a broken mark holds nothing */ }
    const { pageId, page, ...rest } = stateObject();
    const now = {
      pageId, page: contentHash(media.stringify(page)), rest: contentHash(media.stringify(rest)),
      draftOf: storedDraftHash,
    };
    if (!keptHolds(mark, kept, now)) return;
    history.splice(0, history.length, ...kept.history.slice(-HISTORY_LIMIT).map(withId));
    redoStack.splice(0, redoStack.length, ...kept.redoStack.map(withId));
    lines = { published: mark.published ?? null, going: null };
    stepsTick += 1;
  } finally {
    if (!history.length && !redoStack.length) forgetRemovedPages();
    keptTaken = true;
    watchPresses(window);
    window.addEventListener('pagehide', keepOnLeave);
    document.addEventListener('visibilitychange', keepOnLeave);
  }
}

/** The page whose content the store holds: the one being left while another opens. */
const storePageId = () => pageState.storePage ?? pageState.pageId;

/** The selection and the caret a change is made with: the page, the active section, the selected block and, for typing, the caret's place in its text. */
function currentView(caret = null) {
  return {
    pageId: storePageId(),
    sectionId: pageState.activeSectionId ?? null,
    blockId: pageState.selectedBlock?.blockId ?? null,
    caret: caret && Number.isFinite(caret.offset) ? caret : null,
  };
}

/** Where the focus stays as a block is selected again: in the list of changes, on undo and redo by the keyboard, and in the designs that stand open. */
const STEPPING = '.steps-pop *, .sheet-steps *, [data-undo-part]:focus-visible, .beside-picker, .beside-picker *, .gallery-room *';

/** The selection and the caret of a step put back on the page it was made on: the block selected again, the caret back in its text. */
function restoreView(view) {
  if (!view || view.pageId !== pageState.pageId) return;
  const bridge = previewState.bridge;
  if (view.blockId) {
    const stays = Boolean(document.activeElement?.matches(STEPPING));
    bridge?.sendSelect(view.blockId, stays);
    if (view.caret && !stays) bridge?.sendCaret(view.caret.blockId ?? view.blockId, view.caret.offset);
  } else if (view.sectionId) {
    pageState.onSelectSection({ sectionId: view.sectionId });
    bridge?.sendActiveSection(view.sectionId);
  }
}

/**
 * The state of every draft as one string: what a step holds and an undo compares.
 * @param {string[]} [pageIds] Pages beside the open one whose drafts the state holds (a change made to a page that is not open)
 * @param {Record<string, object|null>} [drafts] Those of them that are not as stored now
 */
function snapshot(pageIds = [], drafts = {}) {
  return media.stringify({
    ...stateObject(),
    ...(pageIds?.length ? { others: Object.fromEntries(pageIds.map((id) => [id, id in drafts ? drafts[id] : readDraft(id)])) } : {}),
  });
}

/** Every draft's state as one object, the open page first: what a snapshot holds, and what the kept history's mark hashes. */
function stateObject() {
  return stateWith(pageState.store.data);
}

/** The same state with the page given as the open one, null where none is open. */
function stateWith(page) {
  // The page's id goes with it; the collections and templates are null until all their stores are filled, and a restore skips them.
  return {
    pageId: storePageId(),
    page,
    site: siteState.siteStore.data,
    collectionsIndex: collectionsState.collectionsReady ? collectionsState.collectionsIndexStore.data : null,
    collections: collectionsState.collectionsReady
      ? Object.fromEntries(Object.entries(collectionsState.collectionStores).map(([id, st]) => [id, st.data]))
      : {},
    templatesIndex: templatesState.templatesReady ? templatesState.templatesIndexStore.data : null,
    templates: templatesState.templatesReady
      ? Object.fromEntries(Object.entries(templatesState.templateStores).map(([id, st]) => [id, st.data]))
      : {},
    plugins: pluginsState.pluginsStore?.data ?? null,
    redirects: redirectsState.redirectsStore?.data ?? null,
  };
}

/** Every draft as it stands, the pages that have one under `others`, the open one too; no page need be open. */
function everyDraft() {
  flushDrafts();
  const { pageId, page, ...rest } = stateWith(pageState.store?.data ?? null);
  const drafts = siteState.siteDraft.pages.map(({ id }) => [id, id === pageId && page ? (pageState.store.hasDraft() ? page : null) : readDraft(id)]);
  return { ...rest, others: Object.fromEntries(drafts.filter(([, draft]) => draft)) };
}

/** Every draft for a saved point, as text; the next change is a step of its own. */
function allDrafts() {
  const snap = media.stringify(everyDraft());
  lastHistoryKey = null;
  return { snap, openId: storePageId(), after: history.at(-1)?.made ?? 0, from: updaterState.began() };
}

/** A page's draft as stored, parsed; null for a page without one. */
function readDraft(id) {
  try {
    const raw = localStorage.getItem(`urd-draft-${id}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** A change that is not undone (the media tidy, state/publish.svelte.js): every step before it and after it is let go, so no undo brings back what it changed. */
function startAnew() {
  history.length = 0;
  redoStack.length = 0;
  redoAside = null;
  lines = linesAside = NO_LINES;
  lastHistoryKey = null;
  forgetRemovedPages();
  stepsChanged();
}

/**
 * Records the state before a change as a step; a change that joins the step before records nothing, and a step that changed nothing gives way.
 * @param {string} key The kind of change, which decides what joins
 * @param {{caret?: {blockId: string, offset: number}|null, pages?: string[], drafts?: Record<string, object|null>, about?: string[], name?: object|null, ahead?: boolean}} [options] `pages`: others the step holds; `drafts`: theirs before; `about`: what it moves; `name`: what it is called; `ahead`: the room words take
 */
function pushHistory(key, { caret = null, pages = [], drafts = {}, about = [], name = null, ahead = false } = {}) {
  if (ownStepDepth > 0) key = ownStepNow ??= ownStepKey(key, ownSteps);
  else if (ownNext.has(key)) {
    const own = ownNext.get(key) ?? ownStepKey(key, (ownSteps += 1));
    if (ahead) ownNext.set(key, own);
    else ownNext.delete(key);
    key = own;
  }
  const now = Date.now();
  if (joinsLast(lastHistoryKey === null ? null : { key: lastHistoryKey, at: lastHistoryAt, closed: topPublished() }, key, now)) {
    lastHistoryAt = now;
    // The step's time follows the change it gathers, so the list of steps says when it last grew.
    const top = history.at(-1);
    if (top) {
      top.at = now;
      // A step of several settings is named by none of them.
      const setting = pressedSetting();
      if (setting && top.setting !== setting) top.setting = top.setting === null ? setting : '';
      top.about = [...new Set([...(top.about ?? []), ...about])];
      // Words that make a text taller arrive after the frames they move: the step is typing, and its undo puts the caret back.
      if (caret && !top.view.caret && !top.setting) {
        top.view = { ...top.view, caret: currentView(caret).caret };
        top.typed = !!top.view.caret;
      }
    }
    stepsTick += 1;
    return;
  }
  nameTop();
  const snap = snapshot(pages, drafts);
  const top = history.at(-1);
  // The state now as the step before holds it: the same string unless either names other pages.
  if (top && redoAside && top.snap === (!top.pages?.length && !pages.length ? snap : snapshot(top.pages))) {
    // The step before changed nothing: it goes, and the redo it set aside comes back for this step to set aside again.
    history.pop();
    redoStack.splice(0, redoStack.length, ...redoAside);
    lines = linesAside;
  }
  const view = currentView(caret);
  linesAside = lines;
  lines = linesAfter(history.length, redoStack.length);
  history.push(withId({ snap, view, from: updaterState.began(), pages, key, at: now, made: now, typed: !!view.caret, pageId: view.pageId, name, setting: pressedSetting(), about }));
  if (history.length > HISTORY_LIMIT) {
    history.shift();
    lines = linesDropped(lines);
    linesAside = linesDropped(linesAside);
  }
  redoAside = redoStack.splice(0);
  lastHistoryKey = key;
  lastHistoryAt = now;
  stepsChanged();
}

/**
 * Puts every draft back as a snapshot holds it.
 * @param {string} snap
 * @param {string|null} [endOn] The page to stand on afterwards, where that is not the one the snapshot was taken on
 */
function restore(snap, endOn = null) {
  const { pageId: snapPageId, page, site: siteSnap, collectionsIndex, collections, templatesIndex, templates, plugins, redirects, others } = media.parse(snap);
  restores += 1;
  // Pages beside the open one the step wrote: their drafts as they were, written back without leaving the page.
  for (const [id, doc] of Object.entries(others ?? {})) {
    if (doc) shellState.writeDraftKey(`urd-draft-${id}`, JSON.stringify(doc));
    else dropDraft(`urd-draft-${id}`);
  }
  // The canvas is sent what the step changed: the site, the page, or both in one message, so the page is drawn once.
  const siteChanged = !sameJSON(siteSnap, $state.snapshot(siteState.siteDraft));
  siteState.siteStore.replace(siteSnap);
  siteState.linkSiteDraft();
  siteState.siteStore.save();
  // A page back after a publish deleted it has the content kept of it as its draft, and one gone again has none.
  for (const [id, kept] of removedPages()) {
    if (siteState.site.pages.some((p) => p.id === id)) continue;
    const key = `urd-draft-${id}`;
    const draft = localStorage.getItem(key);
    if (siteState.siteDraft.pages.some((p) => p.id === id)) {
      if (draft === null) shellState.writeDraftKey(key, kept);
    } else if (draft !== null) {
      dropDraft(key);
      keepRemovedPage(id, draft);
    }
  }
  siteState.grid = { snap: true, ...siteState.siteDraft.grid };
  // The collections, templates, plugins and redirects are restored before the page switch below.
  restoreCollections(collectionsIndex, collections ?? {});
  restoreTemplates(templatesIndex, templates ?? {});
  restorePlugins(plugins);
  redirectsState.restoreRedirects(redirects);

  const isPage = (id) => siteState.siteDraft.pages.some((p) => p.id === id);
  const goTo = [endOn, snapPageId, pageState.pageId].find(isPage) ?? siteState.siteDraft.pages[0].id;
  let openPage = page;
  // A step made on another page writes that page's draft and switches to it; one on a page that is gone writes none.
  if (snapPageId && snapPageId !== pageState.pageId) {
    if (isPage(snapPageId)) shellState.writeDraftKey(`urd-draft-${snapPageId}`, JSON.stringify(page));
    if (goTo !== pageState.pageId) {
      if (siteChanged) siteState.pushSiteToPreview();
      // The page left is as the snapshot holds it in the store too, which a change made before the other page is in reads.
      const left = storePageId();
      if (others && left in others) {
        pageState.store.replace(others[left] ?? pageState.store.published());
        // The page left stands until the other is read, and stays where that fails, so the canvas follows it.
        if (left === pageState.pageId) previewState.bridge?.sendPage(left, pageState.store.data);
      }
      pageState.selectPage(goTo, { keepHistory: true });
      updateDirty();
      return;
    }
    // The open page stays: as the snapshot holds it beside its own, else as it is.
    openPage = others && goTo in others ? others[goTo] ?? pageState.store.published() : pageState.store.data;
  }

  const pageChanged = !sameJSON(openPage, pageState.store.data);
  pageState.store.replace(openPage);
  pageState.store.save();
  updateDirty();
  shellState.updateAttention();
  // The panels' mirrors follow the restored data.
  pageState.syncSelectedBlock();
  pageState.syncSectionMirrors(pageState.store.data.sections.find((s) => s.id === pageState.activeSectionId));
  // Where the undo took away the open page, the front page opens.
  if (goTo !== pageState.pageId) {
    if (siteChanged) siteState.pushSiteToPreview();
    pageState.selectPage(goTo, { keepHistory: true });
  } else if (siteChanged) {
    siteState.pushSiteToPreview({ page: pageChanged });
  } else if (pageChanged) {
    previewState.bridge?.sendPage(pageState.pageId, pageState.store.data);
  }
}

/**
 * What another tab of the admin stored, put in place here as a step of its own.
 * @param {(state: object) => object} withIt The state of every draft with it in place
 * @param {Record<string, object|null>} drafts The pages not open here it stored, as they were before
 * @param {Set<string>} paths The pictures' paths in what its publish sent: one that stands here by its content is no change
 */
function takeIn(withIt, drafts, paths) {
  const now = snapshot();
  const state = media.stringify(withIt(media.parse(now)));
  const same = media.parse(now);
  if (paths.size) materializeState(same, paths, collectionsState.plainTitle);
  const pages = Object.keys(drafts).sort();
  takingIn = true;
  try {
    if (pages.length || state !== media.stringify(same)) pushHistory(OTHER_TAB + pages.join(), { pages, drafts });
    if (state !== now) restore(state);
    picturesSent(paths);
  } finally {
    takingIn = false;
  }
}

/** Puts a state back, the other pages' drafts too, and ends on the page the step was made on, or on `otherwise` where it stands on none. */
const restoreAt = (state, step, from, otherwise = null) => restoreOn(state, stepPlace(step)?.pageId ?? stepHome(step) ?? otherwise, from);

/** Puts a state back and ends on the page named; `keys` are the drafts of it that were begun as `from` tells, every one where none are given. */
function restoreOn(state, endOn, from, keys = keysIn(JSON.parse(state))) {
  restore(state, endOn);
  const { pageId, others } = JSON.parse(state);
  // What is put back was begun where it was then, so a publish of it is asked about as it would have been.
  updaterState.begunAgain(from, keys);
  // Written at once, so a part put back as it is published is never counted as waiting.
  flushDrafts();
  for (const id of new Set([pageId, ...Object.keys(others ?? {})])) if (id !== pageState.goingTo) pageState.settleDraft(id);
}

/** Restores the collection drafts from a snapshot, null skipped; a missing store is made again, and a store outside the snapshot removed. */
function restoreCollections(indexSnap, collectionsSnap) {
  if (!collectionsState.collectionsIndexStore || !indexSnap) return;
  const current = media.stringify({
    index: collectionsState.collectionsIndexStore.data,
    collections: Object.fromEntries(Object.entries(collectionsState.collectionStores).map(([id, st]) => [id, st.data])),
  });
  if (current === media.stringify({ index: indexSnap, collections: collectionsSnap })) return;
  collectionsState.collectionsIndexStore.replace(indexSnap);
  collectionsState.collectionsIndexStore.save();
  for (const id of Object.keys(collectionsState.collectionStores)) {
    if (!(id in collectionsSnap)) {
      dropDraft(`urd-draft-collection-${id}`);
      dropDraft(`urd-draft-samling-${id}`);
      delete collectionsState.collectionStores[id];
    }
  }
  for (const [id, data] of Object.entries(collectionsSnap)) {
    if (!collectionsState.collectionStores[id]) {
      // An undone deletion: the baseline is the published state, or null for a collection never published.
      const baseline = collectionsState.publishedCollections[id] ?? null;
      collectionsState.collectionStores[id] = createDraftStore(`urd-draft-collection-${id}`, () => baseline, shellState.draftSaveError, `urd-draft-samling-${id}`);
    }
    collectionsState.collectionStores[id].replace(data);
    collectionsState.collectionStores[id].save();
  }
  collectionsState.collectionIds = [...(indexSnap.samlinger ?? [])];
  if (collectionsState.activeCollection && !collectionsState.collectionIds.includes(collectionsState.activeCollection)) collectionsState.activeCollection = null;
  collectionsState.syncCollectionsView();
}

/** Restores the template drafts from a snapshot as restoreCollections does the collections. */
function restoreTemplates(indexSnap, templatesSnap) {
  if (!templatesState.templatesIndexStore || !indexSnap) return;
  const current = media.stringify({
    index: templatesState.templatesIndexStore.data,
    templates: Object.fromEntries(Object.entries(templatesState.templateStores).map(([id, st]) => [id, st.data])),
  });
  if (current === media.stringify({ index: indexSnap, templates: templatesSnap })) return;
  templatesState.templatesIndexStore.replace(indexSnap);
  templatesState.templatesIndexStore.save();
  for (const id of Object.keys(templatesState.templateStores)) {
    if (!(id in templatesSnap)) {
      dropDraft(`urd-draft-template-${id}`);
      dropDraft(`urd-draft-mal-${id}`);
      delete templatesState.templateStores[id];
    }
  }
  for (const [id, data] of Object.entries(templatesSnap)) {
    if (!templatesState.templateStores[id]) {
      templatesState.templateStores[id] = createDraftStore(`urd-draft-template-${id}`, () => templatesState.publishedTemplates[id] ?? null, shellState.draftSaveError, `urd-draft-mal-${id}`);
    }
    templatesState.templateStores[id].replace(data);
    templatesState.templateStores[id].save();
  }
  templatesState.templateIds = [...(indexSnap.maler ?? [])];
  updateDirty();
  templatesState.pushTemplatesToPreview();
}

/** Restores the plugin draft from a snapshot, null skipped; the preview reloads only where it changed. */
function restorePlugins(pluginsSnap) {
  if (!pluginsState.pluginsStore || !pluginsSnap) return;
  if (media.stringify(pluginsState.pluginsStore.data) === media.stringify(pluginsSnap)) return;
  pluginsState.pluginsStore.replace(pluginsSnap);
  pluginsState.pluginsStore.save();
  pluginsState.syncPluginsView();
  previewState.reloadPreview();
}

/**
 * The line at the foot of the page after an undo or a redo: what it did, with a button that takes it back.
 * @param {'back'|'forward'} way
 * @param {Array<object>} steps The steps it passed
 */
function tellSteps(way, steps) {
  const back = way === 'back';
  const takeBack = () => {
    if (!previewState.looking) askSteps(back ? 'forward' : 'back', steps.length, { fromList: false });
  };
  return shellState.setStatus(passedWords(way, steps.map(describe)), 'ok', { label: ta(back ? 'ui.redo' : 'ui.undo'), run: takeBack }, { about: 'step' });
}

/**
 * Goes back one step that changed something, passing the steps at the end that hold the state as it is now.
 * @param {object} [only] The step an «Undo» is for: nothing is undone where another is the last
 */
function undo(only) {
  if (only && history.at(-1) !== only) return;
  // The stored drafts of the pages a step names are read and written: a change waiting to be written goes first.
  flushDrafts();
  // The state now, once for the steps that hold the open page alone and once per step that holds other pages too.
  let plain = null;
  const nowFor = (pages) => (pages?.length ? snapshot(pages) : (plain ??= snapshot()));
  const top = history.at(-1);
  const givenBack = top && redoAside && top.snap === nowFor(top.pages);
  if (givenBack) redoStack.splice(0, redoStack.length, ...redoAside);
  redoAside = null;
  const passed = emptyTail(history.map((step) => ({ snap: step.snap === nowFor(step.pages) ? '' : step.snap })), '');
  history.splice(history.length - passed, passed);
  // The lines set aside were taken before the newest step was, so it is not counted out of them.
  if (givenBack) lines = linesAside;
  lines = linesAfter(history.length, passed - (givenBack ? 1 : 0));
  if (!history.length) {
    // Only steps that changed nothing were left: they are gone, and the buttons and the list follow.
    stepsChanged();
    return;
  }
  pageState.dropFits();
  nameTop();
  const step = history.pop();
  const pages = heldPages(step, pageState.pageId);
  redoStack.push(withId({ snap: nowFor(pages), view: currentView(), from: updaterState.began(), ...stepTold(step), pages }));
  restoreAt(step.snap, step, step.from);
  restoreView(step.view);
  lastHistoryKey = null;
  stepsChanged(() => tellSteps('back', [step]));
  stepShownState.flashStep(step);
}

function redo() {
  if (!redoStack.length) return;
  flushDrafts();
  redoAside = null;
  pageState.dropFits();
  const step = redoStack.pop();
  const pages = heldPages(step, pageState.pageId);
  history.push(withId({ snap: snapshot(pages), view: currentView(), from: updaterState.began(), ...stepTold(step), pages }));
  restoreAt(step.snap, step, step.from);
  restoreView(step.view);
  lastHistoryKey = null;
  stepsChanged(() => tellSteps('forward', [step]));
  stepShownState.flashStep(step);
}

/** The undos, redos and jumps that wait for the page being opened, in the order they were asked for. */
const turns = [];
let turnsTaken = null;

/** Runs an undo, a redo or a jump on the open page's own content: at once, or in its turn once the page being opened is in. */
function inTurn(run) {
  if (!turns.length && !pageState.pageOpening) {
    run();
    return null;
  }
  turns.push(run);
  if (turns.length === 1) turnsTaken = takeTurns();
  return turnsTaken;
}

/** Takes what waits one by one; where the page could not be opened, they are let go. */
async function takeTurns() {
  try {
    while (turns.length) {
      while (pageState.pageOpening) {
        const loading = pageState.pageLoading;
        await loading;
        if (pageState.pageOpening && loading === pageState.pageLoading) return;
      }
      turns[0]();
      turns.shift();
    }
  } finally {
    turns.length = 0;
  }
}

/** A jump asked for, held as the number of steps done where it ends, so those taken before it do not move it; `options` are goSteps'. */
function askSteps(way, count, options = {}) {
  const end = history.length + (way === 'back' ? -count : count);
  return inTurn(() => {
    const by = end - history.length;
    if (by) goSteps(by < 0 ? 'back' : 'forward', Math.abs(by), options);
    else if (options.fromList !== false) stepShownState.showStep(history.at(-1));
  });
}

/**
 * The list of steps' jump: that many undos or redos drawn once, and the change pressed shown where it stands on a page.
 * @param {'back'|'forward'} way
 * @param {number} count How many steps to go
 * @param {{fromList?: boolean}} [options] fromList: false for the line's button, which takes back what the line names as an undo or a redo does
 */
function goSteps(way, count, { fromList = true } = {}) {
  flushDrafts();
  const from = way === 'back' ? history : redoStack;
  const to = way === 'back' ? redoStack : history;
  let n = Math.min(Math.max(0, count), from.length);
  if (!n) return;
  const top = history.at(-1);
  if (way === 'back' && redoAside?.length && top.snap === snapshot(top.pages)) {
    // The newest step changed nothing: it is the first one passed, and the redo it set aside comes back.
    history.pop();
    redoStack.splice(0, redoStack.length, ...redoAside);
    lines = linesAside;
    redoAside = null;
    n -= 1;
    if (!n) {
      lastHistoryKey = null;
      stepsChanged();
      if (fromList) stepShownState.showStep(history.at(-1));
      return;
    }
  }
  pageState.dropFits();
  nameTop();
  redoAside = null;
  const steps = [];
  for (let i = 0; i < n; i += 1) steps.push(from.pop());
  const walk = walkSteps(steps, { state: snapshot(), view: currentView(), from: updaterState.began() }, readDraft, media.stringify);
  to.push(...walk.passed.map(withId));
  const shown = fromList ? history.at(-1) : steps.at(-1);
  // A change that stands on no page, pressed in the list, leaves the open page open.
  restoreAt(walk.state, shown, walk.from, fromList ? pageState.goingTo : null);
  if (!fromList) restoreView(walk.view);
  lastHistoryKey = null;
  stepsChanged(() => tellSteps(way, steps));
  if (fromList) stepShownState.showStep(shown);
  else stepShownState.flashStep(shown);
}

/** A step as the buttons, the list and the line after an undo tell it. */
const describe = (step) => ({ key: step.key ?? '', at: step.at ?? 0, made: step.made ?? 0, pageId: stepPage(step), pages: step.pages ?? [], typed: stepTyped(step), name: step.name ?? null });

/** What the other parts read and write through, and the effects the shell runs once. */
export const historyState = {
  get dirty() { return dirty; },
  /** What waits to be published, for the Publish menu and History's «Not published yet». */
  get unpublished() { return unpublished; },
  goToUnpublished,
  get publishedAt() { return publishedAt; },
  publishedAtOf,
  publishReads,
  publishEnds,
  dropPublishedLine,
  markPublished,
  picturesSent,
  get edits() { return edits; },
  atNextStep,
  updateDirty,
  history,
  redoStack,
  get lastHistoryKey() { return lastHistoryKey; },
  set lastHistoryKey(v) { lastHistoryKey = v; },
  get restores() { return restores; },
  /** The steps as the buttons and the list show them: the history newest first, the redo steps nearest first. */
  get steps() {
    void stepsTick;
    return { undo: history.map(describe).reverse(), redo: redoStack.map(describe).reverse(), published: lines.published };
  },
  goSteps: askSteps,
  loadKept,
  media,
  snapshot,
  stateObject,
  allDrafts,
  everyDraft,
  readDraft,
  inTurn,
  pushHistory,
  nameTop,
  startAnew,
  asOwnStep,
  pickStep,
  ownStepNext,
  restore,
  restoreOn,
  takeIn,
  restoreCollections,
  restoreTemplates,
  restorePlugins,
  undo: (only) => inTurn(() => undo(only)),
  redo: () => inTurn(redo),
};
