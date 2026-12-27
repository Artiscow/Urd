/**
 * The number written in a field, with a comma or a full stop and with or without its unit; null where there is none, so the field keeps its value.
 * @param {string} text
 * @returns {number|null}
 */
export function typedNumber(text) {
  const digits = `${text ?? ''}`.replace(',', '.').replace(/[^\d.+-]/g, '');
  const n = Number(digits);
  return digits && Number.isFinite(n) ? n : null;
}
