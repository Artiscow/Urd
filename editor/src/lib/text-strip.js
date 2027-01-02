/** The text strip's reckoning: which of its tools stand in words, how large a level's name is drawn in its menu, and how the page stands clear of the strip. */

/** The tools that go into «⋯» as the strip narrows, the least used first, one at a time but for the first two, since «⋯» takes the room of one. */
const AWAY = [['clear', 'quote'], ['indents'], ['scripts'], ['strike'], ['spacing'], ['line'], ['insert'], ['highlight'], ['numbers'], ['align'], ['bullets'], ['font']];

/** The step the level's and the font's names are cut from, and the last, where the tools left run on from line to line. */
const CUT = 5;
export const LAST_STEP = CUT + AWAY.length + 1;

/**
 * How the tools stand at a step: words turn to marks one tool at a time, then the level's and the font's names are `cut`, and then tools go `away`.
 * @param {number} step 0 for all in words
 */
export const wordsAt = (step) => ({
  line: step < 1,
  spacing: step < 2,
  insert: step < 3,
  writing: step < 4,
  cut: step >= CUT && step < LAST_STEP,
  away: AWAY.slice(0, Math.max(0, step - CUT)).flat(),
  rows: step === LAST_STEP,
  wraps: step === LAST_STEP,
});

/** The tools in «⋯» in the order they stand there, the likeliest first. */
export const inMore = (step) => wordsAt(step).away.reverse();

/** The narrowest place the box over the text stands in its two rows in, in px. */
const BOX_ROOM = 600;
/** How the tools stand in the box over the text: every one of them in two rows, run on from line to line where its place is narrower. */
export const boxWords = (room) => ({ line: true, spacing: true, insert: true, writing: false, cut: false, away: [], rows: true, wraps: room < BOX_ROOM });

/** The largest and the smallest a level's name is drawn in the menu, in px. */
const NAME_MAX = 28;
const NAME_MIN = 13;
/** The size from which the larger ones are drawn closer together where the site's largest would not fit. */
const NAME_BODY = 15;

/**
 * The size a level's name is drawn at in the level menu: the site's own, brought together where the site's largest level is larger than the menu takes.
 * @param {number} size The level's size on the page, in px
 * @param {number} largest The largest level's
 */
export function nameSize(size, largest) {
  if (!(size > 0)) return NAME_BODY;
  const shown = largest > NAME_MAX && size > NAME_BODY ? NAME_BODY + (size - NAME_BODY) * (NAME_MAX - NAME_BODY) / (largest - NAME_BODY) : size;
  return Math.round(Math.min(NAME_MAX, Math.max(NAME_MIN, shown)) * 10) / 10;
}

/** The room between the strip's foot and the line being written, in px on screen. */
const CLEAR = 12;

/**
 * How the page stands clear of the strip, in px on screen: by its own scroll first, then by a slide, which holds until the page is scrolled past it.
 * @param {{foot: number, top: number, scrolled: number, slide: number, moved: boolean}} at The strip's foot, the line's top with no slide, how far the page is scrolled,
 *   the slide it stands at, and whether the caret moved
 * @returns {{scroll: number, slide: number}} How far to scroll the page up, and the slide to stand at
 */
export function standClear({ foot, top, scrolled, slide, moved }) {
  const held = scrolled > slide ? 0 : slide;
  if (!moved) return { scroll: 0, slide: held };
  const need = Math.max(0, Math.round(foot + CLEAR - top));
  const scroll = Math.min(need, Math.max(0, scrolled));
  return { scroll, slide: Math.max(need - scroll, held) };
}

/** A font's name as the theme gives it: the face from the list of faces, else the first family it names. */
export function faceName(family, faces) {
  const first = String(family ?? '').split(',')[0].trim().replace(/^["']|["']$/g, '');
  const known = faces.find(([stack]) => stack && stack.split(',')[0].trim().replace(/^["']|["']$/g, '').toLowerCase() === first.toLowerCase());
  return known?.[1] ?? first;
}
