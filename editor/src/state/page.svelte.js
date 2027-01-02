/**
 * The page draft: the store, the selected block and its mutators, the fits, the section mirrors and their mutators, the animations, and the page switch.
 */
import { tick, untrack } from 'svelte';
import { capability } from '../menu/capabilities.js';
import { keepCapability } from '../menu/capabilities.svelte.js';
import { measureMenuRoom as measureRoom, menu, MENU_CARD_W, MENU_SMALL_W, chooseArea, MENU_AREAS, openEntry, followEntry, openPart, partOpen, phoneOpen, setPhoneOpen, showTabs } from '../menu/state.svelte.js';
import { partsOf } from '../menu/parts.js';
import { entriesOf, isEntry } from '../menu/entries.js';
import { folds } from '../lib/folds.svelte.js';
import { onlyOf } from '../lib/only-group.js';
import { BAR_ICONS } from '$engine/bar-tools.js';
import { placeBesideBlock, placeByBar, clampPlace, coversBlock } from '../lib/menu-place.js';
import { chromeZoom } from '../lib/chrome-zoom.js';
import { settingIn, controlOf, focusSetting, lightRow, lightFold } from '../lib/setting-row.js';
import { canvasBarState } from './canvas-bar.svelte.js';
import { selectionSettings } from './selection-settings.svelte.js';
import { ta } from '$engine/i18n.js';
import { followsContent, FETCHES_CONTENT, blockSize, fitMoves, sizeRange, SIZE, SIZE_TEXT, STRETCHES, PHONE_WORDS, phoneWordsOf, phoneWordsChange, phoneSized, forcesReadable } from '$engine/push-model.js';
import { wholeHtml } from '../lib/whole-text.js';
import { typedForPhone, wordsShown } from '../lib/own-words.js';
import { phoneOrderOf, phoneSetupOf, stackOrder } from '$engine/phone-order.js';
import { flowing, phoneStackOf } from '$engine/phone-moves.js';
import { createPhoneFit } from '../lib/phone-fit.js';
import { calDesign, calView, calCardDesign, calLimitStart } from '$engine/calendar-designs.js';
import { coreAnimations } from '$engine/animations/core.js';
import { PAGE_SCHEMA_VERSION, liftPageFile, phoneCells, phoneHeight, MOBILE_ROOM } from '$engine/migrate.js';
import { makeId } from '$engine/sections/presets.js';
import { anchorError, takenAnchors } from '$engine/anchor-model.js';
import { setLinkOn } from '../lib/link-edit.js';
import { readCart, writeCart, cartAdd, itemKey, pageWithCheckout } from '$engine/shop.js';
import { dropDraft, createDraftStore, flushDrafts } from '../lib/draftStore.js';
import { layoutKey, layoutKeys, uncheckedSections, seeSections } from '../lib/phone-check.js';
import { createHeld } from '../lib/held-publish.js';
import { readSiteFileSurely } from '../lib/site-file.js';
import { collectionsState } from './collections.svelte.js';
import { historyState } from './history.svelte.js';
import { layoutState } from './layout.svelte.js';
import { mediaState } from './media.svelte.js';
import { pluginsState } from './plugins.svelte.js';
import { pictureEditorState } from './picture-editor.svelte.js';
import { previewState } from './preview.svelte.js';
import { shellState } from './shell.svelte.js';
import { siteState } from './site.svelte.js';
import { touchState } from './touch.svelte.js';
import { updaterState } from './updater.svelte.js';
import { copyJSON } from '../lib/json-copy.js';

let pageId = $state(null);

/** A layout card's choice (urd-apply-layout): its frames and minHeight as one undo step, a block pinned on the phone flagged for review as by other desktop moves. */
function handleApplyLayout(msg) {
  const section = store.data.sections.find((x) => x.id === msg.sectionId);
  if (!section) return;
  historyState.pushHistory('layout');
  for (const move of msg.frames ?? []) {
    const block = section.blocks.find((b) => b.id === move.blockId);
    if (block) block.frames.desktop = { ...block.frames.desktop, ...move.frame };
  }
  section.size = { ...section.size, minHeight: msg.minHeight };
  markPinnedBehind(section);
  if (msg.sectionId === activeSectionId) sectionMinHeight = msg.minHeight;
  if (selectedBlock?.sectionId === msg.sectionId) syncSelectedBlock();
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
}

/** A block pinned to rows of its own on the phone (ADR-0019): it stays on its rows whatever the desktop does around it. */
const pinnedOnPhone = (block) => Number.isFinite(block.frames?.mobile?.row);

/** A block with a size of the phone's own (ADR-0019 decision 1): the phone draws it at that size whatever the desktop's. */
const sizedOnPhone = (block) => phoneSized(block) !== block;

/** Whether the section can fall behind the desktop on the phone: a block pinned to its own rows, or with words or a size of the phone's own. */
function canFallBehind(section) {
  return section?.blocks?.some((b) => pinnedOnPhone(b) || Object.keys(phoneWordsOf(b.type, b.phoneProps)).length || sizedOnPhone(b)) ?? false;
}

/** Flags the section for the phone's review (ADR-0019) with what fell behind and its block; a section already flagged keeps its first reason. */
function flagReview(section, reason, blockId = null) {
  if (section.responsive?.mobile?.attention?.needed) return;
  section.responsive = {
    ...(section.responsive ?? {}),
    mobile: {
      ...(section.responsive?.mobile ?? { mode: 'auto' }),
      attention: { needed: true, reason, since: new Date().toISOString(), ...(blockId ? { blockId } : {}) },
    },
  };
  shellState.updateAttention();
  previewState.bridge?.sendAttention(section.id, true);
}

/** Flags the section for review where the desktop's blocks changed around a block pinned on the phone; a change in the phone view flags nothing. */
function markPinnedBehind(section) {
  if (!section || previewState.viewMode === 'mobile' || !section.blocks?.some(pinnedOnPhone)) return;
  flagReview(section, 'pinned-behind');
}

/** The section's phone layout before a change, where a pinned block could fall behind it; null in the phone view or with no block pinned. */
function pinnedKey(section) {
  return previewState.viewMode !== 'mobile' && section?.blocks?.some(pinnedOnPhone) ? layoutKey(section) : null;
}

/** Flags the section for review where the change reshaped the phone around a pinned block, as `before` and the section now tell. */
function markPinnedMoved(section, before) {
  if (before !== null && layoutKey(section) !== before) markPinnedBehind(section);
}

/** The desktop's words of a block changed under words of the phone's own (ADR-0033): the section is flagged for the phone's review, naming the block. */
function markWordsBehind(section, blockId) {
  if (section) flagReview(section, 'words-changed', blockId);
}

/** The desktop's size of a block changed under a size of the phone's own, outside the phone view: the section is flagged for the phone's review, naming the block. */
function markSizeBehind(section, block) {
  if (section && previewState.viewMode !== 'mobile' && sizedOnPhone(block)) flagReview(section, 'size-changed', block.id);
}

/** A section where nothing can fall behind loses its review flag. */
function clearReviewWithoutOverrides(section) {
  if (!section?.responsive?.mobile?.attention || canFallBehind(section)) return;
  section.responsive.mobile.attention = null;
  shellState.updateAttention();
  previewState.bridge?.sendAttention(section.id, false);
}

/** Where the phone check's baselines are kept in this browser: per page, each section's layout as last seen in the phone view (lib/phone-check.js). */
const PHONE_CHECK_KEY = 'urd-phone-check';

/** Every page's baseline, read from storage once and kept in memory; none without storage. */
let bases = null;
function phoneBases() {
  if (bases) return bases;
  try {
    const kept = JSON.parse(localStorage.getItem(PHONE_CHECK_KEY) ?? '{}');
    bases = kept && typeof kept === 'object' && !Array.isArray(kept) ? kept : {};
  } catch {
    bases = {};
  }
  return bases;
}

/** Keeps a page's baseline, and lets go of those of pages the site does not hold. */
function keepPhoneBase(id, base) {
  const pages = new Set((siteState.siteDraft?.pages ?? []).map((p) => p.id));
  bases = Object.fromEntries(Object.entries({ ...phoneBases(), [id]: base }).filter(([page]) => page === id || !pages.size || pages.has(page)));
  try {
    localStorage.setItem(PHONE_CHECK_KEY, JSON.stringify(bases));
  } catch { /* without storage the phone check holds for this tab only */ }
}

/** The page the open store holds, which is the open page once it has loaded; the phone view's reports wait for it. */
let storePage = null;

/** The open page's sections the phone view showed (urd-phone-seen), or a section changed in the phone view: they count as looked at on the phone as they stand now. */
function phoneSeen(ids) {
  if (!store || !pageId || storePage !== pageId || previewState.viewMode !== 'mobile' || previewState.looking || !Array.isArray(ids)) return;
  const base = phoneBases()[pageId];
  if (!base) return;
  const next = seeSections(base, store.data.sections, ids);
  if (next !== base) keepPhoneBase(pageId, next);
}

/** A page's sections not looked at in the phone view since their layout changed on the desktop, by id in the page's order. */
function phoneUnchecked(id, sections) {
  return uncheckedSections(sections, phoneBases()[id]);
}

/** A page as published counts as checked: its baseline is taken from it. */
function phoneChecked(id, sections) {
  keepPhoneBase(id, layoutKeys(sections));
}

let store = null;

/**
 * Pages published but not yet on the server: the draft stays the source until the page is first loaded from the server.
 */
const pendingPublished = new Set();

/** What each page waiting for its deploy held as it went, as its stored draft text, '' for a blank one; «Discard drafts» brings it back to this. */
const pendingSent = new Map();

/** Marks a page as committed and waiting for its deploy, holding `text`, its draft as it went. */
function markPending(id, text) {
  pendingPublished.add(id);
  pendingSent.set(id, text);
}

/** Takes the mark off a page a publish deleted. */
function dropPending(id) {
  pendingPublished.delete(id);
  pendingSent.delete(id);
}

/** Whether a page waiting for its deploy was edited since it went: the open page by its store, another by its stored draft. */
function pendingChanged(id) {
  const sent = pendingSent.get(id);
  if (sent === undefined) return false;
  const open = id === pageId && store;
  if (sent === '') return open ? store.hasDraft() : localStorage.getItem(`urd-draft-${id}`) !== null;
  const now = open ? JSON.stringify(store.data) : localStorage.getItem(`urd-draft-${id}`);
  return now !== null && now !== sent;
}

/** The draft a page waiting for its deploy held as it went, or null where it went blank or is not waiting. */
function pendingSentText(id) {
  return pendingSent.get(id) || null;
}

/**
 * The page files and site.json a publish committed, held until the deploy serves them; a page opened before then is drawn from the committed file.
 */
const held = createHeld();

/** The open page's entry in the site's draft; none while the draft is still being read. */
const pageEntry = () => siteState.siteDraft?.pages.find((p) => p.id === pageId);

/**
 * The selected block as a reactive copy for the Properties panel, synced from the draft, which is not reactive.
 */
let selectedBlock = $state(null);

function readBlock(sectionId, blockId) {
  const section = store?.data.sections.find((s) => s.id === sectionId);
  const block = section?.blocks.find((b) => b.id === blockId);
  return { section, block };
}

function syncSelectedBlock() {
  if (!selectedBlock) return;
  const { section, block } = readBlock(selectedBlock.sectionId, selectedBlock.blockId);
  if (!block) {
    selectedBlock = null;
    return;
  }
  selectedBlock = blockView(section, block);
}

/** A block of the draft as its settings read it, with what it has of its own for the phone told apart from what it shares with the desktop. */
function blockView(section, block) {
  return {
    sectionId: section.id,
    blockId: block.id,
    type: block.type,
    decor: Boolean(block.decor),
    hideMobile: Boolean(block.hideMobile),
    hideDesktop: Boolean(block.hideDesktop),
    // The block's exception in the phone order (phone-order.js), or null where it follows the section's rule.
    phonePlace: typeof block.phonePlace?.before === 'string' ? { before: block.phonePlace.before } : typeof block.phonePlace?.after === 'string' ? { after: block.phonePlace.after } : null,
    // The cells the block stands in on the phone (migrate.js phoneCells), or null across the full row.
    phoneCells: phoneCells(block.frames?.mobile),
    phoneHeight: phoneHeight(block.frames?.mobile),
    // Whether the block's type can have words of the phone's own, and whether it has some (ADR-0033).
    phoneWordsAble: Boolean(PHONE_WORDS[block.type]),
    phoneWords: Object.keys(phoneWordsOf(block.type, block.phoneProps)).length > 0,
    // A text's own words on the phone, or null where it has the desktop's.
    phoneHtml: typeof block.phoneProps?.html === 'string' ? block.phoneProps.html : null,
    // The words the phone has of its own, by their prop.
    phoneProps: phoneWordsOf(block.type, block.phoneProps),
    entranceMobile: block.entranceMobile !== false,
    anchor: typeof block.anchor === 'string' ? block.anchor : '',
    fit: block.fit === 'shrink' || block.fit === 'both' ? block.fit : undefined,
    fitMin: typeof block.fitMin === 'number' ? block.fitMin : undefined,
    size: typeof block.size === 'number' ? block.size : undefined,
    sizeMin: typeof block.sizeMin === 'number' ? block.sizeMin : undefined,
    sizeMax: typeof block.sizeMax === 'number' ? block.sizeMax : undefined,
    // The block's own size on the phone, or undefined where the phone follows `size` (ADR-0019 decision 1).
    phoneSize: typeof block.phoneSize === 'number' ? block.phoneSize : undefined,
    height: block.height ? copyJSON(block.height) : null,
    props: copyJSON(block.props),
    frame: { ...block.frames.desktop },
    // The phone placement: the row the block is pinned to, or null while it flows in the reading order (ADR-0019).
    mobileRow: Number.isFinite(block.frames.mobile?.row) ? block.frames.mobile.row : null,
    animation: block.animation ? copyJSON(block.animation) : null,
    hover: block.hover === false ? false : block.hover ? copyJSON(block.hover) : null,
    // The pointer effect the section gives the block while it has none of its own; '' for none, and a decor block takes none.
    blocksHoverType: !block.decor && section?.blocksHover?.type ? section.blocksHover.type : '',
    sticky: block.sticky ? copyJSON(block.sticky) : null,
    // Whether the section's blocks come in one after another, which a block that shows at once is left out of.
    oneByOne: section?.animation?.type === 'stagger',
  };
}

function onSelectBlock(msg) {
  // A click in the preview (block or canvas) closes the block menu.
  // onBlockMenu calls this BEFORE opening the menu, so reopening works.
  blockMenu = null;
  selectionSettings.selected(msg.blockId);
  if (!msg.blockId) {
    selectedBlock = null;
    return;
  }
  selectedBlock = { sectionId: msg.sectionId, blockId: msg.blockId };
  // The block's section becomes the palette target, and the section's mirrors follow it for the Phone panel.
  if (msg.sectionId && msg.sectionId !== activeSectionId) {
    activeSectionId = msg.sectionId;
    syncSectionMirrors(store?.data.sections.find((s) => s.id === msg.sectionId));
  }
  syncSelectedBlock();
}

/** The set of a multi-selection as the canvas last told of it: its section, and its blocks' ids, none with one block selected or none. */
let toldSet = $state.raw({ sectionId: null, blockIds: [] });

/** The canvas tells which blocks its set holds. */
function onSelectSet(msg) {
  toldSet = { sectionId: msg.sectionId ?? null, blockIds: Array.isArray(msg.blockIds) ? msg.blockIds : [] };
}

/** The set with its section and blocks as the draft holds them now, read again after every change and every undo; null where fewer than two are there. */
const selectedSet = $derived.by(() => {
  void historyState.edits;
  void historyState.restores;
  if (toldSet.blockIds.length < 2) return null;
  const section = store?.data.sections.find((s) => s.id === toldSet.sectionId);
  // The desktop draws no block that shows on phones only.
  const blocks = section?.blocks.filter((b) => toldSet.blockIds.includes(b.id) && (previewState.viewMode === 'mobile' || !b.hideDesktop)) ?? [];
  return blocks.length > 1 ? { section, blocks } : null;
});

/** A press on the stage around the canvas clears the selection and closes the floating menu; with the Phone panel open, its section stays at work. */
function clearSelection() {
  blockMenu = null;
  selectedBlock = null;
  const kept = shellState.activePanel === 'phone' ? activeSectionId : null;
  activeSectionId = kept;
  syncSectionMirrors(kept ? store?.data.sections.find((s) => s.id === kept) : null);
  previewState.bridge?.sendDeselect();
  if (kept) previewState.bridge?.sendActiveSection(kept);
}

/** The phone's own words written into a block (ADR-0033), one undo step a burst or a `field` of the settings; words like the desktop's are not its own. */
function writePhoneWords(section, block, words, { caret = null, field = '' } = {}) {
  historyState.pushHistory(`edit:phone-words-${block.id}${field && `:${field}`}`, { caret });
  const own = phoneWordsChange(block.type, block.props, block.phoneProps, words);
  if (own) block.phoneProps = own;
  else {
    delete block.phoneProps;
    clearReviewWithoutOverrides(section);
  }
  store.save();
  historyState.updateDirty();
  if (selectedBlock?.blockId === block.id) syncSelectedBlock();
}

/** Whether words typed in the selected block's settings are the phone's own (lib/own-words.js). */
const wordsOwn = (name) => typedForPhone(selectedBlock, name, { viewMode: previewState.viewMode, phoneLayout: layoutState.phoneLayout });

/** A prop of the selected block that holds words, as the view shows it. */
const wordsIn = (name) => wordsShown(selectedBlock, name, previewState.viewMode);

/** Such a prop typed in the settings, written where the view has its words. */
function setWords(name, value) {
  if (!wordsOwn(name)) {
    setBlockProp(name, value);
    return;
  }
  const { section, block } = readBlock(selectedBlock.sectionId, selectedBlock.blockId);
  writePhoneWords(section, block, { [name]: value }, { field: name });
  previewState.bridge?.sendSection(pageId, section);
}

/** What stands by such a field's name where what is typed in it is for phones only. */
const wordsNote = (name) => (wordsOwn(name) ? ta('phone.only') : '');

/** A block back to the desktop's words on the phone (ADR-0033): its words of the phone's own taken away, one undo step. */
function resetPhoneWords(sectionId, blockId) {
  const section = store?.data.sections.find((s) => s.id === sectionId);
  const block = section?.blocks.find((b) => b.id === blockId);
  if (!block?.phoneProps) return;
  historyState.pushHistory(`edit:phone-words-reset-${blockId}`);
  delete block.phoneProps;
  clearReviewWithoutOverrides(section);
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
  if (selectedBlock?.blockId === blockId) syncSelectedBlock();
}

/** The floating menu from a block's or section's bar: its place on screen and a small panel's size in its own px; null while closed, `section: true` for a section. */
let blockMenu = $state(null);

/** The room for the floating menu, from the preview frame's left edge, measured again as the window resizes. */
function measureMenuRoom() {
  measureRoom(previewState.frameWrapEl?.getBoundingClientRect().left ?? 0);
}

/** The designs open to choose from, or null: { of, blockId?, place?, opener? }, `of` one of those designChoice reads (menu/design-choice.js). */
let designPicker = $state.raw(null);

/** The block whose menu the element menu's search belongs to; another block, or the floating menu closing, empties it. */
let searchBlockId = null;

/** 1, 2 or 3 pressed on a selected block in the preview: the area in its full settings, which open where they stand. */
function onMenuArea(msg) {
  if (!selectedBlock || !MENU_AREAS.includes(msg.area)) return;
  askFor({ area: msg.area });
}

/** The block the floating menu was opened at, in the iframe's own coordinates, so «back beside the block» can place the menu again. */
let menuAnchor = null;

/** The small panels opened so far, each one's number telling the floating menu a new panel is to be measured and placed (fitSmallMenu). */
let menuOpens = 0;
/** The last small panel's measured size, the best guess at the next one's until it is measured. */
let smallMenuSize = null;

/** Whether a press opens what stands open now: the same tool's menu or small panel, for the same block, or for the same section. */
function opensAgain(only, section, id) {
  if (!blockMenu || Boolean(blockMenu.section) !== section || (blockMenu.only ?? null) !== only) return false;
  return section ? activeSectionId === id : selectedBlock?.blockId === id;
}

/** The full settings as they stand drawn: in the card, the column, the panel's place or the sheet. */
const fullMenu = () => [...document.querySelectorAll('[data-selection-settings]')].find((el) => el.checkVisibility()) ?? null;

/**
 * What a bar tool asks for in the full menu: its group opened and in view, its card kept, its area chosen, or its part opened, given the focus by `focus`.
 */
async function revealInMenu(only, { focus = false } = {}) {
  const [kind, id] = only.split(':');
  // A part of the block opens in the tabs' place, its capability kept as a card's is.
  if (kind === 'fold' && partsOf(selectedBlock).some((part) => part.id === id)) {
    if (capability(id)) keepCapability(selectedBlock.blockId, id);
    openPart(selectedBlock.blockId, id, { focus });
    await tick();
    return;
  }
  showTabs();
  const root = fullMenu();
  // What a search leaves out is drawn again before it is asked for.
  menu.query = '';
  if (kind === 'area' || kind === 'loose') {
    chooseArea(id, root);
    return;
  }
  if (kind === 'fold') {
    folds.set('menu', id, true);
    // A capability's card opens too where the cards fold.
    if (capability(id)) folds.set('cap-folded', id, false);
    if (capability(id) && selectedBlock) keepCapability(selectedBlock.blockId, id);
  }
  await tick();
  const target = root?.querySelector(kind === 'look' ? `[data-pin="${id}"]` : `[data-fold="${id}"]`);
  // A fold drawn closed is opened where it stands, which closes the others of its area.
  if (target instanceof HTMLDetailsElement && !target.open) target.open = true;
  const area = target?.closest('[data-area]')?.dataset.area;
  if (area && menu.tab !== area) {
    menu.tab = area;
    await tick();
  }
  if (!target) return;
  target.scrollIntoView({ block: 'nearest' });
  if (target.matches('.fold')) lightFold(target);
  else lightRow(target);
}

/** The block whose Design or Content stands drawn with parts or a list in it, the area, and what of them is open: a press on the page opens another. */
const partsShown = $derived.by(() => {
  const drawn = selectionSettings.settingsStanding || (blockMenu && !blockMenu.only && !blockMenu.section);
  if (!drawn || selectedSet || phoneOpen(selectedBlock) || menu.query.trim()) return '[]';
  const has = menu.tab === 'style' ? partsOf(selectedBlock).length : menu.tab === 'content' && entriesOf(selectedBlock).length;
  return has ? JSON.stringify([selectedBlock.blockId, menu.tab, partOpen(selectedBlock)?.id ?? null]) : '[]';
});

/** Tells the page whose parts a press on it opens, and the one open, whose entry it marks (urd-parts-open). */
function sendPartsOpen() {
  const [blockId = null, area = null, part = null] = JSON.parse(partsShown);
  previewState.bridge?.sendPartsOpen({ blockId, area, part });
}

/** A part or an entry pressed on the page: its settings take the area's place, and the focus stays on the page. */
function onOpenPart({ blockId, part }) {
  if (selectedBlock?.blockId !== blockId) return;
  if (isEntry(part)) {
    if (entriesOf(selectedBlock).some((one) => one.id === part)) openEntry(selectedBlock, part);
  } else if (partsOf(selectedBlock).some((one) => one.id === part)) openPart(blockId, part);
}

/** An entry of the selected block's list opened from a bar tool's small window, in the full settings where they stand. */
const openEntrySettings = (id, { fresh = false } = {}) => askFor({ entry: id, fresh });

/** The caret put in an entry's text on the page, or in a field of the block's words by its name, a sheet over the page closed for it. */
async function writeOnPage(id) {
  const { blockId } = selectedBlock;
  if (layoutState.touchLayout) {
    touchState.closeSheet();
    await tick();
  }
  previewState.bridge?.sendWriteIn(blockId, id);
}

function onBlockMenu(msg) {
  const only = onlyOf(msg.only);
  // A tool pressed while the block's full menu stands open opens its group in that menu, not a small window in its place.
  if (only && blockMenu && !blockMenu.only && !blockMenu.section && selectedBlock?.blockId === msg.blockId) {
    revealInMenu(only);
    return;
  }
  // A second press on the tool that opened the menu, for the same block, closes it, as the bar's buttons toggle; a request for one group always opens.
  const again = typeof msg.group !== 'string' && opensAgain(only, false, msg.blockId);
  onSelectBlock(msg);
  if (again || !selectedBlock) return;
  // A request for one group (the product cards' «Choose the catalogue») opens it in the Content area.
  if (typeof msg.group === 'string' && /^[a-z-]+$/.test(msg.group)) {
    folds.set('menu', msg.group, true);
    menu.query = '';
    chooseArea('content');
  }
  menuAnchor = msg.rect;
  // A tool of the bar asks for one group: in the settings where they stand drawn, else alone in a small window beside the block.
  if (only?.startsWith('fold:')) folds.set('menu', only.slice(5), true);
  if (only && groupsInSettings()) openSettingsAt(only);
  else if (only) blockMenu = { ...menuPlaceFor(msg.rect, true), only, title: toolTitle(msg), icon: toolIcon(msg), opened: ++menuOpens };
  else openFull(msg.rect, msg.blockId);
}

/** Closes the card with the settings, or the small window, the focus back on the page. */
function closeBlockMenu() {
  blockMenu = null;
  previewState.iframeEl?.focus({ preventScroll: true });
}

/** A small panel's title: the tool's name as the bar sends it, or the motion's and the placement's own. */
function toolTitle(msg) {
  if (typeof msg.title === 'string' && msg.title.trim()) return msg.title.trim().slice(0, 60);
  return msg.only === 'placement' ? ta('props.tabPlacement') : ta('group.motion');
}

/** A small panel's drawing: the name of one of the bar's own drawings (BAR_ICONS in bar-tools.js), as the bar sends it, or the motion's and the placement's own. */
function toolIcon(msg) {
  if (typeof msg.icon === 'string' && Object.hasOwn(BAR_ICONS, msg.icon)) return msg.icon;
  return msg.only === 'placement' ? 'arrange' : msg.only === 'motion' ? 'motion' : null;
}

/** What a small panel keeps when it is moved or put back beside its block. */
const smallOf = (open) => (open?.only ? { only: open.only, title: open.title, icon: open.icon, w: open.w, h: open.h, opened: open.opened } : {});

/** The small window's way to the full settings, its group open and in view. */
async function openFullMenu() {
  if (!blockMenu?.only || !menuAnchor) return;
  const { only } = blockMenu;
  standSettings(menuAnchor);
  await tick();
  showWanted(null);
  revealInMenu(only, { focus: !layoutState.touchLayout });
}

/** The setting or the area asked for while its card is on its way from the canvas, with whose it is and until when it holds. */
let settingAsked = null;

/**
 * Opens one setting of what is selected in its full settings, where they stand, lit and with the focus.
 * @param {{ words: string, fold?: string, section?: boolean }} want The setting's words, the group it stands in, and whether it is the section's
 */
const openSetting = (want) => askFor(want);

/** The settings of what is selected, a block's or else a section's, opened where they stand; `held` leaves the focus to who gives it back. */
const openSelection = ({ held = false } = {}) => askFor({ section: !selectedBlock, held });

/** Opens the full settings for what is asked for in them; the card waits for the canvas to say where what it stands beside is. */
async function askFor(want) {
  const section = want.section === true;
  const id = section ? activeSectionId : selectedBlock?.blockId;
  if (!id) return;
  const cardStands = blockMenu && !blockMenu.only && Boolean(blockMenu.section) === section;
  if (!cardStands && selectionSettings.settingsPlace === 'card' && want.held) {
    menuAnchor = onPage()?.getBoundingClientRect() ?? null;
    standSettings(menuAnchor, true);
    followPage();
    return;
  }
  if (!cardStands && selectionSettings.settingsPlace === 'card') {
    settingAsked = { ...want, id, until: performance.now() + 2000 };
    if (section) previewState.bridge?.sendSectionSettings(id);
    else previewState.bridge?.sendBlockSettings(id);
    return;
  }
  if (!cardStands) {
    blockMenu = null;
    selectionSettings.openSettings();
    await tick();
  }
  showWanted(want);
}

/** The card keeps its place beside what it is of while the column it came from slides away and the page grows, until both have stood still. */
async function followPage() {
  const opened = menu.place;
  let still = 0;
  for (let frames = 0; frames < 60 && still < 8; frames++) {
    await new Promise((done) => requestAnimationFrame(done));
    if (!blockMenu || blockMenu.only || menu.place !== opened) return;
    menuAnchor = onPage()?.getBoundingClientRect() ?? menuAnchor;
    const { left, top } = menuPlaceFor(menuAnchor);
    still = left === blockMenu.left && top === blockMenu.top ? still + 1 : 0;
    if (!still) blockMenu = { ...blockMenu, left, top };
  }
}

/** What was asked for, in the settings that now stand open; with nothing named, their search, the open part or the first button takes the focus. */
function showWanted(want) {
  if (want?.held) return;
  if (want?.entry) openEntry(selectedBlock, want.entry, { focus: true, fresh: want.fresh });
  else if (want?.words || want?.pin) showSetting(want);
  else if (want?.area) {
    menu.query = '';
    chooseArea(want.area, fullMenu());
  }
  else if (!layoutState.touchLayout) {
    const root = fullMenu();
    const part = root?.querySelector('.part');
    (root?.querySelector('.menu-search input') ?? (part && controlOf(part)) ?? root?.querySelector('.settings-groups button:not(:disabled)'))?.focus({ preventScroll: true });
  }
}

/** What `find` gives once it has stood drawn through a frame, as a menu just opened lays itself out anew before it stands; the last found, where none has settled. */
async function settled(find) {
  let before = null;
  for (let frames = 0; frames < 30; frames++) {
    await new Promise((done) => requestAnimationFrame(done));
    const now = find();
    if (now && now === before && now.checkVisibility({ visibilityProperty: true })) return now;
    before = now;
  }
  return before;
}

/** Brings a setting of the open full menu into view: its group opened, its row shown, lit and given the focus. */
async function showSetting({ words, fold = '', pin = '' }) {
  menu.query = '';
  showTabs();
  // A setting a part folds away behind «+ N more» is drawn before it is looked for.
  if (partsOf(selectedBlock).some((part) => part.id === fold)) folds.set('extra', fold, true);
  if (fold) await revealInMenu(`fold:${fold}`);
  let row = null;
  const target = await settled(() => {
    const root = fullMenu();
    const found = root ? settingIn(root, { words, fold, pin }) : { row: null, group: null };
    const { group } = found;
    row = found.row;
    if (group?.localName === 'details' && !group.open) group.open = true;
    // A setting its group keeps in «Add a setting» is brought out, and one in another area has its tab chosen.
    row?.closest('[data-extra-hidden]')?.dispatchEvent(new CustomEvent('row-asked', { bubbles: true }));
    const area = (row ?? group)?.closest('[data-area]')?.dataset.area;
    if (MENU_AREAS.includes(area)) menu.tab = area;
    return row ?? group;
  });
  if (!target) return;
  target.scrollIntoView({ block: row ? 'center' : 'start' });
  const head = target.closest('details:not(.bare)')?.querySelector(':scope > summary');
  focusSetting(target, { touch: layoutState.touchLayout, head, first: row ? row.querySelector('[data-look][aria-pressed="true"]') : head });
  if (row || !target.matches('.fold')) lightRow(target);
  else lightFold(target);
}

/** The full settings stand: where they have a place of their own, else in the card beside what `rect` says; `held` leaves the focus as it is. */
function standSettings(rect, held = false) {
  const section = !selectedBlock;
  if (selectionSettings.openSettings()) blockMenu = null;
  else blockMenu = { ...menuPlaceFor(rect), ...(section ? { section: true } : {}), held };
}

/** The gear's press: the full settings stand, with what was asked for in them, else the focus. */
async function openFull(rect, id) {
  const asked = settingAsked?.id === id && performance.now() < settingAsked.until ? settingAsked : null;
  settingAsked = null;
  standSettings(rect, asked?.held);
  await tick();
  showWanted(asked);
}

/** Whether a tool of the bar opens its group in the full settings: in the sheet, which opens for it, and elsewhere where they stand drawn. */
const groupsInSettings = () => selectionSettings.settingsPlace === 'sheet' || selectionSettings.settingsStanding;

/** The full settings at the group a tool of the bar asks for. */
async function openSettingsAt(only) {
  blockMenu = null;
  selectionSettings.openSettings();
  await tick();
  revealInMenu(only);
}

/** The gear on a section's bar, or «Settings» in its right-click menu: the section chosen, no block selected, and its settings where they stand. */
function onSectionMenu(msg) {
  // A section has no design, so a small panel of one is never drawn for it.
  const asked = msg.only === 'motion' ? 'fold:sec-motion' : onlyOf(msg.only);
  const only = asked?.startsWith('look:') ? null : asked;
  // A tool pressed while the section's full menu stands open opens its group there, as a block's does.
  if (only && blockMenu?.section && !blockMenu.only && activeSectionId === msg.sectionId) {
    revealInMenu(only);
    return;
  }
  // A second press on the tool that opened the section's menu closes it.
  const again = opensAgain(only, true, msg.sectionId);
  onSelectBlock({});
  if (!store?.data.sections.some((s) => s.id === msg.sectionId)) return;
  onSelectSection({ sectionId: msg.sectionId });
  if (again) return;
  menuAnchor = msg.rect;
  if (only?.startsWith('fold:')) folds.set('menu', only.slice(5), true);
  if (only && groupsInSettings()) openSettingsAt(only);
  else if (only) blockMenu = { ...menuPlaceFor(msg.rect, true), section: true, only, title: toolTitle(msg), icon: toolIcon(msg), opened: ++menuOpens };
  else openFull(msg.rect, msg.sectionId);
}

/** Opens the selected block's designs, those for phones, or its pop-up's, from the control pressed (`opener`); asked for again, they close. */
function openDesigns(of, opener = null) {
  const blockId = selectedBlock?.blockId ?? null;
  designPicker = blockId === null || (designPicker?.of === of && designPicker.blockId === blockId) ? null : { of, blockId, opener };
}

/** The phone design on a block's bar in the phone view: its settings at the phone's, where they stand, with the designs open beside them. */
async function onBlockDesign(msg) {
  onSelectBlock(msg);
  if (!selectedBlock) return;
  const id = selectedBlock.blockId;
  await askFor({ held: true });
  menu.partFor = null;
  menu.query = '';
  menu.phoneFor = id;
  await tick();
  const row = document.querySelector('.emenu-phone .phone-design');
  row?.scrollIntoView({ block: 'nearest' });
  row?.querySelector('[aria-haspopup]')?.focus({ preventScroll: true });
  if (selectedBlock?.blockId === id) designPicker = { of: 'phone', blockId: id };
}

/** The menu's box on screen as the stylesheet sizes it (app.css .block-menu), zoomed with the chrome: the width for its form, the height its ceiling. */
function menuSize(small = false) {
  measureMenuRoom();
  const z = chromeZoom();
  // A small panel is as tall as what it holds: its measured height, once one has been measured, else the full menu's.
  return {
    w: Math.min(z * (small ? (smallMenuSize?.w ?? MENU_SMALL_W) : MENU_CARD_W), window.innerWidth - 16),
    h: small && smallMenuSize ? smallMenuSize.h * z : Math.min(window.innerHeight * 0.72, 620 * z),
  };
}

/**
 * A small panel by its measured size, placed beside its block when it opens unless the menu was dragged; its height keeps it inside the window.
 */
function fitSmallMenu(size, first) {
  if (!blockMenu?.only) return;
  smallMenuSize = size;
  const placed = first && !menu.place && menuAnchor ? menuPlaceFor(menuAnchor, true) : null;
  const next = { left: placed?.left ?? blockMenu.left, top: placed?.top ?? blockMenu.top, w: size.w, h: size.h };
  if (next.left !== blockMenu.left || next.top !== blockMenu.top || next.w !== blockMenu.w || next.h !== blockMenu.h) blockMenu = { ...blockMenu, ...next };
}

/** The selected block on the page, or the section with no block selected. */
const onPage = () => previewState.iframeEl?.contentDocument?.querySelector(selectedBlock
  ? `.urd-block[data-block-id="${CSS.escape(selectedBlock.blockId)}"]` : `.urd-section[data-section-id="${CSS.escape(activeSectionId ?? '')}"]`);

/** The box of what is selected, on screen, or null. */
function selectionOnScreen() {
  const box = onPage()?.getBoundingClientRect();
  const frame = previewState.iframeEl?.getBoundingClientRect();
  if (!box || !frame) return null;
  const s = previewState.scale;
  return { left: frame.left + s * box.left, top: frame.top + s * box.top, right: frame.left + s * box.right, bottom: frame.top + s * box.bottom };
}

/** The box of the bar of what is selected, in the iframe's own coordinates; null where the page draws none. */
function barOnPage() {
  const box = onPage()?.querySelector(':scope > :is(.urd-edit-toolbar, .urd-section-toolbar)')?.getBoundingClientRect();
  return box?.width && box.height ? box : null;
}

/** A block's box and its bar's as one. */
const withBar = (rect, bar) => ({ left: Math.min(rect.left, bar.left), top: Math.min(rect.top, bar.top), right: Math.max(rect.right, bar.right), bottom: Math.max(rect.bottom, bar.bottom) });

/**
 * Where the floating menu stands for a block: where the owner dragged it this session, else beside the block; `rect` is in the iframe's own coordinates.
 */
function menuPlaceFor(rect, small = false) {
  const view = { w: window.innerWidth, h: window.innerHeight };
  const stage = previewState.frameWrapEl?.getBoundingClientRect();
  // The room a menu beside its block stands in: the window, short of a column docked at the stage's right edge.
  const room = stage ? { w: Math.min(view.w, stage.right), h: view.h } : view;
  const ir = previewState.iframeEl?.getBoundingClientRect();
  const s = previewState.scale;
  const inWindow = (box) => ({ left: ir.left + s * box.left, top: ir.top + s * box.top, right: ir.left + s * box.right, bottom: ir.top + s * box.bottom });
  const bar = rect && ir ? barOnPage() : null;
  const own = rect && ir ? inWindow(bar && selectedBlock ? withBar(rect, bar) : rect) : null;
  // In the phone view the menu stands beside the phone, level with what it belongs to, on the side away from the bars beside the phone.
  const phone = previewState.viewMode === 'mobile' && own;
  const block = phone ? { ...own, left: ir.left, right: ir.right } : own;
  // What the menu keeps clear of: in the phone view, the whole phone in sight.
  const cover = phone && stage ? { left: ir.left, right: ir.right, top: Math.max(ir.top, stage.top), bottom: Math.min(ir.bottom, stage.bottom) } : block;
  const bars = [canvasBarState.placed, canvasBarState.sectionPlaced, canvasBarState.navPlaced].filter((b) => phone && b && b.w > 0 && b.h > 0);
  const size = menuSize(small);
  if (menu.place) return clampPlace(menu.place, size, view, menu.min);
  if (!block) return { left: menu.min, top: 8 };
  // A section is as wide as the page, so what it opens stands by its bar.
  if (bar && !selectedBlock && !phone) return placeByBar(inWindow(bar), size, room, menu.min);
  const beside = { min: menu.min, first: bars[0]?.side === 'right' ? 'left' : 'right', cover };
  let place = placeBesideBlock(block, size, room, beside);
  // What it belongs to is never covered where the window has room over the column docked beside the page.
  if (coversBlock(place, size, cover)) place = placeBesideBlock(block, size, view, beside);
  // Beside the phone on the bars' side, it stands under the bars it would meet.
  for (const bar of bars) {
    if (place.left < bar.left + bar.w && bar.left < place.left + size.w && place.top < bar.top + bar.h && bar.top < place.top + size.h) {
      place = { ...place, ...clampPlace({ left: place.left, top: bar.top + bar.h + 6 }, size, room, menu.min) };
    }
  }
  return { left: place.left, top: place.top };
}

/** The menu dragged by its head: the place is kept for the session and the menu stands there for every block, its measured box kept inside the window. */
function moveBlockMenu(place, size = menuSize(Boolean(blockMenu?.only))) {
  const next = clampPlace(place, size, { w: window.innerWidth, h: window.innerHeight }, menu.min);
  menu.place = next;
  blockMenu = { ...next, ...(blockMenu?.section ? { section: true } : {}), ...smallOf(blockMenu) };
}

/** «Back beside the block»: the remembered place is dropped, and the menu stands beside the block it was opened at. */
function menuBackToBlock() {
  menu.place = null;
  if (menuAnchor) blockMenu = { ...menuPlaceFor(menuAnchor, Boolean(blockMenu?.only)), ...(blockMenu?.section ? { section: true } : {}), ...smallOf(blockMenu) };
}

/** Shared flow for block changes from the Properties panel. */
function mutateBlock(key, fn) {
  const { section, block } = readBlock(selectedBlock?.sectionId, selectedBlock?.blockId);
  if (!block) return;
  // key null = the caller has already pushed history (multiple steps in ONE undo step).
  if (key) historyState.pushHistory(key);
  const before = pinnedKey(section);
  fn(block, section);
  markPinnedMoved(section, before);
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
  syncSelectedBlock();
  fitBlockSoon(section.id, block);
}

/** A block's change by its section and its id rather than the selection: the image editor writes the block it was opened on, whichever is selected meanwhile. */
function mutateBlockAt(sectionId, blockId, key, fn) {
  const { section, block } = readBlock(sectionId, blockId);
  if (!block) return false;
  if (key) historyState.pushHistory(key);
  const before = pinnedKey(section);
  fn(block, section);
  markPinnedMoved(section, before);
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
  syncSelectedBlock();
  fitBlockSoon(section.id, block);
  return true;
}

function setBlockProp(name, value) {
  // The key holds the property's name: two fields make two undo steps, a burst in one field one.
  mutateBlock(`edit:${selectedBlock.blockId}:${name}`, (b) => { b.props[name] = value; });
}

/** Multiple props in ONE undo step (the field contract's place field writes three). */
function setBlockProps(name, patch) {
  mutateBlock(`edit:${selectedBlock.blockId}:${name}`, (b) => { Object.assign(b.props, patch); });
}

/** A group's reset: the patch that brings its defaults back in one undo step where a setting differs, else null; an absent setting is its default. */
function groupReset(id, defaults) {
  const p = selectedBlock.props;
  const changed = Object.entries(defaults).some(([k, d]) => p[k] !== undefined && JSON.stringify(p[k]) !== JSON.stringify(d));
  return changed ? () => setBlockProps(id, { ...defaults }) : null;
}

/** How many of a group's settings hold their own value, for its closed value. */
function groupChanged(defaults) {
  const p = selectedBlock.props;
  return Object.entries(defaults).filter(([k, d]) => p[k] !== undefined && JSON.stringify(p[k]) !== JSON.stringify(d)).length;
}

const onOff = () => [['on', ta('common.on')], ['off', ta('common.off')]];

/** A band's reach (ribbon-model.js): the content surface by default, the window, or the block's own box. */
const RIBBON_REACH = () => [['canvas', ta('opt.ribbonWidth.content')], ['page', ta('opt.ribbonWidth.page')], ['content', ta('opt.ribbonWidth.own')]];

const ribbonReach = (w) => (w === 'canvas' || w === 'page' ? w : 'content');

const RIBBON_MOTIONS = () => [['roll', ta('opt.ribbonMotion.roll')], ['sway', ta('opt.ribbonMotion.sway')],
  ['step', ta('opt.ribbonMotion.step')], ['none', ta('opt.ribbonMotion.none')]];

/** The image editor on the selected block's picture: an image block's, a video's cover or a quote's portrait. */
function openImageEditor() {
  if (!selectedBlock) return;
  const kind = selectedBlock.type === 'video' ? 'cover' : selectedBlock.type === 'quote' ? 'portrait' : 'image';
  // An image block's picture and a video's cover open through the preview, as a press on them does, measured as drawn and in the view they are drawn in.
  if (kind !== 'portrait' && previewState.bridge) previewState.bridge.sendAskPicture(selectedBlock.sectionId, selectedBlock.blockId, kind);
  else pictureEditorState.openPicture({ kind, sectionId: selectedBlock.sectionId, blockId: selectedBlock.blockId });
  blockMenu = null;
}

/** A level or a style for every line of the block's text (lib/whole-text.js), in the desktop's words and the phone's own alike (ADR-0033); null takes the site's. */
function setWholeText(style, props = {}) {
  mutateBlock(`edit:${selectedBlock.blockId}:whole-${Object.keys(style).join('-')}`, (b) => {
    b.props.html = wholeHtml(b.props.html ?? '', style);
    if (typeof b.phoneProps?.html === 'string') b.phoneProps = { ...b.phoneProps, html: wholeHtml(b.phoneProps.html, style) };
    Object.assign(b.props, props);
  });
}

/** The fit of a block whose height follows its content (ADR-0025): after an edit the preview is asked for the height its content needs, desktop frame only. */
const fitTimers = new Map();

/** The latest fit asked for per block; an answer to an earlier one is dropped. */
const fitSeq = new Map();

let fitCount = 0;

function fitBlockSoon(sectionId, block) {
  phoneFitSoon(sectionId, block);
  if (previewState.viewMode !== 'desktop' || !followsContent(block)) return;
  clearTimeout(fitTimers.get(block.id));
  const seq = ++fitCount;
  fitSeq.set(block.id, seq);
  fitTimers.set(block.id, setTimeout(() => previewState.bridge?.sendFitBlock(sectionId, block.id, seq), 60));
}

/* The phone height of a block that fetches its content, measured after an edit in a hidden preview and stored as `mobileHeight` within the edit's step. */
const phoneSeq = new Map();

let phoneFit = null;

let phonePlugins = '';

function phoneFitSoon(sectionId, block) {
  if (!FETCHES_CONTENT.has(block.type) || !followsContent(block)) return;
  phoneFit ??= createPhoneFit({
    title: () => ta('canvas.phoneMeasure'),
    prepare: (post, first) => {
      // The plugins only when they changed: the preview loads them anew.
      const enabled = $state.snapshot(pluginsState.pluginsView)?.enabled ?? [];
      const key = JSON.stringify(enabled);
      if (first || key !== phonePlugins) post({ type: 'urd-plugins', enabled });
      phonePlugins = key;
      post({ type: 'urd-site', site: $state.snapshot(siteState.siteDraft) });
      post({ type: 'urd-collections', collections: $state.snapshot(collectionsState.collectionsView) ?? {} });
    },
    onHeight: applyPhoneHeight,
  });
  const seq = ++fitCount;
  phoneSeq.set(block.id, seq);
  phoneFit.request(pageId, $state.snapshot(store.data), sectionId, block.id, seq);
}

/** The blocks whose missing phone height has been answered this session, by page, so a block that measures no height is not asked again at every switch. */
const missingAsked = new Set();

/**
 * Asks once per session for the phone height of each block on the open page that fetches its content and has none stored, as the canvas's cover lifts.
 */
function fitMissingPhoneHeights() {
  for (const section of store?.data.sections ?? []) {
    for (const block of section.blocks ?? []) {
      const key = `${pageId}/${block.id}`;
      if (!FETCHES_CONTENT.has(block.type) || Number(block.mobileHeight) > 0 || missingAsked.has(key)) continue;
      phoneFitSoon(section.id, block);
    }
  }
}

function applyPhoneHeight(forPage, blockId, h, seq) {
  if (forPage !== pageId || seq !== phoneSeq.get(blockId)) return;
  missingAsked.add(`${forPage}/${blockId}`);
  const block = store.data.sections.flatMap((s) => s.blocks).find((b) => b.id === blockId);
  const next = Math.round(h);
  if (!block || !(next > 0) || block.mobileHeight === next) return;
  block.mobileHeight = next;
  store.save();
  historyState.updateDirty();
}

/** Forgets the fits still waiting, on the desktop and the phone: their answers would measure a draft that is gone. */
function dropFits() {
  for (const timer of fitTimers.values()) clearTimeout(timer);
  fitTimers.clear();
  fitSeq.clear();
  phoneSeq.clear();
  phoneFit?.cancel();
  // An undo can take a measured height away again: the next canvas asks for it anew.
  missingAsked.clear();
}

/** A design with a view of its own writes that view too, so an engine without the design still draws the right data. */
function setCalendarDesign(id) {
  const def = calDesign(id);
  // A «Coming up» design starts with three events in the card and three under «Later», unless the counts are already set.
  const counts = def.view === 'next'
    ? { nextCount: selectedBlock.props.nextCount ?? 3, laterCount: selectedBlock.props.laterCount ?? 3 }
    : {};
  // The plain design shows the five plain views: a week, day or year left by a design goes back to the list.
  const plainView = def.id === 'plain' && !['list', 'cards', 'month', 'agenda', 'next'].includes(calView(selectedBlock.props)) ? { view: 'list' } : {};
  const next = { design: def.id === 'plain' ? undefined : def.id, ...(def.view ? { view: def.view } : {}), ...plainView };
  // A calendar that keeps the count it started with takes the new design's own (Index cards start with four).
  const limit = (selectedBlock.props.limit ?? 6) === calLimitStart(selectedBlock.props) ? { limit: calLimitStart({ ...selectedBlock.props, ...next }) } : {};
  // setBlockProps fits the frame to the new design.
  setBlockProps('design', { ...next, ...counts, ...limit });
}

/** The phone design the selected calendar draws on a phone (calPhoneView), or null for what its own design draws there; the legacy switch is cleared. */
function setCalendarPhoneView(id) {
  setBlockProps('phoneView', { phoneView: id ?? undefined, phoneDesign: undefined });
}

/** The card design the selected calendar's card wears (calCardDesign): stored only when it is not the design's own default. */
function setCalendarCard(id) {
  const fallback = calCardDesign({ ...selectedBlock.props, card: undefined });
  setBlockProp('card', id === fallback ? undefined : id);
}

function setBlockFit(mode) {
  mutateBlock(`edit:${selectedBlock.blockId}:fit`, (b) => {
    if (mode === 'shrink' || mode === 'both') {
      b.fit = mode;
      b.fitMin ??= 0.6;
    } else {
      delete b.fit;
      delete b.fitMin;
    }
  });
}

function setBlockFitMin(value) {
  mutateBlock(`edit:${selectedBlock.blockId}:fitMin`, (b) => { b.fitMin = value; });
}

/* The block's size (ADR-0025): the whole block drawn smaller or larger within the owner's bounds, the frame following it; full size is stored as nothing. */
/* One slider gesture is reckoned from where it began, so a slide up and back returns the frame and the blocks below to where they were. */
let sizeGesture = null;

function sizeStart(b, section) {
  return {
    blockId: b.id,
    size: blockSize(b),
    frame: { ...b.frames.desktop },
    ys: new Map(section.blocks.filter((x) => x.frames?.desktop).map((x) => [x.id, x.frames.desktop.y])),
  };
}

/* Stores a size and scales the frame to it from where a gesture began. */
function applySize(b, section, g, value) {
  if (value === 1) {
    delete b.size;
    // The bounds of the base text stay while the phone has a size of its own, which they bound too.
    if (!sizedOnPhone(b)) {
      delete b.sizeMin;
      delete b.sizeMax;
    }
  } else {
    b.size = value;
  }
  // Back to where the gesture began, then scaled from there.
  for (const x of section.blocks) {
    if (x.id !== b.id && x.frames?.desktop && g.ys.has(x.id)) x.frames.desktop = { ...x.frames.desktop, y: g.ys.get(x.id) };
  }
  b.frames.desktop = { ...g.frame };
  const ratio = blockSize(b) / g.size;
  if (ratio === 1) return;
  const frame = { ...g.frame, w: Math.min(Math.round(g.frame.w * ratio * 100) / 100, Math.round((100 - g.frame.x) * 100) / 100) };
  if (!followsContent(b)) {
    frame.h = Math.max(1, Math.round(g.frame.h * ratio));
    for (const [id, y] of fitMoves(section.blocks, b.id, frame.h)) {
      const other = section.blocks.find((x) => x.id === id);
      if (other?.frames?.desktop) other.frames.desktop = { ...other.frames.desktop, y };
    }
  }
  b.frames.desktop = frame;
}

function setBlockSize(value) {
  mutateBlock(`edit:${selectedBlock.blockId}:size`, (b, section) => {
    if (sizeGesture?.blockId !== b.id) sizeGesture = sizeStart(b, section);
    const before = blockSize(b);
    const { min, max } = sizeRange(b);
    applySize(b, section, sizeGesture, Math.round(Math.min(max, Math.max(min, value)) * 100) / 100);
    if (blockSize(b) !== before) markSizeBehind(section, b);
  });
}

/* The block's own size on the phone (ADR-0019), in the steps and range of «Size»; undefined gives the phone the desktop's size, and the stored frame stays. */
function setBlockPhoneSize(value) {
  mutateBlock(`edit:${selectedBlock.blockId}:phoneSize`, (b, section) => {
    if (value === undefined) {
      delete b.phoneSize;
      clearReviewWithoutOverrides(section);
      return;
    }
    const { min, max } = sizeRange(b);
    const step = SIZE.step * 100;
    b.phoneSize = Math.round(Math.min(max, Math.max(min, Math.round((value * 100) / step) * step / 100)) * 100) / 100;
  });
}

/* A bound on the base text, an empty field removing it; a bound past the size takes the size with it, and the frame follows, the size first stored as drawn. */
function setBlockSizeBound(name, value) {
  sizeGesture = null;
  mutateBlock(`edit:${selectedBlock.blockId}:${name}`, (b, section) => {
    const g = sizeStart(b, section);
    if (g.size !== 1) b.size = g.size;
    const n = Math.round(Number(value));
    if (Number.isFinite(n) && n > 0) b[name] = Math.min(SIZE_TEXT.max, Math.max(SIZE_TEXT.min, n));
    else delete b[name];
    const size = blockSize(b);
    if (size !== g.size) {
      applySize(b, section, g, size);
      markSizeBehind(section, b);
    }
  });
}

/* «Own height» for a block whose height follows its content (ADR-0025) is `height: { mode: 'own' }`; back to the content removes the field. */
function setBlockHeightMode(mode) {
  mutateBlock(`edit:${selectedBlock.blockId}:height`, (b) => {
    if (mode === 'own') b.height = { mode: 'own' };
    else delete b.height;
  });
}

function setBlockHeightAlign(align) {
  mutateBlock(`edit:${selectedBlock.blockId}:heightAlign`, (b) => {
    b.height = { mode: 'own' };
    if (align !== 'top') b.height.align = align;
  });
}

/** Whether stretch is offered: the block types that fill their box, and the calendar in its list and card views. */
function canStretch() {
  const b = selectedBlock;
  if (STRETCHES.has(b.type)) return true;
  if (b.type !== 'calendar') return false;
  return ['list', 'cards'].includes(calView(b.props));
}

function setBlockFrame(field, value) {
  if (!Number.isFinite(value)) return;
  mutateBlock(`edit:frame-${selectedBlock.blockId}:${field}`, (b) => {
    b.frames.desktop = { ...b.frames.desktop, [field]: value };
  });
}

/** The px width the selected block's section, or a given one, has at the design width, as renderSection reckons it; 0 where nothing has a design size. */
function designWidth(sectionId = selectedBlock?.sectionId) {
  const section = store.data.sections.find((s) => s.id === sectionId);
  const sec = section?.size?.maxWidth;
  const site = typeof siteState.layoutWidth === 'number' ? siteState.layoutWidth : 0;
  if (sec === 'full') return 0;
  if (sec) return /^\d+(\.\d+)?px$/.test(sec) ? Math.min(parseFloat(sec), site || Infinity) : 0;
  return site;
}

/* A shape's size in px at the design width, its frame's width stored in percent; a line takes the width alone, a shape's height its own ratio. */
function shapePx(pct) {
  return Math.round((pct / 100) * designWidth());
}

function setShapeSizePx(px, keepRatio) {
  const dw = designWidth();
  if (!Number.isFinite(px) || px < 4 || !(dw > 0)) return;
  const { x, w, h } = selectedBlock.frame;
  const nw = Math.max(0.5, Math.min(Math.round((px / dw) * 200) / 2, Math.round((100 - x) * 2) / 2));
  const nh = keepRatio ? Math.max(1, Math.round(h * (nw / w))) : h;
  if (!Number.isFinite(nw) || !Number.isFinite(nh)) return;
  mutateBlock(`edit:frame-${selectedBlock.blockId}:size`, (b) => {
    b.frames.desktop = { ...b.frames.desktop, w: nw, h: nh };
  });
}

/** The card style (boxStyle): a null in the patch removes its field, and an empty style is removed. */
function setBoxStyle(patch) {
  mutateBlock(`edit:${selectedBlock.blockId}:boxStyle`, (b) => {
    const next = { ...(b.props.boxStyle ?? {}), ...patch };
    for (const k of Object.keys(next)) {
      if (next[k] == null) delete next[k];
    }
    if (Object.keys(next).length) b.props.boxStyle = next;
    else delete b.props.boxStyle;
  });
}

function setBlockDecor(on) {
  mutateBlock('decor', (b) => { b.decor = on; });
}

/** The block's name for links, refused unless it follows the rule and is free on the page; it bypasses mutateBlock, so it never raises the phone review. */
function setBlockAnchor(name) {
  const { section, block } = readBlock(selectedBlock?.sectionId, selectedBlock?.blockId);
  if (!block || (name && anchorError(name, takenAnchors(store.data, block.id)))) return;
  historyState.pushHistory(`anchor:${block.id}`);
  if (name) block.anchor = name;
  else delete block.anchor;
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
  syncSelectedBlock();
}

/** The section's name for links, refused unless it follows the rule and is free on the page; an empty name removes it, and the section's id still takes links. */
function setSectionAnchor(name) {
  if (name && anchorError(name, takenAnchors(store.data, activeSectionId))) return;
  mutateSection(`anchor:${activeSectionId}`, (s) => {
    if (name) s.anchor = name;
    else delete s.anchor;
  });
}

/** The ids the page's spots already use, except the one being named (`own`, a section or block id). */
function anchorsTaken(own) {
  return takenAnchors(store?.data, own);
}

/** Hiding on phones is a phone choice, not a desktop change: it bypasses mutateBlock, so it never raises the review flag (ADR-0019). */
function setBlockHideMobile(on) {
  const { section, block } = readBlock(selectedBlock?.sectionId, selectedBlock?.blockId);
  if (!block) return;
  historyState.pushHistory('hide-mobile');
  block.hideMobile = on;
  // Hidden on phones and shown on phones only cannot both hold.
  if (on) delete block.hideDesktop;
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
  syncSelectedBlock();
}

/** Shown on phones only (`hideDesktop`): a phone choice, so it bypasses mutateBlock and the review flag as hiding on phones does; it lifts a hiding on phones. */
function setBlockHideDesktop(on) {
  const { section, block } = readBlock(selectedBlock?.sectionId, selectedBlock?.blockId);
  if (!block) return;
  historyState.pushHistory('hide-desktop');
  if (on) {
    block.hideDesktop = true;
    delete block.hideMobile;
  } else delete block.hideDesktop;
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
  syncSelectedBlock();
}

/** Whether the block's entrance plays on phones (`entranceMobile`, stored only as false): a phone choice, outside the review flag. */
function setBlockEntranceMobile(on) {
  const { section, block } = readBlock(selectedBlock?.sectionId, selectedBlock?.blockId);
  if (!block) return;
  historyState.pushHistory(`edit:entrance-mobile-${block.id}`);
  if (on) delete block.entranceMobile; else block.entranceMobile = false;
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
  syncSelectedBlock();
}

/** Pinning on the phone too (`sticky.phone`), outside the review flag, written on every block of the selected block's pinning group. */
function setStickyPhone(on) {
  const { section, block } = readBlock(selectedBlock?.sectionId, selectedBlock?.blockId);
  if (!block?.sticky) return;
  historyState.pushHistory(`edit:sticky-phone-${block.id}`);
  const group = block.sticky.group;
  for (const other of group ? section.blocks.filter((b) => b.sticky?.group === group) : [block]) {
    if (on) other.sticky = { ...other.sticky, phone: true };
    else delete other.sticky.phone;
  }
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
  syncSelectedBlock();
}

/** The section last clicked in the preview: the palette adds new blocks here, and the grid menu can give it its own grid. */
let activeSectionId = $state(null);

/** The block under the mouse on the canvas (urd-hover-block), or null: the Phone panel lights its row. */
let hoveredBlockId = $state(null);

function onHoverBlock(msg) {
  hoveredBlockId = typeof msg.blockId === 'string' ? msg.blockId : null;
}

/** The sections' heights as the preview last drew them on the desktop, by section id (space-measure.js). */
let sectionsDrawn = $state.raw({});

function onSectionDrawn({ sectionId, drawn }) {
  sectionsDrawn = { ...sectionsDrawn, [sectionId]: drawn };
}

/** Mirror of the active section's grid override (null = inherits) */
let sectionGrid = $state(null);

/** Mirror of the active section's minimum height (for the Properties panel) */
let sectionMinHeight = $state('');

/** Mirror of the active section's background layers and animation */
let sectionBg = $state([]);

let sectionAnim = $state(null);

let sectionHover = $state(null);

/** Mirror of the pointer effect the active section gives every element in it (`blocksHover`) */
let sectionBlocksHover = $state(null);

/** Mirror of the active section's role set (section theme), '' = Default */
let sectionTheme = $state('');

/** The section's shape dividers, { top?, bottom? } (a copy for the panel, like the mirrors above). */
let sectionDivider = $state({});

/** Mirror of the active section's name for links ('' = none) */
let sectionAnchor = $state('');

/** Mirror of the active section's own content width (`size.maxWidth`, '' = the site's) */
let sectionMaxWidth = $state('');

/** Mirror of the active section's own space between its blocks on the phone (`size.mobileGap` in px, null = the site's) */
let sectionMobileGap = $state(null);

/** Mirror of the active section's own room above its first block and below its last on the phone, in px, null for the standard */
let sectionPhoneRoom = $state({ top: null, bottom: null });

/** Mirror of the active section's rule for its order on the phone (`phoneOrder`, phone-order.js) */
let sectionPhoneOrder = $state('top');

/** Mirror of whether the active section's order on the phone follows the desktop: true unless the section holds its own list (`phoneList`) */
let sectionPhoneFollows = $state(true);

/** Mirror of the active section's forced readable text on each screen (ADR-0034): on unless the section turns it off */
let sectionReadable = $state({ phone: true, desktop: true });

function syncSectionMirrors(section) {
  sectionGrid = section?.grid ? { ...section.grid } : null;
  sectionMinHeight = section?.size?.minHeight ?? '';
  sectionMaxWidth = section?.size?.maxWidth ?? '';
  sectionMobileGap = Number.isFinite(section?.size?.mobileGap) ? section.size.mobileGap : null;
  sectionPhoneOrder = phoneOrderOf(section);
  sectionPhoneRoom = { top: Number.isFinite(section?.size?.mobilePadTop) ? section.size.mobilePadTop : null, bottom: Number.isFinite(section?.size?.mobilePadBottom) ? section.size.mobilePadBottom : null };
  sectionPhoneFollows = !Array.isArray(section?.phoneList);
  sectionReadable = { phone: forcesReadable(section, 'mobile'), desktop: forcesReadable(section, 'desktop') };
  sectionBg = copyJSON(section?.background?.layers ?? []);
  sectionAnim = section?.animation ? copyJSON(section.animation) : null;
  sectionHover = section?.hover ? copyJSON(section.hover) : null;
  sectionBlocksHover = section?.blocksHover ? copyJSON(section.blocksHover) : null;
  sectionTheme = section?.theme ?? '';
  sectionDivider = section?.divider ? copyJSON(section.divider) : {};
  sectionAnchor = section?.anchor ?? '';
}

/* The selected section's box in the preview, from which an image layer's «Cover» and «Show all» scales are reckoned. */
let secBox = $state(null);            // { w, h } for the selected section

function measureSecBox() {
  try {
    const doc = previewState.iframeEl?.contentDocument;
    const el = doc?.querySelector(`.urd-section[data-section-id="${activeSectionId}"]`);
    const r = el?.getBoundingClientRect();
    secBox = r && r.width ? { w: r.width, h: r.height } : null;
  } catch { secBox = null; }
}

function onSelectSection(msg) {
  activeSectionId = msg.sectionId;
  syncSectionMirrors(store?.data.sections.find((s) => s.id === msg.sectionId));
}

/** Shared flow for section changes from the Properties panel. */
function mutateSection(key, fn) {
  const section = store.data.sections.find((s) => s.id === activeSectionId);
  if (!section) return;
  historyState.pushHistory(key);
  fn(section);
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
  syncSectionMirrors(section);
  if (selectedBlock?.sectionId === section.id) syncSelectedBlock();
}

/** The video block's own film (source 'file'). */
function setBlockVideoFile(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (file) mediaState.readVideoFile(file, 'status.videoFileFormat', (dataUrl) => setBlockProp('src', dataUrl));
}

/** The video block's poster: the still shown before the film plays. */
async function setBlockVideoPoster(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    const img = await mediaState.compressOrTrim(file, 'cover');
    setBlockProp('poster', img.dataUrl);
  } catch (err) {
    shellState.setStatus(mediaState.imageErrorText(err), 'error');
  }
}

const sectionBgCtx = $derived({ mutate: mutateSection, keyPrefix: 'bg', keyId: activeSectionId });

function animObj(type) {
  return { type, version: coreAnimations[type].version, props: coreAnimations[type].defaults() };
}

/** An entrance and a pointer effect are fields of their own; normalizeAnim moves an effect stored in `animation` to `hover`. */
const isEntrance = (anim) => Boolean(anim && coreAnimations[anim.type]?.entrance);

const ENTRANCE_OPTIONS = $derived([['', ta('common.none')],
  ...Object.entries(coreAnimations).filter(([, def]) => def.entrance).map(([id, def]) => [id, def.labelKey ? ta(def.labelKey) : def.label])]);

// The block's list leaves out the group animations, which act on a section alone.
const BLOCK_ENTRANCE_OPTIONS = $derived(ENTRANCE_OPTIONS.filter(([id]) => !coreAnimations[id]?.group));

const HOVER_OPTIONS = $derived([['', ta('common.none')],
  ...Object.entries(coreAnimations).filter(([, def]) => !def.entrance).map(([id, def]) => [id, def.labelKey ? ta(def.labelKey) : def.label])]);

function normalizeAnim(target) {
  if (target.animation && !isEntrance(target.animation)) {
    target.hover ??= target.animation;
    target.animation = null;
  }
}

function setBlockAnimation(type) {
  mutateBlock(`edit:anim-${selectedBlock.blockId}`, (b) => {
    normalizeAnim(b);
    b.animation = type ? animObj(type) : null;
  });
  // Play the animation once as a demo (after the rerender; postMessage is ordered).
  if (selectedBlock) previewState.bridge?.sendDemoAnim(selectedBlock.sectionId, selectedBlock.blockId);
}

/** The block's pointer effect: a type, 'none' for no effect at all where its section gives one (`hover: false`), or null for none of its own. */
function setBlockHover(type) {
  mutateBlock(`edit:hover-${selectedBlock.blockId}`, (b) => {
    normalizeAnim(b);
    b.hover = type === 'none' ? false : type ? animObj(type) : null;
  });
}

/** The «On pointer» choices for a block: while its section gives every element an effect, the first follows the section and «None» declines it. */
function blockHoverOptions(block) {
  if (!block?.blocksHoverType) return HOVER_OPTIONS;
  const effect = HOVER_OPTIONS.find(([id]) => id === block.blocksHoverType)?.[1] ?? block.blocksHoverType;
  return [['', ta('opt.blockHover.section', { effect })], ['none', ta('common.none')], ...HOVER_OPTIONS.filter(([id]) => id)];
}

function setBlockAnimProp(name, value) {
  if (!Number.isFinite(value)) return;
  mutateBlock(`edit:anim-${selectedBlock.blockId}:${name}`, (b) => {
    if (b.animation) b.animation.props[name] = value;
  });
  if (selectedBlock) previewState.bridge?.sendDemoAnim(selectedBlock.sectionId, selectedBlock.blockId);
}

/** Height from the Properties panel: px number or CSS value (40vh, 50%); nothing typed gives the height back to the blocks. */
function setSectionHeight(raw) {
  const section = store.data.sections.find((s) => s.id === activeSectionId);
  if (!section) return;
  const value = raw.trim();
  const minHeight = /^\d+$/.test(value) ? `${value}px` : value;
  if (minHeight === (section.size?.minHeight ?? '')) return;
  historyState.pushHistory('section-size');
  const { minHeight: before, ...size } = section.size ?? {};
  section.size = minHeight ? { ...size, minHeight } : size;
  sectionMinHeight = minHeight;
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
}

/** The section's own content width (ADR-0018): `full`, a px length, or undefined for the site's; a slider's drag is one undo step. */
function setSectionWidth(value) {
  mutateSection(`edit:section-width:${activeSectionId}`, (s) => {
    const size = { ...(s.size ?? {}) };
    if (value) size.maxWidth = value; else delete size.maxWidth;
    s.size = size;
  });
}

/** The space between the section's blocks on the phone (`size.mobileGap`, ADR-0019): px, or null for the site's. A slider's drag is one undo step. */
function setSectionMobileGap(value) {
  mutateSection(`edit:section-mobile-gap:${activeSectionId}`, (s) => {
    const size = { ...(s.size ?? {}) };
    if (Number.isFinite(value)) size.mobileGap = value; else delete size.mobileGap;
    s.size = size;
  });
}

/**
 * The room above a section's first block or below its last on the phone, in px, null taking it away; `own` makes it a step of its own, as a seam's grip does.
 * @param {'top'|'bottom'} side
 * @param {number|null} value
 * @param {{sectionId?: string|null, own?: boolean}} [opts]
 */
function setSectionPhoneRoom(side, value, { sectionId = activeSectionId, own = false } = {}) {
  const section = store?.data.sections.find((s) => s.id === sectionId);
  if (!section || (side !== 'top' && side !== 'bottom')) return;
  historyState.pushHistory(own ? 'section-phone-room' : `edit:section-phone-room-${side}:${sectionId}`);
  writePhoneRoom(section, side, value);
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
}

/**
 * Writes a section's room on the phone into the draft, in the undo step at work: the standard, or none given, takes the field away.
 * @param {object} section
 * @param {'top'|'bottom'} side
 * @param {number|null} value
 */
function writePhoneRoom(section, side, value) {
  const key = side === 'top' ? 'mobilePadTop' : 'mobilePadBottom';
  const size = { ...(section.size ?? {}) };
  const px = Number.isFinite(value) ? Math.max(0, Math.round(value)) : null;
  if (px === null || px === MOBILE_ROOM) delete size[key]; else size[key] = px;
  section.size = size;
  if (section.id === activeSectionId) syncSectionMirrors(section);
}

/**
 * The section's «Force readable text» on one screen (ADR-0034): on, the standard, takes the field away, and off is stored as false.
 * @param {'phone'|'desktop'} screen
 * @param {boolean} on
 */
function setSectionReadable(screen, on) {
  const key = screen === 'phone' ? 'readablePhone' : 'readableDesktop';
  mutateSection(`section-readable-${screen}:${activeSectionId}`, (s) => {
    const size = { ...(s.size ?? {}) };
    if (on) delete size[key]; else size[key] = false;
    s.size = size;
  });
}

/** The section's rule for its order on the phone (`phoneOrder`): Top first, the standard, takes the field away. A phone change, outside the review flag. */
function setSectionPhoneOrder(rule) {
  mutateSection(`edit:phone-order:${activeSectionId}`, (s) => {
    if (rule === 'left' || rule === 'right') s.phoneOrder = rule; else delete s.phoneOrder;
  });
}

/** «Follow the desktop» on the phone: off holds the order as it reads now as the section's list (`phoneList`); on, the list goes. */
function setSectionPhoneFollows(on) {
  mutateSection('phone-follows', (s) => {
    if (on) delete s.phoneList;
    else s.phoneList = stackOrder(s.blocks, phoneSetupOf(s)).filter(flowing).map((b) => b.id);
  });
}

/**
 * A change to a section's phone order, cells, heights, rooms and layers, written as one undo step under `key`; only ids the section holds are written.
 * @param {string} sectionId
 * @param {{places?: Record<string, object|null>, stacks?: string[][], list?: string[], loose?: string[], cells?: Record<string, {col: number, cols: number}|null>, heights?: Record<string, number|null>, spaces?: Record<string, number|null>, layers?: Record<string, number>}} change
 * @param {string} [key] The history key: a burst of keys joins under one
 * @returns {boolean} Whether the section took the change
 */
function changeSectionPhone(sectionId, change, key = 'phone-order', about = []) {
  const section = store?.data.sections.find((s) => s.id === sectionId);
  if (!section || !change || typeof change !== 'object') return false;
  const ids = new Set(section.blocks.map((b) => b.id));
  historyState.pushHistory(key, { about });
  for (const [id, place] of Object.entries(change.places ?? {})) {
    const block = section.blocks.find((b) => b.id === id);
    if (!block) continue;
    const side = typeof place?.before === 'string' ? 'before' : typeof place?.after === 'string' ? 'after' : null;
    if (side && place[side] !== id && ids.has(place[side])) block.phonePlace = { [side]: place[side] };
    else delete block.phonePlace;
  }
  if (Array.isArray(change.stacks)) {
    const stacks = change.stacks.map((stack) => (Array.isArray(stack) ? [...new Set(stack)].filter((id) => ids.has(id)) : [])).filter((stack) => stack.length > 1);
    if (stacks.length) section.phoneStacks = stacks; else delete section.phoneStacks;
  }
  if (Array.isArray(change.list)) section.phoneList = [...new Set(change.list)].filter((id) => ids.has(id));
  // The blocks taken out of the rule's columns (a drag out of a column, «Ungroup»).
  if (Array.isArray(change.loose)) {
    const loose = [...new Set(change.loose)].filter((id) => ids.has(id));
    if (loose.length) section.phoneLoose = loose; else delete section.phoneLoose;
  }
  // A preset's cells: each flowing block's columns in place of a hand-set width and left edge; null for the full row.
  for (const [id, cells] of Object.entries(change.cells ?? {})) {
    const block = section.blocks.find((b) => b.id === id);
    if (!block || Number.isFinite(block.frames.mobile?.row)) continue;
    const place = { ...(block.frames.mobile ?? {}) };
    delete place.col;
    delete place.cols;
    if (Number.isInteger(cells?.col) && Number.isInteger(cells?.cols) && cells.cols < 8 && cells.col >= 1 && cells.col + cells.cols - 1 <= 8) {
      delete place.x;
      delete place.w;
      Object.assign(place, { col: cells.col, cols: cells.cols });
    }
    block.frames.mobile = Object.keys(place).length ? place : null;
  }
  // A block's own height on the phone (its handles in the phone view), or null to take it away; a block pinned to rows keeps its rows.
  for (const [id, height] of Object.entries(change.heights ?? {})) {
    const block = section.blocks.find((b) => b.id === id);
    if (!block || Number.isFinite(block.frames.mobile?.row)) continue;
    const place = { ...(block.frames.mobile ?? {}) };
    delete place.height;
    if (Number.isFinite(height) && height > 0) place.height = Math.round(height);
    block.frames.mobile = Object.keys(place).length ? place : null;
  }
  // A flowing block's own room above it on the phone (a drag over its own place), or null to take it away; a block pinned to rows keeps its rows.
  for (const [id, space] of Object.entries(change.spaces ?? {})) {
    const block = section.blocks.find((b) => b.id === id);
    if (!block || Number.isFinite(block.frames.mobile?.row)) continue;
    const place = { ...(block.frames.mobile ?? {}) };
    delete place.space;
    if (Number.isFinite(space) && Math.round(space) !== 0) place.space = Math.round(space);
    block.frames.mobile = Object.keys(place).length ? place : null;
  }
  // A pinned block's own layer on the phone (layer-order.js phoneLayerChanges); a flowing block takes none.
  for (const [id, z] of Object.entries(change.layers ?? {})) {
    const block = section.blocks.find((b) => b.id === id);
    if (!block || !Number.isFinite(block.frames.mobile?.row) || !Number.isInteger(z) || z < 1) continue;
    block.frames.mobile = { ...block.frames.mobile, z };
  }
  if (change.cells || change.heights) shellState.updateAttention();
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
  if (section.id === activeSectionId) syncSectionMirrors(section);
  if (selectedBlock?.sectionId === section.id) syncSelectedBlock();
  return true;
}

/**
 * The selected block's cells on the phone, or null for the full row, in place of a hand-set width and left edge; a block in a stack sets its whole stack.
 * @param {{col: number, cols: number}|null} cells
 */
function setBlockPhoneCells(cells) {
  const { section, block } = readBlock(selectedBlock?.sectionId, selectedBlock?.blockId);
  if (!block) return;
  const stack = phoneStackOf(section.blocks, phoneSetupOf(section), block.id);
  // A block placed on rows of its own keeps the width its handles gave it.
  const blocks = (stack ? section.blocks.filter((b) => stack.includes(b.id)) : [block]).filter((b) => !Number.isFinite(b.frames.mobile?.row));
  if (!blocks.length) return;
  historyState.pushHistory(`edit:phone-cells-${block.id}`);
  for (const one of blocks) {
    const place = { ...(one.frames.mobile ?? {}) };
    delete place.x;
    delete place.w;
    delete place.col;
    delete place.cols;
    if (cells && cells.cols < 8) Object.assign(place, { col: cells.col, cols: cells.cols });
    one.frames.mobile = Object.keys(place).length ? place : null;
  }
  store.save();
  historyState.updateDirty();
  shellState.updateAttention();
  previewState.bridge?.sendSection(pageId, section);
  syncSelectedBlock();
}

/**
 * The selected block's own height on the phone in px, or null to follow its words or its desktop height again; a block on rows of its own keeps them.
 * @param {number|null} height
 */
function setBlockPhoneHeight(height) {
  const { section, block } = readBlock(selectedBlock?.sectionId, selectedBlock?.blockId);
  if (!block || Number.isFinite(block.frames.mobile?.row)) return;
  historyState.pushHistory(`edit:phone-height-${block.id}`);
  const place = { ...(block.frames.mobile ?? {}) };
  delete place.height;
  if (Number.isFinite(height) && height > 0) place.height = Math.round(height);
  block.frames.mobile = Object.keys(place).length ? place : null;
  store.save();
  historyState.updateDirty();
  shellState.updateAttention();
  previewState.bridge?.sendSection(pageId, section);
  syncSelectedBlock();
}

/** The selected block's exception in the phone order (`phonePlace`): before or after another block, or null for the section's rule; outside the review flag. */
function setBlockPhonePlace(place) {
  const { section, block } = readBlock(selectedBlock?.sectionId, selectedBlock?.blockId);
  if (!block) return;
  historyState.pushHistory(`edit:phone-place-${block.id}`);
  if (typeof place?.before === 'string') block.phonePlace = { before: place.before };
  else if (typeof place?.after === 'string') block.phonePlace = { after: place.after };
  else delete block.phonePlace;
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
  syncSelectedBlock();
}

function targetSection() {
  return store.data.sections.find((s) => s.id === activeSectionId) ?? store.data.sections[0];
}

function toggleSectionGrid(on) {
  const section = store.data.sections.find((s) => s.id === activeSectionId);
  if (!section) return;
  historyState.pushHistory('grid:section');
  section.grid = on ? { ...siteState.siteStore.data.grid } : null;
  sectionGrid = section.grid ? { ...section.grid } : null;
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
  if (shellState.gridOn) previewState.bridge?.sendShowGrid(true);
}

function setSectionGrid(field, value) {
  const section = store.data.sections.find((s) => s.id === activeSectionId);
  if (!section?.grid) return;
  historyState.pushHistory('grid:section');
  section.grid = { ...section.grid, [field]: value };
  sectionGrid = { ...section.grid };
  store.save();
  historyState.updateDirty();
  previewState.bridge?.sendSection(pageId, section);
  if (shellState.gridOn) previewState.bridge?.sendShowGrid(true);
}

/** Runs while a page's data loads; urd-ready waits on this. */
let pageLoading = null;
/** Which opening of a page is the newest, and whether its content is still on its way to the store. */
let openings = 0;
let pageOpening = false;
/** The page being opened, by id. */
let goingTo = null;
/** Whether a page asked for has been waited for so long that the canvas is covered meanwhile, and how long that is, in ms. */
let pageAwaited = $state(false);
let awaitedTimer = null;
const AWAITED_AFTER = 250;

/** The page the admin is on its way to, or stands on. */
const goesTo = () => (pageOpening ? goingTo : pageId);

/** Empty page for newly created pages (must validate against the page schema). */
function blankPage(entry) {
  return {
    schemaVersion: PAGE_SCHEMA_VERSION,
    meta: { id: entry.id, title: entry.title },
    sections: [{
      id: makeId('sec'),
      version: 1,
      preset: 'blank',
      size: { minHeight: '40vh' },
      grid: null,
      background: { version: 1, layers: [{ type: 'color', version: 1, props: { value: 'bg' } }] },
      blocks: [],
    }],
  };
}

/** The page stands in the address, so a reload of the tab opens it again. */
function keepAddress() {
  try {
    const address = new URL(location.href);
    if (address.searchParams.get('page') === pageId) return;
    address.searchParams.set('page', pageId);
    history.replaceState(history.state, '', address);
  } catch { /* an address that cannot be written leaves the reload on the page the address names */ }
}

/** The wait before the pages are tried anew, in milliseconds, where none of them could be read. */
const OPEN_AGAIN = 5000;

/** The page the line says could not be read, by id, and what takes the line away. */
let unreadable = null;

const isPage = (id) => siteState.siteDraft.pages.some((p) => p.id === id);

/** Says that a page could not be read; `again`: the line has a button that opens it. */
function sayUnreadable(entry, again = false) {
  const action = again ? { label: ta('update.retry'), run: () => { if (isPage(entry.id)) selectPage(entry.id); } } : null;
  unreadable = { id: entry.id, leave: shellState.setStatus(ta('status.pageUnreadable', { page: entry.title || entry.id }), 'error', action, { about: 'pageUnreadable', stays: again }) };
}

/** Whether the store holds this page. */
const inStore = (id) => Boolean(store) && id === (storePage ?? pageId);

/** The page that stays open where another cannot be read; false where there is none. */
const staysOpen = () => Boolean(store) && isPage(storePage);

/**
 * Opens a page: the one before it stays open until the file is read, and where that fails. With none before it, the first page that can be read opens.
 * @param {string} id
 * @param {{keepHistory?: boolean, tried?: string[]}} [options] tried: the pages that could not be read on the way to this one
 */
async function selectPage(id, { keepHistory = false, tried = [] } = {}) {
  // What is changed is written before another page is read, and again as the page is left.
  flushDrafts();
  const leave = () => {
    flushDrafts();
    // The step last made on the page left is named by it; an undo's steps have their names.
    if (!keepHistory) historyState.nameTop();
    pageId = id;
    keepAddress();
  };
  const own = ++openings;
  pageOpening = true;
  goingTo = id;
  /** The page asked for is not coming: the one before it stays. */
  const stay = () => {
    pageOpening = false;
    pageAwaited = false;
    historyState.updateDirty();
  };
  if (!staysOpen()) leave();
  clearTimeout(awaitedTimer);
  awaitedTimer = setTimeout(() => { if (own === openings && pageOpening) pageAwaited = true; }, AWAITED_AFTER);
  pageLoading = (async () => {
    const entry = siteState.siteDraft.pages.find((p) => p.id === id);
    // A page not yet on the server answers 404 or with HTML, so a blank page is the baseline, and a stored draft wins.
    const committed = held.has(entry.file);
    const wanted = () => own === openings;
    // A file is read again after a failure only where no page stays open meanwhile.
    let published = await readPageFile(entry, { wanted, again: !staysOpen() && tried.length < 2 });
    // A page was asked for meanwhile: the newest opening fills the store.
    if (!wanted()) return;
    // Deleted while it was read.
    if (!isPage(id)) {
      if (staysOpen()) stay();
      else await selectPage(siteState.siteDraft.pages[0].id, { keepHistory });
      return;
    }
    if (published === undefined) {
      // The line names the page that was asked for, whichever opens in its place.
      if (!tried.length) sayUnreadable(entry, true);
      if (staysOpen()) {
        stay();
        return;
      }
      const { pages } = siteState.siteDraft;
      const failed = [...tried, id];
      const next = [pages.find((p) => p.path === '/'), ...pages].find((p) => p && !failed.includes(p.id));
      if (!next) await new Promise((done) => setTimeout(done, OPEN_AGAIN));
      if (!wanted()) return;
      if (next) await selectPage(next.id, { keepHistory, tried: failed });
      else await selectPage(isPage(failed[0]) ? failed[0] : pages[0].id, { keepHistory });
      return;
    }
    if (pageId !== id) leave();
    if (published) {
      // The page is out on the server, so its wait for the deploy is done.
      pendingPublished.delete(id);
      pendingSent.delete(id);
    } else {
      published = blankPage(entry);
    }
    store = createDraftStore(`urd-draft-${id}`, () => published, shellState.draftSaveError);
    updaterState.pageOpens();
    // A draft of a later schemaVersion than the engine's can neither be edited nor published safely, so it is discarded for the published page.
    if ((store.data.schemaVersion ?? 1) > PAGE_SCHEMA_VERSION) {
      console.warn(`Urd: the draft for '${id}' has schemaVersion ${store.data.schemaVersion} (the engine has ${PAGE_SCHEMA_VERSION}) and is discarded`);
      store.replace(structuredClone(published));
    }
    store.replace(liftPageFile(store.data, siteState.siteStore.data));
    // Written at once, so the stored draft says whether the page as lifted differs from the published one.
    store.saveNow();
    updaterState.readNow(store.key, store.hasDraft(), committed);
    // The phone check's baseline, where this browser has none for the page or holds no change of it: the page as published (lib/phone-check.js).
    if (!phoneBases()[id] || !store.hasDraft()) phoneChecked(id, published.sections);
    storePage = id;
    pageOpening = false;
    pageAwaited = false;
    if (unreadable?.id === id) {
      unreadable.leave();
      unreadable = null;
    }
    // The undo history lasts across pages; without keepHistory only the coalesce key is cleared, so the next change gets a step of its own.
    if (!keepHistory) historyState.lastHistoryKey = null;
    activeSectionId = null;
    hoveredBlockId = null;
    sectionGrid = null;
    historyState.updateDirty();
    shellState.updateAttention();
  })();
  await pageLoading;
  // The iframe follows pageId, and the draft goes to it as the engine reports ready (urd-ready), never on the iframe's load.
}

/** A page's stored draft, or null without one that can be read. */
function storedDraft(id) {
  try {
    return JSON.parse(localStorage.getItem(`urd-draft-${id}`));
  } catch {
    return null;
  }
}

/** Another page's current data: draft, else published, else blank; rejects where its file could not be read. */
const readPageDraft = async (entry) => storedDraft(entry.id) ?? readPagePublished(entry);

/** Another page's current data as readPageDraft gives it, for what changes or copies it: null where it could not be read, which the status line says. */
async function readPageToUse(entry) {
  try {
    return await readPageDraft(entry);
  } catch {
    sayUnreadable(entry);
    return null;
  }
}

/** Takes away the stored draft of a page that is not open where it is the page as the site has it, so it does not wait to be published. */
async function settleDraft(id) {
  const entry = siteState.siteDraft.pages.find((p) => p.id === id);
  if (!entry) return;
  const read = await readPagePublished(entry).catch(() => null);
  // A publish that landed meanwhile holds the file as it went.
  const published = held.has(entry.file) ? held.get(entry.file) : read;
  // A change that waits to be written is part of the draft.
  flushDrafts();
  if (id === goesTo() || localStorage.getItem(`urd-draft-${id}`) !== JSON.stringify(published)) return;
  dropDraft(`urd-draft-${id}`);
  historyState.updateDirty();
}

/** A page's file as the site has it, or as a publish holds it, in the current format: null where there is none, undefined where it could not be read. */
async function readPageFile(entry, { wanted = undefined, again = true } = {}) {
  if (held.has(entry.file)) return held.get(entry.file);
  const file = await readSiteFileSurely(`/${entry.file}`, { wanted, ...(again ? {} : { waits: [] }) });
  try {
    return file ? liftPageFile(file, siteState.siteStore.data) : file;
  } catch {
    return undefined;
  }
}

/** Another page as the site has it, else blank; rejects where its file could not be read. */
async function readPagePublished(entry) {
  const file = await readPageFile(entry);
  if (file === undefined) throw new Error(`Urd: ${entry.file} could not be read`);
  return file ?? blankPage(entry);
}

/**
 * «Test the payment»: the checkout page in a new tab as the draft view (`?draft=1`); an empty basket gets the first published product with a price.
 */
function testPayment() {
  const entry = pageEntry();
  if (!entry) return;
  // The tab reads the stored drafts.
  flushDrafts();
  let filled = false;
  if (!readCart().length) {
    const published = collectionsState.publishedCollections;
    const product = collectionsState.collectionIds
      .filter((c) => published[c]?.kind === 'products')
      .flatMap((c) => published[c].entries ?? [])
      .find((item) => Number(item.price) > 0);
    if (product) {
      writeCart(cartAdd([], { key: itemKey(product.id), id: product.id, title: collectionsState.plainTitle(product.title), price: Number(product.price) || 0 }));
      filled = true;
    }
  }
  const address = new URL(entry.path, location.origin);
  address.searchParams.set('draft', '1');
  const tab = window.open(address.href, '_blank');
  if (!tab) {
    shellState.setStatus(ta('status.testPaymentBlocked'), 'error');
    return;
  }
  tab.opener = null;
  const drafts = [store, siteState.siteStore, ...Object.values(collectionsState.collectionStores)].some((s) => s?.hasDraft());
  if (drafts) shellState.setStatus(ta('status.testPaymentDraft'));
  else if (filled) shellState.setStatus(ta('status.testPaymentBasket'));
}

/** Set while openPageWith searches, so a second click waits for nothing and starts nothing. */
let pageSearch = false;

/**
 * The first page that holds a block of the type, and its section: the open page first, then the pages in the Pages panel's order.
 * @param {string} type
 * @returns {Promise<{ entry: object, section: object } | null>}
 */
async function pageWith(type) {
  const entries = siteState.siteDraft.pages ?? [];
  const here = entries.find((p) => p.id === pageId);
  for (const entry of [here, ...entries.filter((p) => p !== here)].filter(Boolean)) {
    const page = entry.id === pageId ? store?.data : await readPageDraft(entry).catch(() => null);
    const section = (page?.sections ?? []).find((s) => (s.blocks ?? []).some((b) => b.type === type));
    if (section) return { entry, section };
  }
  return null;
}

/**
 * Opens the page that holds a block of the type; the status line says when none does.
 * @param {string} type
 */
async function openPageWith(type) {
  if (pageSearch) return;
  pageSearch = true;
  try {
    await pageLoading;
    const found = await pageWith(type);
    if (!found) {
      shellState.setStatus(ta(type === 'checkout' ? 'status.noCheckoutPage' : 'status.noShopPage'));
      return;
    }
    blockMenu = null;
    selectedBlock = null;
    if (found.entry.id === pageId) previewState.bridge?.sendScrollSection(found.section.id);
    else await selectPage(found.entry.id);
  } finally {
    pageSearch = false;
  }
}

/** The page a basket leads to where none is chosen: the first shown page with a checkout, or null. */
const checkoutPage = () => pageWithCheckout(siteState.siteDraft.pages, (entry) => (entry.id === pageId ? store?.data : readPageDraft(entry)));

/**
 * Changes another page's draft (creates a draft from published as needed), `first` run just before; false where the page could not be read.
 */
async function patchPageDraft(entry, fn, first = undefined) {
  const read = await readPageToUse(entry);
  if (!read) return false;
  first?.();
  // The page was opened while it was read: the store is the page.
  if (inStore(entry.id)) {
    fn(store.data);
    store.save();
    historyState.updateDirty();
    if (entry.id === pageId) previewState.bridge?.sendPage(pageId, store.data);
    return true;
  }
  // A draft written while the page was read is the page.
  const page = storedDraft(entry.id) ?? read;
  fn(page);
  shellState.writeDraftKey(`urd-draft-${entry.id}`, JSON.stringify(page));
  historyState.updateDirty();
  return true;
}

/** + Add images to a selected gallery block: the whole batch in ONE undo step. */
async function addGalleryImages(event) {
  const files = [...(event.target.files ?? [])];
  event.target.value = '';
  if (!files.length) return;
  shellState.setStatus(ta('status.compressingImages'), 'busy');
  const { images, failed, unsafe } = await mediaState.compressMany(files, 'gallery');
  if (images.length) mutateBlock('gallery-add', (b) => { b.props.images.push(...images); });
  mediaState.reportUpload(images.length, failed, unsafe);
}

/** Moves a gallery picture from one place to another, as the list editor's drag and keys do. */
function moveGalleryImage(from, to) {
  mutateBlock('gallery-move', (b) => {
    const list = b.props.images;
    if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return;
    list.splice(to, 0, ...list.splice(from, 1));
  });
}

function removeGalleryImage(i) {
  mutateBlock('gallery-remove', (b) => { b.props.images.splice(i, 1); });
}

function setGalleryImageField(i, field, value) {
  mutateBlock(`edit:${selectedBlock.blockId}:img${i}-${field}`, (b) => { b.props.images[i][field] = value; });
}

/** A gallery picture's link (the link editor): its link fields written over, as an undo step of its own. */
function setGalleryImageLink(i, link) {
  mutateBlock(`link:${selectedBlock.blockId}:img${i}`, (b) => setLinkOn(b.props.images[i], link));
}

/** The selected block's link (the link editor): the link fields of its props written over, as an undo step of its own. */
function setBlockLink(link) {
  mutateBlock(`link:${selectedBlock.blockId}`, (b) => setLinkOn(b.props, link));
}

/** The size slider's gesture ends: the next slide starts from where the block then stands. */
function endSizeGesture() {
  sizeGesture = null;
}

/** The effects of this module, run once by the shell at its start. */
export function effects() {

  $effect(() => {
    if (!blockMenu) return;
    measureMenuRoom();
    window.addEventListener('resize', measureMenuRoom);
    return () => window.removeEventListener('resize', measureMenuRoom);
  });

  $effect(() => {
    // The designs of a block belong to the block they were opened for.
    if (designPicker?.blockId && selectedBlock?.blockId !== designPicker.blockId) designPicker = null;
  });

  $effect(() => {
    // A calendar to add at a place on the page belongs to that page.
    if (designPicker?.place && designPicker.place.pageId !== pageId) designPicker = null;
  });

  $effect(() => {
    // A block's menu, or a section's when no block is selected: another one empties the search and leaves the phone's settings and an open part.
    const id = selectedBlock?.blockId ?? (activeSectionId ? `section:${activeSectionId}` : null);
    if (id === searchBlockId) return;
    searchBlockId = id;
    // What several blocks do on phones stays open while another block joins them or one is let go.
    if (!(setPhoneOpen() && selectedSet)) menu.phoneFor = null;
    if (menu.partFor?.blockId !== selectedBlock?.blockId) menu.partFor = null;
    menu.query = '';
  });

  $effect(() => followEntry(selectedBlock));

  $effect(() => {
    void partsShown;
    untrack(sendPartsOpen);
  });

  // A card closed empties the search.
  $effect(() => {
    if (!blockMenu && selectionSettings.settingsPlace === 'card') menu.query = '';
  });

  // Measured again as the selected section changes, once the preview has drawn it, and as the preview iframe resizes.
  $effect(() => {
    activeSectionId; sectionBg;
    requestAnimationFrame(() => requestAnimationFrame(measureSecBox));
  });

  $effect(() => {
    const el = previewState.iframeEl;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measureSecBox());
    ro.observe(el);
    return () => ro.disconnect();
  });
}

/** What the other parts read and write through, and the effects the shell runs once. */
export const pageState = {
  /** The page's sections, for the parts that list them (the sticky «until» choice). */
  get sections() { return store?.data.sections ?? []; },
  get pageId() { return pageId; },
  set pageId(v) { pageId = v; },
  selectionOnScreen,
  handleApplyLayout,
  markPinnedBehind,
  pinnedKey,
  markPinnedMoved,
  markWordsBehind,
  clearReviewWithoutOverrides,
  phoneSeen,
  phoneUnchecked,
  phoneChecked,
  get store() { return store; },
  /** The page the store holds, another than pageId while the page is read. */
  get storePage() { return storePage; },
  set store(v) { store = v; },
  pendingPublished,
  markPending,
  dropPending,
  pendingChanged,
  pendingSentText,
  held,
  pageEntry,
  get selectedBlock() { return selectedBlock; },
  set selectedBlock(v) { selectedBlock = v; },
  readBlock,
  syncSelectedBlock,
  onSelectBlock,
  get selectedSet() { return selectedSet; },
  blockView,
  onSelectSet,
  clearSelection,
  resetPhoneWords,
  get blockMenu() { return blockMenu; },
  set blockMenu(v) { blockMenu = v; },
  closeBlockMenu,
  moveBlockMenu,
  menuBackToBlock,
  fitSmallMenu,
  openFullMenu,
  openSetting,
  openEntrySettings,
  writeOnPage,
  wordsIn,
  setWords,
  wordsNote,
  writePhoneWords,
  openSelection,
  openDesigns,
  onMenuArea,
  onOpenPart,
  sendPartsOpen,
  measureMenuRoom,
  get designPicker() { return designPicker; },
  set designPicker(v) { designPicker = v; },
  get searchBlockId() { return searchBlockId; },
  set searchBlockId(v) { searchBlockId = v; },
  onBlockMenu,
  onSectionMenu,
  onBlockDesign,
  mutateBlock,
  mutateBlockAt,
  readBlock,
  setBlockProp,
  setBlockProps,
  groupReset,
  groupChanged,
  onOff,
  RIBBON_REACH,
  ribbonReach,
  RIBBON_MOTIONS,
  openImageEditor,
  setWholeText,
  fitTimers,
  fitSeq,
  get fitCount() { return fitCount; },
  set fitCount(v) { fitCount = v; },
  fitBlockSoon,
  phoneSeq,
  get phoneFit() { return phoneFit; },
  set phoneFit(v) { phoneFit = v; },
  get phonePlugins() { return phonePlugins; },
  set phonePlugins(v) { phonePlugins = v; },
  phoneFitSoon,
  fitMissingPhoneHeights,
  applyPhoneHeight,
  dropFits,
  setCalendarDesign,
  setCalendarPhoneView,
  setCalendarCard,
  setBlockFit,
  setBlockFitMin,
  get sizeGesture() { return sizeGesture; },
  set sizeGesture(v) { sizeGesture = v; },
  setBlockSize,
  setBlockPhoneSize,
  setBlockSizeBound,
  setBlockHeightMode,
  setBlockHeightAlign,
  canStretch,
  setBlockFrame,
  designWidth,
  shapePx,
  setShapeSizePx,
  setBoxStyle,
  setBlockDecor,
  setBlockHideMobile,
  setBlockHideDesktop,
  setBlockEntranceMobile,
  setStickyPhone,
  setBlockPhonePlace,
  setBlockPhoneCells,
  setBlockPhoneHeight,
  setBlockAnchor,
  setSectionAnchor,
  anchorsTaken,
  get sectionAnchor() { return sectionAnchor; },
  get activeSectionId() { return activeSectionId; },
  get hoveredBlockId() { return hoveredBlockId; },
  get sectionsDrawn() { return sectionsDrawn; },
  onSectionDrawn,
  onHoverBlock,
  set activeSectionId(v) { activeSectionId = v; },
  get sectionGrid() { return sectionGrid; },
  set sectionGrid(v) { sectionGrid = v; },
  get sectionMinHeight() { return sectionMinHeight; },
  set sectionMinHeight(v) { sectionMinHeight = v; },
  get sectionMaxWidth() { return sectionMaxWidth; },
  set sectionMaxWidth(v) { sectionMaxWidth = v; },
  setSectionWidth,
  get sectionMobileGap() { return sectionMobileGap; },
  get sectionPhoneOrder() { return sectionPhoneOrder; },
  get sectionPhoneFollows() { return sectionPhoneFollows; },
  get sectionReadable() { return sectionReadable; },
  setSectionReadable,
  setSectionPhoneFollows,
  changeSectionPhone,
  setSectionMobileGap,
  writePhoneRoom,
  setSectionPhoneRoom,
  get sectionPhoneRoom() { return sectionPhoneRoom; },
  setSectionPhoneOrder,
  get sectionBg() { return sectionBg; },
  set sectionBg(v) { sectionBg = v; },
  get sectionAnim() { return sectionAnim; },
  set sectionAnim(v) { sectionAnim = v; },
  get sectionHover() { return sectionHover; },
  set sectionHover(v) { sectionHover = v; },
  get sectionBlocksHover() { return sectionBlocksHover; },
  get sectionTheme() { return sectionTheme; },
  set sectionTheme(v) { sectionTheme = v; },
  get sectionDivider() { return sectionDivider; },
  set sectionDivider(v) { sectionDivider = v; },
  syncSectionMirrors,
  get secBox() { return secBox; },
  set secBox(v) { secBox = v; },
  measureSecBox,
  onSelectSection,
  mutateSection,
  setBlockVideoFile,
  setBlockVideoPoster,
  get sectionBgCtx() { return sectionBgCtx; },
  animObj,
  isEntrance,
  get ENTRANCE_OPTIONS() { return ENTRANCE_OPTIONS; },
  get BLOCK_ENTRANCE_OPTIONS() { return BLOCK_ENTRANCE_OPTIONS; },
  get HOVER_OPTIONS() { return HOVER_OPTIONS; },
  normalizeAnim,
  setBlockAnimation,
  setBlockHover,
  blockHoverOptions,
  setBlockAnimProp,
  setSectionHeight,
  targetSection,
  toggleSectionGrid,
  setSectionGrid,
  get pageLoading() { return pageLoading; },
  /** Whether a page is being opened, whose content is not in the store yet. */
  get pageOpening() { return pageOpening; },
  get goingTo() { return goesTo(); },
  get pageAwaited() { return pageAwaited; },
  set pageLoading(v) { pageLoading = v; },
  blankPage,
  selectPage,
  inStore,
  settleDraft,
  keepAddress,
  readPageDraft,
  readPageToUse,
  readPageFile,
  sayUnreadable,
  readPagePublished,
  checkoutPage,
  openPageWith,
  pageWith,
  testPayment,
  patchPageDraft,
  addGalleryImages,
  moveGalleryImage,
  removeGalleryImage,
  setGalleryImageField,
  setGalleryImageLink,
  setBlockLink,
  endSizeGesture,
  effects,
};
