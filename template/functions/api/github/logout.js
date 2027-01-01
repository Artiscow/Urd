/**
 * POST /api/github/logout: expires the session cookies and revokes the sign-in at GitHub where it can.
 * A renewable one is renewed once and the new token revoked.
 */
import { cfg } from '../../_lib/github.js';
import { isCrossOrigin, isJsonRequest } from '../../_lib/auth.js';
import { readCookie } from '../../_lib/cookies.js';
import { SESSION_COOKIE, readRenewal, renewToken, revokeToken, endSessionCookies } from '../../_lib/session.js';

const json = (body, status = 200, cookies = []) => {
  const headers = new Headers({ 'content-type': 'application/json' });
  for (const cookie of cookies) headers.append('set-cookie', cookie);
  return new Response(JSON.stringify(body), { status, headers });
};

export async function onRequestPost({ request, env }) {
  const cross = isCrossOrigin({ secFetchSite: request.headers.get('sec-fetch-site'), origin: request.headers.get('origin'), url: request.url });
  if (cross) return json({ error: 'The request comes from the wrong site', code: 'wrongOrigin' }, 403);
  if (!isJsonRequest(request)) return json({ error: 'The request must be sent as JSON', code: 'notJson' }, 415);

  let config = null;
  try {
    config = cfg(env);
  } catch { /* the app not configured: the cookies are expired all the same */ }
  if (config) {
    let token = readCookie(request, SESSION_COOKIE);
    const renewal = readRenewal(request);
    if (renewal) {
      try {
        token = (await renewToken(config, renewal.refreshToken))?.access_token ?? token;
      } catch { /* GitHub did not answer: the sign-in the cookie holds is revoked as it stands */ }
    }
    if (token) await revokeToken(config, token);
  }
  return json({ signedOut: true }, 200, endSessionCookies());
}
