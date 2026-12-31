/**
 * The pictures of the Urd settings' look choices (settings-model.js): small SVG drawings of the admin in the text colour, the accent on what the choice changes.
 */
import { COVER_LOOKS, coverPicture } from './canvas-cover.js';
import { SHADES } from '$engine/guide-colours.js';
import { THEMES, CUSTOM_OFFERED } from './admin-themes.js';

const ACCENT = 'var(--urd-color-accent)';

/** The admin themes' five colours, dark and light, for the swatches (admin-themes.js). */
export const THEME_SWATCHES = THEMES;

const W = 64;
const H = 40;

/** A picture, its edge drawn by the tile it stands in. */
const frame = (inner) => `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" fill="none">${inner}</svg>`;

/** A faint surface. */
const dim = (x, y, w, h, o = 0.14) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="currentColor" opacity="${o}"/>`;
/** An accent mark. */
const acc = (x, y, w, h, r = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${ACCENT}"/>`;
/** A line of text or a tab, faint. */
const line = (x, y, w, h = 2) => dim(x, y, w, h, 0.45);
/** The top bar across the frame. */
const topbar = () => dim(1, 1, W - 2, 6, 0.18);
/** The stage, the dark surface the page stands on. */
const stage = (x, y = 7) => `<rect x="${x}" y="${y}" width="${W - 1 - x}" height="${H - 1 - y}" fill="currentColor" opacity="0.05"/>`;

/** A block on the page, selected: its box with the accent's ring. */
const block = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="currentColor" opacity="0.3" stroke="${ACCENT}" stroke-width="0.8"/>`;

const UPDATE_NOTICES = {
  dot: topbar() + dim(1, 7, 8, H - 8) + line(3, 10, 4, 4) + line(3, 17, 4, 4) + line(3, 31, 4, 4) + `<circle cx="7" cy="31" r="1.8" fill="${ACCENT}"/>` + stage(9),
  none: topbar() + dim(1, 7, 8, H - 8) + line(3, 10, 4, 4) + line(3, 17, 4, 4) + line(3, 31, 4, 4) + stage(9),
};

/** «The phone view»: the phone on the stage, as a plain narrow page, in its outline, or with its status bar, island and home bar in the accent. */
const phonePage = (x, y, h) => line(x + 2, y + 3, 9) + line(x + 2, y + 7, 11) + dim(x + 2, y + 11, 11, 7, 0.24) + line(x + 2, y + h - 6, 7);
const PHONE_VIEWS = {
  plain: dim(1, 1, W - 2, H - 2, 0.05) + `<rect x="24.5" y="4.5" width="15" height="31" rx="1" fill="currentColor" opacity="0.12" stroke="${ACCENT}" stroke-width="0.8"/>` + phonePage(24.5, 4.5, 31),
  outline: dim(1, 1, W - 2, H - 2, 0.05) + `<rect x="23" y="3" width="18" height="34" rx="4.5" stroke="${ACCENT}" stroke-width="1.6"/><rect x="24.5" y="4.5" width="15" height="31" rx="3" fill="currentColor" opacity="0.12"/>` + phonePage(24.5, 4.5, 31),
  island: dim(1, 1, W - 2, H - 2, 0.05) + `<rect x="23" y="3" width="18" height="34" rx="4.5" stroke="currentColor" stroke-width="1.6" opacity="0.6"/><rect x="24.5" y="4.5" width="15" height="31" rx="3" fill="currentColor" opacity="0.12"/>`
    + phonePage(24.5, 8, 27.5) + acc(29, 5.5, 6, 2, 1) + `<rect x="25.5" y="5.6" width="2.5" height="1.6" fill="${ACCENT}" opacity="0.7"/><rect x="36" y="5.6" width="2.5" height="1.6" fill="${ACCENT}" opacity="0.7"/>` + acc(28.5, 33.2, 7, 1, 0.5),
};

/** How a button answers a press: a button in the middle of each picture, drawn as it stands mid-press, with the feel's own mark. */
const btn = (x, y, w, h, o = 0.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="currentColor" opacity="${o}"/>`;
const PRESS = {
  press: btn(22, 15, 20, 10, 0.18) + btn(24, 16, 16, 8) + `<path d="M17 20h3M44 20h3" stroke="currentColor" stroke-width="1.4" opacity="0.55"/>`,
  nudge: btn(22, 14, 20, 10, 0.18) + btn(22, 16, 20, 10) + `<path d="M32 6v5M30 9l2 2 2-2" stroke="currentColor" stroke-width="1.2" fill="none" opacity="0.6"/>`,
  sink: btn(22, 15, 20, 10, 0.35) + `<rect x="22" y="15" width="20" height="3" rx="1.5" fill="currentColor" opacity="0.55"/>`,
  ripple: btn(18, 14, 28, 12, 0.3) + `<circle cx="28" cy="20" r="5" fill="${ACCENT}" opacity="0.55"/><circle cx="28" cy="20" r="2" fill="${ACCENT}"/>`,
  ring: btn(22, 15, 20, 10) + `<rect x="19" y="12" width="26" height="16" rx="5" stroke="${ACCENT}" stroke-width="2"/>`,
  spring: btn(24, 16, 16, 8) + `<path d="M18 14l-3-2M18 26l-3 2M46 14l3-2M46 26l3 2" stroke="currentColor" stroke-width="1.4" opacity="0.55"/>`,
};

/** How the grid is drawn: a block on the canvas under faint lines, under dots, or bare, the lines standing only round a block being dragged from its dashed place. */
const gridLinesIn = (x0, y0, x1, y1, o = 0.24) => {
  let out = '';
  for (let x = x0; x <= x1; x += 8) out += `<path d="M${x} ${y0}V${y1}" stroke="currentColor" stroke-width="0.5" opacity="${o}"/>`;
  for (let y = y0; y <= y1; y += 8) out += `<path d="M${x0} ${y}H${x1}" stroke="currentColor" stroke-width="0.5" opacity="${o}"/>`;
  return out;
};
const gridDotsIn = (x0, y0, x1, y1) => {
  let out = '';
  for (let x = x0; x <= x1; x += 8) for (let y = y0; y <= y1; y += 8) out += `<circle cx="${x}" cy="${y}" r="0.8" fill="currentColor" opacity="0.5"/>`;
  return out;
};
const GRID_LOOK_PICS = {
  lines: gridLinesIn(8, 8, 56, 32) + block(16, 12, 24, 16),
  dots: gridDotsIn(8, 8, 56, 32) + block(16, 12, 24, 16),
  drag: `<rect x="10.5" y="8.5" width="24" height="16" rx="1" stroke="currentColor" stroke-dasharray="2 2" opacity="0.45"/>` + gridLinesIn(16, 8, 56, 32, 0.3) + block(24, 16, 24, 16),
};

/** The canvas's guides and a drag's marks (guide-colours.js), drawn in each colour's shade for a dark page, which the admin's pictures stand on. */
const shade = (id) => SHADES[id]?.dark ?? '#fe6a9a';
const dashes = (xs, colour, o = 1) => xs.map((x) => `<path d="M${x} 4V36" stroke="${colour}" stroke-dasharray="2 2" opacity="${o}"/>`).join('');
/** A block over a dragged block over a block, the gaps between them as measures or as boxes. */
const gapScene = (marks) => dim(14, 4, 36, 6, 0.3) + block(22, 15, 20, 10) + dim(14, 30, 36, 6, 0.3) + marks;
const measureMark = (y1, y2, c) => `<path d="M32 ${y1}V${y2}M29 ${y1}H35M29 ${y2}H35" stroke="${c}" stroke-width="1.6"/>`;
const boxMark = (y, h, c) => `<rect x="22.5" y="${y}" width="19" height="${h}" fill="${c}" fill-opacity="0.15" stroke="${c}" stroke-dasharray="2 1.5"/>`;
const GAP_LOOK_PICS = {
  measures: gapScene(measureMark(10.5, 14.5, shade('magenta')) + measureMark(25.5, 29.5, shade('magenta'))),
  boxes: gapScene(boxMark(10.5, 4, shade('magenta')) + boxMark(25.5, 4, shade('magenta'))),
};
const GUIDE_COLOUR_PICS = Object.fromEntries(['quiet', 'cyan', 'blue', 'violet', 'magenta', 'orange']
  .map((id) => [id, dim(1, 1, 62, 38, 0.06) + dashes([16.5, 32.5, 48.5], id === 'quiet' ? 'currentColor' : shade(id), id === 'quiet' ? 0.5 : 1)]));
const GUIDE_STRENGTH_PICS = { faint: dashes([16.5, 32.5, 48.5], 'currentColor', 0.22), medium: dashes([16.5, 32.5, 48.5], 'currentColor', 0.45), strong: dashes([16.5, 32.5, 48.5], 'currentColor', 0.95) };
/** A snap colour: a circle in its two shades, the dark site's on the left, the light site's on the right. */
const twoShades = (id) => `<circle cx="32" cy="20" r="10" fill="${SHADES[id].dark}"/><path d="M32 10a10 10 0 0 1 0 20z" fill="${SHADES[id].light}"/>`;
/** Auto: the colour it picks, with two arrows round its corner. */
const autoMark = (id) => `<circle cx="32" cy="20" r="10" fill="${shade(id)}"/><g transform="translate(43 6)" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M1.5 5.5a4.5 4.5 0 0 1 8-2.6M10.5 6.5a4.5 4.5 0 0 1-8 2.6M9.8.2v2.9H6.9M2.2 11.8V8.9h2.9"/></g>`;
/** The mark of a colour that looks close to one of the site's own: two rings overlapping. */
const nearMark = `<g transform="translate(43 6)" stroke="currentColor" stroke-width="1.2"><circle cx="4" cy="5" r="3.6"/><circle cx="8.5" cy="5" r="3.6"/></g>`;
const SNAP_COLOUR_PICS = { auto: autoMark('magenta'), ...Object.fromEntries(['magenta', 'violet', 'blue', 'cyan', 'orange'].map((id) => [id, twoShades(id)])) };

/** What covers the canvas while its page loads: the canvas with each look's drawing finished at its middle (canvas-cover.js). */
const CANVAS_COVERS = Object.fromEntries(COVER_LOOKS.map((id) => [id, coverPicture(id)]));

/** Where a dragged row will land: rows with the dragged one faint and its card under the pointer, and a dashed slot or a ringed line between two rows. */
const listRows = (ys) => ys.map((y) => dim(14, y, 36, 4, 0.3)).join('') + dim(14, 6, 36, 4, 0.1);
const dragCard = (y) => `<rect x="24" y="${y}" width="30" height="5.5" rx="1.5" fill="currentColor" opacity="0.6" stroke="${ACCENT}" stroke-width="0.8"/>`;
const DRAG_MARKS = {
  slot: listRows([12, 18, 30]) + `<rect x="14.5" y="24.5" width="35" height="3.5" rx="1" stroke="${ACCENT}" stroke-width="0.8" stroke-dasharray="2 1.4"/>` + dragCard(17.5),
  line: listRows([12, 18, 24, 30]) + acc(16, 22.4, 34, 1.2, 0.6) + `<circle cx="15" cy="23" r="1.3" stroke="${ACCENT}" stroke-width="0.8"/>` + dragCard(14.5),
};

const LOOKS = {
  updateNotice: UPDATE_NOTICES,
  press: PRESS,
  canvasCover: CANVAS_COVERS,
  phoneView: PHONE_VIEWS,
  gridLook: GRID_LOOK_PICS,
  gapLook: GAP_LOOK_PICS,
  guideColour: GUIDE_COLOUR_PICS,
  guideStrength: GUIDE_STRENGTH_PICS,
  snapColour: SNAP_COLOUR_PICS,
  dragMark: DRAG_MARKS,
};

/** The page on the stage in every swatch, light as a new site's own. */
const PAGE = '#eef4f3';

/** A theme's swatch: the admin with its dark version at the left and its light one at the right, the page across both; Custom's five on both halves. */
export function themeSwatch(id, custom) {
  const five = id === 'custom' ? custom ?? THEME_SWATCHES.grey.dark : null;
  const t = THEME_SWATCHES[id];
  if (!t && !five) return null;
  const [darkBg, darkPanel] = five ?? t.dark;
  const [bg, panel, text, accent] = five ?? t.light;
  const bar = (x, y, w, h, fill, rx = 1.4, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" opacity="${o}"/>`;
  const body = bar(0, 0, 32, H, darkBg, 0) + bar(0, 0, 8, H, darkPanel, 0) + bar(32, 0, 32, H, bg, 0) + bar(46, 0, 18, H, panel, 0)
    + bar(13, 11.5, 28, 18, PAGE) + bar(48.5, 11, 12, 2.6, text, 1.3, 0.7) + bar(52.5, 17.5, 8, 2.6, text, 1.3, 0.45) + bar(50.5, 30, 10, 5.5, accent, 2);
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" fill="none">${body}</svg>`;
}

/**
 * The picture of one option of a look, or null for an option no picture is drawn for.
 * @param {string} look
 * @param {string} id
 * @param {{auto?: string, near?: Map<string, object>, custom?: string[]}} [state] The snap colours' Auto pick and near colours, or Custom's five colours
 */
export function settingPicture(look, id, state) {
  if (look === 'theme') return themeSwatch(id, state?.custom);
  if (look === 'snapColour' && state && LOOKS.snapColour[id]) {
    return frame((id === 'auto' ? autoMark(state.auto ?? 'magenta') : twoShades(id)) + (state.near?.has(id) ? nearMark : ''));
  }
  const inner = LOOKS[look]?.[id];
  return inner ? frame(inner) : null;
}

/** The ids every look has a picture for, for the test that holds the pictures complete against the options. */
export function picturedIds(look) {
  if (look === 'theme') return [...Object.keys(THEME_SWATCHES), ...(CUSTOM_OFFERED ? ['custom'] : [])];
  return Object.keys(LOOKS[look] ?? {});
}
