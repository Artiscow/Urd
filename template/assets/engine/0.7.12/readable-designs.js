/**
 * Which of a block's designs have words that are hard to read where the block stands, measured on the page for the admin's choice of design.
 */
import { contrastRatio } from './theme.js';

/** The blocks whose designs take their colours from what they stand on: the element with the words, whose class with a design's id after it draws that design. */
const DRAWN = [{ words: '.urd-button', designs: ['primary', 'secondary'] }];

/** A copy of the element in another of its designs. */
function inDesign(el, { words, designs }, design) {
  const named = (id) => `${words.slice(1)}-${id}`;
  const copy = el.cloneNode(true);
  copy.classList.remove(...designs.map(named));
  copy.classList.add(named(design));
  return copy;
}

/** The least contrast for words, and for large ones (WCAG 2.2, 1.4.3), with the sizes in px that count as large. */
const LEAST = { words: 4.5, large: 3, size: 24, boldSize: 18.66 };

/** The colours written in a computed value, each with the function it is written in. */
const COLOURS = /(?:rgba?|hsla?|color|oklch|oklab|lch|lab)\([^()]*\)/g;

let pen = null;

/** A computed colour as { r, g, b, a }, drawn on a canvas of one point so that every way to write one is read. */
function read(colour) {
  pen ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  pen.clearRect(0, 0, 1, 1);
  pen.fillStyle = '#000';
  pen.fillStyle = colour;
  pen.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
  return { r, g, b, a: a / 255 };
}

/** One colour laid over another that lets nothing through. */
export function laidOver(top, under) {
  const mix = (key) => Math.round(top[key] * top.a + under[key] * (1 - top.a));
  return { r: mix('r'), g: mix('g'), b: mix('b'), a: 1 };
}

const hex = ({ r, g, b }) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;

/**
 * Whether words in a colour are hard to read on a ground: below the least contrast on every colour the ground has.
 * @param {{ r: number, g: number, b: number, a: number }} words
 * @param {Array<{ r: number, g: number, b: number }>} ground
 * @param {number} [least]
 */
export const hardOn = (words, ground, least = LEAST.words) => ground.length > 0 && ground.every((under) => contrastRatio(hex(laidOver(words, under)), hex(under)) < least);

/** What an element paints behind its content: the colours of its fill or of its gradient, none for nothing, and null for a picture or what moves. */
function paintOf(el) {
  const style = getComputedStyle(el);
  const fade = (colour) => ({ ...colour, a: colour.a * Number(style.opacity) });
  if (style.backgroundImage !== 'none') {
    return style.backgroundImage.includes('url(') ? null : (style.backgroundImage.match(COLOURS) ?? []).map((c) => fade(read(c)));
  }
  const fill = fade(read(style.backgroundColor));
  return fill.a > 0 ? [fill] : [];
}

/** The colours a place on the page has behind it, from the top down through `behind`; null where a picture stands in it. */
function groundOf(behind) {
  const over = [];
  for (const el of behind) {
    const layer = el.classList.contains('urd-bg-layer');
    const paint = layer && el.childElementCount ? null : paintOf(el);
    if (paint === null) return null;
    if (paint.length) over.push(paint);
    if (paint.length && paint.every((c) => c.a >= 0.999)) break;
  }
  let ground = [{ r: 255, g: 255, b: 255, a: 1 }];
  for (const paint of over.reverse()) ground = paint.flatMap((top) => ground.map((under) => laidOver(top, under)));
  return ground;
}

/** What stands behind an element, nearest first: what it stands in, and a section's background layers over the section's own colour. */
function behindOf(el) {
  const list = [];
  for (let at = el.parentElement; at; at = at.parentElement) list.push(...[...at.children].filter((c) => c.classList.contains('urd-bg-layer')).reverse(), at);
  return list;
}

/** Whether another block of the section reaches in under the block, where what the words stand on is not the section alone. */
function standsOnBlock(blockEl) {
  const box = blockEl.getBoundingClientRect();
  return [...(blockEl.closest('.urd-section')?.querySelectorAll('.urd-block') ?? [])].some((other) => {
    if (other === blockEl || other.contains(blockEl) || blockEl.contains(other)) return false;
    const at = other.getBoundingClientRect();
    return at.left < box.right - 1 && at.right > box.left + 1 && at.top < box.bottom - 1 && at.bottom > box.top + 1;
  });
}

/**
 * The designs of a block drawn on the page whose words are hard to read where it stands; none where that cannot be told.
 * @param {HTMLElement} blockEl
 * @returns {string[]}
 */
export function hardDesigns(blockEl) {
  const kind = DRAWN.find(({ words }) => blockEl.querySelector(words));
  const el = kind && blockEl.querySelector(kind.words);
  if (!el || standsOnBlock(blockEl)) return [];
  const ground = groundOf(behindOf(el));
  if (!ground) return [];
  return kind.designs.filter((design) => {
    const copy = inDesign(el, kind, design);
    copy.style.visibility = 'hidden';
    copy.style.position = 'absolute';
    copy.style.transition = 'none';
    el.after(copy);
    const style = getComputedStyle(copy);
    const size = parseFloat(style.fontSize);
    const large = size >= LEAST.size || (size >= LEAST.boldSize && Number(style.fontWeight) >= 700);
    const fill = paintOf(copy);
    const on = fill?.length ? fill.flatMap((top) => ground.map((under) => laidOver(top, under))) : ground;
    const hard = fill !== null && hardOn(read(style.color), on, large ? LEAST.large : LEAST.words);
    copy.remove();
    return hard;
  });
}

/** The answer to the admin's question for a block (urd-ask-hard). */
export function tellHard(blockId) {
  const el = typeof blockId === 'string' ? document.querySelector(`.urd-block[data-block-id="${CSS.escape(blockId)}"]`) : null;
  if (el) window.parent.postMessage({ type: 'urd-hard-designs', blockId, ids: hardDesigns(el) }, location.origin);
}
