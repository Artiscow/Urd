/**
 * The form's fields in the settings: what a field becomes when it is changed, and its options as the settings write them, one on each line.
 */

/** The kinds of field a visitor chooses in. */
export const OPTION_TYPES = new Set(['select', 'radio']);

/**
 * A field with a change made to it: a kind that takes options starts with the given ones where it has none, and other kinds keep theirs.
 * @param {object} field
 * @param {object} patch
 * @param {() => string[]} starters The options a field with none starts with
 * @returns {object}
 */
export function changedField(field, patch, starters) {
  const next = { ...field, ...patch };
  if ('type' in patch && OPTION_TYPES.has(next.type) && !next.options?.length) next.options = starters();
  return next;
}

/** The options written one on each line, as a list; an empty line is left out. */
export const optionsFrom = (text) => String(text ?? '').split('\n').map((line) => line.trim()).filter(Boolean);

/** The options as the settings write them, one on each line. */
export const optionsText = (options) => (options ?? []).join('\n');
