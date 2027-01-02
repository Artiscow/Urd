/** The admin's icons by the names its parts use, each drawn from the one set (the engine's admin-icons.js) - never emoji. */
import { adminIcon } from '$engine/admin-icons.js';
import { ICON_LIBRARY } from '$engine/icons.js';
import { ta } from '$engine/i18n.js';

/** The name of an icon in the site's icon library, as its picker shows it; '' for none. */
export const iconName = (id) => (ICON_LIBRARY[id] ? ta(ICON_LIBRARY[id].labelKey) : '');

const from = (names) => Object.fromEntries(Object.entries(names).map(([key, name]) => [key, adminIcon(name)]));

/** The capabilities' drawings (menu/capabilities.js) on their cards and in the add list. */
export const CAP_ICONS = from({
  play: 'play', notice: 'notice', buttons: 'button', motion: 'motion', box: 'box', phone: 'phoneHidden', phoneOnly: 'phoneOnly',
  stick: 'stick', link: 'link', views: 'calendarList', clock: 'clock', filter: 'filter', signup: 'signup',
  type: 'type', stripes: 'stripes', palette: 'palette',
});

export const ICONS = from({
  // The panels' icons, for the icon rail and the top bar's tools; one per panel id.
  panel_pages: 'pages', panel_blocks: 'blocks', panel_properties: 'properties', panel_phone: 'phonePanel', panel_grid: 'grid',
  panel_site: 'globe', panel_legal: 'legal', panel_theme: 'palette', panel_nav: 'nav', panel_footer: 'footer',
  panel_collections: 'collections', panel_plugins: 'plugins', panel_access: 'person', panel_drafts: 'drafts', panel_history: 'history', panel_update: 'download',
  // The marks: chevrons, the caret on a menu that opens, the ×, plus, minus, the check and the arrows.
  chevronRight: 'chevronRight', chevronUp: 'chevronUp', chevronDown: 'chevronDown', caret: 'chevronDown', foldLeft: 'foldLeft',
  foldRight: 'foldRight', foldToggle: 'foldToggle', awayLeft: 'awayLeft', awayRight: 'awayRight', cross: 'close', plus: 'plus', minus: 'minus', check: 'check', up: 'up', down: 'down',
  right: 'right', kebab: 'more', grip: 'grip',
  // The tools.
  designs: 'designs', copy: 'copy', stack: 'stack', phone: 'phone', shuffle: 'shuffle', play: 'play', pencil: 'pencil', undo: 'undo', redo: 'redo',
  search: 'search', searchOff: 'searchOff', text: 'text', home: 'home', eye: 'eye', eyeOff: 'eyeOff', rotateLeft: 'rotateLeft',
  rotateRight: 'rotateRight', flipX: 'flipX', flipY: 'flipY', redirect: 'redirect', paste: 'paste', warn: 'warn', alert: 'alert', clock: 'clock', foldPill: 'foldPill',
  pin: 'pin', pinOn: 'pinOn', unpin: 'unpinBlock', livePhone: 'livePhone', layoutFoot: 'layoutFoot', layoutSide: 'layoutSide', scrollTogether: 'scrollTogether', liveFloat: 'liveFloat',
  liveDock: 'liveDock', download: 'download', upload: 'upload', save: 'save', navThickness: 'spacer', navLogo: 'navLogo', navText: 'letter',
  sameHeight: 'sameHeight', sameWidth: 'sameWidth', bin: 'bin', keyboard: 'keyboard', gear: 'gear', guides: 'guides', image: 'image',
  // What several blocks can do together, drawn as on the bar over them.
  alignLeft: 'alignLeft', alignCentre: 'alignCentre', alignRight: 'alignRight', alignTop: 'alignTop', alignMiddle: 'alignMiddle', alignBottom: 'alignBottom',
  distributeAcross: 'distributeAcross', distributeDown: 'distributeDown', pinBlock: 'pinBlock', group: 'group', ungroup: 'ungroup', toFront: 'toFront', toBack: 'toBack',
  book: 'book', bookmark: 'bookmark', expand: 'expand', fit: 'fit', gridToggle: 'grid', reset: 'reset', restore: 'restore',
  person: 'person', organisation: 'organisation', shield: 'shield', signOut: 'signOut', external: 'external',
  // The target devices in the canvas's switcher.
  device_desktop: 'desktop', device_laptop: 'laptop', device_tablet: 'tablet', device_mobile: 'phone',
});
