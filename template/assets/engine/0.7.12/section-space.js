/** A section's space: how far its topmost block stands under its top, and its lowest over its foot, in px, and the steps that name it. */
import { PUSH_SECTION_PAD, fitMovesAll } from './push-model.js';
import { ta } from './i18n.js';

/** The steps, each by its name and its px; the first is no space at all. */
export const SPACE_STEPS = Object.freeze([['none', 0], ['s', 32], ['m', 64], ['l', 96], ['xl', 128]]);

/** The step a space stands at, or null between two. */
export const spaceStep = (px) => SPACE_STEPS.find(([, at]) => at === px)?.[0] ?? null;

/** A space in words on the canvas: its step's name and its px, or its px alone. */
export function spaceWords(px) {
  const step = spaceStep(px);
  return step && step !== 'none' ? ta('canvas.seam.step', { step: ta(`opt.space.${step}`), n: String(px) }) : ta('canvas.seam.space', { n: String(px) });
}

/**
 * @typedef {{ height: number, blocks: Record<string, { w: number, h: number|null, follows: boolean }> }} Drawn
 * The section as the desktop view draws it (space-measure.js): `w` in percent, `h` the height a visitor sees, null for the frame's.
 */

/** A height in px, or null for one that follows the window. */
const pxOf = (length) => (/^\d+(\.\d+)?px$/.test(length ?? '') ? Number.parseFloat(length) : null);

/** The blocks with the height a visitor sees and the top the push gives them, as the push pass places them (fitMovesAll). */
function boxesOf(section, drawn) {
  const blocks = section.blocks.filter((b) => b.frames?.desktop && !b.hideDesktop).map((block) => {
    const { h } = block.frames.desktop;
    const seen = drawn?.blocks[block.id];
    return { block, h: seen?.h ? (seen.follows ? seen.h : Math.max(h, seen.h)) : h };
  });
  const moves = fitMovesAll(section.blocks, new Map(blocks.map(({ block, h }) => [block.id, h])), widthsOf(drawn));
  return blocks.map(({ block, h }) => ({ block, h, y: moves.get(block.id) ?? block.frames.desktop.y }));
}

const widthsOf = (drawn) => new Map(Object.entries(drawn?.blocks ?? {}).map(([id, { w }]) => [id, w]));

/**
 * A section's space above and below its blocks; `bottom` is null where the height is not known.
 * @param {object} section
 * @param {Drawn|null} [drawn] Without it the blocks count by their frames
 * @returns {{ top: number, bottom: number|null, end: number, height: number|null } | null} null for a section without placed blocks; `end` is where the lowest ends
 */
export function spaceOf(section, drawn = null) {
  const boxes = boxesOf(section, drawn);
  // A block docked to the window stands in no section.
  const placed = boxes.filter(({ block }) => block.sticky?.mode !== 'screen');
  if (!placed.length) return null;
  const end = Math.round(Math.max(...placed.map((b) => b.y + b.h)));
  const own = section.size?.minHeight;
  const height = own ? pxOf(own) ?? drawn?.height ?? null : reachOf(boxes);
  return { top: Math.round(Math.min(...placed.map((b) => b.y))), bottom: height === null ? null : Math.round(height - end), end, height };
}

/** How far down the push pass raises a section: to the air under its blocks, each at least its frame high, where one of them grew; else 0. */
function pushedTo(boxes) {
  const grew = boxes.some(({ block, h }) => h > block.frames.desktop.h);
  return grew ? Math.max(...boxes.map(({ block, y, h }) => y + Math.max(h, block.frames.desktop.h))) + PUSH_SECTION_PAD : 0;
}

/** The height of a section without one of its own: its blocks' frames, or as far as the push pass raises it. */
const reachOf = (boxes) => Math.max(pushedTo(boxes), ...boxes.map(({ block: { frames: { desktop } } }) => desktop.y + desktop.h));

/** The frames with each block's growth written in, and the moves it makes; a block set to shrink keeps the frame its zoom is measured against. */
function settledFrames(section, drawn) {
  const grown = boxesOf(section, drawn).filter(({ block, h }) => block.fit !== 'shrink' && h > block.frames.desktop.h);
  const fits = new Map(grown.map(({ block, h }) => [block.id, h]));
  const moves = fitMovesAll(section.blocks, fits, widthsOf(drawn));
  return new Map([...new Set([...fits.keys(), ...moves.keys()])].map((id) => [id, { ...(fits.has(id) && { h: fits.get(id) }), ...(moves.has(id) && { y: moves.get(id) }) }]));
}

/**
 * What a new space writes: every block moves as far as the topmost one, and the section's height leaves the space under the lowest.
 * @param {object} section
 * @param {{ top?: number, bottom?: number }} want The sides set, in px
 * @param {Drawn|null} [drawn]
 * @returns {{ minHeight: string|undefined, frames: Map<string, object> } | null} null where the section already has it
 */
export function spaceChange(section, want, drawn = null) {
  const now = spaceOf(section, drawn);
  if (!now) return null;
  const dy = want.top === undefined ? 0 : want.top - now.top;
  const below = want.bottom ?? now.bottom;
  if (!dy && below === now.bottom) return null;
  const own = section.size?.minHeight;
  // A height that follows the window is kept while only the top is set and the blocks still have room in it.
  const keeps = want.bottom === undefined && (!own || (pxOf(own) === null && (now.height === null || now.bottom < 0 || now.bottom >= dy)));
  const minHeight = keeps ? own : `${Math.max(1, now.end + dy + below)}px`;
  // A block that grew would raise the published page past the space asked for, so its growth goes into the frames.
  const settled = want.bottom !== undefined && pushedTo(boxesOf(section, drawn)) > now.end + below ? settledFrames(section, drawn) : new Map();
  const frames = new Map();
  for (const { id, frames: { desktop } } of section.blocks.filter((b) => b.frames?.desktop)) {
    const placed = { ...desktop, ...settled.get(id) };
    if (dy || settled.has(id)) frames.set(id, { ...placed, y: placed.y + dy });
  }
  return { minHeight, frames };
}

/** Writes a change of space (spaceChange) into the section. */
export function writeSpace(section, { minHeight, frames }) {
  if (minHeight) section.size = { ...section.size, minHeight };
  for (const block of section.blocks) {
    if (frames.has(block.id)) block.frames.desktop = frames.get(block.id);
  }
}
