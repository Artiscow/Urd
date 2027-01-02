/** The whole text of a block set at once: what its lines have in common, and a style or a level written on all of them, in a document that runs and loads nothing. */
import { TEXT_BLOCKS, textRuns, lineOfRun, headingOf, allHeadings, unwrap } from '$engine/text-whole.js';
import { ta } from '$engine/i18n.js';
import { matchFontStack } from '$engine/text-typo.js';
import { nameSize } from './text-strip.js';

/** The levels a line can have, from the paragraph down through the headings. */
export const LEVELS = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'];

/** The styles the settings write on every line, by their CSS names in a style object. */
const STYLES = ['fontFamily', 'fontSize', 'lineHeight', 'letterSpacing', 'color'];

/** A text's HTML in a document of its own, null where there is no parser, as where a test draws the settings. */
const parsed = (html) => (typeof DOMParser === 'undefined' ? null : new DOMParser().parseFromString(html ?? '', 'text/html').body);
/** What stands beside a text's lines and never in one, and what holds words no level reaches. */
const ALONE = 'ul, ol, dl, table, figure, pre, hr';
const NO_LEVEL = 'dl, table, figcaption, pre';
/** The styles a heading takes from the site and never from what it stands in. */
const HELD = ['fontFamily', 'fontSize', 'lineHeight', 'letterSpacing'];

const rounded = (n, decimals) => Math.round(n * 10 ** decimals) / 10 ** decimals;

/** The attribute a <font> holds each style in, as older editors wrote it. */
const FONT_ATTRIBUTE = { color: 'color', fontFamily: 'face', fontSize: 'size' };
/** The sizes of a <font>, from 1 to 7; one with a sign counts from 3. */
const FONT_SIZES = ['10px', '13px', '16px', '18px', '24px', '32px', '48px'];
const fontSize = (size) => FONT_SIZES[Math.min(7, Math.max(1, Number(size) + (/^[+-]/.test(size) ? 3 : 0))) - 1] ?? '16px';

/** What an element itself sets of a style: in its style, or in a <font>'s attribute. */
function setOn(el, prop) {
  const attribute = el.tagName === 'FONT' ? el.getAttribute(FONT_ATTRIBUTE[prop] ?? '') ?? '' : '';
  return el.style[prop] || (prop === 'fontSize' && attribute ? fontSize(attribute) : attribute);
}

/** The nearest value of a style round a run, '' where the site's own look decides. */
function ownOf(run, prop, root) {
  for (let el = run?.nodeType === 3 ? run.parentElement : run; el && el !== root; el = el.parentElement) {
    const value = setOn(el, prop);
    if (value) return value;
    if (HELD.includes(prop) && /^H[1-6]$/.test(el.tagName)) return '';
  }
  return '';
}

/** A length in px, one in em against `size`; null for any other. */
function inPx(value, size) {
  const [, n, unit] = /^(-?[\d.]+)(px|pt|em|rem|%)$/.exec(value) ?? [];
  if (!unit) return null;
  return Number(n) * ({ px: 1, pt: 4 / 3, em: size, rem: 16, '%': size / 100 })[unit];
}

let pen = null;
/** A colour as the picker holds it: a theme colour by its name, else #rrggbb, however it was written. */
function colourOf(written) {
  const token = /^var\(--urd-color-([a-z][a-z0-9-]*)\)$/i.exec(written);
  if (token) return token[1];
  pen ??= document.createElement('canvas').getContext('2d');
  pen.fillStyle = '#000000';
  pen.fillStyle = written;
  const value = pen.fillStyle;
  const rgb = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(value);
  return rgb ? `#${[rgb[1], rgb[2], rgb[3], ...(rgb[4] ? [Number(rgb[4]) * 255] : [])].map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}` : value;
}

/** What the lines have in common of one setting: the value where they agree, and whether any of them has its own. */
function common(list) {
  const mixed = new Set(list.map(({ value }) => value)).size > 1;
  return { value: mixed ? null : list[0]?.value ?? null, mixed, own: list.some(({ own }) => own), first: list[0]?.value };
}

/**
 * What the lines of a text have in common: of each setting the value every line has or else `mixed`, whether any line has its `own`, and the `first` line's.
 * @param {string} html
 * @param {Record<string, {size: number, line: number|null, tracking: number}>} [looks] How the site draws each level (levelLooks in the engine)
 */
export function readWhole(html, looks = {}) {
  const root = parsed(html);
  const found = root ? textRuns(root) : [];
  // A text of nothing is a paragraph waiting for its words.
  const all = found.length ? found : [root];
  const runs = all.map((run) => {
    const level = (run && headingOf(run, root))?.tagName.toLowerCase() ?? 'p';
    const look = looks[level];
    const [font, size, line, tracking] = STYLES.map((prop) => ownOf(run, prop, root));
    const px = inPx(size, look?.size ?? 16) ?? look?.size ?? 16;
    /** The run's own number, else the level's look; unmeasured, the level itself tells lines of two levels apart. */
    const number = (own, read, theirs, decimals) => ({ own: Boolean(own), value: own ? rounded(read() ?? Number.NaN, decimals) : Number.isFinite(theirs) ? rounded(theirs, decimals) : level });
    return {
      level: { value: level, own: false },
      font: { value: matchFontStack(font) || font, own: Boolean(font) },
      size: number(size, () => inPx(size, look?.size ?? 16), look?.size, 0),
      line: number(line, () => (/^[\d.]+$/.test(line) ? Number(line) : (inPx(line, px) ?? Number.NaN) / px), look?.line, 2),
      tracking: number(tracking, () => inPx(tracking, px), look?.tracking, 1),
    };
  });
  const out = Object.fromEntries(['level', 'font', 'size', 'line', 'tracking'].map((name) => [name, common(runs.map((run) => run[name]))]));
  const levelled = runs.filter((_, i) => all[i] && !noLevel(all[i]));
  if (levelled.length) out.level = common(levelled.map((run) => run.level));
  for (const name of ['size', 'line', 'tracking']) if (!Number.isFinite(out[name].value)) out[name].value = null;
  out.color = common(coloured(root).map((run) => {
    const value = ownOf(run, 'color', root);
    return { value: siteLink(run, root) ? 'accent' : value && colourOf(value), own: Boolean(value) };
  }));
  return out;
}

/** Whether a run stands where a line has no level. */
const noLevel = (run) => Boolean((run.nodeType === 1 ? run : run.parentElement).closest(NO_LEVEL));

/** Whether a run is a link's that follows the site's own link colour. */
function siteLink(run, root) {
  const link = root && (run.nodeType === 1 ? run : run.parentElement).closest('a');
  return Boolean(link) && !ownOf(run, 'color', link.parentElement);
}

/** The runs whose colour counts: a link that follows the site's own link colour is left out, unless the text is links alone. */
function coloured(root) {
  if (!root) return [root];
  const runs = textRuns(root);
  const plain = runs.filter((run) => !siteLink(run, root));
  return plain.length ? plain : runs.length ? runs : [root];
}

/** A text's words in a view: on the phone its own, where it has some (ADR-0033); the selected block has them as `phoneHtml`. */
export const shownHtml = (block, viewMode) => (viewMode === 'mobile' ? block.phoneHtml ?? block.phoneProps?.html : null) ?? block.props?.html ?? '';

/** Whether the admin calls a text a heading: every line of it is one. */
export function isHeading(html) {
  const root = parsed(html);
  return Boolean(root) && allHeadings(root);
}

/** A block's kind in words before its own, as in a list of blocks: a text of headings alone is a heading. */
export const blockKind = (block, ed) => (block.type === 'text' && isHeading(shownHtml(block, ed.viewMode)) ? ta('blocks.heading') : ed.blockLabel(block.type));

/** Takes a style off every element in `root`, and lifts away a span or a font left with nothing. */
function strip(root, prop) {
  for (const el of [...root.querySelectorAll('[style], font')]) {
    if (!setOn(el, prop)) continue;
    el.style[prop] = '';
    if (el.tagName === 'FONT' && FONT_ATTRIBUTE[prop]) el.removeAttribute(FONT_ATTRIBUTE[prop]);
    if (!el.getAttribute('style')) el.removeAttribute('style');
    if (el.matches('span, font') && !el.attributes.length) unwrap(el);
  }
}

/** An element under another name, with its attributes and what it holds. */
function renamed(el, tag) {
  if (el.tagName.toLowerCase() === tag) return el;
  const next = el.ownerDocument.createElement(tag);
  for (const { name, value } of [...el.attributes]) next.setAttribute(name, value);
  next.append(...el.childNodes);
  el.replaceWith(next);
  return next;
}

/** The words round a run in a list item, a quote or a table cell, without the lists and lines beside them, put in a line of their own. */
function inLine(run, box, tag) {
  const whole = (node) => node.nodeType === 1 && (node.matches(`${TEXT_BLOCKS}, ${ALONE}`) || node.querySelector(`${TEXT_BLOCKS}, ${ALONE}`));
  let first = run;
  while (first.parentNode !== box) first = first.parentNode;
  let last = first;
  while (first.previousSibling && !whole(first.previousSibling)) first = first.previousSibling;
  while (last.nextSibling && !whole(last.nextSibling)) last = last.nextSibling;
  const line = box.ownerDocument.createElement(tag);
  box.insertBefore(line, first);
  while (line.nextSibling !== last) line.append(line.nextSibling);
  line.append(last);
  return line;
}

/** A new heading takes along what it was given by the list item or the quote it stands in. */
function keepLook(heading, root) {
  for (const prop of HELD) if (!heading.style[prop]) heading.style[prop] = ownOf(heading.parentElement, prop, root);
  if (!heading.getAttribute('style')) heading.removeAttribute('style');
}

/** Every line with words in it at one level: a paragraph or a heading renamed, and the words of a list item or a quote put in a heading of their own. */
function level(root, tag) {
  for (const run of textRuns(root)) {
    if (noLevel(run)) continue;
    const heading = headingOf(run, root);
    const line = lineOfRun(run, root);
    if (heading) {
      renamed(heading, tag);
      continue;
    }
    if (!line || (tag === 'p' && line.matches('li, blockquote'))) continue;
    const whole = line.matches('p, div') && !line.querySelector(`${TEXT_BLOCKS}, ${ALONE}`);
    if (!whole && run.nodeType !== 3) continue;
    const made = whole ? renamed(line, tag) : inLine(run, line, tag);
    if (tag !== 'p') keepLook(made, root);
  }
}

/** Words on no line of their own are put in a paragraph, so a style reaches them. */
function looseInLines(root) {
  const loose = (node) => node.textContent.trim() && (node.nodeType === 3 || (!node.matches(`${TEXT_BLOCKS}, ${ALONE}`) && !node.querySelector(`${TEXT_BLOCKS}, ${ALONE}`)));
  for (const node of [...root.childNodes]) if (node.parentNode === root && [1, 3].includes(node.nodeType) && loose(node)) inLine(node, root, 'p');
  if (root.querySelector(TEXT_BLOCKS) || root.textContent.trim()) return;
  const line = root.ownerDocument.createElement('p');
  line.append(...root.childNodes);
  root.append(line);
}

/**
 * A text with every line alike in what `style` names: a level, and each style as a CSS value, null for the site's own.
 * @param {string} html
 * @param {{level?: string, fontFamily?: string|null, fontSize?: string|null, lineHeight?: string|null, letterSpacing?: string|null, color?: string|null}} style
 */
export function wholeHtml(html, style) {
  const root = parsed(html);
  looseInLines(root);
  if (LEVELS.includes(style.level)) level(root, style.level);
  for (const prop of STYLES) {
    if (!(prop in style)) continue;
    strip(root, prop);
    if (!style[prop]) continue;
    const lines = new Set([...root.querySelectorAll(TEXT_BLOCKS)].filter((el) => !el.querySelector(TEXT_BLOCKS)));
    for (const run of textRuns(root)) lines.add(lineOfRun(run, root) ?? run.parentElement);
    lines.delete(root);
    // A link has the site's own link colour unless it is given one itself.
    if (prop === 'color') for (const link of root.querySelectorAll('a')) lines.add(link);
    for (const line of lines) line.style[prop] = style[prop];
  }
  return root.innerHTML;
}

/** A level's name as the site draws that level, for a list in the admin's ink. */
export function levelStyle(looks, id) {
  const look = looks?.[id];
  if (!look) return '';
  const largest = Math.max(...Object.values(looks).map(({ size }) => size));
  return `font-family: ${look.font}; font-size: ${nameSize(look.size, largest)}px; font-weight: ${look.weight}; font-style: ${look.style}; font-variant-caps: ${look.caps}; text-transform: ${look.transform}; line-height: 1.2`;
}
