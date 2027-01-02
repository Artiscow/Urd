/**
 * The shell's state: the admin theme and language, the status, the sign-in, the confirmation, the setup wizard, the panels, the keyboard and the startup.
 */
import { ta, taApiError } from '$engine/i18n.js';
import { activeTokens } from '$engine/theme.js';
import { FIVE, THEME_IDS, DEFAULT_THEME, CUSTOM_OFFERED, rgbOf, fiveFor, deriveTokens, canvasColours, drawLook } from '../lib/admin-themes.js';
import { liftSiteFile, SITE_SCHEMA_VERSION } from '$engine/migrate.js';
import { createDraftStore, writeDraft } from '../lib/draftStore.js';
import { mount, tick, unmount, untrack } from 'svelte';
import { ICONS } from '../lib/icons.js';
import IconButton from '../lib/kit/IconButton.svelte';
import { opensShortcuts, togglesGrid } from '../lib/shortcuts.js';
import { GRID_LOOKS, gridLookOf } from '$engine/snap-model.js';
import { GAP_LOOKS, GUIDE_COLOURS, GUIDE_STRENGTHS, SNAP_COLOURS, SHADES, gapLookOf, guideColourOf, guideStrengthOf, snapColourOf, siteColoursOf, schemeOf, nearColour, autoSnap } from '$engine/guide-colours.js';
import { UPDATE_NOTICES, updateNoticeForm } from '../lib/update-notice.js';
import { groupOfRow } from '../lib/settings-model.js';
import { BLOCKS_FIRST, BLOCKS_FIRST_KEY, blocksFirstOf } from '$engine/block-palette.js';
import { PANELS_PREFS, panelsPrefOf, startPanel, PANELS_START_DEFAULT } from '../lib/panels-start.js';
import { DESTINATIONS, DESTINATION_PANELS, LOOSE_PANELS, destinationOf, tabOf } from '../lib/destinations.js';
import { dockFits } from '../lib/layout.js';
import { said, standing } from '../lib/status-lines.js';
import { runsLocally } from '../lib/test-update.js';
import { PRESS_FEELS, pressFeelOf, feelPresses } from '../lib/press-feel.js';
import { COVER_LOOKS, coverLookOf } from '../lib/canvas-cover.js';
import { folds } from '../lib/folds.svelte.js';
import { controlOf, focusSetting, settingNamed, lightRow, lightFold } from '../lib/setting-row.js';
import { readableOn } from '../lib/theme-modes.js';
import { collectionsState } from './collections.svelte.js';
import { historyState } from './history.svelte.js';
import { layoutState } from './layout.svelte.js';
import { savedState } from './saved.svelte.js';
import { forgetReset } from './settings.svelte.js';
import { draftsState } from './drafts.svelte.js';
import { otherTabsState } from './other-tabs.svelte.js';
import { pageState } from './page.svelte.js';
import { paletteState } from './palette.svelte.js';
import { touchState } from './touch.svelte.js';
import { pluginsState } from './plugins.svelte.js';
import { previewState } from './preview.svelte.js';
import { selectionSettings } from './selection-settings.svelte.js';
import { siteState } from './site.svelte.js';
import { pictureEditorState } from './picture-editor.svelte.js';
import { templatesState } from './templates.svelte.js';
import { redirectsState } from './redirects.svelte.js';
import { partsState, PANEL_PARTS } from '../lib/parts.svelte.js';
import { updaterState } from './updater.svelte.js';
import { accessState } from './access.svelte.js';

/** The admin's own colour themes (ADR-0038) and «Custom», stored per browser; the site's theme is the Theme panel's. */
const ADMIN_THEMES = $derived([...THEME_IDS.map((id) => [id, ta(`adminTheme.${id}`)]), ...(CUSTOM_OFFERED ? [['custom', ta('adminTheme.custom')]] : [])]);
/** Whether the theme's dark or light version shows: the computer's, or one kept. */
const ADMIN_SCHEMES = $derived([['system', ta('adminScheme.system')], ['light', ta('adminScheme.light')], ['dark', ta('adminScheme.dark')]]);
const MORE_CONTRAST_OPTIONS = $derived([['system', ta('moreContrast.system')], ['on', ta('moreContrast.on')]]);
const SELECTION_COLOUR_OPTIONS = $derived([['blue', ta('selectionColour.blue')], ['accent', ta('selectionColour.accent')]]);
const SMALL_TABS_OPTIONS = $derived([['grey', ta('smallTabs.grey')], ['accent', ta('smallTabs.accent')]]);
const DENSITY_OPTIONS = $derived([['comfortable', ta('density.comfortable')], ['compact', ta('density.compact')]]);
const CORNERS_OPTIONS = $derived(['none', 'small', 'medium', 'large', 'full'].map((id) => [id, ta(`corners.${id}`)]));
/** «The phone view» (ADR-0038 decision 7): how the phone is drawn on the stage. */
const PHONE_VIEWS = ['plain', 'outline', 'island'];
const PHONE_VIEW_OPTIONS = $derived(PHONE_VIEWS.map((id) => [id, ta(`opt.phoneView.${id}`)]));

// A stored Norwegian theme id is mapped on read, and the effect below writes the current id back.
const LEGACY_ADMIN_THEMES = { lilla: 'purple', bronn: 'well', gull: 'gold', graa: 'grey', nordlys: 'aurora', skumring: 'dusk', glo: 'ember' };

/** A choice kept in this browser, or its default when none of `ids` is stored. */
function storedChoice(key, ids, fallback) {
  const stored = localStorage.getItem(key);
  return ids.includes(stored) ? stored : fallback;
}

/** Stores a choice only where it differs from its default (ADR-0030 decision 2). */
function keepChoice(key, value, fallback) {
  try {
    if (value === fallback) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch (error) {
    console.warn(`Urd: ${key} is kept until the admin is loaded again`, error);
  }
}

/** Custom's five colours kept in this browser, or null before it is first chosen. */
function storedCustom() {
  try {
    const five = JSON.parse(localStorage.getItem('urd-admin-custom') ?? 'null');
    return Array.isArray(five) && five.length === 5 && five.every((c) => rgbOf(c)) ? five : null;
  } catch {
    return null;
  }
}

let adminTheme = $state((() => {
  const stored = localStorage.getItem('urd-admin-theme');
  const id = LEGACY_ADMIN_THEMES[stored] ?? stored;
  return (id === 'custom' && CUSTOM_OFFERED && storedCustom()) || THEME_IDS.includes(id) ? id : DEFAULT_THEME;
})());
let adminScheme = $state(storedChoice('urd-admin-scheme', ['system', 'light', 'dark'], 'system'));
let adminCustom = $state(storedCustom());
let moreContrast = $state(storedChoice('urd-admin-contrast', ['system', 'on'], 'system'));
let selectionColour = $state(storedChoice('urd-admin-selection', ['blue', 'accent'], 'blue'));
/** «Small tabs»: whether a tab that swaps the rows under it, inside a window or a setting, shows on the accent when open. */
let smallTabs = $state(storedChoice('urd-admin-small-tabs', ['grey', 'accent'], 'grey'));
let adminDensity = $state(storedChoice('urd-admin-density', ['comfortable', 'compact'], 'comfortable'));
let adminCorners = $state(storedChoice('urd-admin-corners', ['none', 'small', 'medium', 'large', 'full'], 'medium'));
let phoneView = $state(storedChoice('urd-admin-phone-view', PHONE_VIEWS, 'outline'));

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const moreQuery = window.matchMedia('(prefers-contrast: more)');
let systemDark = $state(darkQuery.matches);
let systemMore = $state(moreQuery.matches);
darkQuery.addEventListener('change', (e) => { systemDark = e.matches; });
moreQuery.addEventListener('change', (e) => { systemMore = e.matches; });

/** The five colours the admin is drawn with now. */
const adminFive = $derived(fiveFor({ theme: adminTheme, scheme: adminScheme, custom: adminCustom, systemDark }));
/** The tokens worked out from them, with more contrast when the computer or «More contrast» asks for it. */
const adminMore = $derived(moreContrast === 'on' || systemMore);
const adminTokens = $derived(deriveTokens(adminFive, { more: adminMore }));

/** Draws the admin's root with the tokens and the owner's choices of look. */
function applyAdminTokens(tokens) {
  drawLook(document.documentElement, tokens, { selection: selectionColour, smallTabs, density: adminDensity, corners: adminCorners, more: adminMore, textSize: layoutState.adminTextSize, touch: layoutState.touchLayout });
}
if (typeof document !== 'undefined') applyAdminTokens(adminTokens);

/** Reports the admin's tokens to the preview, so the editor's bars and menus there follow the admin. */
function sendAdminTheme() {
  previewState.bridge?.sendAdminTheme(canvasColours(adminTokens, { selection: selectionColour, corners: adminCorners, more: adminMore }));
}

/** Takes away the line that says one of Custom's colours was adjusted. */
let endAdjusted = () => {};

/** Chooses a theme; Custom starts from the five colours in use the first time it is chosen. */
function setAdminTheme(id) {
  endAdjusted();
  if (id === 'custom' && !adminCustom) adminCustom = [...adminFive];
  adminTheme = id;
}

/** Sets one of Custom's five colours, any opacity left out. */
function setCustomColour(index, colour) {
  const hex = String(colour ?? '').slice(0, 7);
  if (!rgbOf(hex) || index < 0 || index > 4) return;
  const five = [...(adminCustom ?? adminFive)];
  five[index] = hex.toLowerCase();
  adminCustom = five;
  endAdjusted();
}

/** Sets the colour Custom offers, said with «Undo» until the theme or one of its colours is changed again. */
function adjustCustomColour(index, hex) {
  const before = (adminCustom ?? adminFive)[index];
  setCustomColour(index, hex);
  endAdjusted = setStatus(ta(`customAdjust.done.${FIVE[index]}`), 'ok', { label: ta('ui.undo'), run: () => setCustomColour(index, before) });
}

/** The lines at the foot of the page, the oldest first: those that stand and those that wait (lib/status-lines.js). */
let statusLines = $state.raw([]);

let lastLine = 0;

/** Takes a line away. */
function endLine(id) {
  statusLines = untrack(() => statusLines).filter((line) => line.id !== id);
}

/** Takes away the lines about one thing (setStatus' `about`). */
function endLinesAbout(about) {
  statusLines = untrack(() => statusLines).filter((line) => line.about !== about);
}

/**
 * Says something in the status line; no words take away the line that tells of work under way.
 * @param {string} words
 * @param {'info'|'ok'|'warn'|'error'|'busy'} [kind] `busy` for work under way, whose place the line on its outcome takes
 * @param {{label: string, run: () => void}|null} [action] The line's button
 * @param {{about?: string, icon?: string, stays?: boolean}} [more] `about`: takes the place of a line about the same thing; `icon`: a mark in place of the kind's; `stays`: until it is closed
 * @returns {() => void} takes the line away
 */
function setStatus(words, kind = 'info', action = null, { about = '', icon = '', stays = false } = {}) {
  const lines = untrack(() => statusLines);
  if (!words) {
    statusLines = lines.filter((line) => line.kind !== 'busy' || line.about);
    return () => {};
  }
  const line = { id: ++lastLine, words, kind, about, icon, stays, action: typeof action?.run === 'function' ? { label: String(action.label ?? ''), run: action.run } : null };
  statusLines = said(lines, line);
  // A screen reader speaks the status where the browser has ariaNotify (ADR-0011); an error goes ahead of anything it has queued.
  globalThis.document?.ariaNotify?.(words, { priority: kind === 'error' ? 'high' : 'normal' });
  const { id } = untrack(() => statusLines).find((l) => l.words === words);
  return () => { if (untrack(() => statusLines).some((l) => l.id === id && l.words === words)) endLine(id); };
}

/** Shared error message when a draft does not fit in localStorage (used by all draftStores). */
function draftSaveError() {
  const msg = ta('status.storageFull');
  // Said once while it stands, so a screen reader does not speak it again at every save.
  if (untrack(() => statusLines).some((line) => line.words === msg)) return;
  setStatus(msg, 'error');
}

/** Direct draft write (outside draftStore) with the same quota guard. */
function writeDraftKey(key, value) {
  try {
    writeDraft(key, value);
  } catch {
    draftSaveError();
  }
}

/** null = publishing layer unavailable (e.g. a simple local server without functions) */
let auth = $state(null);
/** Whether Urd runs on the local server, which has no functions, so no one signs in. */
let authLocal = $state(false);

/** What the sign-in lets the admin show: 'asked' while the start waits for it, 'window' for the sign-in window alone (shell/SignInWindow.svelte), else 'open'. */
let signInStand = $state('open');
/** Whether the login last tried is not on the site's list, which the sign-in window says. */
let signInRefused = $state(false);

/** Number of sections on the page that need mobile review */
let attentionCount = $state(0);

function updateAttention() {
  attentionCount = pageState.store?.data.sections
    .filter((s) => s.responsive?.mobile?.attention?.needed).length ?? 0;
}

/** The phone view at a phone's size: a Phone standing at a tablet size or an own width above the breakpoint takes the phone preset first. */
function toPhoneView() {
  if (previewState.devices.find((d) => d.id === 'mobile')?.viewport !== 'mobile') previewState.setPhonePref({ size: 'phone' });
  previewState.deviceId = 'mobile';
}

/** Urd settings over the page in the tablet layout make room for it, as something is to be seen there. */
function showPage() {
  if (layoutState.tabletLayout) settingsOpen = false;
}

/** The review badge: the phone view, scrolled to the first section that needs review once the view has changed. */
function jumpToAttention() {
  const target = pageState.store?.data.sections.find((s) => s.responsive?.mobile?.attention?.needed);
  showPage();
  toPhoneView();
  if (target) setTimeout(() => previewState.bridge?.sendScrollSection(target.id), 0);
}

/** «Look on the phone» from the phone check: the phone view at the section, on this page or on another page once its canvas is ready. */
async function lookOnPhone(id, sectionId) {
  showPage();
  toPhoneView();
  if (id === pageState.pageId) {
    setTimeout(() => previewState.bridge?.sendScrollSection(sectionId), 0);
    return;
  }
  previewState.scrollOnReady(sectionId);
  await pageState.selectPage(id);
}

// A press in the admin outside the block menu closes it; one in a dialog over the menu, or in the gallery opened from it, leaves it open.
function onPointerdownWindow(e) {
  if (!pageState.blockMenu) return;
  // A tool of the phone view's bar that opens the menu (CanvasBar.svelte) leaves it to its press, which closes it at a second one, as on the page.
  if (e.target instanceof Element && e.target.closest('.block-menu, .gallery-room, dialog, [data-opens-menu]')) return;
  pageState.blockMenu = null;
}

function onKeydown(e) {
  if (signInStand !== 'open') return;
  if (e.key === 'Escape' && pageState.blockMenu && !(e.target instanceof Element && e.target.closest('dialog'))) {
    // A field elsewhere in the admin keeps the focus it has.
    const elsewhere = e.target instanceof Element && e.target !== document.body && !e.target.closest('.block-menu');
    if (elsewhere) pageState.blockMenu = null;
    else pageState.closeBlockMenu();
    return;
  }
  // Escape ends a look at a saved draft, and while one stands the keys that would change the draft rest (state/preview.svelte.js).
  if (previewState.looking && !(e.target instanceof Element && e.target.closest('dialog'))) {
    if (e.key === 'Escape') {
      previewState.endLook();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && ['z', 'y', 'd', 'v', 'x'].includes(e.key.toLowerCase()) && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target?.isContentEditable)) {
      e.preventDefault();
      return;
    }
  }
  // «?» opens the shortcut sheet wherever it is not typed: a toggle, a slider or a colour lets the key through, and a dialog keeps it.
  const focus = e.target;
  const typed = focus instanceof HTMLElement
    && (focus.isContentEditable || focus.tagName === 'TEXTAREA' || focus.tagName === 'SELECT'
      || (focus.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'color'].includes(focus.type))
      || Boolean(focus.closest('dialog, [role="dialog"]')));
  // Urd settings over the page keep both keys from what lies under them.
  const rests = typed || settingsOpen;
  if (opensShortcuts(e, rests)) {
    e.preventDefault();
    openShortcuts();
    return;
  }
  // G shows or hides the grid, as the top bar's Grid button does, wherever in the panels it is not typed.
  if (togglesGrid(e, rests)) {
    e.preventDefault();
    toggleGrid();
    return;
  }
  if (!(e.ctrlKey || e.metaKey)) return;
  // A dialog over the editor, such as the link editor, keeps its keys, as Urd settings over the whole window do: the page behind is not changed.
  if ((e.target instanceof Element && e.target.closest('dialog')) || (settingsOpen && !layoutState.settingsBeside)) return;
  const key = e.key.toLowerCase();
  // Ctrl+S anywhere in the admin saves the ticked drafts (state/drafts.svelte.js), in place of the browser's saving of the page.
  if (key === 's' && !e.altKey && !e.shiftKey) {
    e.preventDefault();
    draftsState.saveKey();
    return;
  }
  // Ctrl+K outside a text opens the search in the top bar, and Ctrl+Shift+P anywhere; in a text Ctrl+K stays the link key.
  if ((key === 'k' && !e.altKey && !e.shiftKey) || (key === 'p' && e.shiftKey && !e.altKey)) {
    if (typed && key === 'k') return;
    e.preventDefault();
    paletteState.openSearch();
    return;
  }
  // Ctrl+D duplicates the selected block in the preview; a text field keeps the browser's shortcut, and it rests in the designs that stand open.
  if (key === 'd') {
    const t = e.target;
    const inTextField = t instanceof HTMLElement
      && (t.isContentEditable || t.tagName === 'TEXTAREA'
        || (t.tagName === 'INPUT' && !['number', 'checkbox', 'range', 'color'].includes(t.type)));
    if (t instanceof Element && t.closest('.beside-picker, .gallery-room')) {
      e.preventDefault();
      return;
    }
    if (inTextField || settingsOpen || !pageState.selectedBlock || previewState.viewMode === 'mobile') return;
    e.preventDefault();
    previewState.bridge?.sendDuplicate();
    return;
  }
  if (key !== 'z' && key !== 'y') return;
  const t = e.target;
  // A text field keeps the browser's own undo; numbers, toggles, sliders and colour pickers use the editor's history.
  const nativeUndo = t instanceof HTMLElement
    && (t.isContentEditable || t.tagName === 'TEXTAREA'
      || (t.tagName === 'INPUT' && !['number', 'checkbox', 'range', 'color'].includes(t.type)));
  if (nativeUndo) return;
  e.preventDefault();
  if (key === 'y' || e.shiftKey) historyState.redo();
  else historyState.undo();
}

async function init() {
  // The sign-in is asked for beside the rest of the load; one due for renewal is renewed before any other call reaches GitHub.
  const due = renewDue();
  const signedIn = firstAuth();
  if (due) await signedIn;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && renewDue()) checkAuth();
  });
  // Another tab's sign-in or sign-out is read here too: it plans a renewal with a sign-in that holds, and takes the plan away without one.
  window.addEventListener('storage', (event) => {
    if (event.key === RENEW_KEY && Boolean(event.newValue) !== Boolean(auth?.loggedIn)) checkAuth();
  });
  otherTabsState.listen();
  // The saved drafts are met before any store is built (ADR-0032, meetOnLoad), and the site is set together with its draft.
  const meeting = savedState.meetOnLoad();
  const siteFile = fetch('/content/site.json').then((res) => res.json());
  const published = liftSiteFile(await siteFile);
  await meeting;
  updaterState.meetDrafts();
  siteState.site = published;
  siteState.siteStore = createDraftStore('urd-draft-site', () => siteState.site, draftSaveError);
  // A site draft with a higher schemaVersion than the engine's is discarded, as a page draft is.
  if ((siteState.siteStore.data.schemaVersion ?? 1) > SITE_SCHEMA_VERSION) {
    console.warn(`Urd: the site draft has schemaVersion ${siteState.siteStore.data.schemaVersion} (the engine has ${SITE_SCHEMA_VERSION}) and is discarded`);
    // site is $state: structuredClone on the proxy throws (the snapshot lesson).
    siteState.siteStore.replace($state.snapshot(siteState.site));
  }
  // Drafts in an older format can sit in localStorage: lift them.
  siteState.siteStore.replace(liftSiteFile(siteState.siteStore.data));
  siteState.siteStore.save();
  siteState.linkSiteDraft();
  siteState.grid = { snap: true, ...siteState.siteDraft.grid };
  // The page the address names (selectPage writes it there, so a reload opens it again), or the first page where it names none of the site's.
  const named = new URLSearchParams(location.search).get('page');
  // The page, the plugins, the collections, the templates and the redirects are read together: none reads another's store.
  await Promise.all([
    pageState.selectPage(siteState.siteDraft.pages.some((p) => p.id === named) ? named : siteState.siteDraft.pages[0].id),
    pluginsState.initPlugins(),
    collectionsState.initCollections(),
    templatesState.initTemplates(),
    redirectsState.initRedirects(),
  ]);
  // The steps kept from the last session in this browser, taken up when the drafts are the ones they were kept with.
  await historyState.loadKept();
  otherTabsState.begin();
  await signedIn;
  // Behind the sign-in window nothing more is read: whoever signs in comes back to a new start.
  if (signInStand === 'window') return;
  if (auth?.allowed) {
    updaterState.refreshBaseSha();
    updaterState.loadUpdateCheck();
  }
  signInRead = true;
  // A draft saved on another device that this browser has not seen is told now, and as the tab comes back into view (ADR-0032).
  savedState.watchSaves();
  accessState.tellAlone();
  // The setup wizard, on the template's signal (site.setup) where this browser has not closed it.
  if (siteState.siteDraft.site.setup === true && !localStorage.getItem('urd-setup-done')) {
    setupName = siteState.siteDraft.site.title;
    setupAccent = siteState.siteDraft.theme.tokens.color.accent;
    setupBg = siteState.siteDraft.theme.tokens.color.bg;
    showSetup = true;
  }
}

// The editor's own confirm(): a promise-based modal, one at a time.
let confirmBox = $state(null);

/** `sections` are things to weigh, each {heading, lines}; `danger` puts the answer on the removal's red, and `removes` draws the bin on it too. */
function askConfirm({ title, lines = [], sections = [], okLabel = ta('confirm.ok'), cancelLabel = ta('confirm.cancel'), danger = false, removes = false }) {
  return new Promise((resolve) => {
    confirmBox = { title, lines, sections, okLabel, cancelLabel, danger, removes, resolve };
  });
}

/** Like askConfirm, but with a text field: resolves with the text on OK, null on cancel. */
function askPrompt({ title, lines = [], value = '', placeholder = '', okLabel = ta('confirm.ok'), cancelLabel = ta('confirm.cancel') }) {
  return new Promise((resolve) => {
    confirmBox = { title, lines, okLabel, cancelLabel, resolve, prompt: true, value, placeholder };
  });
}

/**
 * Asks where the visitors of a deleted or hidden page's address go: the front page, a page from `options`, or nowhere.
 * Resolves with { to }, or null on cancel.
 */
function askDestination({ title, lead, okLabel, removes = false, options = [] }) {
  return new Promise((resolve) => {
    confirmBox = { title, lines: [], okLabel, removes, cancelLabel: ta('confirm.cancel'), resolve, destination: { lead, choice: 'front', page: options[0]?.[0] ?? null, options } };
  });
}

function answerConfirm(ok) {
  const box = confirmBox;
  confirmBox = null;
  if (!box) return;
  if (box.destination) {
    const d = box.destination;
    box.resolve(ok ? { to: d.choice === 'front' ? '/' : d.choice === 'page' ? d.page : null } : null);
    return;
  }
  box.resolve(box.prompt ? (ok ? box.value : null) : ok);
}

// Whether a press began on the backdrop, so a text drag out of the card does not close it.
let confirmDownOnOverlay = false;

let showSetup = $state(false);

let setupName = $state('');

let setupAccent = $state('#7c5cff');

let setupBg = $state('#0b0e14');

function closeSetup() {
  localStorage.setItem('urd-setup-done', '1');
  showSetup = false;
}

function applySetup() {
  const name = setupName.trim();
  if (!name) return;
  siteState.siteMutate('setup', () => {
    siteState.siteDraft.site.title = name;
    siteState.siteDraft.nav.logo = { type: 'text', value: name };
    siteState.siteDraft.theme.tokens.color.accent = setupAccent;
    siteState.siteDraft.theme.tokens.color.bg = setupBg;
    // The signal is spent: the next publish removes it from site.json.
    delete siteState.siteDraft.site.setup;
  });
  closeSetup();
  setStatus(ta('status.setupDone'), 'ok');
}

/* What the admin shows when it is loaded again («Open panel», lib/panels-start.js), stored per browser where it is not the default. */
const PANELS_PREF_KEY = 'urd-admin-panels';

const PANEL_OPEN_KEY = 'urd-admin-panel-open';

const PANELS_START_KEY = 'urd-admin-panels-start';

let panelsPref = $state(panelsPrefOf(localStorage.getItem(PANELS_PREF_KEY)));

function setPanelsPref(v) {
  panelsPref = panelsPrefOf(v);
  if (panelsPref === 'remember') localStorage.removeItem(PANELS_PREF_KEY);
  else localStorage.setItem(PANELS_PREF_KEY, panelsPref);
}

/** The panel «Always the same panel» opens; checked against the panels once they are known below. */
let panelsStart = $state(localStorage.getItem(PANELS_START_KEY) ?? PANELS_START_DEFAULT);

function setPanelsStart(v) {
  panelsStart = v;
  if (v === PANELS_START_DEFAULT) localStorage.removeItem(PANELS_START_KEY);
  else localStorage.setItem(PANELS_START_KEY, v);
}

/** The open panel; set from the stored choice once the panels are known below. */
let activePanel = $state(null);

/** Whether the open panel is drawn: a panel loaded on demand once its code is in, so what reaches into it waits for it. */
const panelDrawn = $derived(!PANEL_PARTS[activePanel] || Boolean(partsState.loaded[PANEL_PARTS[activePanel]]));

/** The update notice drawn now (lib/update-notice.js): the yellow mark on «Settings», null while nothing is offered. */
const updateNotice = $derived(updateNoticeForm(updaterState.updateAvailable, siteState.siteDraft?.admin?.updateNotice, updaterState.headersOffered));

const UPDATE_NOTICE_OPTIONS = $derived(UPDATE_NOTICES.map((id) => [id, ta(`opt.updateNotice.${id}`)]));

/** Whether the open panel is pinned beside the page; a panel opened by a rest on its destination lies over the page until it is pinned. */
let panelPinned = $state(false);

/** The tab each destination was left on, which it opens on again. */
const destTabs = $state({});

/** The destination a mouse rests on, and its timers: the panel opens over the page after a rest, and closes once the pointer has left it and the rail. */
let restTimer = 0;
const REST_OPEN_MS = 200;
const REST_CLOSE_MS = 300;

/** «Panels open on hover»: after a short rest by default, or only by a press; kept per browser. */
const PANEL_HOVER_KEY = 'urd-panel-hover';
let panelHover = $state(localStorage.getItem(PANEL_HOVER_KEY) === 'off' ? 'off' : 'rest');

function setPanelHover(v) {
  panelHover = v === 'off' ? 'off' : 'rest';
  if (panelHover === 'rest') localStorage.removeItem(PANEL_HOVER_KEY);
  else localStorage.setItem(PANEL_HOVER_KEY, 'off');
}

/** «Search in the bar»: the search in the bar's middle by default, or on its left; kept per browser. */
const SEARCH_PLACE_KEY = 'urd-search-place';
let searchPlace = $state(localStorage.getItem(SEARCH_PLACE_KEY) === 'left' ? 'left' : 'middle');

function setSearchPlace(v) {
  searchPlace = v === 'left' ? 'left' : 'middle';
  if (searchPlace === 'middle') localStorage.removeItem(SEARCH_PLACE_KEY);
  else localStorage.setItem(SEARCH_PLACE_KEY, 'left');
}

const SEARCH_PLACE_OPTIONS = $derived([['middle', ta('opt.searchPlace.middle')], ['left', ta('opt.searchPlace.left')]]);

const PANEL_HOVER_OPTIONS = $derived([['rest', ta('opt.panelHover.rest')], ['off', ta('opt.panelHover.off')]]);

/** The destination of the open panel, which the rail marks. */
const activeDestination = $derived(destinationOf(activePanel));

/** Whether the open panel stands under a row of its destination's tabs. */
const destTabbed = $derived((DESTINATIONS.find((d) => d.id === activeDestination)?.tabs.length ?? 0) > 1);

/** Opens a destination on the tab it was left on, pinned beside the page or over it. */
function openDestination(dest, { pin = true } = {}) {
  clearTimeout(restTimer);
  selectionSettings.stepAside();
  activePanel = tabOf(dest, destTabs);
  panelPinned = pin;
  toolMenu = null;
}

/** A press on a destination: it pins the panel standing over the page, closes its own pinned panel in sight, and opens any other pinned. */
function pressDestination(dest) {
  if (activeDestination === dest && panelPinned && !selectionSettings.settingsInPanel) closePanel();
  else openDestination(dest, { pin: true });
}

/** A mouse resting on a destination opens its panel over the page after a short wait, unless a panel is pinned, Urd settings stand open or the rest is turned off. */
function restOnDestination(dest, event) {
  if (event?.pointerType !== 'mouse' || panelHover === 'off' || panelPinned || settingsOpen) return;
  clearTimeout(restTimer);
  restTimer = setTimeout(() => openDestination(dest, { pin: false }), activePanel ? 0 : REST_OPEN_MS);
}

/** The pointer leaving the rail or the panel over the page closes it after a moment, unless it comes back. */
function restOff(event) {
  if (event?.pointerType !== 'mouse' || panelPinned) return;
  clearTimeout(restTimer);
  restTimer = setTimeout(() => { if (!panelPinned) closePanel(); }, REST_CLOSE_MS);
}

/** The pointer back on the panel over the page keeps it open. */
function restKeep() {
  clearTimeout(restTimer);
}

/** A press or the focus in a panel over the page pins it, so work in it is not closed by the pointer leaving; «Keep open» pins it by its own click. */
function holdPanel(event) {
  if (!activePanel || panelPinned || event?.target?.closest?.('.column-fold')) return;
  clearTimeout(restTimer);
  panelPinned = true;
}

/** The open panel's element. */
let panelEl = $state(null);

/** What had the focus as Urd settings opened. */
let settingsFrom = null;

/** Where the focus goes as Urd settings close: what they were opened from, while it can take it, else the button that opens them. */
function settingsHome() {
  const from = settingsFrom;
  const stands = from && from !== document.body && from.isConnected && from.getClientRects().length && !from.closest('[inert], :disabled');
  return stands ? from : document.querySelector('[data-opens-sheet="settings"]');
}

/** Closes the open panel, pinned or not; the focus, where it stood in it, goes back to what opens it. */
function closePanel() {
  clearTimeout(restTimer);
  const panel = activePanel;
  const left = panelEl?.contains(document.activeElement) ? panelEl : null;
  activePanel = null;
  panelPinned = false;
  if (!left) return;
  // The panel stands drawn while it slides away, the focus in it until then.
  tick().then(() => {
    const now = document.activeElement;
    if (now && now !== document.body && !left.contains(now)) return;
    const home = panel === 'settings' ? settingsHome() : document.querySelector(`[data-opens-sheet="${destinationOf(panel) ?? 'settings'}"]`);
    home?.focus({ preventScroll: true });
  });
}

/** Escape: the settings of what is selected, where the focus stands in them, else the open panel; what is open over them, or in them, goes first. */
function escapeCloses(e) {
  if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return;
  if (confirmBox || toolMenu || pageState.blockMenu || previewState.looking || !previewState.chromeVisible) return;
  const at = e.target instanceof Element ? e.target : null;
  const settings = at?.closest('.settings-place');
  const inPanel = Boolean(panelEl?.contains(at));
  // A dialog has the key wherever the focus stands, also where the control it stood on is gone.
  if (document.querySelector('dialog:modal') || at?.closest('dialog, .drafts-window') || (draftsState.draftsOpen && !settings && !inPanel)) return;
  // On the page, and in a table over it, the key is theirs while the panel is pinned.
  if (!settings && (!activePanel || (panelPinned && at?.closest('.stage-area')))) return;
  if ((settings ?? panelEl)?.querySelector(':popover-open')) return;
  e.preventDefault();
  // A search that holds words is emptied first.
  if (at?.matches('input[type="search"]') && at.value) {
    at.value = '';
    at.dispatchEvent(new Event('input', { bubbles: true }));
  } else if (settings) selectionSettings.foldAway();
  else closePanel();
}

/** The panels the column can hold: the destinations' tabs, then the loose panels. */
const PANEL_IDS = [...DESTINATION_PANELS, ...LOOSE_PANELS];

/** The panels' names, that of the selection's settings, and the settings panel's (panels/SettingsPanel.svelte), which the gear opens. */
const PANEL_LABELS = $derived({ ...Object.fromEntries([...PANEL_IDS, 'properties'].map((id) => [id, ta(`panel.${id}`)])), settings: ta('settings.title') });

/** The panel the admin starts with, until it first stands: it opens with the admin, not at the owner's press (openedAtStart). */
let startedWith = null;

// The panel the admin starts with, pinned; a remembered id from an older version may name a panel that is gone.
{
  // What lies over the page opens at a press alone.
  activePanel = layoutState.touchLayout ? null : startPanel({ pref: panelsPref, panels: PANEL_IDS, stored: localStorage.getItem(PANEL_OPEN_KEY), start: panelsStart });
  panelPinned = Boolean(activePanel);
  startedWith = activePanel;
  if (!PANEL_IDS.includes(panelsStart)) panelsStart = PANELS_START_DEFAULT;
}

/**
 * Whether a panel stands because the admin started with it, asked as it first stands (PhonePanel.svelte).
 * Asked once: a later standing is the owner's opening.
 * @param {string} id
 * @returns {boolean}
 */
function openedAtStart(id) {
  const at = startedWith === id;
  startedWith = null;
  return at;
}

/** «Open panel»'s choices. */
const PANELS_PREF_LABELS = { remember: 'settings.panelsRemember', reset: 'settings.panelsReset', fixed: 'settings.panelsFixed' };

const PANELS_PREF_OPTIONS = $derived(PANELS_PREFS.map((id) => [id, ta(PANELS_PREF_LABELS[id])]));

const PANELS_START_OPTIONS = $derived(PANEL_IDS.map((id) => [id, PANEL_LABELS[id]]));

/* The panel intros, a tooltip on the panel's title (ADR-0016), their keys joined with line breaks. */
const PANEL_INTROS = {
  pages: ['hint.pages.drafts'],
  blocks: ['hint.blocks.intro'],
  phone: ['hint.phone.intro'],
  collections: ['hint.collections.intro'],
  plugins: ['hint.plugins.intro'],
  history: ['hint.history.intro'],
};

/** The admin languages under their own names, never translated; a choice is kept per browser (urd-admin-lang). */
const LANG_OPTIONS = [
  ['se', 'Davvisámegiella'],
  ['en-GB', 'English (UK)'],
  ['nb', 'Norsk bokmål'],
  ['nn', 'Norsk nynorsk'],
  ['tr', 'Türkçe'],
];

/** Languages by their own names, as the built-ins are. */
const sortLangs = (list) => [...list].sort((a, b) => a[1].localeCompare(b[1]));

function packLangOptions(ids, kind) {
  const out = [];
  for (const id of ids) {
    for (const lang of pluginsState.pluginInfo[id]?.languages ?? []) {
      // A broken entry (no name or code, or a built-in code) is skipped, as the engine's loading skips it.
      if (lang?.[kind] !== true) continue;
      if (typeof lang.code !== 'string' || typeof lang.name !== 'string' || !lang.name) continue;
      if (LANG_OPTIONS.some(([code]) => code === lang.code)) continue;
      if (!out.some(([code]) => code === lang.code)) out.push([lang.code, lang.name]);
    }
  }
  return out;
}

/** The admin languages follow the published plugin list, which the engine reads at startup; a stored choice not among them stands as its own option. */
function adminLangOptions() {
  const options = sortLangs([...LANG_OPTIONS, ...packLangOptions(pluginsState.publishedPluginIds, 'admin')]);
  const known = adminLangChoice === 'auto' || options.some(([code]) => code === adminLangChoice);
  return known ? options : [[adminLangChoice, adminLangChoice], ...options];
}

/** The visitor languages follow the draft: site.lang is published together with the plugin draft. */
const sitePackLangs = () => packLangOptions(pluginsState.pluginsView?.enabled ?? [], 'site');

const adminLangChoice = localStorage.getItem('urd-admin-lang') ?? 'auto';

function setAdminLang(v) {
  if (v === adminLangChoice) return;
  if (v === 'auto') localStorage.removeItem('urd-admin-lang');
  else localStorage.setItem('urd-admin-lang', v);
  // A language switch is a reload: the dictionaries are read at startup, and settings that stand open open again.
  try {
    if (settingsShown) sessionStorage.setItem(SETTINGS_AGAIN_KEY, settingsPage ?? 'list');
  } catch {
    // Storage refused: the settings stay closed.
  }
  location.reload();
}

/** Whether the start has read the sign-in, which what the panels fetch is asked for with. */
let signInRead = $state(false);

/** Whether the one signed in can publish, which who may read the list of Access follows. */
const mayPublish = $derived(auth?.allowed === true);

/** The panels that show fetched data ask for it when they open. */
function loadPanelData() {
  if (activePanel === 'access') accessState.loadAccess();
  if (activePanel === 'history') updaterState.loadHistory();
  if ((activePanel === 'update' || settingsPage === 'update') && !updaterState.updateBusy) updaterState.loadUpdateCheck();
}

/** Reduced motion: exit transitions (the draft cluster) become a plain cut. */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Where the time the sign-in is next renewed is kept, in milliseconds since 1970: a personal workspace value, shared by the editor's tabs. */
const RENEW_KEY = 'urd-sign-in-renew';
/** How long before the planned renewal a call that reaches GitHub renews first, in milliseconds (RENEW_SOON in functions/_lib/session.js). */
const RENEW_LEAD = 5 * 60 * 1000;
/** The longest wait planned, in seconds, so a far time never overflows the timer. */
const RENEW_LONGEST = 24 * 60 * 60;
let renewTimer = null;
/** The status call on its way, which a second ask in this tab shares. */
let asking = null;

function renewAt() {
  try {
    return Number(localStorage.getItem(RENEW_KEY)) || 0;
  } catch {
    return 0;
  }
}

/** Whether the sign-in is due for renewal (functions/_lib/session.js), or within `lead` milliseconds of it. */
function renewDue(lead = 0) {
  const at = renewAt();
  return at > 0 && Date.now() >= at - lead;
}

/** Asks for the sign-in again in `seconds`, where the status gave a time; without one, nothing is planned and the kept time goes. */
function planRenewal(seconds) {
  clearTimeout(renewTimer);
  renewTimer = null;
  const wait = typeof seconds === 'number' && seconds > 0 ? Math.min(seconds, RENEW_LONGEST) : 0;
  try {
    if (wait) localStorage.setItem(RENEW_KEY, String(Date.now() + wait * 1000));
    else localStorage.removeItem(RENEW_KEY);
  } catch { /* storage refused: the timer below still asks */ }
  if (wait) renewTimer = setTimeout(() => checkAuth(), wait * 1000);
}

/** What a sign-in that comes during work brings back: the saved drafts and the check for a new Urd. The base a publish is checked against stays the load's. */
function signInBack() {
  savedState.readBack();
  if (!updaterState.updateBusy) updaterState.loadUpdateCheck();
}

/** How long the start waits for the sign-in, in milliseconds; without an answer the admin opens with publishing off. */
const SIGN_IN_WAIT = 8000;
/** How long a status call may take, in milliseconds: long enough for a renewal's new cookies to come, and then a new try asks anew. */
const STATUS_LONGEST = 20000;

/** Whether the site refused the sign-in just tried (callback.js sends «?signin=refused»); its mark leaves the address. */
function takeRefusedMark() {
  const url = new URL(location.href);
  if (url.searchParams.get('signin') !== 'refused') return false;
  url.searchParams.delete('signin');
  history.replaceState(history.state, '', url);
  return true;
}

/** The start's sign-in: the admin stands behind «Loading…» until it is known, and opens without it where neither GitHub nor the site answers. */
async function firstAuth() {
  signInStand = 'asked';
  signInRefused = takeRefusedMark();
  let timer = 0;
  await Promise.race([checkAuth(), new Promise((resolve) => { timer = setTimeout(resolve, SIGN_IN_WAIT); })]);
  clearTimeout(timer);
  if (signInStand !== 'asked') return;
  signInStand = 'open';
  tellNoAnswer(signInTrouble ?? ta('api.githubUnavailable'));
}

/** Why the last status call gave no answer, in words, and null once one has come. */
let signInTrouble = null;
/** Takes away the line that says how the sign-in stands. */
let endSignInLine = () => {};
/** Says that line again; null while there is nothing to say. */
let saySignInLine = null;

/** The line on the sign-in, where it was closed and publishing is still off: said again as the Publish menu opens. */
function remindSignIn() {
  untrack(() => { if (saySignInLine && !statusLines.some((line) => line.about === 'signIn')) saySignInLine(); });
}

/** The line that says publishing is off since the sign-in could not be read, with a new try. */
function tellNoAnswer(words) {
  saySignInLine = () => tellNoAnswer(words);
  endSignInLine = setStatus(words, 'warn', { label: ta('update.retry'), run: askAgain }, { about: 'signIn', stays: true });
}

async function askAgain() {
  const asked = setStatus(ta('ui.loading'), 'busy', null, { about: 'signIn', stays: true });
  await checkAuth();
  asked();
  if (signInTrouble) tellNoAnswer(signInTrouble);
}

/** A sign-in that ran out during work leaves the admin open with publishing off; the line leads to GitHub, whose answer opens the admin with its drafts. */
function tellSignInEnded() {
  saySignInLine = tellSignInEnded;
  // A publish that waits to be tried again waits for the sign-in first.
  statusLines = untrack(() => statusLines).filter((line) => !(line.about === 'publish' && line.stays));
  endSignInLine = setStatus(ta('signIn.ended'), 'warn', { label: ta('ui.logIn'), run: () => location.assign(SIGN_IN_URL) }, { about: 'signIn', stays: true });
}

/** Where the sign-in begins (api/github/login.js). */
const SIGN_IN_URL = '/api/github/login';

/** What the admin shows by the sign-in just read: `before` is what stood, and a browser signed in from another tab starts the admin anew. */
function standBy(before) {
  if (!auth || auth.loggedIn) {
    saySignInLine = null;
    endSignInLine();
  }
  if (auth?.loggedIn) {
    signInRefused = false;
    if (signInStand === 'window') location.reload();
    else if (signInRead && auth.allowed && !before?.allowed) signInBack();
  } else if (auth && (!before || signInStand === 'asked' || auth.refused)) {
    signInRefused ||= Boolean(auth.refused);
    signInStand = 'window';
    return;
  } else if (auth && signInStand === 'open' && before.loggedIn) tellSignInEnded();
  if (signInStand === 'asked') signInStand = 'open';
}

/** Renews the sign-in first where it falls due within RENEW_LEAD, before a call that reaches GitHub (a publish, a save of drafts). */
async function renewIfDue() {
  if (renewDue(RENEW_LEAD)) await checkAuth({ soon: true });
}

/** One call at a time across the editor's tabs where the browser has Web Locks, so each goes with the cookies the one before was given. */
function inTurn(address, init = {}) {
  const ask = () => fetch(address, { ...init, signal: AbortSignal.timeout(STATUS_LONGEST) });
  return navigator.locks?.request ? navigator.locks.request('urd-sign-in', ask) : ask();
}

const askStatus = (soon) => inTurn(soon ? '/api/github/me?soon=1' : '/api/github/me');

/**
 * The sign-in status (api/github/me.js), which renews a sign-in that has fallen due; one call at a time in a tab.
 * A refused renewal is asked again once.
 * @param {{soon?: boolean}} [opts] soon: renew where the sign-in falls due within RENEW_LEAD
 */
function checkAuth(opts) {
  asking ??= readStatus(opts).finally(() => { asking = null; });
  return asking;
}

async function readStatus({ soon = false } = {}, retried = false) {
  let data = null;
  signInTrouble = null;
  try {
    const res = await askStatus(soon);
    authLocal = runsLocally(res.status, res.headers.get('x-urd-local'), location.hostname);
    if (res.ok) data = await res.json();
    else if (res.status === 404 || res.status === 405) {
      // A server without the functions, such as the local one: there is no sign-in to ask for.
      auth = null;
      planRenewal();
      standBy(null);
      return;
    } else signInTrouble = taApiError(await res.json().catch(() => null)) ?? ta('status.publishLayerUnreachable');
  } catch {
    signInTrouble = ta('status.publishLayerUnreachable');
  }
  if (!data) {
    if (renewDue()) planRenewal(60);
    return;
  }
  if (data.renewFailed && !data.loggedIn && !retried) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return readStatus({ soon }, true);
  }
  const before = auth;
  auth = data;
  if (!data.renewFailed) planRenewal(data.renewIn);
  standBy(before);
}

/** «Log out»: the server expires the session and revokes its token (api/github/logout.js), and the sign-in window takes the admin's place. */
async function signOut() {
  try {
    // A status call on its way may renew the sign-in, and its new cookies are the ones to end.
    await asking;
    const res = await inTurn('/api/github/logout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    if (!res.ok) throw new Error(String(res.status));
    auth = { loggedIn: false };
    signInRefused = false;
    signInStand = 'window';
    // What the window says is read with the cookies ended; a status call begun before that is not it.
    await asking;
    await checkAuth();
  } catch {
    setStatus(ta('status.signOutFailed'), 'error');
  }
}

/** Guides on or off, kept per browser and set again in onReady. */
let guidesOn = $state(localStorage.getItem('urd-guides') === '1');

/** The live phone beside the desktop canvas (shell/LivePhone.svelte), kept per browser while it is on. */
let livePhoneOn = $state(localStorage.getItem('urd-live-phone') === '1');

function toggleLivePhone() {
  setLivePhone(!livePhoneOn);
}

/** Turns the live phone on or off, kept per browser. */
function setLivePhone(on) {
  livePhoneOn = Boolean(on);
  if (livePhoneOn) localStorage.setItem('urd-live-phone', '1');
  else localStorage.removeItem('urd-live-phone');
}

/** Whether the live phone stands beside the desktop's page: turned on, in a window with room for both. */
const livePhoneBeside = $derived(livePhoneOn && !layoutState.phoneLayout && layoutState.fitsBoth);

/** What the canvas shows: `desktop`, `mobile`, or `both`, the desktop with the live phone beside it. */
const viewShown = $derived(previewState.deviceId === 'mobile' ? 'mobile' : livePhoneBeside ? 'both' : 'desktop');

/** A view by name. */
const viewWords = (id) => ta(id === 'both' ? 'lbl.view.both' : `lbl.device.${id}`);

/** Shows one of the views; a window without room for both leaves the live phone as it was set. */
function showView(id) {
  previewState.deviceId = id === 'mobile' ? 'mobile' : 'desktop';
  if (id !== 'mobile' && layoutState.fitsBoth) setLivePhone(id === 'both');
}

/** Whether the Urd settings stand open in the phone or the tablet layout (settings/); on a computer they are the panel `settings` in activePanel. */
let settingsOpen = $state(false);

/** The page the tablet layout's Urd settings were left on, a group's id or `update`, and whether it was opened from the list. */
let settingsGroup = $state('look');
let settingsInside = $state(false);

/** The page the settings stood on as a changed language loaded the admin again, kept in this tab for that one load. */
const SETTINGS_AGAIN_KEY = 'urd-settings-again';

try {
  const again = sessionStorage.getItem(SETTINGS_AGAIN_KEY);
  if (again) {
    sessionStorage.removeItem(SETTINGS_AGAIN_KEY);
    showSettings(true);
    if (layoutState.tabletLayout && again !== 'list') openSettingsPage(again);
  }
} catch {
  // Storage refused: the settings stay closed.
}

/** Opens or closes the Urd settings: a panel beside the rail, a window in the phone layout, and in the tablet layout over the page in an open panel's place. */
function showSettings(on) {
  if (on && !settingsOpen && activePanel !== 'settings') settingsFrom = document.activeElement;
  if (layoutState.touchLayout) {
    if (on && layoutState.tabletLayout) {
      closePanel();
      settingsInside = false;
    }
    settingsOpen = on;
  } else {
    if (on) selectionSettings.stepAside();
    activePanel = on ? 'settings' : null;
    panelPinned = on;
  }
}

/** What stands in «Find a setting» in the panel. */
let settingsQuery = $state('');

/** Opens a page of the tablet layout's Urd settings: beside the list, or in its place. */
function openSettingsPage(id) {
  if (!settingsOpen) showSettings(true);
  settingsGroup = id;
  settingsInside = true;
}

/** The way back from a page that stands in the list's place. */
function leaveSettingsPage() {
  settingsInside = false;
}

/** The page of the tablet layout's Urd settings that shows, null while the list stands alone. */
const settingsPage = $derived(settingsOpen && layoutState.tabletLayout && (settingsInside || layoutState.settingsBeside) ? settingsGroup : null);

/** Whether they stand open. */
const settingsShown = $derived(settingsOpen || activePanel === 'settings');

/** The form a collection is shown in: a step into it in the panel. */
const collectionsForm = 'drill';

/** How the admin's buttons answer a press («Button press», lib/press-feel.js): Ripple by default, not stored; kept per browser. */
const PRESS_KEY = 'urd-press';

let pressFeel = $state(pressFeelOf(localStorage.getItem(PRESS_KEY)));

function setPressFeel(v) {
  pressFeel = pressFeelOf(v);
  if (pressFeel === 'ripple') localStorage.removeItem(PRESS_KEY);
  else localStorage.setItem(PRESS_KEY, pressFeel);
}

const PRESS_OPTIONS = $derived(PRESS_FEELS.map((id) => [id, ta(`opt.press.${id}`)]));

/** What covers the canvas and the live phone while a page loads («Canvas loading», lib/canvas-cover.js): the rune circle by default; kept per browser. */
const CANVAS_COVER_KEY = 'urd-canvas-cover';

let canvasCover = $state(coverLookOf(localStorage.getItem(CANVAS_COVER_KEY)));

function setCanvasCover(v) {
  canvasCover = coverLookOf(v);
  if (canvasCover === 'circle') localStorage.removeItem(CANVAS_COVER_KEY);
  else localStorage.setItem(CANVAS_COVER_KEY, canvasCover);
}

const CANVAS_COVER_OPTIONS = $derived(COVER_LOOKS.map((id) => [id, ta(`opt.canvasCover.${id}`)]));

/** How a list shows where a dragged row will land («Moving rows»): the slot by default, or the line; kept per browser. */
const DRAG_MARK_KEY = 'urd-drag-mark';
const DRAG_MARKS = ['slot', 'line'];
let dragMark = $state(localStorage.getItem(DRAG_MARK_KEY) === 'line' ? 'line' : 'slot');

function setDragMark(v) {
  dragMark = v === 'line' ? 'line' : 'slot';
  if (dragMark === 'slot') localStorage.removeItem(DRAG_MARK_KEY);
  else localStorage.setItem(DRAG_MARK_KEY, dragMark);
}

const DRAG_MARK_OPTIONS = $derived(DRAG_MARKS.map((id) => [id, ta(`opt.dragMark.${id}`)]));

/** «Text tools»: a strip over the canvas by default, or a box over the text being written; kept per browser. */
const TEXT_TOOLS_KEY = 'urd-text-tools';
let textTools = $state(localStorage.getItem(TEXT_TOOLS_KEY) === 'over' ? 'over' : 'strip');

function setTextTools(v) {
  textTools = v === 'over' ? 'over' : 'strip';
  keepChoice(TEXT_TOOLS_KEY, textTools, 'strip');
}

const TEXT_TOOLS_OPTIONS = $derived([['strip', ta('opt.textTools.strip')], ['over', ta('opt.textTools.over')]]);

/** «This page only» over the latest changes: off by default; kept per browser. */
const PAGE_CHANGES_KEY = 'urd-changes-this-page';
let pageChangesOnly = $state(localStorage.getItem(PAGE_CHANGES_KEY) === 'on');

function setPageChangesOnly(on) {
  pageChangesOnly = on;
  keepChoice(PAGE_CHANGES_KEY, on ? 'on' : 'off', 'off');
}

/** «The text editor»: the strip solid by default, or see-through with the page blurred under it; kept per browser. */
const TEXT_EDITOR_KEY = 'urd-text-editor';
let textEditor = $state(localStorage.getItem(TEXT_EDITOR_KEY) === 'see' ? 'see' : 'solid');

function setTextEditor(v) {
  textEditor = v === 'see' ? 'see' : 'solid';
  keepChoice(TEXT_EDITOR_KEY, textEditor, 'solid');
}

const TEXT_EDITOR_OPTIONS = $derived([['solid', ta('opt.textEditor.solid')], ['see', ta('opt.textEditor.see')]]);

/** Whether the text tools stand as the strip over the canvas; in the phone layout they stand in a box over the text. */
const textStrip = $derived(textTools === 'strip' && !layoutState.phoneLayout);

/** The form a page's settings are shown in: a dialog, and in the phone and the tablet layout a step of the Pages panel. */
const pageSettingsForm = $derived(layoutState.touchLayout ? 'step' : 'dialog');

/** The form a CSV import is shown in: a dialog, and in the phone and the tablet layout the panel's. */
const csvPreviewForm = $derived(layoutState.touchLayout ? 'panel' : 'dialog');

const PHONE_DOCK_STATES = ['open', 'folded'];
let phoneDockOpen = $state(storedOf('urd-phone-dock', PHONE_DOCK_STATES) === 'open');
/** Whether the column was opened in a tablet's window too narrow for it beside the phone, where it starts folded and its fold is not kept. */
let phoneDockHere = $state(false);
const phoneDockFits = $derived(!layoutState.tabletLayout || dockFits(layoutState.windowW));
const setPhoneDockOpen = (open) => {
  if (phoneDockFits) keepPhoneDock(open);
  else phoneDockHere = open;
};
const keepPhoneDock = (open) => { phoneDockOpen = keepOf('urd-phone-dock', PHONE_DOCK_STATES, open ? 'open' : 'folded') === 'open'; };

/** The browser's own spell check on the texts while editing: on unless the owner turns it off. */
let spellcheckPref = $state(localStorage.getItem('urd-spellcheck') === 'off' ? 'off' : 'on');

function setSpellcheck(v) {
  spellcheckPref = v === 'off' ? 'off' : 'on';
  if (spellcheckPref === 'off') localStorage.setItem('urd-spellcheck', 'off');
  else localStorage.removeItem('urd-spellcheck');
  previewState.bridge?.sendSpellcheck(spellcheckPref === 'on');
}

/** «Blocks shown first»: what the canvas's «+ New block» menu and Add › Blocks begin with (block-palette.js); both read the key. */
let blocksFirst = $state(blocksFirstOf(localStorage.getItem(BLOCKS_FIRST_KEY)));

function setBlocksFirst(v) {
  blocksFirst = blocksFirstOf(v);
  keepChoice(BLOCKS_FIRST_KEY, blocksFirst, BLOCKS_FIRST[0]);
}

const BLOCKS_FIRST_OPTIONS = $derived(BLOCKS_FIRST.map((id) => [id, ta(`opt.blocksFirst.${id}`)]));

/** A setting's stored value from its list, the list's first where it holds none of the list. */
function storedOf(key, list) {
  const v = localStorage.getItem(key);
  return list.includes(v) ? v : list[0];
}

function keepOf(key, list, v) {
  const value = list.includes(v) ? v : list[0];
  if (value === list[0]) localStorage.removeItem(key);
  else localStorage.setItem(key, value);
  return value;
}

/** The shortcut sheet (lib/ShortcutSheet.svelte): opened by «?» in the panels and on the page, from Help, the search and the setup wizard. */
let shortcutsOpen = $state(false);

/**
 * Opens the shortcut sheet, closing the Urd settings and the tool menu first.
 * It stays shut while a confirmation or the image editor is open.
 */
function openShortcuts() {
  if (confirmBox || pictureEditorState.picture) return;
  settingsOpen = false;
  toolMenu = null;
  shortcutsOpen = true;
}

let toolMenu = $state(null);

let toolMenuEl = $state(null);

function toggleGuides() {
  guidesOn = !guidesOn;
  localStorage.setItem('urd-guides', guidesOn ? '1' : '0');
  previewState.bridge?.sendShowGuides(guidesOn);
}

/** The grid overlay on or off, apart from the Grid panel, kept per browser. */
let gridOn = $state(localStorage.getItem('urd-grid-overlay') === '1');

function toggleGrid() {
  gridOn = !gridOn;
  localStorage.setItem('urd-grid-overlay', gridOn ? '1' : '0');
  previewState.bridge?.sendShowGrid(gridOn);
}

/** How the grid is drawn (snap-model.js GRID_LOOKS): lines by default, dots, or only in a drag; kept per browser and read by the preview. */
let gridLook = $state(gridLookOf(localStorage.getItem('urd-grid-look')));

function setGridLook(v) {
  gridLook = gridLookOf(v);
  if (gridLook === 'lines') localStorage.removeItem('urd-grid-look');
  else localStorage.setItem('urd-grid-look', gridLook);
  // What stands on the page is drawn again in the new look.
  if (gridOn) previewState.bridge?.sendShowGrid(true);
  if (guidesOn) previewState.bridge?.sendShowGuides(true);
}

const GRID_LOOK_OPTIONS = $derived(GRID_LOOKS.map((id) => [id, ta(`opt.gridLook.${id}`)]));

/** How the canvas draws its guides and a drag's marks (guide-colours.js): kept per browser, read by the preview, the defaults kept as no entry. */
let gapLook = $state(gapLookOf(localStorage.getItem('urd-gap-look')));
let guideColour = $state(guideColourOf(localStorage.getItem('urd-guide-colour')));
let guideStrength = $state(guideStrengthOf(localStorage.getItem('urd-guide-strength')));
let snapColour = $state(snapColourOf(localStorage.getItem('urd-snap-colour')));

/** Stores one of the canvas's looks and draws the guides again where they stand. */
function storeLook(key, value, fallback) {
  if (value === fallback) localStorage.removeItem(key);
  else localStorage.setItem(key, value);
  if (guidesOn) previewState.bridge?.sendShowGuides(true);
}

function setGapLook(v) {
  gapLook = gapLookOf(v);
  storeLook('urd-gap-look', gapLook, GAP_LOOKS[0]);
}

function setGuideColour(v) {
  guideColour = guideColourOf(v);
  storeLook('urd-guide-colour', guideColour, GUIDE_COLOURS[0]);
}

function setGuideStrength(v) {
  guideStrength = guideStrengthOf(v);
  storeLook('urd-guide-strength', guideStrength, 'medium');
}

function setSnapColour(v) {
  snapColour = snapColourOf(v);
  storeLook('urd-snap-colour', snapColour, SNAP_COLOURS[0]);
}

const lineColourWord = (id) => ta(`opt.lineColour.${id}`);
const GAP_LOOK_OPTIONS = $derived(GAP_LOOKS.map((id) => [id, ta(`opt.gapLook.${id}`)]));
const GUIDE_COLOUR_OPTIONS = $derived(GUIDE_COLOURS.map((id) => [id, id === 'quiet' ? ta('opt.guideColour.quiet') : lineColourWord(id)]));
const GUIDE_STRENGTH_OPTIONS = $derived(GUIDE_STRENGTHS.map((id) => [id, ta(`opt.guideStrength.${id}`)]));

/** The snap colours on this site: Auto's pick, and the colours that look close to one of the site's own, each with its tooltip. */
const snapState = $derived.by(() => {
  const site = siteState.siteDraft;
  const colours = siteColoursOf(site);
  const shown = site?.theme ? activeTokens(site.theme, previewState.previewMode).color?.bg : undefined;
  const scheme = schemeOf(shown);
  const near = new Map();
  for (const id of SNAP_COLOURS) if (id !== 'auto') {
    const found = nearColour(SHADES[id][scheme], colours);
    if (found) near.set(id, found);
  }
  return { auto: autoSnap(colours, scheme, guideColour, shown), near };
});

const nearTip = (found) => (found.role === 'set'
  ? ta('tip.snapColour.nearSet', { set: found.set ?? '' })
  : ta('tip.snapColour.near', { role: ta(`color.${found.role}`) }));

const SNAP_COLOUR_OPTIONS = $derived(SNAP_COLOURS.map((id) => (id === 'auto'
  ? [id, ta('opt.snapColour.auto'), ta('tip.snapColour.auto', { name: lineColourWord(snapState.auto) })]
  : [id, lineColourWord(id), snapState.near.has(id) ? nearTip(snapState.near.get(id)) : undefined])));

/** A fold asked for by a link, unfolded alone and lit once its panel stands, its one button pressed (`press`) or a card in it opened (`part`). */
let foldFocus = $state(null);

/** Opens a panel at a fold, by its `data-fold`: `press` presses its one button instead, `part` opens a card in it, and `row` marks a row by its name. */
function showFold(panel, fold, { press = false, part = null, row = null } = {}) {
  foldFocus = { panel, fold, press, part, row };
  selectionSettings.stepAside();
  activePanel = panel;
  panelPinned = true;
  const dest = destinationOf(panel);
  if (dest) destTabs[dest] = panel;
}

/** Goes to a fold of the panel that stands, or to a row of it by its name, which takes the focus and opens its list where it has one. */
function showHere(fold, row = null) {
  foldFocus = { panel: activePanel, fold, row, here: true };
}

/** Opens Urd settings at one of its rows, whatever stood in its search, its group unfolded, scrolled to it, lit and given the focus. */
function openSettingsAt(row) {
  toolMenu = null;
  settingsQuery = '';
  const group = groupOfRow(row)?.id;
  folds.set('settings', group, true);
  showSettings(true);
  if (layoutState.tabletLayout && group) openSettingsPage(group);
  const find = (tries) => {
    const el = document.querySelector(`[data-st-row="${CSS.escape(row)}"]`);
    if (!el) {
      if (tries) setTimeout(() => find(tries - 1), 80);
      return;
    }
    el.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
    lightRow(el);
    focusSetting(el, { touch: layoutState.touchLayout });
  };
  setTimeout(() => find(12), 60);
}

/** Whether the panel has group folds, which its head's fold-all button acts on as they stand drawn. */
let panelHasGroups = $state(false);

let panelAllOpen = $state(false);

const allOpen = (list) => list.length > 0 && [...list].every((d) => d.open);

/** What the panel showed when «Expand all» lifted «One at a time». */
let spreadSubject = '';

/** What the panel shows: its name and the block, or else the section, it is drawn for. */
const panelSubject = () => {
  const block = pageState.selectedBlock?.blockId;
  return `${activePanel}:${block ? `b:${block}` : `s:${pageState.activeSectionId ?? pageState.selectedBlock?.sectionId ?? ''}`}`;
};

const shown = (d) => d.checkVisibility?.() ?? d.getClientRects().length > 0;

/** Whether «One at a time» can come back without closing a fold in sight: no group shown holds two open folds, or the panel shows another thing. */
function spreadDone() {
  if (panelSubject() !== spreadSubject) return true;
  const open = new Set();
  for (const d of panelEl?.querySelectorAll('details.fold[data-fold-group]') ?? []) {
    if (!d.open || !shown(d)) continue;
    if (open.has(d.dataset.foldGroup)) return false;
    open.add(d.dataset.foldGroup);
  }
  return true;
}

function syncPanelFolds() {
  const groups = panelEl?.querySelectorAll('details.fold') ?? [];
  // The Urd settings' folds are few and say their values, so their head has no «Expand all».
  panelHasGroups = groups.length > 0 && activePanel !== 'settings';
  panelAllOpen = allOpen(groups);
  if (folds.spread) settleSpread();
}

/** «One at a time» comes back once spreadDone holds and the folds have told of their toggles, asked again then, so none is drawn open from what it held. */
function settleSpread() {
  if (!spreadDone()) return;
  requestAnimationFrame(() => setTimeout(() => {
    if (folds.spread && spreadDone()) folds.spread = false;
  }));
}

async function togglePanelGroups() {
  const open = !panelAllOpen;
  // Folds that open one at a time share a name, and the browser closes the others as each opens: their names go first.
  if (open && panelEl?.querySelector('details.fold[data-fold-group]')) {
    spreadSubject = panelSubject();
    folds.spread = true;
    await tick();
  }
  // A bare fold has no heading to open it again, so it stands open.
  panelEl?.querySelectorAll('details.fold:not(.bare)').forEach((d) => { d.open = open; });
  syncPanelFolds();
}

/** Each such button by the summary it stands in, taken away once its summary has left `root`, or every one without it. */
const subFoldButtons = new Map();
function dropSubFolds(root) {
  for (const [summary, button] of subFoldButtons) {
    if (root?.contains(summary)) continue;
    subFoldButtons.delete(summary);
    unmount(button);
  }
}

// A group that holds sub-folds gets a fold-all button of its own in its summary row, kept up by an observer as groups come and go.
function decorateSubFolds(root) {
  dropSubFolds(root);
  for (const group of root.querySelectorAll('details.fold')) {
    const summary = group.querySelector(':scope > summary');
    if (!summary || summary.querySelector('.fold-sub')) continue;
    const subs = () => group.querySelectorAll(':scope > .fold-rows details.fold');
    if (!subs().length) continue;
    let collapse = $state(allOpen(subs()));
    const sync = () => { collapse = allOpen(subs()); };
    const onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      const open = !collapse;
      group.open = true;
      subs().forEach((d) => { d.open = open; });
      sync();
    };
    group.addEventListener('toggle', sync, true);
    subFoldButtons.set(summary, mount(IconButton, {
      target: summary, anchor: summary.querySelector('.turn'),
      props: { small: true, icon: ICONS.foldToggle, onclick, get class() { return `fold-sub fold-toggle${collapse ? ' collapse' : ''}`; }, get label() { return ta(collapse ? 'ui.collapseSub' : 'ui.expandSub'); } },
    }));
  }
}

/** The effects of this module, run once by the shell at its start. */
export function effects() {

  // A fold asked for is unfolded alone, focused and lit once its panel has drawn it, and brought into view once the other folds have closed.
  $effect(() => {
    const want = foldFocus;
    if (!want || activePanel !== want.panel || !panelEl || !panelDrawn) return;
    // Access draws its fold when its answer has come.
    if (want.panel === 'access' && !accessState.accessRead) return;
    tick().then(async () => {
      if (foldFocus !== want) return;
      foldFocus = null;
      const fold = panelEl?.querySelector(`[data-fold="${CSS.escape(want.fold)}"]`);
      if (!fold) return;
      // A group that always stands has no head to unfold, and its rows may stand in what one of them opens.
      const flat = fold.localName !== 'details';
      const opener = flat && want.row && !settingNamed(fold, want.row) ? fold.querySelector('[data-opens-rows]') : null;
      if (opener) {
        opener.click();
        // What a press opens is drawn a moment after it.
        for (let waits = 0; waits < 20 && !settingNamed(fold, want.row); waits++) await new Promise((drawn) => { setTimeout(drawn, 16); });
      }
      if (want.press) {
        fold.querySelector(':scope > .fold-rows > button')?.click();
        return;
      }
      for (const other of panelEl.querySelectorAll('details.fold[open]')) {
        const topLevel = !other.parentElement?.closest('details.fold');
        if (topLevel && other !== fold && !other.contains(fold)) other.open = false;
      }
      // A panel opened by the menu is drawn in this same frame; the fold's closed style and size are read first, so its opening grows from the fold as it stands closed.
      void getComputedStyle(fold, '::details-content').blockSize;
      void fold.offsetHeight;
      if (!flat) fold.open = true;
      const part = want.part ? fold.querySelector(`[data-part="${CSS.escape(want.part)}"]`) : null;
      part?.querySelector(':scope > .top > [aria-expanded="false"]')?.click();
      // A row asked for by its name: the setting that holds the words, or the fold's own row around them, marked as the fold is.
      const row = want.row ? settingNamed(fold, want.row) : null;
      const target = part ?? row ?? fold;
      const bring = () => target.scrollIntoView({ block: row ? 'center' : 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
      const head = fold.querySelector(':scope > summary');
      // A closed fold's rows take no focus, so a part of the summary gives it, and opens a font's list, once the fold stands open.
      const from = document.activeElement;
      const arrive = () => {
        // The owner has gone on to something else meanwhile.
        if (want.here && ![from, document.body].includes(document.activeElement)) return;
        bring();
        if (!want.here || !(flat || fold.open)) return;
        focusSetting(target, { touch: layoutState.touchLayout, head, first: row ? null : head });
        const list = row && controlOf(row);
        if (list?.matches('[aria-expanded="false"]')) list.click();
      };
      if (reducedMotion) arrive();
      else setTimeout(arrive, 260);
      if (!want.here) (part?.querySelector(':scope > .top > [aria-expanded]') ?? (flat ? controlOf(target) : head))?.focus({ preventScroll: true });
      if (!flat) lightFold(fold);
      if (row ?? flat) lightRow(row ?? fold);
    });
  });

  $effect(() => {
    applyAdminTokens(adminTokens);
    sendAdminTheme();
    // A full storage keeps the theme drawn; the choice is then kept for this visit only.
    try {
      keepChoice('urd-admin-theme', adminTheme, DEFAULT_THEME);
      keepChoice('urd-admin-scheme', adminScheme, 'system');
      keepChoice('urd-admin-contrast', moreContrast, 'system');
      keepChoice('urd-admin-selection', selectionColour, 'blue');
      keepChoice('urd-admin-small-tabs', smallTabs, 'grey');
      layoutState.keepTextSize();
      layoutState.keepLayout();
      keepChoice('urd-admin-density', adminDensity, 'comfortable');
      keepChoice('urd-admin-corners', adminCorners, 'medium');
      keepChoice('urd-admin-phone-view', phoneView, 'outline');
      if (adminCustom) localStorage.setItem('urd-admin-custom', JSON.stringify(adminCustom));
    } catch {
      // The storage refused the write.
    }
  });

  // The drag mark on the root, where the kit's drag reads it as a drag starts.
  $effect(() => {
    if (dragMark === 'line') document.documentElement.dataset.dragMark = 'line';
    else delete document.documentElement.dataset.dragMark;
  });

  $effect(() => feelPresses(pressFeel));

  // A page that stood beside the list stays open where the window gets too narrow for both.
  $effect(() => {
    if (settingsOpen && layoutState.settingsBeside) settingsInside = true;
  });

  // Every way of opening a panel sets activePanel, and Updates in the tablet layout settingsPage, so the data is asked for here, once the sign-in has been read.
  $effect(() => {
    void settingsPage;
    // Access is asked for anew as the sign-in comes or goes under it.
    if (activePanel === 'access') void mayPublish;
    if (signInRead) untrack(loadPanelData);
  });

  // Escape in a question goes no further than its dialog, which answers it (ConfirmDialog.svelte), so what is open behind it stays.
  $effect(() => {
    if (!confirmBox) return;
    const onKey = (e) => { if (e.key === 'Escape') e.stopPropagation(); };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  });

  $effect(() => {
    // What lies over the page in the phone and the tablet layout leaves the remembered panel as it is.
    if (layoutState.touchLayout) return;
    if (panelsPref !== 'remember') {
      localStorage.removeItem(PANEL_OPEN_KEY);
      return;
    }
    // Urd settings is no panel to start with, and leaves the one remembered as it is.
    if (activePanel === 'settings') return;
    // Only a pinned panel is remembered: one standing over the page closes as the pointer leaves.
    if (activePanel && panelPinned) localStorage.setItem(PANEL_OPEN_KEY, activePanel);
    else localStorage.removeItem(PANEL_OPEN_KEY);
  });


  // Urd settings open with nothing in their search; as they close, the way back from a reset ends and the layout is read again.
  let stoodOpen = false;
  $effect(() => {
    const open = settingsShown;
    if (open && !stoodOpen) settingsQuery = '';
    if (stoodOpen && !open) {
      forgetReset();
      untrack(layoutState.settingsClosed);
    }
    stoodOpen = open;
  });

  /* A panel over the page closes on a press outside it and the rail (WCAG 1.4.13); a pinned one stays. */
  $effect(() => {
    if (!activePanel || panelPinned || layoutState.phoneLayout) return;
    const onDown = (e) => { if (!e.target?.closest?.('.panel, .sheet, .rail, .confirm-dialog')) closePanel(); };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  });

  /* Escape closes what stands beside the page or over it, pinned or not. The phone and the tablet layout answer it themselves (touch.svelte.js). */
  $effect(() => {
    if (layoutState.touchLayout) return;
    document.addEventListener('keydown', escapeCloses);
    return () => document.removeEventListener('keydown', escapeCloses);
  });

  /* One open tool menu at a time; a press in a question asked from it, or Escape answering it, leaves it open. Escape gives the focus in it back to its button. */
  $effect(() => {
    if (!toolMenu) return;
    const onDown = (e) => { if (!toolMenuEl?.contains(e.target) && !e.target?.closest?.('.confirm-dialog, .rail-help')) toolMenu = null; };
    const onKey = (e) => {
      if (e.key !== 'Escape' || confirmBox) return;
      document.activeElement?.closest('.tool-pop, .rail-menu')?.parentElement.querySelector('[aria-expanded="true"]')?.focus();
      toolMenu = null;
    };
    // Focus moving into the preview is no press outside: a press in the preview closes the menu from there (preview.svelte.js).
    const onBlur = () => { if (document.activeElement?.tagName !== 'IFRAME') toolMenu = null; };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey);
    window.addEventListener('blur', onBlur);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('blur', onBlur);
    };
  });

  $effect(() => {
    void activePanel;
    tick().then(syncPanelFolds);
  });

  // «Expand all» ends where another panel, block or section takes the panel's place.
  $effect(() => {
    if (folds.spread && panelSubject() !== spreadSubject) folds.spread = false;
  });

  $effect(() => {
    const el = panelEl;
    if (!el) return;
    const observer = new MutationObserver(() => { decorateSubFolds(el); syncPanelFolds(); });
    observer.observe(el, { childList: true, subtree: true });
    // toggle does not bubble, so it is captured at the panel for the head button to follow folds opened by hand.
    el.addEventListener('toggle', syncPanelFolds, true);
    decorateSubFolds(el);
    return () => {
      observer.disconnect();
      el.removeEventListener('toggle', syncPanelFolds, true);
      dropSubFolds();
      folds.spread = false;
    };
  });
}

/** What the other parts read and write through, and the effects the shell runs once. */
export const shellState = {
  get ADMIN_THEMES() { return ADMIN_THEMES; },
  get ADMIN_SCHEMES() { return ADMIN_SCHEMES; },
  get MORE_CONTRAST_OPTIONS() { return MORE_CONTRAST_OPTIONS; },
  get SELECTION_COLOUR_OPTIONS() { return SELECTION_COLOUR_OPTIONS; },
  get SMALL_TABS_OPTIONS() { return SMALL_TABS_OPTIONS; },
  LEGACY_ADMIN_THEMES,
  get adminTheme() { return adminTheme; },
  set adminTheme(v) { setAdminTheme(v); },
  get adminScheme() { return adminScheme; },
  set adminScheme(v) { adminScheme = v; },
  get adminCustom() { return adminCustom; },
  setCustomColour,
  adjustCustomColour,
  get adminFive() { return adminFive; },
  get adminTokens() { return adminTokens; },
  get adminMore() { return adminMore; },
  get moreContrast() { return moreContrast; },
  set moreContrast(v) { moreContrast = v; },
  get selectionColour() { return selectionColour; },
  get smallTabs() { return smallTabs; },
  get DENSITY_OPTIONS() { return DENSITY_OPTIONS; },
  get CORNERS_OPTIONS() { return CORNERS_OPTIONS; },
  get adminDensity() { return adminDensity; },
  set adminDensity(v) { adminDensity = v; },
  get adminCorners() { return adminCorners; },
  set adminCorners(v) { adminCorners = v; },
  get PHONE_VIEW_OPTIONS() { return PHONE_VIEW_OPTIONS; },
  get phoneView() { return phoneView; },
  set phoneView(v) { phoneView = PHONE_VIEWS.includes(v) ? v : 'outline'; },
  set selectionColour(v) { selectionColour = v; },
  set smallTabs(v) { smallTabs = v; },
  sendAdminTheme,
  readableOn,
  get statusLines() { return standing(statusLines); },
  setStatus,
  endLine,
  endLinesAbout,
  draftSaveError,
  writeDraftKey,
  get authLocal() { return authLocal; },
  set authLocal(v) { authLocal = v; },
  /** Who the person's menu stands for, as its button and its heading say. */
  get personWords() { return auth?.loggedIn ? ta('person.signedInAs', { login: auth.login ?? '' }) : authLocal ? ta('person.local') : ''; },
  get auth() { return auth; },
  set auth(v) { auth = v; },
  get signInStand() { return signInStand; },
  get signInRefused() { return signInRefused; },
  remindSignIn,
  SIGN_IN_URL,
  get attentionCount() { return attentionCount; },
  set attentionCount(v) { attentionCount = v; },
  /** How many sections need a look on the phone, in words; empty while none does. */
  get reviewWords() { return attentionCount ? ta(attentionCount === 1 ? 'ui.attentionOne' : 'ui.attentionMany', { n: attentionCount }) : ''; },
  updateAttention,
  jumpToAttention,
  showPage,
  toPhoneView,
  lookOnPhone,
  onPointerdownWindow,
  onKeydown,
  init,
  get confirmBox() { return confirmBox; },
  set confirmBox(v) { confirmBox = v; },
  askConfirm,
  askDestination,
  askPrompt,
  answerConfirm,
  get confirmDownOnOverlay() { return confirmDownOnOverlay; },
  set confirmDownOnOverlay(v) { confirmDownOnOverlay = v; },
  get showSetup() { return showSetup; },
  set showSetup(v) { showSetup = v; },
  get setupName() { return setupName; },
  set setupName(v) { setupName = v; },
  get setupAccent() { return setupAccent; },
  set setupAccent(v) { setupAccent = v; },
  get setupBg() { return setupBg; },
  set setupBg(v) { setupBg = v; },
  closeSetup,
  applySetup,
  PANELS_PREF_KEY,
  PANEL_OPEN_KEY,
  get panelsPref() { return panelsPref; },
  set panelsPref(v) { panelsPref = v; },
  setPanelsPref,
  get panelsStart() { return panelsStart; },
  setPanelsStart,
  get PANELS_PREF_OPTIONS() { return PANELS_PREF_OPTIONS; },
  get PANELS_START_OPTIONS() { return PANELS_START_OPTIONS; },
  openedAtStart,
  get settingsQuery() { return settingsQuery; },
  set settingsQuery(v) { settingsQuery = v; },
  get activePanel() { return activePanel; },
  get panelDrawn() { return panelDrawn; },
  set activePanel(v) {
    if (v) selectionSettings.stepAside();
    activePanel = v;
    // A panel opened from anywhere but a rest on its destination stands pinned beside the page, and its destination opens on it next.
    panelPinned = Boolean(v);
    const dest = destinationOf(v);
    if (dest) destTabs[dest] = v;
  },
  PANEL_IDS,
  get activeDestination() { return activeDestination; },
  get destTabbed() { return destTabbed; },
  get searchPlace() { return searchPlace; },
  setSearchPlace,
  get SEARCH_PLACE_OPTIONS() { return SEARCH_PLACE_OPTIONS; },
  get panelPinned() { return panelPinned; },
  set panelPinned(v) { panelPinned = v; },
  get destTabs() { return destTabs; },
  openDestination,
  pressDestination,
  restOnDestination,
  restOff,
  restKeep,
  holdPanel,
  closePanel,
  get panelHover() { return panelHover; },
  setPanelHover,
  get PANEL_HOVER_OPTIONS() { return PANEL_HOVER_OPTIONS; },
  get PANEL_LABELS() { return PANEL_LABELS; },
  PANEL_INTROS,
  LANG_OPTIONS,
  sortLangs,
  packLangOptions,
  adminLangOptions,
  sitePackLangs,
  adminLangChoice,
  setAdminLang,
  reducedMotion,
  checkAuth,
  renewIfDue,
  signOut,
  get guidesOn() { return guidesOn; },
  set guidesOn(v) { guidesOn = v; },
  get livePhoneBeside() { return livePhoneBeside; },
  get viewShown() { return viewShown; },
  viewWords,
  /** The name of the button that stands for the views: the one shown, the width it was dragged to, and what needs a look on the phone. */
  get viewsLabel() { return [`${ta('more.showAs')}: ${viewWords(viewShown)}`, previewState.freeWidth && `${previewState.freeWidth} px`, shellState.reviewWords].filter(Boolean).join(', '); },
  showView,
  toggleLivePhone,
  get settingsOpen() { return settingsOpen; },
  get spellcheckPref() { return spellcheckPref; },
  setSpellcheck,
  set settingsOpen(v) { settingsOpen = v; },
  get updateNotice() { return updateNotice; },
  get UPDATE_NOTICE_OPTIONS() { return UPDATE_NOTICE_OPTIONS; },
  get blocksFirst() { return blocksFirst; },
  get BLOCKS_FIRST_OPTIONS() { return BLOCKS_FIRST_OPTIONS; },
  setBlocksFirst,
  get shortcutsOpen() { return shortcutsOpen; },
  set shortcutsOpen(v) { shortcutsOpen = v; },
  openShortcuts,
  get collectionsForm() { return collectionsForm; },
  get csvPreviewForm() { return csvPreviewForm; },
  get pageSettingsForm() { return pageSettingsForm; },
  get pressFeel() { return pressFeel; },
  setPressFeel,
  get PRESS_OPTIONS() { return PRESS_OPTIONS; },
  get canvasCover() { return canvasCover; },
  setCanvasCover,
  get CANVAS_COVER_OPTIONS() { return CANVAS_COVER_OPTIONS; },
  get dragMark() { return dragMark; },
  setDragMark,
  get DRAG_MARK_OPTIONS() { return DRAG_MARK_OPTIONS; },
  get textTools() { return textTools; },
  setTextTools,
  get TEXT_TOOLS_OPTIONS() { return TEXT_TOOLS_OPTIONS; },
  get pageChangesOnly() { return pageChangesOnly; },
  setPageChangesOnly,
  get textEditor() { return textEditor; },
  setTextEditor,
  get TEXT_EDITOR_OPTIONS() { return TEXT_EDITOR_OPTIONS; },
  get textStrip() { return textStrip; },
  get phoneDockOpen() { return phoneDockFits ? phoneDockOpen : phoneDockHere; },
  setPhoneDockOpen,
  showSettings,
  settingsHome,
  get settingsShown() { return settingsShown; },
  get settingsGroup() { return settingsGroup; },
  get settingsPage() { return settingsPage; },
  get settingsInside() { return settingsInside; },
  openSettingsPage,
  leaveSettingsPage,
  get toolMenu() { return toolMenu; },
  set toolMenu(v) { toolMenu = v; },
  get toolMenuEl() { return toolMenuEl; },
  set toolMenuEl(v) { toolMenuEl = v; },
  toggleGuides,
  get gridOn() { return gridOn; },
  set gridOn(v) { gridOn = v; },
  toggleGrid,
  get gridLook() { return gridLook; },
  get GRID_LOOK_OPTIONS() { return GRID_LOOK_OPTIONS; },
  setGridLook,
  get gapLook() { return gapLook; },
  get GAP_LOOK_OPTIONS() { return GAP_LOOK_OPTIONS; },
  setGapLook,
  get guideColour() { return guideColour; },
  get GUIDE_COLOUR_OPTIONS() { return GUIDE_COLOUR_OPTIONS; },
  setGuideColour,
  get guideStrength() { return guideStrength; },
  get GUIDE_STRENGTH_OPTIONS() { return GUIDE_STRENGTH_OPTIONS; },
  setGuideStrength,
  get snapColour() { return snapColour; },
  get SNAP_COLOUR_OPTIONS() { return SNAP_COLOUR_OPTIONS; },
  get snapState() { return snapState; },
  setSnapColour,
  get panelEl() { return panelEl; },
  set panelEl(v) { panelEl = v; },
  get panelHasGroups() { return panelHasGroups; },
  set panelHasGroups(v) { panelHasGroups = v; },
  get panelAllOpen() { return panelAllOpen; },
  set panelAllOpen(v) { panelAllOpen = v; },
  allOpen,
  syncPanelFolds,
  togglePanelGroups,
  showFold,
  showHere,
  openSettingsAt,
  decorateSubFolds,
  effects,
};
