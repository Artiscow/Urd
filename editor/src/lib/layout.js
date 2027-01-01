/** The layout the admin takes from its window (ADR-0041), counted in the admin's own px, and what the bars, the sheet and the rail go by. */

/** The layouts, the smallest first. */
export const LAYOUTS = ['phone', 'tablet', 'computer'];

/** The phone layout stands in a window narrower or lower than this, in px. */
export const PHONE_UNDER = { width: 600, height: 500 };

/** From this width, in px, a window has room for the computer layout, and in the tablet layout for the page beside its phone form. */
export const COMPUTER_FROM = 1024;

/** The phone layout's top bar, which is as high in the tablet layout, and its tab bar, in px, as app.css draws them. */
export const BARS = { top: 56, tabs: 64 };

/** The height the page keeps between the bars, in px, under which they slide away as the page scrolls. */
export const PAGE_KEEPS = 200;

/** In a window narrower than this, in px, Publish shows its count alone. */
export const COUNT_ALONE_UNDER = 360;

/** How far the page is scrolled up before the bars come back, in px. */
export const BACK_AFTER = 40;

/** How long the page's scroll is at least, in px, for the bars to leave it: their own height and the way back. */
const ROOM_TO_LEAVE = BARS.top + BARS.tabs + BACK_AFTER;

/** «Text size» in per cent: its steps, its ends, and the width a window counts at the least, in px. */
export const TEXT_SIZE = { min: 100, max: 200, step: 10 };
const COUNTS_LEAST = 320;

/** The largest «Text size» a window takes, in per cent: the last step at which it still counts 320 px wide. */
export function textSizeMost(width) {
  const steps = Math.floor((width / COUNTS_LEAST) * (100 / TEXT_SIZE.step) + 1e-9);
  return Math.min(TEXT_SIZE.max, Math.max(TEXT_SIZE.min, steps * TEXT_SIZE.step));
}

/** The «Text size» drawn in a window of this width: the one chosen, or the largest it takes. */
export const textSizeIn = (size, width) => Math.min(size, textSizeMost(width));

/** Whether a window has room for the computer layout. */
export const fitsComputer = ({ width }) => width >= COMPUTER_FROM;

/**
 * The layouts a window has room for, the smallest first.
 * @param {{width: number, height: number}} win In the admin's px
 * @returns {('phone'|'tablet'|'computer')[]}
 */
export function layoutsFor(win) {
  if (win.width < PHONE_UNDER.width || win.height < PHONE_UNDER.height) return ['phone'];
  return fitsComputer(win) ? LAYOUTS : LAYOUTS.slice(0, 2);
}

/**
 * The layout of a window: the one chosen where the window has room for it, else the largest it has room for, a finger's no larger than the tablet's.
 * @param {{width: number, height: number, finger?: boolean, textSize?: number, choice?: string|null}} win In the browser's px, `textSize` in per cent
 * @returns {'phone'|'tablet'|'computer'}
 */
export function layoutOf({ width, height, finger = false, textSize = 100, choice = null }) {
  const size = textSizeIn(textSize, width) / 100;
  const room = layoutsFor({ width: width / size, height: height / size });
  if (room.includes(choice)) return choice;
  const largest = room.at(-1);
  return largest === 'computer' && finger ? 'tablet' : largest;
}

/**
 * Whether the layout waits to be read again: through a drag, and while a text is written, unless a mouse changes the window's width.
 * @param {{dragging: boolean, writing: boolean, finger: boolean, widened: boolean}} now `widened`: the window's width is another than the one last read
 */
export const layoutWaits = ({ dragging, writing, finger, widened }) => dragging || (writing && (finger || !widened));

/** Whether the phone layout shows the page in its desktop form: in a window wider than the site's phone breakpoint, as its visitors get it. */
export const pageIsWide = (width, breakpoint) => width > breakpoint;

/** Whether what the phone layout opens stands beside the page at full height, not as a sheet over its lower half. */
export const opensBeside = ({ width }) => width >= PHONE_UNDER.width;

/** Whether Publish shows its count alone, or the save mark with nothing waiting. */
export const countAlone = ({ width }) => width < COUNT_ALONE_UNDER;

/** Whether the phone layout's bars slide away while the page is scrolled down. */
export const barsSlide = ({ height }) => height - BARS.top - BARS.tabs < PAGE_KEEPS;

/**
 * Where the bars stand after a scroll of the page.
 * A page whose own height changed has not been scrolled by a hand, so the bars stay as they are.
 * @param {{away: boolean, top: number, max: number, up: number}} was `up`: how far up the page has come since it last went down
 * @param {{top: number, max: number}} now The page's scroll and the farthest it goes, in px
 */
export function barsAfterScroll(was, { top, max }) {
  if (top <= 0) return { away: false, top: 0, max, up: 0 };
  if (max !== was.max) return { ...was, top, max };
  if (top > was.top) return { away: was.away || max > ROOM_TO_LEAVE, top, max, up: 0 };
  const up = was.up + was.top - top;
  return { away: was.away && up <= BACK_AFTER, top, max, up };
}

/** The share of its room a sheet opens at: the phone layout's with a selection's settings, any other of its, and the tablet layout's; and the least, in px. */
export const SHEET = { settings: 0.641, other: 0.579, tablet: 0.55, least: 240 };

/** How much of the page is seen over a sheet pulled up to its full height, in px. */
export const SEEN_OVER_TALL = 48;

/**
 * The height of a sheet, in px.
 * @param {{room: number, tall?: boolean, as?: 'settings'|'other'|'tablet', pull?: number}} sheet
 *   `room`: the height the page has; `pull`: how far down a finger holds it from where it stands, up being below zero
 */
export function sheetHeight({ room, tall = false, as = 'other', pull = 0 }) {
  const most = Math.max(room - SEEN_OVER_TALL, Math.min(room, SHEET.least));
  const stands = tall ? most : Math.min(most, Math.max(SHEET.least, room * SHEET[as]));
  return Math.round(Math.min(most, stands + Math.max(0, -pull)));
}

/** How far a finger moves before a press on the sheet's tip is a pull, and how far up before one on the tab bar is a swipe, in px. */
export const PULL_FROM = 6;
export const SWIPE_FROM = 8;

/**
 * Where a pull of the sheet's tip ends: the sheet closed, at the height it opens at, or tall. A tap changes between the two heights.
 * @param {{by: number, tall: boolean}} pull `by`: how far down it was pulled, in px; up is below zero
 * @returns {'closed'|'rest'|'tall'}
 */
export function pullEnd({ by, tall }) {
  if (Math.abs(by) < PULL_FROM) return tall ? 'rest' : 'tall';
  if (by < -50) return 'tall';
  if (by > 200 || (by > 70 && !tall)) return 'closed';
  return tall && by <= 70 ? 'tall' : 'rest';
}

/**
 * Where a swipe up from the tab bar leaves the sheet it opened.
 * @param {{up: number, room: number}} swipe How far up the finger let go, and the height between the bars, in px
 * @returns {'closed'|'rest'|'tall'}
 */
export function swipeEnd({ up, room }) {
  if (up < 48) return 'closed';
  return up > room * 0.7 ? 'tall' : 'rest';
}

/** What can stand open over the page in the phone and the tablet layout, uppermost first. */
// `inner` is a view opened inside another, `settingsPage` a group's page in the list's place.
const OVER_PAGE = ['search', 'drafts', 'inner', 'popUp', 'settingsPage', 'settings', 'sheet'];

/**
 * What stands open over the page, in the order the device's Back closes it.
 * @param {Partial<Record<'search'|'drafts'|'inner'|'popUp'|'settingsPage'|'settings'|'sheet', boolean>>} stands
 */
export const openOver = (stands) => OVER_PAGE.filter((part) => stands[part]);

/**
 * How much stays open after a step in the browser's history: at most what stood at the entry it came to, and one less than now where the step was back.
 * @param {{open: number, from: number, to: number}} step `open`: how much stands open; `from` and `to`: the entries' own counts
 */
export const leftOpen = ({ open, from, to }) => Math.max(0, Math.min(open, to, to < from ? open - 1 : open));

/** Whether the tablet layout's rail draws its rows low, so «Store» and «Settings» stand whole: in a window lower than this, in px. */
export const railLow = (height) => height < 528;

/** Whether the tablet layout has room for Urd settings' list beside a group's page: the rail's 80 px, the list's 300 and a page as wide as a phone. */
export const settingsBeside = ({ width }) => width >= 760;

/** Whether the tablet layout has room for the blocks in their order beside the phone view's phone: in a window from this width, in px. */
export const dockFits = (width) => width >= 800;

/** The computer layout's bar, in px: its sides, its gaps, and the widths of the name and the search, which narrows to `first` before the name does. */
export const COMPUTER_BAR = { sides: 24, gap: 6, name: { least: 72, most: 224, besideOne: 144 }, search: { least: 120, first: 160, most: 340, mostLeft: 320 } };

/**
 * How the computer layout's bar fits its window: one button or three for the views, the widths of the page's name and the search, and whether the name is cut.
 * @param {{bar: number, name: number, parts: number, longest: number, left?: boolean}} widths In whole px, as read. `name`: the whole name;
 *   `parts`: the rest but the search; `longest`: those with three views at their longest; `left`: the search's place
 */
export function computerBar({ bar, name, parts, longest, left = false }) {
  const { sides, gap, name: n, search: s } = COMPUTER_BAR;
  const inside = bar - sides - 4 * gap;
  const one = inside - longest < n.least + s.least;
  const room = inside - parts;
  // A width is read in whole px and may be a part of one short, which would cut the name
  const whole = name + 1;
  const wide = Math.min(whole, one ? n.besideOne : n.most, Math.max(n.least, room - s.first));
  return { one, name: wide, cut: wide < whole, search: Math.min(left ? s.mostLeft : s.most, Math.max(s.least, room - wide)) };
}

/** The tablet layout's bar, in px, as app.css draws it: its sides and the gaps round the name and the search, and the least width of each with its word. */
export const TABLET_BAR = { around: 32, name: 94, search: 120 };

/**
 * Whether the tablet layout's bar holds its search as the mark alone: the page's name gives way first, then the search, down to its least width with its word.
 * @param {{bar: number, rest: number}} widths The bar and what stands at its right, in px
 */
export const searchAlone = ({ bar, rest }) => bar - rest - TABLET_BAR.around - TABLET_BAR.name < TABLET_BAR.search;

/** From this width, in px, the computer layout has a column for the selection's settings, and under `one` the settings take the open panel's place. */
export const SETTINGS_ROOM = { column: 1440, one: 1280 };

/**
 * Where the settings of the selection stand (ADR-0016 decision 3): in the sheet, a column at the right, the open panel's place, or a card beside the selection.
 * @param {{touch: boolean, width: number, always?: boolean, panel?: boolean}} now `always`: «Always docked» is chosen; `panel`: a panel stands beside the page
 * @returns {'sheet'|'column'|'panel'|'card'}
 */
export function settingsPlace({ touch, width, always = false, panel = false }) {
  if (touch) return 'sheet';
  if (width >= SETTINGS_ROOM.column) return 'column';
  if (width < SETTINGS_ROOM.one && panel) return 'panel';
  return always ? 'column' : 'card';
}
