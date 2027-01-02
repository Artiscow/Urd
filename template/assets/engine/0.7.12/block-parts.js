/** Which part or entry of a block a press on the page lands on, for those with settings of their own (the editor's menu/parts.js and menu/entries.js). */

/** What the id of an entry of a block's list starts with, before what the block names it by (`data-entry`). */
export const ENTRY = 'entry:';

/** What on the page belongs to each part, by the block's type; a calendar's texts carry their part in a class (calendar.js `field`). */
const PARTS = {
  ribbon: [['ribbon-stripes', '.urd-ribbon-thin'], ['ribbon-text', '.urd-ribbon-track']],
};
const CAL_TEXT = /^urd-cal-f-([a-z]+)$/;

/**
 * The id of the part under a press, or in Content of the entry, or null where it lands on none.
 * @param {string} type The block's type
 * @param {Element|null} target
 * @param {'style'|'content'} [area] The area of the settings that stands open
 * @returns {string|null}
 */
export function partAt(type, target, area = 'style') {
  if (area === 'content') {
    const entry = target?.closest('[data-entry]');
    return entry ? `${ENTRY}${entry.dataset.entry}` : null;
  }
  if (type === 'calendar') {
    const text = target?.closest('[class*="urd-cal-f-"]');
    const key = text && [...text.classList].map((name) => CAL_TEXT.exec(name)?.[1]).find(Boolean);
    return key ? `cal-text-${key}` : null;
  }
  return PARTS[type]?.find(([, selector]) => target?.closest(selector))?.[0] ?? null;
}
