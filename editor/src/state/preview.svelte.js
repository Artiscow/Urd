/**
 * The preview: the iframe and the bridge to it, the device and the zoom, the Desktop setting, the chrome, and the light or dark preview mode.
 */
import { ownWindowWidthOf, screenSetting, screenViewport, SCREEN_SIZES } from '../lib/own-screen.js';
import { ta } from '$engine/i18n.js';
import { previewScale } from '../lib/preview-scale.js';
import { PHONE_SIZES, phoneSetting, phoneViewport, snapWidth } from '../lib/preview-width.js';
import { pageIsWide } from '../lib/layout.js';
import { firstMode, resolveThemeMode } from '$engine/theme.js';
import { createPreviewBridge } from '../lib/previewBridge.js';
import { tick, untrack } from 'svelte';
import { blocksState } from './blocks.svelte.js';
import { bridgeState } from './bridge.svelte.js';
import { collectionsState } from './collections.svelte.js';
import { historyState } from './history.svelte.js';
import { layoutState } from './layout.svelte.js';
import { pageState } from './page.svelte.js';
import { touchState } from './touch.svelte.js';
import { pluginsState } from './plugins.svelte.js';
import { shellState } from './shell.svelte.js';
import { draftsState } from './drafts.svelte.js';
import { searchState } from './search.svelte.js';
import { pictureEditorState } from './picture-editor.svelte.js';
import { paletteState } from './palette.svelte.js';
import { siteState } from './site.svelte.js';
import { templatesState } from './templates.svelte.js';
import { linkState } from './link.svelte.js';
import { emailLike } from '../lib/link-edit.js';
import { stoodOf, readStood, keepStood, canvasTop } from '../lib/reload-place.js';
import { sharedWordsState } from './shared-words.svelte.js';
import { textBarState } from './text-bar.svelte.js';
import { textLooksState } from './text-looks.svelte.js';
import { hardLooksState } from './hard-looks.svelte.js';
import { canvasBarState } from './canvas-bar.svelte.js';

let iframeEl = $state(null);

/** Clean preview: hides all editing handles in the iframe */
let chromeVisible = $state(true);

/** The owner's browser window width, the Desktop's default size beside a common screen size or an own size (ADR-0018, lib/own-screen.js). */
let innerW = $state(ownWindowWidthOf(typeof window !== 'undefined' ? window : null) ?? 1920);
/** The same in the admin's px: the page grows with «Text size» as the chrome does. */
let ownWidth = $derived(Math.max(1, Math.round(innerW / layoutState.chrome)));

/** The Desktop preference, per browser like the admin theme and language. */
const SCREEN_PREF_KEY = 'urd-admin-screen';

function readScreenPref() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(SCREEN_PREF_KEY) ?? 'null'); } catch { raw = null; }
  return screenSetting(raw, ownWidth);
}

let screenPref = $state(readScreenPref());

/** Writes through the normaliser, so the stored object is always valid. */
function setScreenPref(patch) {
  screenPref = screenSetting({ ...$state.snapshot(screenPref), ...patch }, ownWidth);
  try { localStorage.setItem(SCREEN_PREF_KEY, JSON.stringify(screenPref)); } catch { /* blocked storage: the choice lasts the session */ }
  freeWidth = null;
}

let screenTarget = $derived(screenViewport(screenPref, ownWidth));

/** The Phone device's size (lib/preview-width.js): a preset with its height, the width alone, or an own size; per browser like the Desktop's editing size. */
const PHONE_PREF_KEY = 'urd-admin-phone';

function readPhonePref() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(PHONE_PREF_KEY) ?? 'null'); } catch { raw = null; }
  return phoneSetting(raw);
}

let phonePref = $state(readPhonePref());

/** The Phone's size; `keepWidth` leaves a canvas width dragged by hand as it is (the live phone's size, picked while the canvas shows the desktop). */
function setPhonePref(patch, { keepWidth = false } = {}) {
  phonePref = phoneSetting({ ...$state.snapshot(phonePref), ...patch });
  try { localStorage.setItem(PHONE_PREF_KEY, JSON.stringify(phonePref)); } catch { /* blocked storage: the choice lasts the session */ }
  if (!keepWidth) freeWidth = null;
}

let phoneTarget = $derived(phoneViewport(phonePref));

/** The site's phone breakpoint, in px. */
const breakpoint = $derived(siteState.siteDraft?.breakpoints?.mobile ?? 640);

let devices = $derived([
  { id: 'desktop', width: screenTarget.width, height: screenTarget.height || null, viewport: 'desktop' },
  { id: 'mobile', width: phoneTarget.width, height: phoneTarget.height || null, viewport: phoneTarget.width <= breakpoint ? 'mobile' : 'desktop' },
]);

/** A width dragged at the canvas's edge, in canvas px; null while a device stands. A reload of the tab keeps it (lib/reload-place.js). */
let freeWidth = $state(null);

/** The widths a dragged edge snaps to: the devices', the desktop and phone sizes' and the site's phone breakpoint. */
const dragStops = $derived([...devices.map((d) => d.width), ...SCREEN_SIZES.map((s) => s.width), ...PHONE_SIZES.map((p) => p.width), breakpoint]);

/** The sections that need a phone review, with where each stands in the canvas (urd-attention-cards), drawn beside the phone by AttentionCards.svelte. */
let attentionCards = $state([]);

/** «Reviewed» on a section's review card: the flag goes from the draft (handleReviewDone, one undo step), and from the section's mark in the preview. */
function reviewSection(sectionId) {
  bridgeState.handleReviewDone({ sectionId });
  bridge?.sendAttention(sectionId, false);
}

/** Takes away the notice that says why a drag or a handle greys its block (ADR-0034), while it stands. */
let leaveTooNarrow = null;

/** A block greyed as too narrow for its words (urd-too-narrow): the notice names the readable-text setting that stops it, and goes with the grey. */
function showTooNarrow(msg) {
  if (msg?.screen === 'phone' || msg?.screen === 'desktop') {
    leaveTooNarrow = shellState.setStatus(ta(`status.tooNarrow.${msg.screen}`), 'warn', null, { about: 'tooNarrow' });
  } else {
    leaveTooNarrow?.();
    leaveTooNarrow = null;
  }
}

/** Sets the dragged width, snapped to the stops within the tolerance given in canvas px. */
function setFreeWidth(width, tolerance = 0) {
  freeWidth = snapWidth(width, dragStops, tolerance);
}

/** Where the admin stood before a reload of the tab (lib/reload-place.js): its device at once, its selection and scroll once the canvas stands (onReady). */
let stood = stoodOf(readStood(), ['desktop', 'mobile']);

let deviceId = $state(stood.device ?? 'desktop');
/** The form the phone layout's window gives the page. */
const byWindow = $derived(pageIsWide(layoutState.pageW, breakpoint) ? 'desktop' : 'mobile');
/** The form the owner picked for the phone layout, a choice of its own; null goes by the window. */
let phonePick = $state(stood.shows ?? null);
const phoneShows = $derived(phonePick ?? byWindow);
/** The width the phone layout draws the desktop's page at in a window with a phone's page, in px. */
const SMALL_DESKTOP_W = 1280;
/** The view chosen in the layout that stands. */
const shownId = $derived(layoutState.phoneLayout ? phoneShows : deviceId);
// A width dragged before the reload stands again.
if (stood.width) freeWidth = stood.width;

/** Shows the page as a device, in the layout that stands; a dragged width goes. */
function showDevice(id) {
  if (layoutState.phoneLayout) phonePick = id === byWindow ? null : id;
  else {
    deviceId = id;
    freeWidth = null;
  }
}

/** Where the canvas is scrolled on its page, measured a moment after each scroll, and kept as the admin is left. */
let canvasPlace = null;
let canvasPlaceTimer = 0;

/** The page as a visitor with this window gets it, at the window's width in the admin's px; `fills`: the page has the width of its room at any scale. */
const inWindow = $derived({ width: Math.round(layoutState.pageW), height: null, viewport: 'desktop', fills: true });

/** The page in the phone layout: in the form its window gives, or small in the desktop's, or in the phone's as wide as a phone's page gets. */
const inPhone = $derived.by(() => {
  if (phoneShows === byWindow && byWindow === 'desktop') return { id: 'desktop', ...inWindow };
  if (phoneShows === 'desktop') return { id: 'desktop', width: SMALL_DESKTOP_W, height: null, viewport: 'desktop' };
  const room = Math.round(frameW / layoutState.chrome) || phoneTarget.width;
  return { id: 'mobile', width: Math.min(room, breakpoint), height: null, viewport: 'mobile', fills: room <= breakpoint };
});

let device = $derived(layoutState.phoneLayout
  ? inPhone
  : layoutState.tabletLayout && deviceId === 'desktop'
  ? { id: 'desktop', ...inWindow }
  : freeWidth && !layoutState.tabletLayout
  ? { id: 'free', width: freeWidth, height: null, viewport: 'desktop' }
  : devices.find((d) => d.id === deviceId) ?? devices[0]);

/** The engine's viewport, which all that asks "are we on mobile" reads: a width at or under the site's phone breakpoint is mobile, as on the published page. */
let viewMode = $derived(device.viewport === 'mobile' || device.width <= breakpoint ? 'mobile' : 'desktop');

// Scaled canvas: the iframe draws the page in a full window viewport, scaled to fit .frame-wrap, so only the display size changes (lib/preview-scale.js).
let frameWrapEl = $state(null);

let frameW = $state(0);            // measured inner surface of .frame-wrap (px)
let frameH = $state(0);

/** Zoom for the editing canvas: 'fit' adapts to the window, 'manual' is stepped with + and -. */
let zoomMode = $state('fit');
let manualZoom = $state(1);
/** The page's scale on screen at 100 %: «Text size», which the page grows with as the chrome does. */
const whole = $derived(layoutState.chrome);

let targetW = $derived(device.width);

/** The pinned viewport height; 0 (fill the panel) for everything but an editing size with a height set. */
let targetH = $derived(device.height ?? 0);

// A pinned height fits both axes; otherwise the width drives the scale (see iframeH).
let fitScale = $derived(previewScale(frameW, targetW, 'fit', frameH, targetH, device.fills ? Infinity : whole));
let scale = $derived(zoomMode === 'manual' && !layoutState.phoneLayout ? manualZoom * whole : fitScale);
/** The zoom as the owner reads it, 1 where the page stands at «Text size». */
const zoom = $derived(scale / whole);

/** A zoom chosen in the zoom's menu, in per cent. */
function setZoom(percent) {
  manualZoom = Math.min(400, Math.max(10, percent)) / 100;
  zoomMode = 'manual';
}

/** The zoom steppers: 10 percentage-point steps from the current view, clamped 10-400 %. */
function stepZoom(dir) {
  const next = Math.min(400, Math.max(10, (Math.round(Math.round(zoom * 100) / 10) + dir) * 10));
  manualZoom = next / 100;
  zoomMode = 'manual';
}

/** Whether the canvas shows the phone view: not as Desktop at the window's width, in a window as narrow as a phone's page. */
const phoneInView = $derived(viewMode === 'mobile' && !(device.fills && shownId === 'desktop'));

/** Whether the page stands in a drawn phone: in the phone view, but not in the phone layout, where it fills the room between the bars. */
const phoneFrame = $derived(phoneInView && !layoutState.phoneLayout);

/** The phone's status bar over the page in «Outline with island» (ADR-0038 decision 7), in the page's pixels: the page stands under it. */
const STATUS_H = 50;
let statusH = $derived(phoneFrame && shellState.phoneView === 'island' ? STATUS_H : 0);

// A size with a height stands the iframe in that height, the stage's bottom edge the fold; otherwise the iframe is made taller to fill the panel at its scale.
let iframeH = $derived((targetH > 0 ? targetH : (scale > 0 ? frameH / scale : frameH)) - statusH);

let stageW = $derived(targetW * scale);

let stageH = $derived(targetH > 0 ? targetH * scale : frameH);

/** Whether the canvas can be panned: only once a manual zoom passes the surface, as the page scrolls in the iframe; 1 px of tolerance stops a flip at the edge. */
let canPan = $derived(stageW > frameW + 1 || stageH > frameH + 1);

// Raw state, so a part that keeps the bridge in a $derived follows a reload of the preview; the bridge is a plain object, never proxied.
let bridge = $state.raw(null);

/** The preview's light or dark mode, resolved as the engine does: a stored choice, the mode shown first, else the OS; the storage event brings the iframe's toggle. */
const readPreviewMode = () => {
  let stored = null;
  try { stored = localStorage.getItem('urd-theme-mode'); } catch { /* private mode: follow the OS */ }
  return resolveThemeMode(firstMode(siteState.siteDraft?.theme), stored,
    window.matchMedia('(prefers-color-scheme: dark)').matches);
};

let previewMode = $state('light');

function onIframeLoad() {
  bridge?.destroy();
  // A canvas that never reports ready (a page that fails to boot) lets go of what waits for it all the same, a while after its frame has loaded.
  if (!canvasOpened) setTimeout(() => { canvasOpened = true; }, CANVAS_WAIT);
  if (canvasStep < 1) canvasStep = 1;
  // A canvas that never answers its start lets its cover go all the same, a while after its frame has loaded; a newer round takes the wait with it.
  const round = canvasRound;
  clearTimeout(coverWait);
  coverWait = setTimeout(() => { if (round === canvasRound) liftCover(); }, CANVAS_WAIT);
  const win = iframeEl?.contentWindow;
  if (win) layoutState.followHand(win);
  win?.addEventListener('scroll', () => {
    // The phone layout's bars follow the page's scroll, in the admin's px.
    if (layoutState.phoneLayout) touchState.pageScrolled({ top: win.scrollY * zoom, max: (win.document.documentElement.scrollHeight - win.innerHeight) * zoom });
    clearTimeout(canvasPlaceTimer);
    canvasPlaceTimer = setTimeout(() => {
      const top = canvasTop(iframeEl?.contentDocument);
      canvasPlace = top ? { page: pageState.pageId, ...top } : null;
    }, 150);
  }, { passive: true });
  // A press in the preview closes the element menu, a tool menu and the search's list; a bar button with `data-opens-menu` leaves the menu to its message.
  iframeEl?.contentDocument?.addEventListener('pointerdown', (event) => {
    if (pageState.blockMenu && !event.target?.closest?.('[data-opens-menu]')) pageState.blockMenu = null;
    if (shellState.toolMenu) shellState.toolMenu = null;
    if (searchState.searchOpen) searchState.searchOpen = false;
    if (draftsState.draftsOpen && !draftsState.draftsPinned) draftsState.closeDrafts();
  }, true);
  bridge = createPreviewBridge(iframeEl, {
    onEdit: bridgeState.handleEdit,
    onRedrawSection: bridgeState.handleRedrawSection,
    // «Edit on the phone» from a section showing its phone layout in the desktop view: the section at work, in the phone view.
    onEditOnPhone: (msg) => {
      pageState.onSelectSection({ sectionId: msg.sectionId });
      shellState.lookOnPhone(pageState.pageId, msg.sectionId);
    },
    onPictureEdit: (msg) => pictureEditorState.openPicture(msg),
    onMove: bridgeState.handleMove,
    onGrow: bridgeState.handleGrow,
    onDelete: bridgeState.handleDelete,
    onAddSection: bridgeState.handleAddSection,
    onMoveSection: bridgeState.handleMoveSection,
    onDeleteSection: bridgeState.handleDeleteSection,
    onDuplicateSection: bridgeState.handleDuplicateSection,
    onClipboard: bridgeState.handleClipboard,
    onPasteSection: bridgeState.handlePasteSection,
    onSectionSize: bridgeState.handleSectionSize,
    onSectionPhoneRoom: (msg) => pageState.setSectionPhoneRoom(msg.side, msg.px, { sectionId: msg.sectionId, own: true }),
    onUndo: (msg) => (msg.redo ? historyState.redo() : historyState.undo()),
    onSelectSection: pageState.onSelectSection,
    onSelectBlock: pageState.onSelectBlock,
    onSelectSet: pageState.onSelectSet,
    onHoverBlock: pageState.onHoverBlock,
    onSectionDrawn: pageState.onSectionDrawn,
    onWordsPressed: sharedWordsState.onWordsPressed,
    onTextState: textBarState.onTextState,
    onTextLooks: textLooksState.onTextLooks,
    onHardDesigns: hardLooksState.onHardDesigns,
    onBlockBar: canvasBarState.onBlockBar,
    onSectionBar: canvasBarState.onSectionBar,
    onNavBar: canvasBarState.onNavBar,
    onCtxMenu: canvasBarState.onCtxMenu,
    onCtxClose: canvasBarState.onCtxClose,
    onCtxHold: canvasBarState.onCtxHold,
    onCtxHover: canvasBarState.onCtxHover,
    onPageTap: touchState.pageTapped,
    onBlockMenu: pageState.onBlockMenu,
    onSectionMenu: pageState.onSectionMenu,
    onBlockDesign: pageState.onBlockDesign,
    onMenuArea: pageState.onMenuArea,
    onOpenPart: pageState.onOpenPart,
    onReady,
    onShown,
    onNavigate,
    onLinkEdit,
    onAddBlock: (msg) => blocksState.insertBlock(msg.sectionId, msg.block, { fit: msg.fit === true, phone: blocksState.phoneOf(msg), after: blocksState.afterOf(msg) }),
    onNewFitted: blocksState.handleNewFitted,
    onAddBlocks: (msg) => blocksState.insertBlocks(msg.sectionId, msg.blocks, msg.minBottom, msg.moves, blocksState.phoneOf(msg), blocksState.afterOf(msg)),
    onRequestBlock: blocksState.handleRequestBlock,
    onCalendarDesigns: (msg) => {
      // On a phone and a tablet they stand in the Add panel's sheet.
      if (layoutState.touchLayout) shellState.activePanel = 'blocks';
      pageState.designPicker = { of: 'add', place: { pageId: pageState.pageId, sectionId: msg.sectionId, at: msg.at, phone: blocksState.phoneOf(msg), after: blocksState.afterOf(msg) } };
    },
    onShortcuts: () => shellState.openShortcuts(),
    onToggleGrid: () => shellState.toggleGrid(),
    onPalette: () => paletteState.openSearch(),
    onSaveKey: () => draftsState.saveKey(),
    onCommands: (msg) => { paletteState.pluginCommands = msg.commands; },
    onMoveBlockSection: bridgeState.handleMoveBlockSection,
    onMobileReset: bridgeState.handleMobileReset,
    onPhoneOrder: bridgeState.handlePhoneOrder,
    onTooNarrow: showTooNarrow,
    onAttentionCards: (msg) => { attentionCards = Array.isArray(msg.cards) ? msg.cards : []; },
    onPhoneSeen: (msg) => pageState.phoneSeen(msg.sectionIds),
    onPhoneUnpin: bridgeState.handlePhoneUnpin,
    onPhoneLayout: bridgeState.handlePhoneLayout,
    onBlockFlag: bridgeState.handleBlockFlag,
    onBlockStyle: bridgeState.handleBlockStyle,
    onCollectionEdit: collectionsState.handleCollectionEdit,
    onOpenEntry: collectionsState.openEntry,
    // The canvas opens only the Nav panel, at one of the folds its tab's menu lists or at its top.
    onOpenPanel: (msg) => {
      if (msg.panel !== 'nav') return;
      const name = (value) => (typeof value === 'string' && /^[a-z]+$/.test(value) ? value : null);
      if (name(msg.fold)) shellState.showFold('nav', name(msg.fold), { part: name(msg.part) });
      else shellState.activePanel = 'nav';
    },
    onCollectionAdd: collectionsState.handleCollectionAdd,
    onSaveTemplate: templatesState.handleSaveTemplate,
    onStickyGroup: bridgeState.handleStickyGroup,
    onStickyDock: bridgeState.handleStickyDock,
    onDeleteTemplate: templatesState.handleDeleteTemplate,
    onApplyLayout: pageState.handleApplyLayout,
    onPluginBlocks: (msg) => {
      pluginsState.pluginBlocks = msg.blocks ?? [];
      pluginsState.pluginSections = Array.isArray(msg.sections) ? msg.sections : [];
    },
    // The nav's width dragged in the preview: the bursts of one drag are one undo step (the edit: prefix).
    onNavWidth: (msg) => siteState.siteMutate('edit:nav-width', () => {
      siteState.siteDraft.nav.style ??= {};
      siteState.siteDraft.nav.style.width = msg.width;
    }),
  });
  // A new bridge for each load of the canvas: a look that stands holds its sends and edits from the first message, and onReady draws it again.
  bridge.setLooking(Boolean(look));
}

/** The fragment of a link in the preview that named a spot on another page, jumped to once that page has loaded (onReady). */
let pendingAnchor = '';
/** Whether the canvas has answered its first handshake: what the admin reads for itself (the Legal panel's other pages) waits, so the canvas's files come first. */
let canvasOpened = $state(false);
/** Whether the canvas stands under its cover (lib/CanvasCover.svelte): from the moment it is asked for a document until that document has drawn the editor's start. */
let canvasCovered = $state(true);
/** How far the covered document has come, which the cover's drawing follows: 1 its frame loaded, 2 its page drawn (urd-ready). */
let canvasStep = $state(0);
/** The round of covering: each document the canvas is asked for has its own, and only its own start's answer, or its own wait, lifts the cover. */
let canvasRound = 0;
let coverWait = null;

/** The canvas is asked for another document (another page, or the same loaded again): it is covered anew, its drawing from the start. */
function coverCanvas() {
  canvasRound += 1;
  canvasCovered = true;
  canvasStep = 0;
  clearTimeout(coverWait);
  standsFor = null;
}
/** The page that stands in the canvas with the editor's start sent to it; null from when another document is asked for. */
let standsFor = null;
/** How long after its frame has loaded a canvas that has not reported ready is waited for. */
const CANVAS_WAIT = 5000;

/** A section of another page to scroll to once that page has loaded (onReady): the phone check's «Look on the phone». */
let pendingSection = '';

/** Scrolls to the section once the page being opened has loaded. */
function scrollOnReady(sectionId) {
  pendingSection = sectionId;
}

/** What runs once its page stands in the canvas (onceReady). */
let pendingRun = null;

/** Runs `run` once the page stands in the canvas, at once where it does; let go of where another page is opened first. */
function onceReady(pageId, run) {
  pendingRun = null;
  if (standsFor === pageId) run();
  else pendingRun = { pageId, run };
}

/** The engine in the iframe is listening now: send the draft and the current editor state. */
/** The canvas's ready handshake answered: whatever happens in the answer, what waits for the canvas to open (canvasOpened) is let go. */
async function onReady() {
  // The answer belongs to this document's round and bridge: a canvas asked for another meanwhile has a start of its own.
  const round = canvasRound;
  const own = bridge;
  if (canvasStep < 2) canvasStep = 2;
  try {
    await answerReady(round);
  } finally {
    canvasOpened = true;
    // The start is sent, or failed: the preview answers with the round once it has drawn what came, and the cover lifts.
    if (round === canvasRound && own === bridge) own?.sendStartupDone(round);
  }
}

/** The canvas has drawn the editor's start: its cover lifts, where the answer is the current round's. */
function onShown(msg) {
  if (msg.round !== canvasRound) return;
  clearTimeout(coverWait);
  liftCover();
}

/** What runs once the canvas is in sight (onceShown). */
let pendingShown = null;

/** Runs `run` once no cover lies over the canvas, at once where none does; the newest asked for alone. */
function onceShown(run) {
  pendingShown = null;
  if (canvasCovered) pendingShown = run;
  else run();
}

/** The cover lifts once a round; then the fetching blocks without a phone height are measured. */
function liftCover() {
  if (!canvasCovered) return;
  canvasCovered = false;
  pageState.fitMissingPhoneHeights();
  const run = pendingShown;
  pendingShown = null;
  run?.();
}

/** @param {number} round The round of the document that reported ready */
async function answerReady(round) {
  // A canvas drawn anew holds no text being written, no set and no bar or menu of its own, and reports its review cards again.
  textBarState.reset();
  pageState.onSelectSet({ blockIds: [] });
  canvasBarState.reset();
  attentionCards = [];
  await pageState.pageLoading;
  await pluginsState.pluginsReady;
  // The preview loads the plugins the draft enables, and its viewport follows the view choice, not the iframe's width.
  bridge?.sendPlugins($state.snapshot(pluginsState.pluginsView)?.enabled ?? []);
  // The view, site and page sent here are marked as the handshake's: the preview drew them as it booted, and draws again only where they differ.
  bridge?.sendViewport(viewMode, { startup: true });
  // The zoom is sent on every ready handshake, so the handles are counter-scaled to admin size from the first render.
  bridge?.sendZoom(zoom);
  bridge?.sendAdminLayout(touchState.canvasLayout);
  pageState.sendPartsOpen();
  collectionsState.pushCollectionsToPreview();
  templatesState.pushTemplatesToPreview();
  // A copy made on another page pastes on this one.
  if (bridgeState.clipboard) bridge?.sendClipboard(bridgeState.clipboard);
  // A publish whose deploy is not out yet: the iframe has read the files from before it.
  if (siteState.siteStore.hasDraft() || pageState.held.has('content/site.json')) siteState.pushSiteToPreview({ startup: true });
  // An unpublished page is not on the server (the iframe shows the front page), so the editor's data is always sent.
  const unpublished = !siteState.site.pages.some((p) => p.id === pageState.pageId);
  if (pageState.store.hasDraft() || unpublished || pageState.held.has(pageState.pageEntry()?.file)) bridge?.sendPage(pageState.pageId, pageState.store.data, { startup: true });
  if (!chromeVisible) bridge?.sendChrome(false);
  if (shellState.gridOn) bridge?.sendShowGrid(true);
  if (pageState.activeSectionId && !pageState.selectedBlock) bridge?.sendMeasure(pageState.activeSectionId);
  if (shellState.spellcheckPref === 'off') bridge?.sendSpellcheck(false);
  if (shellState.guidesOn) bridge?.sendShowGuides(true);
  shellState.sendAdminTheme();
  // What waits for a page belongs to the document that holds it: one asked for meanwhile answers for itself.
  if (round !== canvasRound) return;
  // A link from another page to a spot on this one: the jump follows the draft, so it lands in the page as edited.
  if (pendingAnchor) bridge?.sendScrollAnchor(pendingAnchor);
  pendingAnchor = '';
  if (pendingSection) bridge?.sendScrollSection(pendingSection);
  pendingSection = '';
  // A canvas loaded again while a saved draft is looked at shows it again; another page ends the look.
  if (look && look.pageId !== pageState.pageId) endLook();
  else if (look) sendLooked();
  // The first canvas after a reload comes back to where the admin stood on its page: the section or the block selected, then the scroll.
  const back = stood;
  stood = null;
  if (back?.page === pageState.pageId) {
    if (back.blockId) bridge?.sendSelect(back.blockId);
    else if (back.sectionId) {
      pageState.onSelectSection({ sectionId: back.sectionId });
      bridge?.sendActiveSection(back.sectionId);
    }
    if (back.top) bridge?.sendScrollTo(back.top.sectionId, back.top.offset);
  } else if (pageState.activeSectionId) {
    // A section chosen while the canvas loaded (the Phone panel's, as another page opens) is marked once the canvas stands.
    bridge?.sendActiveSection(pageState.activeSectionId);
  }
  standsFor = pageState.pageId;
  const waited = pendingRun;
  pendingRun = null;
  if (waited?.pageId === pageState.pageId) waited.run();
}

/** Brings the page's footer into view, where the open page shows one. */
function showFooter() {
  bridge?.sendScrollAnchor('#urd-footer');
}

/** Internal link clicked in the preview: switch page properly, and jump to the spot the link's fragment names. */
function onNavigate(msg) {
  const path = msg.path.replace(/\/$/, '') || '/';
  const entry = siteState.siteDraft.pages.find((p) => p.path === path);
  if (!entry) return;
  const hash = typeof msg.hash === 'string' && msg.hash.length > 1 ? msg.hash : '';
  if (entry.id !== pageState.pageId) {
    pendingAnchor = hash;
    pageState.selectPage(entry.id);
  } else if (hash) {
    bridge?.sendScrollAnchor(hash);
  }
}

/**
 * The text toolbar's link or Ctrl+K: the link editor opens at the caret, offering selected words that are an email or a phone number.
 * The link is one undo step.
 */
function onLinkEdit(msg) {
  const words = typeof msg.text === 'string' ? msg.text.trim() : '';
  const digits = words.replace(/\s/g, '');
  const offered = msg.value ?? (emailLike(words) ? `mailto:${words}` : /^\+?\d{8,15}$/.test(digits) ? `tel:${digits}` : null);
  linkState.openLink({
    value: offered,
    removable: Boolean(msg.value),
    here: pageState.pageId,
    // Words in a text keep their link as an address, which a PDF held until publishing cannot be.
    upload: false,
    apply: (link) => {
      historyState.lastHistoryKey = null;
      bridge?.sendLinkApply(link);
    },
  });
}

/** Plugin changes require a fresh boot in the preview (an import cannot be undone); onReady sends the new list. */
function reloadPreview() {
  if (!iframeEl) return;
  coverCanvas();
  iframeEl.contentWindow.location.reload();
}

/** The panel's place in the list while Clean view has it hidden. */
let panelScroll = 0;

/**
 * A saved draft looked at in the canvas (ADR-0032): drawn with its handles off and its edits dropped until «Back to mine» (endLook) or another page.
 */
let look = $state.raw(null);
/** Counts the looks started and ended, so a look whose saved version is still being read starts only where nothing has happened meanwhile. */
let lookTurns = 0;

/** Sends the version the look shows, its handles off and with the site settings it stands in each time; a bridge made anew is told to hold the draft again. */
function sendLooked() {
  if (!look || !bridge) return;
  bridge.setLooking(true);
  const site = $state.snapshot(siteState.siteDraft);
  if (look.showing === 'mine') bridge.sendLook(pageState.pageId, look.mine ?? $state.snapshot(pageState.store.data), site);
  else bridge.sendLook(pageState.pageId, look.page, look.site ?? site);
  bridge.sendChrome(false);
}

/**
 * Starts looking at a saved draft, on the phone where asked; the menus close, and the views the owner had picked come back as the look ends.
 * @param {{part: string, name: string, from?: string, when?: string, page?: object|null, site?: object|null, mine?: object|null, both?: boolean, phone?: boolean}} what
 */
function startLook({ part, name, from = '', when = '', page = null, site = null, mine = null, both = false, phone = false }) {
  if (!bridge || (!page && !site)) return;
  pageState.blockMenu = null;
  shellState.toolMenu = null;
  // An undo waits while a saved draft is looked at, and the line that offers it leaves.
  shellState.endLinesAbout('step');
  pageState.dropFits();
  lookTurns += 1;
  look = { part, name, from, when, page, site, mine, both, showing: 'saved', pageId: pageState.pageId, picks: look?.picks ?? { deviceId, phonePick } };
  if (phone) showDevice('mobile');
  sendLooked();
}

/** «Look at both»: the saved version or this browser's in the canvas. */
function showLooked(showing) {
  if (!look || look.showing === showing) return;
  look = { ...look, showing };
  sendLooked();
}

/** «Back to mine»: this browser's version in the canvas again, with its handles as the Clean view has them. */
function endLook() {
  if (!look) return;
  if (deviceId !== look.picks.deviceId) freeWidth = null;
  ({ deviceId, phonePick } = look.picks);
  look = null;
  lookTurns += 1;
  bridge?.setLooking(false);
  siteState.pushSiteToPreview({ page: true });
  bridge?.sendChrome(chromeVisible);
}

async function toggleChrome() {
  // A look keeps the canvas's handles off and the admin as it stands, until it ends.
  if (look) return;
  // display: none keeps the folds' open state but drops the scroll position, so it is read on the way out and put back on the way in.
  if (chromeVisible) panelScroll = shellState.panelEl?.scrollTop ?? 0;
  chromeVisible = !chromeVisible;
  bridge?.sendChrome(chromeVisible);
  // The Clean view shows the page as a visitor sees it: the element menu closes with the handles.
  if (!chromeVisible) pageState.blockMenu = null;
  await tick();
  // The focus goes to the way back, and from there to what opens the Clean view, unless it stands on something seen.
  const at = document.activeElement;
  if (!at || at === document.body || !at.checkVisibility()) document.querySelector(chromeVisible ? '[data-opens-preview], [data-opens-sheet="more"]' : '.chrome-restore')?.focus();
  if (!chromeVisible) return;
  // The panel has no scroll range until the browser has laid it out again, so the restore waits for a frame.
  requestAnimationFrame(() => { if (shellState.panelEl) shellState.panelEl.scrollTop = panelScroll; });
}

/** The effects of this module, run once by the shell at its start. */
export function effects() {

  // Where the admin stands is kept as it is left, so a reload of the tab comes back to it (lib/reload-place.js).
  $effect(() => {
    const keep = () => keepStood({
      page: pageState.pageId,
      device: deviceId,
      shows: phonePick,
      width: freeWidth,
      sectionId: pageState.activeSectionId ?? null,
      blockId: pageState.selectedBlock?.blockId ?? null,
      top: canvasPlace?.page === pageState.pageId ? { sectionId: canvasPlace.sectionId, offset: canvasPlace.offset } : null,
    });
    window.addEventListener('pagehide', keep);
    return () => window.removeEventListener('pagehide', keep);
  });

  // A click anywhere in the admin closes open menus in the preview, whose own outside-click listeners never see it.
  $effect(() => {
    // A tool beside the phone that opens a pop-up of the page's own toggles it there (CanvasBar.svelte), so its press is left to it.
    const closeMenus = (event) => {
      if (event.target instanceof Element && event.target.closest('[data-page-pop]')) return;
      bridge?.sendCloseMenus();
    };
    document.addEventListener('pointerdown', closeMenus, true);
    return () => document.removeEventListener('pointerdown', closeMenus, true);
  });

  // The preview's viewport follows the view choice, not the iframe width, so a narrow admin window never tips it into mobile.
  $effect(() => {
    const mode = viewMode;
    bridge?.sendViewport(mode);
  });

  // A change of layout, or of the form the window gives the page, keeps the page's place: the section at its top, once it is drawn in its new form.
  const formNow = () => `${layoutState.layout} ${byWindow}`;
  let stoodAs = formNow();
  $effect(() => {
    const as = formNow();
    if (as === stoodAs) return;
    stoodAs = as;
    const at = canvasPlace;
    if (at?.page === pageState.pageId) untrack(() => bridge)?.sendScrollTo(at.sectionId, at.offset);
  });

  // The zoom is reported over «Text size», so the editing handles stand at the admin panels' size (urd-zoom in previewBridge).
  $effect(() => {
    const now = zoom;
    bridge?.sendZoom(now);
  });

  // The own window width follows the browser's resizes and zoom changes.
  $effect(() => {
    const onResize = () => { innerW = ownWindowWidthOf(window) ?? innerW; };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  });

  // Measures .frame-wrap as the panels, the rails and the window change size, so the scale fits the canvas surface.
  $effect(() => {
    const el = frameWrapEl;
    if (!el || typeof ResizeObserver === 'undefined') return;
    // The content box in whole pixels (clientWidth/Height, without scrollbars), less the room the phone view keeps around its frame.
    const measure = () => {
      const pad = getComputedStyle(el);
      frameW = el.clientWidth - (parseFloat(pad.paddingLeft) || 0) - (parseFloat(pad.paddingRight) || 0);
      frameH = el.clientHeight - (parseFloat(pad.paddingTop) || 0) - (parseFloat(pad.paddingBottom) || 0);
    };
    measure(); // immediately, so the first frame does not flash at scale 1
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  });

  $effect(() => {
    previewMode = readPreviewMode();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const update = (e) => {
      if (e instanceof StorageEvent && e.key && e.key !== 'urd-theme-mode') return;
      previewMode = readPreviewMode();
    };
    mq.addEventListener('change', update);
    window.addEventListener('storage', update);
    return () => {
      mq.removeEventListener('change', update);
      window.removeEventListener('storage', update);
    };
  });
}

/** What the other parts read and write through, and the effects the shell runs once. */
export const previewState = {
  get attentionCards() { return attentionCards; },
  reviewSection,
  get iframeEl() { return iframeEl; },
  set iframeEl(v) { iframeEl = v; },
  get chromeVisible() { return chromeVisible; },
  get canvasOpened() { return canvasOpened; },
  get canvasCovered() { return canvasCovered; },
  get canvasStep() { return canvasStep; },
  coverCanvas,
  /** The saved draft looked at in the canvas, or null. */
  get looking() { return look; },
  /** Counts the looks started and ended. */
  get lookTurns() { return lookTurns; },
  startLook,
  showLooked,
  endLook,
  set chromeVisible(v) { chromeVisible = v; },
  get ownWidth() { return ownWidth; },
  SCREEN_PREF_KEY,
  readScreenPref,
  get screenPref() { return screenPref; },
  SCREEN_SIZES,
  set screenPref(v) { screenPref = v; },
  setScreenPref,
  get screenTarget() { return screenTarget; },
  set screenTarget(v) { screenTarget = v; },
  get devices() { return devices; },
  set devices(v) { devices = v; },
  get deviceId() { return shownId; },
  set deviceId(v) { showDevice(v); },
  get phonePref() { return phonePref; },
  setPhonePref,
  PHONE_SIZES,
  /** The computer layout's alone, which has the canvas's handle. */
  get freeWidth() { return layoutState.layout === 'computer' ? freeWidth : null; },
  setFreeWidth,
  get device() { return device; },
  set device(v) { device = v; },
  get viewMode() { return viewMode; },
  set viewMode(v) { viewMode = v; },
  get frameWrapEl() { return frameWrapEl; },
  set frameWrapEl(v) { frameWrapEl = v; },
  get frameW() { return frameW; },
  set frameW(v) { frameW = v; },
  get frameH() { return frameH; },
  set frameH(v) { frameH = v; },
  get fitZoom() { return fitScale / whole; },
  setZoom,
  get zoomMode() { return zoomMode; },
  set zoomMode(v) { zoomMode = v; },
  get manualZoom() { return manualZoom; },
  set manualZoom(v) { manualZoom = v; },
  get targetW() { return targetW; },
  set targetW(v) { targetW = v; },
  get targetH() { return targetH; },
  set targetH(v) { targetH = v; },
  get scale() { return scale; },
  get zoom() { return zoom; },
  stepZoom,
  get iframeH() { return iframeH; },
  get statusH() { return statusH; },
  get phoneInView() { return phoneInView; },
  get phoneFrame() { return phoneFrame; },
  set iframeH(v) { iframeH = v; },
  get stageW() { return stageW; },
  set stageW(v) { stageW = v; },
  get stageH() { return stageH; },
  set stageH(v) { stageH = v; },
  get canPan() { return canPan; },
  set canPan(v) { canPan = v; },
  get bridge() { return bridge; },
  set bridge(v) { bridge = v; },
  readPreviewMode,
  get previewMode() { return previewMode; },
  set previewMode(v) { previewMode = v; },
  onIframeLoad,
  onReady,
  showFooter,
  onNavigate,
  scrollOnReady,
  onceReady,
  onceShown,
  reloadPreview,
  get panelScroll() { return panelScroll; },
  set panelScroll(v) { panelScroll = v; },
  toggleChrome,
  effects,
};
