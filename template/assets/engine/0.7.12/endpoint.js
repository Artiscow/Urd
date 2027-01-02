/**
 * How a form, an order and a newsletter sign-up are sent to an address of the owner's own.
 * Notes: docs/engine-notes/endpoint.md (Urd repository).
 */

/** The hosts whose scripts take a browser's JSON only when it is marked as plain text. */
const PLAIN_TEXT_HOSTS = ['script.google.com'];

/**
 * The request that sends `payload` as JSON to `endpoint`: marked as JSON, and as plain text for a Google Apps Script.
 * @param {string} endpoint
 * @param {object} payload
 * @returns {{method: 'POST', headers: Record<string, string>, body: string}}
 */
export function endpointRequest(endpoint, payload) {
  let host = '';
  try {
    host = new URL(endpoint).hostname;
  } catch { /* a path on the site itself */ }
  const type = PLAIN_TEXT_HOSTS.includes(host) ? 'text/plain;charset=utf-8' : 'application/json';
  return { method: 'POST', headers: { 'content-type': type }, body: JSON.stringify(payload) };
}
