/**
 * The layout the admin takes from its window (ADR-0041), and what the phone layout's bars and sheet do as the page scrolls and a finger pulls.
 */

/** The phone layout stands in a window narrower or lower than this, in px. */
export const PHONE_UNDER = { width: 600, height: 500 };

/** The phone layout's top bar and tab bar, in px, as app.css draws them. */
export const BARS = { top: 56, tabs: 64 };

/** The height the page keeps between the bars, in px, under which they slide away as the page scrolls. */
export const PAGE_KEEPS = 200;

/** In a window narrower than this, in px, Publish shows its count alone. */
export const COUNT_ALONE_UNDER = 360;

/** How far the page is scrolled up before the bars come back, in px. */
export const BACK_AFTER = 40;

/** How long the page's scroll is at least, in px, for the bars to leave it: their own height and the way back. */
const ROOM_TO_LEAVE = BARS.top + BARS.tabs + BACK_AFTER;

/**
 * The layout of a window: `phone` in a small one, else `computer`.
 * @param {{width: number, height: number}} win
 * @returns {'phone'|'computer'}
 */
export const layoutOf = ({ width, height }) => (width < PHONE_UNDER.width || height < PHONE_UNDER.height ? 'phone' : 'computer');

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

/** The share of the room between the bars a sheet takes as it opens, one with a selection's settings and any other, and the least it takes, in px. */
export const SHEET = { settings: 0.641, other: 0.579, least: 240 };

/** How much of the page is seen over a sheet pulled up to its full height, in px. */
export const SEEN_OVER_TALL = 48;

/**
 * The height of a sheet, in px.
 * @param {{room: number, tall?: boolean, settings?: boolean, pull?: number}} sheet
 *   `room`: the height between the bars; `pull`: how far down a finger holds it from where it stands, up being below zero
 */
export function sheetHeight({ room, tall = false, settings = false, pull = 0 }) {
  const most = Math.max(room - SEEN_OVER_TALL, Math.min(room, SHEET.least));
  const stands = tall ? most : Math.min(most, Math.max(SHEET.least, room * (settings ? SHEET.settings : SHEET.other)));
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
