/** The small pictures a section's looks are chosen from: its themes and its edge shapes, drawn in the section's own colours. */
import { dividerPath } from '$engine/divider-model.js';

/** A colour as it is written in a picture's markup, without what could end it. */
const paint = (colour) => String(colour ?? '').replace(/["'<>&;]/g, '');

/** A hex colour with each of its digits, in small letters. */
const whole = (colour) => String(colour ?? '').toLowerCase().replace(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/, '#$1$1$2$2$3$3');

/** Whether two colours are one, however their hex is written. */
export const sameColour = (a, b) => whole(a) === whole(b);

/**
 * A section theme: a line of text, a card and a dot in the accent over its background.
 * @param {{ bg: string, surface: string, text: string, accent: string }} colours
 * @returns {string} SVG markup
 */
export function themePicture({ bg, surface, text, accent }) {
  return `<svg viewBox="0 0 84 58" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="-60" y="-60" width="204" height="178" style="fill:${paint(bg)}"/><rect x="9" y="11" width="48" height="5" rx="2.5" style="fill:${paint(text)}"/><rect x="9" y="32" width="36" height="15" rx="3" style="fill:${paint(surface)}"/><circle cx="69" cy="40" r="5.5" style="fill:${paint(accent)}"/></svg>`;
}

/** How much of a shape's width its picture shows: five of the zigzag's teeth, and the whole of any other. */
const SEEN = { zigzag: 250 };

/**
 * An edge's shape at the top or the bottom of a section; without a shape, the section alone.
 * @param {string} shape One of DIVIDER_SHAPES, or ''
 * @param {'top'|'bottom'} edge
 * @param {{ section: string, meets: string }} colours The section's own, and the one of what it meets there
 * @returns {string} SVG markup
 */
export function edgePicture(shape, edge, { section, meets }) {
  const drawn = shape
    ? `<svg x="0" y="${edge === 'top' ? 0 : 34}" width="84" height="24" viewBox="0 0 ${SEEN[shape] ?? 1200} 120" preserveAspectRatio="none"><path d="${dividerPath(shape)}"${edge === 'top' ? ' transform="translate(0 120) scale(1 -1)"' : ''} style="fill:${paint(meets)}"/></svg>`
    : '';
  return `<svg viewBox="0 0 84 58" preserveAspectRatio="none" aria-hidden="true"><rect width="84" height="58" style="fill:${paint(section)}"/>${drawn}</svg>`;
}
