/**
 * What the search offers for what is selected while nothing is typed: three ways into each kind of block, a section, and the site and page with nothing selected.
 */
import { BLOCK_DESIGNS } from '$engine/block-designs.js';
import { GRID_VIEWS, galleryView } from '$engine/gallery-model.js';
import { docLookSettings } from '$engine/doc-look.js';
import { privacyDesign, termsDesign } from '$engine/doc-designs.js';
import { contactDesign } from '$engine/contact-model.js';

/** How many a selection gets. */
export const SUGGEST_SHOWN = 3;

/** An act of the selected block: its design picker, or the image editor. */
const design = { act: 'design', words: 'search.suggest.design' };
const image = { act: 'image', words: 'canvas.bar.editImage' };
/** A setting by its words, the group it stands in, and when it is drawn. */
const row = (words, fold = '', when = undefined) => ({ words, fold, when });

const isStroke = (p) => ['line', 'arrow'].includes(p.kind);
const isOutline = (p) => ['circle', 'rect'].includes(p.kind);
const listedView = (p) => ['list', 'cards', 'agenda'].includes(p.view ?? 'list');
const isFile = (p) => p.source === 'file';
const asks = (p) => !isFile(p) && p.askFirst !== false;
const looks = (type, read) => (key) => (p) => Boolean(docLookSettings(type, read(p), p)[key]);

/** A document's look: what its design has of the accent, the headings' font and the place. */
const documentRows = (fold, type, read) => {
  const has = looks(type, read);
  return [design, row('lbl.docAccent', fold, has('accent')), row('lbl.docHeadingFont', fold, has('headingFont')),
    row('lbl.docAlign', fold, (p) => has('align')(p) && read(p) === 'contents'), row('lbl.docPlace', fold, (p) => has('align')(p) && read(p) !== 'contents')];
};

/** Each kind's ways in, in the order offered; the first three it has now are shown, and those after them stand in for one it lacks. */
export const SUGGESTED = {
  text: [row('lbl.colour', 'whole-text'), row('lbl.levelSize', 'whole-text'), row('tt.font', 'whole-text')],
  button: [design, row('cap.btn-colours', 'btn-colours'), row('lbl.goesTo', 'btn-link')],
  image: [image, row('group.corners', 'img-look'), row('lbl.altText', 'img-image')],
  gallery: [design, row('lbl.columns', 'gallery-look', (p) => GRID_VIEWS.includes(galleryView(p.view))),
    row('lbl.imageGap', 'gallery-look', (p) => galleryView(p.view) === 'ribbon' || GRID_VIEWS.includes(galleryView(p.view))), row('group.images', 'gallery-images'), row('group.corners', 'gallery-look')],
  collection: [design, row('blocks.collection', 'collection-source'), row('lbl.maxCount', 'collection-source'), row('lbl.newestFirst', 'collection-source', (p) => p.view !== 'archive')],
  calendar: [design, row('calendar.sources', 'cal-sources'), row('cap.cal-colors', 'cal-colors'), row('lbl.maxCount', 'cal-view', listedView)],
  form: [row('form.fields', 'form-fields'), row('form.recipient', 'form-sending', (p) => p.mode !== 'endpoint'), row('lbl.buttonText', 'form-receipt'), row('form.mode', 'form-sending')],
  faq: [design, row('lbl.questions', 'faq-questions'), row('lbl.cardStyle', 'faq-card', (p) => p.variant !== 'list'), row('lbl.faqMulti', 'faq-questions')],
  quote: [design, row('lbl.color', 'quote-look'), row('lbl.quoteCard', 'quote-look', (p) => p.variant !== 'short'), row('ui.quotePortrait', 'quote-words', (p) => p.variant === 'short')],
  stats: [design, row('lbl.statValue', 'stat-number'), row('lbl.statCountUp', 'stat-look')],
  timeline: [design, row('lbl.timelineItems', 'tl-events'), row('lbl.color', 'tl-look')],
  table: [row('lbl.tableHeader', 'table-shape'), row('lbl.tableLines', 'table-lines'), row('lbl.tableStriped', 'table-lines')],
  icon: [row('blocks.icon', 'icon-icon'), row('lbl.color', 'icon-look'), row('lbl.size', 'icon-look')],
  shape: [design, row('lbl.filled', 'shape-look', isOutline), row('lbl.color', 'shape-look', (p) => !isOutline(p)), row('lbl.thickness', 'shape-look', (p) => isStroke(p) || (isOutline(p) && !p.fill)),
    row('lbl.lineStyle', 'shape-look', isStroke), row('lbl.color', 'shape-look', isOutline)],
  ribbon: [design, row('group.motion', 'ribbon-motion'), row('lbl.background', 'ribbon-shape', (p) => p.variant !== 'plain'), row('lbl.ribbonItems', 'ribbon-words')],
  video: [row('lbl.videoSource'), row('ui.chooseCover', 'video-play', (p) => asks(p) && !p.poster), row('ui.editCover', 'video-play', (p) => asks(p) && Boolean(p.poster)),
    row('ui.choosePoster', 'video-what', (p) => isFile(p) && !p.poster), row('ui.changeImage', 'video-what', (p) => isFile(p) && Boolean(p.poster)), row('group.playback', 'video-play', asks), row('lbl.embedAskFirst', 'video-play', (p) => !isFile(p) && !asks(p)), row('cap.video-play', 'video-play', isFile), row('lbl.videoAspect')],
  audio: [row('ui.chooseAudio', 'audio-file'), row('lbl.audioTitle', 'audio-file'), row('lbl.audioLoop', 'audio-file')],
  map: [row('lbl.mapLocation', 'map-place'), row('lbl.mapZoom', 'map-place'), row('lbl.embedAskFirst')],
  contact: [design, row('group.siteContact', 'contact-parts'), row('lbl.contactDock', 'contact-look'), row('lbl.contactBand', 'contact-look', (p) => Boolean(contactDesign(p.design).band))],
  share: [design, row('lbl.useSiteLinks', 'share-services'), row('lbl.color', 'share-look'), row('lbl.iconSize', 'share-look')],
  countdown: [design, row('lbl.countdownTarget', 'countdown-target'), row('lbl.countdownSeconds', 'countdown-look')],
  product: [row('blocks.collection', 'product-catalog'), row('lbl.columns', 'product-grid'), row('lbl.maxCount', 'product-catalog')],
  cart: [design, row('lbl.checkoutPage', 'cart-checkout'), row('lbl.currency', 'cart-checkout')],
  checkout: [row('group.payment', 'checkout-payment'), row('lbl.recipientEmail', 'checkout-order'), row('lbl.checkoutSeller', 'checkout-seller')],
  privacy: documentRows('privacy-look', 'privacy', (p) => privacyDesign(p.design)),
  terms: documentRows('terms-design', 'terms', (p) => termsDesign(p.design)),
  spacer: [],
};

/** A section's ways in. */
export const SECTION_SUGGESTED = [row('group.space', 'sec-space'), row('lbl.background', 'sec-bg'), row('lbl.sectionTheme', 'sec-theme')];

/**
 * A selected block's ways in: its kind's first three, or a plugin block's own first three fields, named by the plugin, each name once.
 * @param {{ type: string, props?: object }} block
 * @param {Array<{ type: string, fields?: Array<{ label: string }> }>} [pluginBlocks]
 * @returns {Array<{ words?: string, label?: string, fold?: string, act?: string }>}
 */
export function blockSuggestions(block, pluginBlocks = []) {
  const props = block.props ?? {};
  const kind = SUGGESTED[block.type];
  if (kind) return kind.filter((way) => (way.act !== 'design' || BLOCK_DESIGNS[block.type] || block.type === 'calendar') && (!way.when || way.when(props))).slice(0, SUGGEST_SHOWN);
  const fields = pluginBlocks.find((b) => b.type === block.type)?.fields ?? [];
  const labels = fields.map((f) => f.label).filter((label) => typeof label === 'string' && label);
  return [...new Set(labels)].slice(0, SUGGEST_SHOWN).map((label) => ({ label }));
}
