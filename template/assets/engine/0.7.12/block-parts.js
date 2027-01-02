/** Which part of a block a press on the page lands on, for the parts that have settings of their own in Design (the editor's menu/parts.js). */

/** What on the page belongs to each part, by the block's type; a calendar's texts carry their part in a class (calendar.js `field`). */
const PARTS = {
  ribbon: [['ribbon-stripes', '.urd-ribbon-thin'], ['ribbon-text', '.urd-ribbon-track']],
};
const CAL_TEXT = /^urd-cal-f-([a-z]+)$/;

/**
 * The id of the part under a press, or null where it lands on none.
 * @param {string} type The block's type
 * @param {Element|null} target
 * @returns {string|null}
 */
export function partAt(type, target) {
  if (type === 'calendar') {
    const text = target?.closest('[class*="urd-cal-f-"]');
    const key = text && [...text.classList].map((name) => CAL_TEXT.exec(name)?.[1]).find(Boolean);
    return key ? `cal-text-${key}` : null;
  }
  return PARTS[type]?.find(([, selector]) => target?.closest(selector))?.[0] ?? null;
}
