/**
 * What a typed place is: a point the text or the link holds, words to look up, or a link no place can be read from.
 */
import { parseLocation } from '$engine/osm.js';

/** An address on the web, with or without its first part. */
const LINK = /^(?:https?:\/\/|www\.|[a-z0-9-]+(?:\.[a-z0-9-]+)+\/)/i;

/**
 * @param {string} raw
 * @returns {{kind: 'none'}|{kind: 'point', lat: number, lon: number, zoom: number|null}|{kind: 'link'}|{kind: 'words'}}
 */
export function readPlace(raw) {
  if (!raw) return { kind: 'none' };
  const point = parseLocation(raw);
  if (point) return { kind: 'point', ...point };
  return { kind: LINK.test(raw) ? 'link' : 'words' };
}
