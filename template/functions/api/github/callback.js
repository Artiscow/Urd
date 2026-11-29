/**
 * GET /api/github/callback: checks the OAuth state, trades the code for a token, and signs in a login on the site's list (cookie urd_gh); any other is refused.
 */
import { cfg, currentUser } from '../../_lib/github.js';
import { expireCookie, readCookie } from '../../_lib/cookies.js';
import { isAllowedLogin } from '../../_lib/guard.js';
import { sessionCookies, revokeToken, nowSeconds } from '../../_lib/session.js';

export async function onRequestGet({ request, env }) {
  let config;
  try {
    config = cfg(env);
  } catch (err) {
    return new Response(err.message, { status: 503 });
  }

  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  if (!code || !state || state !== readCookie(request, 'urd_state')) {
    return new Response('Invalid OAuth state (try signing in again)', { status: 400 });
  }

  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code,
    }),
  });
  // An error status or an HTML page from GitHub refuses the sign-in.
  let answer;
  try {
    if (tokenRes.ok) answer = await tokenRes.json();
  } catch { /* an unreadable response is treated as a rejected sign-in */ }
  if (typeof answer?.access_token !== 'string' || !answer.access_token) {
    return new Response('GitHub rejected the sign-in (expired code?)', { status: 401 });
  }

  // Who signed in is asked of GitHub with the new token; without an answer nobody is signed in, and the token is revoked.
  let user;
  try {
    user = await currentUser(answer.access_token);
  } catch (err) {
    if (err.status === 401) return new Response('GitHub rejected the sign-in (expired code?)', { status: 401 });
    await revokeToken(config, answer.access_token);
    return new Response('GitHub is unavailable right now (try signing in again)', { status: 503 });
  }
  if (!isAllowedLogin(user.login, env)) {
    await revokeToken(config, answer.access_token);
    const refused = new Headers({ location: '/admin/?signin=refused' });
    refused.append('set-cookie', expireCookie('urd_state'));
    return new Response(null, { status: 302, headers: refused });
  }

  const headers = new Headers({ location: '/admin/' });
  for (const cookie of sessionCookies(answer, nowSeconds())) headers.append('set-cookie', cookie);
  headers.append('set-cookie', expireCookie('urd_state'));
  return new Response(null, { status: 302, headers });
}
