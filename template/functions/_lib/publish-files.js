/**
 * The files a publish sends: the check a written file passes, the pictures one call turns into blobs, and the receipt of a picture sent ahead.
 */
import { isAllowedPath, isAllowedContent } from './guard.js';

/** The pictures one call to api/github/blobs.js takes: one subrequest each beside the sign-in's, under the free plan's cap of 50. */
export const AHEAD_BATCH = 20;

/** The pictures a commit's own call turns into blobs beside its own subrequests; a publish with more sends the rest ahead. */
export const COMMIT_BLOB_ROOM = 20;

/** A git blob's name: forty hex digits. */
export const BLOB_SHA = /^[0-9a-f]{40}$/;

/**
 * Why a written file may not be published, as the answer's body, or null where it may.
 * @param {{path?: unknown, content?: unknown, encoding?: unknown}} file
 * @returns {{error: string, code: string, path?: string}|null}
 */
export function writeRefusal(file) {
  if (typeof file?.path !== 'string' || typeof file.content !== 'string') {
    return { error: 'Each file needs path, and content (or delete: true, or from)', code: 'badFileEntry' };
  }
  if (!isAllowedPath(file.path)) return { error: `The path '${file.path}' cannot be published from here`, code: 'pathNotAllowed', path: file.path };
  // A PDF or an SVG in media/, a feed in content/, the sitemap and `_redirects` must be what their names say, and within their sizes.
  if (!isAllowedContent(file.path, file.content, file.encoding)) {
    if (file.path === '_redirects') return { error: 'The redirect file holds a line that is not a redirect Urd writes', code: 'redirectsNotAllowed', path: file.path };
    if (/\.svg$/i.test(file.path)) return { error: `The SVG '${file.path}' holds a script, a link that runs code or a declaration`, code: 'svgNotAllowed', path: file.path };
    if (/\.xml$/i.test(file.path)) return { error: `The file '${file.path}' holds a script, a stylesheet instruction or a declaration, or is not a feed or a sitemap`, code: 'xmlNotAllowed', path: file.path };
    return { error: `The file '${file.path}' is not a PDF, or is too large`, code: 'fileNotAllowed', path: file.path };
  }
  return null;
}

const encoder = new TextEncoder();

/** The key a receipt is made with: the site's GitHub client secret. */
function receiptKey(secret, use) {
  return crypto.subtle.importKey('raw', encoder.encode(String(secret)), { name: 'HMAC', hash: 'SHA-256' }, false, [use]);
}

/** How long a receipt holds, in seconds: a publish sends its pictures ahead moments before its commit. */
export const RECEIPT_HOLDS = 60 * 60;

/** What a receipt is made over: when it was made, its path and its blob. */
const receiptOf = (made, path, sha) => encoder.encode(`urd-picture-ahead\n${made}\n${path}\n${sha}`);

/**
 * The receipt of a picture sent ahead: when it was made, and an HMAC of that, its path and its blob, made again by the commit and never stored.
 * @param {string} secret
 * @param {string} path
 * @param {string} sha
 * @param {number} [now] Milliseconds
 * @returns {Promise<string>} `<seconds>.<base64url>`
 */
export async function aheadReceipt(secret, path, sha, now = Date.now()) {
  const made = Math.floor(now / 1000);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', await receiptKey(secret, 'sign'), receiptOf(made, path, sha)));
  return `${made}.${btoa(String.fromCharCode(...mac)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}

/**
 * Whether `receipt` is the one made for this path and blob, within the last RECEIPT_HOLDS seconds.
 * @param {string} secret
 * @param {string} path
 * @param {string} sha
 * @param {unknown} receipt
 * @param {number} [now] Milliseconds
 * @returns {Promise<boolean>}
 */
export async function aheadReceiptHolds(secret, path, sha, receipt, now = Date.now()) {
  const parts = typeof receipt === 'string' ? /^(\d{1,12})\.([A-Za-z0-9_-]{43})$/.exec(receipt) : null;
  if (!parts) return false;
  const age = now / 1000 - Number(parts[1]);
  if (age > RECEIPT_HOLDS || age < -60) return false;
  const bytes = Uint8Array.from(atob(parts[2].replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0));
  return crypto.subtle.verify('HMAC', await receiptKey(secret, 'verify'), bytes, receiptOf(parts[1], path, sha));
}
