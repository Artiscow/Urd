/**
 * A page's own settings: which page they are open for, each page's meta fields, and the writes to any page, through its store where open, else its draft.
 */
import { ta } from '$engine/i18n.js';
import { pageTitle } from '$engine/seo.js';
import { focusSetting, lightRow } from '../lib/setting-row.js';
import { metaOf, withMeta, withShareSource } from '../lib/page-settings.js';
import { historyState } from './history.svelte.js';
import { layoutState } from './layout.svelte.js';
import { mediaState } from './media.svelte.js';
import { pageState } from './page.svelte.js';
import { previewState } from './preview.svelte.js';
import { shellState } from './shell.svelte.js';
import { siteState } from './site.svelte.js';
import { pictureEditorState } from './picture-editor.svelte.js';

/** The page whose settings are open, by id; null while none is. */
let pageSettingsFor = $state(null);

/** Each page's meta fields as read for the settings, by page id (lib/page-settings.js metaOf). */
let pageMetas = $state({});

/** The registry entry of a page. */
const entryOf = (id) => siteState.siteDraft.pages.find((p) => p.id === id) ?? null;

/** The page's file as it stands: the store for the open page, the draft or the published file for another. */
async function pageDocOf(id) {
  const entry = entryOf(id);
  if (!entry) return null;
  return pageState.inStore(id) ? pageState.store.data : pageState.readPageToUse(entry);
}

/** The meta fields of one page read into the settings. */
async function loadPageMeta(id) {
  const doc = await pageDocOf(id);
  if (doc) pageMetas[id] = metaOf(doc);
}

/** Every page's meta fields, for the table. */
async function loadAllPageMetas() {
  await Promise.all(siteState.siteDraft.pages.map((p) => loadPageMeta(p.id)));
}

/** The settings opened for a page where the chosen layout shows them; the table reads every page's fields once, as it opens. */
async function openPageSettings(id) {
  const opening = pageSettingsFor === null;
  pageSettingsFor = id;
  if (shellState.pageSettingsForm === 'step') {
    shellState.activePanel = 'pages';
  }
  if (shellState.pageSettingsForm === 'table') {
    if (!previewState.chromeVisible) previewState.toggleChrome();
    if (opening) await loadAllPageMetas();
    return;
  }
  await loadPageMeta(id);
}

/** The page's settings opened at its search title, lit and with the focus once the chosen layout has drawn it. */
async function openSearchTitle(id) {
  await openPageSettings(id);
  let field = null;
  for (let frames = 0; !field && frames < 30; frames++) {
    await new Promise((done) => requestAnimationFrame(done));
    field = document.querySelector(`[data-search-title="${CSS.escape(id)}"]`);
  }
  if (!field) return;
  const fold = field.closest('details');
  if (fold) fold.open = true;
  focusSetting(field.closest('.row') ?? field, { touch: layoutState.touchLayout, first: field });
  field.scrollIntoView({ block: 'center' });
  lightRow(field.closest('.row') ?? field);
}

/** The settings closed: a name or an address left turned down refills with what stands. */
function closePageSettings() {
  pageSettingsFor = null;
  siteState.dropTypedPageFields();
}

/** One meta field of a page written: the open page's store, else the page's draft; the settings' copy follows at once. */
async function setPageMeta(id, field, rawValue) {
  const value = String(rawValue ?? '').trim();
  const entry = entryOf(id);
  if (!entry) return;
  // One step per field and page, a burst of changes to it joining; a page that is not open is held in the step with its draft.
  if (pageState.inStore(id)) {
    historyState.pushHistory(`page-meta:${id}:${field}`);
    withMeta(pageState.store.data, field, value);
    pageState.store.save();
    historyState.updateDirty();
    // The preview's tab title follows the search title.
    previewState.bridge?.sendPage(id, pageState.store.data);
  } else {
    const step = () => historyState.pushHistory(`page-meta:${id}:${field}`, { pages: [id] });
    if (!(await pageState.patchPageDraft(entry, (p) => withMeta(p, field, value), step))) return;
  }
  pageMetas[id] = { ...(pageMetas[id] ?? metaOf(null)), [field]: value };
}

/** A page's share image chosen: kept as the original, and the image editor opens on it to crop it to the share image's shape. */
async function uploadPageOgImage(id, event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    const img = await mediaState.compressOrTrim(file, 'image');
    pictureEditorState.openPicture({ kind: 'share', pageId: id, fresh: true, source: { src: img.dataUrl } });
  } catch (err) {
    shellState.setStatus(mediaState.imageErrorText(err), 'error');
  }
}

/** The image editor on a page's share image: from its kept original, or from the image itself where none is kept. */
function editPageOgImage(id) {
  const meta = pageMetas[id] ?? metaOf(null);
  const source = meta.ogImageSource?.src ? meta.ogImageSource : meta.ogImage ? { src: meta.ogImage } : null;
  if (source) pictureEditorState.openPicture({ kind: 'share', pageId: id, source });
}

/**
 * A page's share image baked by the image editor, with its kept original, as one step; an empty image takes both away.
 * @param {string} id
 * @param {string} image
 * @param {object|null} source
 */
async function setPageShareImage(id, image, source) {
  const value = String(image ?? '').trim();
  const entry = entryOf(id);
  if (!entry) return;
  const apply = (p) => withShareSource(withMeta(p, 'ogImage', value), value ? source : null);
  if (pageState.inStore(id)) {
    historyState.pushHistory(`page-meta:${id}:ogImage`);
    apply(pageState.store.data);
    pageState.store.save();
    historyState.updateDirty();
  } else {
    const step = () => historyState.pushHistory(`page-meta:${id}:ogImage`, { pages: [id] });
    if (!(await pageState.patchPageDraft(entry, apply, step))) return;
  }
  pageMetas[id] = { ...(pageMetas[id] ?? metaOf(null)), ogImage: value, ogImageSource: value && source?.src ? source : null };
}

/** The title the browser tab and search results get for a page, from the site's format and the page's search title or name (seo.js pageTitle). */
function pageTitleOf(id) {
  const entry = entryOf(id);
  if (!entry) return '';
  const meta = pageMetas[id] ?? metaOf(null);
  return pageTitle(siteState.siteDraft, { meta: { title: entry.title, searchTitle: meta.searchTitle } }, entry);
}

/** The status line after another page became the front page. */
function frontPageStatus(entry, from) {
  shellState.setStatus(from
    ? ta('status.frontPageSet', { title: entry.title, old: from.path })
    : ta('status.frontPageSetAlone', { title: entry.title }), 'ok');
}

/** What the panels read and write through. */
export const pageSettingsState = {
  get pageSettingsFor() { return pageSettingsFor; },
  get pageMetas() { return pageMetas; },
  openPageSettings,
  openSearchTitle,
  closePageSettings,
  loadPageMeta,
  loadAllPageMetas,
  setPageMeta,
  uploadPageOgImage,
  editPageOgImage,
  setPageShareImage,
  pageTitleOf,
  frontPageStatus,
};
