/**
 * The tools on the bar of a selected block or section, each a group of its menu that opens alone in a small panel.
 * Also the bar's choices in Urd settings.
 */

import { calDesign, calOptionDefs, calOptionShown, calOptions } from './calendar-designs.js';
import { adminIcon } from './admin-icons.js';

/**
 * The bar's choices in Urd settings, each with its localStorage key and its options, the default first.
 * The editor writes them as parts of its admin designs.
 */
export const BAR_CHOICES = {
  form: { key: 'urd-block-toolbar', options: ['groups', 'full', 'panels', 'short'] },
  look: { key: 'urd-toolbar-look', options: ['glass-accent', 'squares', 'strip', 'areas', 'captions', 'glass', 'large', 'capsule', 'white', 'glass-capsule', 'capsule-areas', 'large-capsule', 'soft'] },
  gear: { key: 'urd-toolbar-gear', options: ['on', 'off'] },
  phone: { key: 'urd-toolbar-phone', options: ['on', 'off'] },
  size: { key: 'urd-toolbar-size', options: ['regular', 'small', 'medium', 'large'] },
  design: { key: 'urd-toolbar-design', options: ['small', 'full'] },
  place: { key: 'urd-toolbar-phone-place', options: ['canvas', 'beside', 'both'] },
};

/** The forms whose tools belong to the menu's areas, which the area looks set apart. */
export const TOOL_FORMS = ['panels', 'groups'];

/** The looks that set the tools apart by area, each with the plain look a form without tools takes in its place. */
export const AREA_LOOKS = { areas: 'squares', 'capsule-areas': 'capsule' };

/** The drawings of the bar's tools, from the admin's one set, by the names the tools carry. */
export const BAR_ICONS = {
  pencil: adminIcon('pencil'),
  brush: adminIcon('brush'),
  link: adminIcon('link'),
  picture: adminIcon('image'),
  type: adminIcon('type'),
  palette: adminIcon('palette'),
  list: adminIcon('list'),
  calendar: adminIcon('calendar'),
  filter: adminIcon('filter'),
  box: adminIcon('box'),
  mail: adminIcon('mail'),
  cart: adminIcon('cart'),
  card: adminIcon('card'),
  person: adminIcon('person'),
  shape: adminIcon('shape'),
  number: adminIcon('number'),
  play: adminIcon('play'),
  quote: adminIcon('quote'),
  place: adminIcon('place'),
  clock: adminIcon('clock'),
  file: adminIcon('file'),
  motion: adminIcon('motion'),
  arrange: adminIcon('arrange'),
  empty: adminIcon('empty'),
  notice: adminIcon('notice'),
  options: adminIcon('options'),
  receipt: adminIcon('receipt'),
  columns: adminIcon('columns'),
  stripes: adminIcon('stripes'),
  roll: adminIcon('roll'),
  table: adminIcon('table'),
  film: adminIcon('video'),
  design: adminIcon('designs'),
};

const fold = (id, labelKey, area, icon, when = null) => ({ only: `fold:${id}`, labelKey, area, icon, ...(when ? { when } : {}) });
const loose = (area, labelKey, icon, when = null) => ({ only: `loose:${area}`, labelKey, area, icon, ...(when ? { when } : {}) });
const CONTENT = 'props.tabContent';
const STYLE = 'props.tabStyle';

/** The groups and loose rows of each block type's Content and Style. */
export const BAR_GROUPS = {
  audio: [fold('audio-file', 'blocks.audio', 'content', 'file')],
  button: [fold('btn-link', 'group.textLink', 'content', 'link'), fold('btn-colours', 'group.btnColours', 'style', 'palette')],
  calendar: [
    fold('cal-sources', 'calendar.sources', 'content', 'calendar'),
    fold('cal-view', 'calendar.group.view', 'content', 'list'),
    fold('cal-empty', 'calendar.group.empty', 'content', 'empty'),
    // The announcement belongs to the designs that draw one, the design's settings to those with an option shown now, as menu/families/Calendar.svelte draws them.
    fold('cal-buttons', 'cap.cal-buttons', 'content', 'box'),
    fold('cal-notice', 'cap.cal-notice', 'content', 'notice', (b) => Boolean(calDesign(b.props?.design).notice)),
    loose('style', STYLE, 'brush'),
    fold('cal-opts', 'calendar.section.options', 'style', 'options', (b) => calOptionDefs(b.props?.design).some((def) => calOptionShown(def, calOptions(b.props)))),
    fold('cal-colors', 'calendar.colors', 'style', 'palette'),
    fold('cal-fields', 'calendar.fieldStyle', 'style', 'type'),
  ],
  cart: [fold('cart-checkout', 'group.checkout', 'content', 'cart')],
  checkout: [
    fold('checkout-order', 'group.order', 'content', 'cart'),
    fold('checkout-payment', 'group.payment', 'content', 'card'),
    fold('checkout-seller', 'lbl.checkoutSeller', 'content', 'person'),
  ],
  collection: [fold('collection-source', 'group.source', 'content', 'list'), fold('collection-lines', 'group.textLines', 'style', 'type')],
  contact: [fold('contact-parts', 'group.siteContact', 'content', 'person'), fold('contact-look', 'group.appearance', 'style', 'palette')],
  countdown: [fold('countdown-target', 'group.target', 'content', 'clock'), fold('countdown-look', 'group.appearance', 'style', 'palette')],
  // The card style belongs to the cards; the list's rows are bare (menu/families/Faq.svelte).
  faq: [fold('faq-questions', 'lbl.questions', 'content', 'list'), fold('faq-card', 'lbl.cardStyle', 'style', 'palette', (b) => b.props?.variant !== 'list')],
  form: [
    fold('form-sending', 'group.sending', 'content', 'mail'),
    fold('form-fields', 'form.fields', 'content', 'list'),
    fold('form-receipt', 'group.buttonReceipt', 'content', 'receipt'),
  ],
  gallery: [fold('gallery-images', 'group.images', 'content', 'picture'), fold('gallery-look', 'group.appearance', 'style', 'palette')],
  icon: [fold('icon-icon', 'blocks.icon', 'content', 'shape'), fold('icon-look', 'group.appearance', 'style', 'palette')],
  image: [fold('img-image', 'blocks.image', 'content', 'picture'), fold('img-link', 'group.linkClick', 'content', 'link'), fold('img-look', 'group.appearance', 'style', 'palette')],
  map: [loose('content', CONTENT, 'pencil'), fold('map-place', 'group.place', 'content', 'place')],
  privacy: [loose('content', CONTENT, 'pencil'), fold('privacy-look', 'group.appearance', 'style', 'palette')],
  product: [fold('product-catalog', 'group.catalog', 'content', 'list'), fold('product-shop', 'group.siteShop', 'content', 'cart'), fold('product-grid', 'group.grid', 'style', 'columns'), fold('product-lines', 'group.textLines', 'style', 'type')],
  quote: [fold('quote-words', 'group.quote', 'content', 'quote'), fold('quote-look', 'group.appearance', 'style', 'palette')],
  ribbon: [
    fold('ribbon-words', 'lbl.ribbonItems', 'content', 'list'),
    fold('ribbon-motion', 'lbl.ribbonMotion', 'style', 'roll'),
    fold('ribbon-stripes', 'lbl.ribbonStripes', 'style', 'stripes'),
    fold('ribbon-shape', 'lbl.ribbonShape', 'style', 'shape'),
    fold('ribbon-text', 'lbl.ribbonText', 'style', 'type'),
  ],
  // A line carries words of its own, the one row of a shape's Content.
  shape: [loose('content', CONTENT, 'pencil', (b) => b.props?.kind === 'line'), fold('shape-look', 'group.appearance', 'style', 'palette')],
  share: [fold('share-services', 'group.siteLinks', 'content', 'link'), fold('share-look', 'group.appearance', 'style', 'palette')],
  stats: [fold('stat-number', 'group.number', 'content', 'number'), fold('stat-look', 'group.appearance', 'style', 'palette')],
  table: [fold('table-shape', 'group.rowsColumns', 'content', 'table'), fold('table-lines', 'lbl.tableLines', 'style', 'list')],
  terms: [fold('terms-design', 'group.appearance', 'style', 'palette'), fold('terms-type', 'group.typography', 'style', 'type')],
  text: [loose('style', 'group.typography', 'type'), fold('text-box', 'group.textBox', 'style', 'box')],
  timeline: [fold('tl-events', 'lbl.timelineItems', 'content', 'list'), fold('tl-look', 'group.appearance', 'style', 'palette')],
  video: [loose('content', CONTENT, 'pencil'), fold('video-what', 'blocks.video', 'content', 'film'), fold('video-play', 'group.playback', 'content', 'play'), loose('style', STYLE, 'brush')],
};

/** The groups a block type not listed has: its Content and Style, each drawn whole. */
const AREAS = [
  { only: 'area:content', labelKey: CONTENT, area: 'content', icon: 'pencil' },
  { only: 'area:style', labelKey: STYLE, area: 'style', icon: 'brush' },
];

/**
 * A block's tools on the bar, in order: its groups drawn now, its design first in Style where it has designs, its motion, and its Placement.
 * @param {string} type The block's type
 * @param {{ designs?: boolean, block?: object }} [opts] Whether the block has designs, which opens the design picker, and the block, whose state decides the groups drawn in some states only
 * @returns {Array<{ only: string|null, labelKey: string, area: string, icon: string, design?: boolean }>}
 */
export function barTools(type, { designs = false, block = null } = {}) {
  // A space draws nothing: its bar holds its placement alone.
  if (type === 'spacer') return [{ only: 'area:placement', labelKey: 'props.tabPlacement', area: 'placement', icon: 'arrange' }];
  const groups = (BAR_GROUPS[type] ?? AREAS).filter((g) => !g.when || g.when(block ?? { props: {} }));
  const content = groups.filter((g) => g.area === 'content');
  const style = groups.filter((g) => g.area === 'style');
  return [
    ...content,
    ...(designs ? [{ only: null, labelKey: 'lbl.design', area: 'style', icon: 'design', design: true }] : []),
    ...style,
    { only: 'fold:motion', labelKey: 'group.motion', area: 'style', icon: 'motion' },
    { only: 'area:placement', labelKey: 'props.tabPlacement', area: 'placement', icon: 'arrange' },
  ];
}

/** A section's tools on the bar in its menu's order, Style then Placement, each a group of section/SectionMenu.svelte. */
export const SECTION_TOOLS = [
  fold('sec-theme', 'lbl.sectionTheme', 'style', 'palette'),
  fold('sec-bg', 'lbl.background', 'style', 'picture'),
  fold('sec-edges', 'lbl.sectionDividers', 'style', 'shape'),
  fold('sec-motion', 'group.motion', 'style', 'motion'),
  fold('sec-size', 'group.sectionSize', 'placement', 'arrange'),
  fold('sec-link', 'group.linkTarget', 'placement', 'link'),
];

/** Whether a tool's `only` is one the editor opens: a group, an area's loose rows, an area drawn whole, or the block's design (`look:design`). */
export const isBarOnly = (only) => typeof only === 'string' && /^(fold:[a-z0-9-]+|loose:(content|style)|area:(content|style|placement)|look:design)$/.test(only);
