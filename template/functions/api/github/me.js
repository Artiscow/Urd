/**
 * GET /api/github/me: whether someone is signed in and may publish, and what keeps anyone from it; renews a sign-in falling due, and ends one off the list.
 */
import { cfg, currentUser } from '../../_lib/github.js';
import { readCookie } from '../../_lib/cookies.js';
import { allowedLogins, isAllowedLogin } from '../../_lib/guard.js';
import { SESSION_COOKIE, RENEW_SOON, readRenewal, renewDue, renewIn, renewToken, revokeToken, sessionCookies, endSessionCookies, nowSeconds } from '../../_lib/session.js';

const json = (body, status = 200, cookies = []) => {
  const headers = new Headers({ 'content-type': 'application/json' });
  for (const cookie of cookies) headers.append('set-cookie', cookie);
  return new Response(JSON.stringify(body), { status, headers });
};

/** The answer's part for who is not signed in: `empty` where nobody is on the list, or `setup`, the error for the first variable missing. */
function signedOut(env, more = {}) {
  const answer = { loggedIn: false, ...more };
  if (!allowedLogins(env).length) return { ...answer, empty: true };
  try {
    cfg(env);
    return answer;
  } catch (err) {
    return { ...answer, setup: { error: err.message, code: err.code, key: err.key } };
  }
}

/** The answer where GitHub gave none: who is signed in is not known, and no cookie is ended. */
const noAnswer = (cookies) => json({ error: 'GitHub is unavailable right now', code: 'githubUnavailable' }, 503, cookies);

export async function onRequestGet({ request, env }) {
  let token = readCookie(request, SESSION_COOKIE);
  const renewal = readRenewal(request);
  if (!token && !renewal) return json(signedOut(env));

  const now = nowSeconds();
  let expiresAt = renewal?.expiresAt;
  let cookies = [];
  let renewFailed = false;
  let unanswered = false;
  const lead = new URL(request.url).searchParams.get('soon') === '1' ? RENEW_SOON : 0;
  const fromSite = ['same-origin', 'none', null].includes(request.headers.get('sec-fetch-site'));
  if (renewal && fromSite && (!token || renewDue(renewal.expiresAt, now, lead))) {
    let answer = null;
    try {
      answer = await renewToken(cfg(env), renewal.refreshToken);
    } catch (err) {
      // Without GitHub's answer, or with the app not configured, the sign-in is read as it stands.
      unanswered = Boolean(err.unanswered);
    }
    if (answer) {
      token = answer.access_token;
      cookies = sessionCookies(answer, now);
      expiresAt = Number.isInteger(Number(answer.expires_in)) && Number(answer.expires_in) > 0 ? now + Number(answer.expires_in) : undefined;
    } else {
      renewFailed = true;
    }
  }
  if (!token && unanswered) return noAnswer(cookies);
  if (!token) return json(signedOut(env, renewFailed ? { renewFailed } : {}), 200, cookies);

  try {
    const user = await currentUser(token);
    if (!isAllowedLogin(user.login, env)) {
      try {
        await revokeToken(cfg(env), token);
      } catch { /* the app not configured: the cookies end all the same */ }
      return json(signedOut(env, { refused: true }), 200, endSessionCookies());
    }
    return json({
      loggedIn: true,
      login: user.login,
      allowed: true,
      ...(allowedLogins(env).length === 1 ? { alone: true } : {}),
      ...(expiresAt ? { renewIn: renewIn(expiresAt, now) } : {}),
    }, 200, cookies);
  } catch (err) {
    // Only GitHub's 401 means signed out, and not where a renewal got no answer; anything else is GitHub trouble.
    if (err.status === 401 && !unanswered) return json(signedOut(env, renewFailed ? { renewFailed } : {}), 200, cookies);
    return noAnswer(cookies);
  }
}
