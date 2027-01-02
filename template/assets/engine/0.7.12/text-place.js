/** What the text strip puts into a text being written: the line the caret stands on, a rule after it, and the text cut there for a block to land. */
import { storedDocHtml } from './doc-designs.js';

/** The elements that stand as lines of their own in a text. */
const LINES = 'p, h1, h2, h3, h4, h5, h6, blockquote, ul, ol, pre, hr, div, table, figure';

const isLine = (node) => node.nodeType === 1 && node.matches(LINES);
const isEmpty = (node) => !node.textContent.trim() && !(node.nodeType === 1 && (node.matches('hr, img') || node.querySelector('hr, img')));

/**
 * The line of a text that holds `node`, by its last node: a paragraph, a whole list or quote, or bare words as far as the next line.
 * @param {HTMLElement} field The text
 * @param {Node|null} node
 * @returns {ChildNode|null} Null where the node stands outside the text
 */
export function lineOf(field, node) {
  if (!node || !field.contains(node)) return null;
  if (node === field) return field.lastChild;
  let top = node;
  while (top.parentNode !== field) top = top.parentNode;
  while (!isLine(top) && top.nextSibling && !isLine(top.nextSibling)) top = top.nextSibling;
  return top;
}

/**
 * The text cut after a line, for a block to stand between: each part's words and the height it takes as drawn; null where nothing but empty lines follows.
 * @param {HTMLElement} field
 * @param {ChildNode} line
 * @returns {{keep: string, rest: string, keepH: number, restH: number}|null}
 */
export function cutAfter(field, line) {
  const nodes = [...field.childNodes];
  const at = nodes.indexOf(line);
  const after = nodes.slice(at + 1);
  const first = after.findIndex((node) => !isEmpty(node));
  if (at < 0 || first < 0) return null;
  const words = (list) => {
    const part = document.createElement('div');
    part.append(...list.map((node) => node.cloneNode(true)));
    return storedDocHtml(part);
  };
  /** The top and the bottom of some nodes as drawn; the space between two lines draws nothing. */
  const drawn = (list) => {
    const boxes = list.map((node) => {
      const range = document.createRange();
      range.selectNode(node);
      return range.getBoundingClientRect();
    }).filter((box) => box.height > 0);
    return { top: Math.min(...boxes.map((box) => box.top)), bottom: Math.max(...boxes.map((box) => box.bottom)) };
  };
  // An empty line the caret stands on gives its place to the block, unless it is all there is above it.
  const kept = nodes.slice(0, at + 1);
  if (isEmpty(line) && kept.some((node) => !isEmpty(node))) kept.pop();
  const box = field.getBoundingClientRect();
  const style = getComputedStyle(field);
  const px = (name) => Number.parseFloat(style[name]) || 0;
  const foot = px('paddingBottom') + px('borderBottomWidth');
  const head = px('paddingTop') + px('borderTopWidth');
  const above = drawn(kept);
  const below = drawn(after.slice(first));
  return {
    keep: words(kept),
    rest: words(after.slice(first)),
    keepH: Math.ceil(Math.max(above.bottom, box.top + head) - box.top + foot),
    restH: Math.ceil(below.bottom - below.top + head + foot),
  };
}

/**
 * A line drawn across the text after the one the caret stands on, or in its place where that is empty, with a line under it for the writing to go on in.
 * @param {HTMLElement} field
 * @param {ChildNode} line
 * @returns {Node} The line under it, where the caret goes
 */
export function putRule(field, line) {
  const rule = document.createElement('hr');
  if (isEmpty(line)) line.replaceWith(rule);
  else line.after(rule);
  let next = rule.nextSibling;
  while (next && next.nodeType === 3 && !next.textContent.trim()) next = next.nextSibling;
  if (next && !(next.nodeType === 1 && next.matches('hr'))) return next;
  const under = document.createElement('p');
  under.append(document.createElement('br'));
  rule.after(under);
  return under;
}

/**
 * How the site draws each level in a text: its face, size, weight and letters, line height and letter spacing, measured on a hidden copy beside the text.
 * @param {HTMLElement} field
 * @param {string[]} levels
 * @returns {Record<string, {font: string, size: number, weight: string, style: string, caps: string, transform: string, line: number|null, tracking: number}>}
 */
export function levelLooks(field, levels) {
  const copy = field.cloneNode(false);
  copy.removeAttribute('contenteditable');
  copy.removeAttribute('data-urd-writing');
  copy.setAttribute('aria-hidden', 'true');
  copy.style.cssText += '; position: absolute; visibility: hidden; height: 0; min-height: 0; overflow: hidden;';
  for (const level of levels) copy.append(document.createElement(level));
  field.after(copy);
  const out = {};
  levels.forEach((level, i) => {
    const s = getComputedStyle(copy.children[i]);
    const size = Number.parseFloat(s.fontSize) || 16;
    const line = Number.parseFloat(s.lineHeight);
    out[level] = {
      font: s.fontFamily, size, weight: s.fontWeight, style: s.fontStyle, caps: s.fontVariantCaps, transform: s.textTransform,
      line: Number.isFinite(line) ? Math.round(line / size * 100) / 100 : null, tracking: Math.round((Number.parseFloat(s.letterSpacing) || 0) * 10) / 10,
    };
  });
  copy.remove();
  return out;
}
