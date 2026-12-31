/**
 * GET /api/github/access: who can publish the site, for someone who can: { logins: [{ login, last, standing }], kept, whole, repo, owner: { login, kind } }.
 */
import { gh, latestPublishes, PUBLISHES_KEPT } from '../../_lib/github.js';
import { requirePublisher } from '../../_lib/auth.js';
import { allowedLogins } from '../../_lib/guard.js';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

/** How many logins GitHub is asked about, so one call stays within the requests a function may make. */
const ASKED_ABOUT = 20;

/**
 * How a login stands with the repository: it may write, may not, is no user on GitHub, or GitHub does not tell.
 * @returns {Promise<'writes'|'reads'|'noUser'|'unknown'>}
 */
async function standingOf(token, repo, login) {
  const name = encodeURIComponent(login);
  try {
    const { permission } = await gh(token, `/repos/${repo}/collaborators/${name}/permission`);
    return permission === 'admin' || permission === 'write' ? 'writes' : 'reads';
  } catch (err) {
    if (err.status !== 404) return 'unknown';
  }
  try {
    await gh(token, `/users/${name}`);
    return 'unknown';
  } catch (err) {
    return err.status === 404 ? 'noUser' : 'unknown';
  }
}

export async function onRequestGet({ request, env }) {
  const logins = allowedLogins(env);
  if (!logins.length) {
    return json({ error: 'Publishing is not configured: the environment variable ALLOWED_LOGINS is missing', code: 'setupMissingEnv', key: 'ALLOWED_LOGINS' }, 503);
  }
  const { config, token, user, response } = await requirePublisher(request, env);
  if (response) return response;

  try {
    const [repo, publishes, standings] = await Promise.all([
      gh(token, `/repos/${config.repo}`),
      latestPublishes(token, config),
      Promise.all(logins.map((login, i) => (i < ASKED_ABOUT ? standingOf(token, config.repo, login) : 'unknown'))),
    ]);
    // GitHub tells the standing of others to someone who may write alone, and a reader's own with the repository.
    const own = logins.findIndex((login) => login.toLowerCase() === user.login.toLowerCase());
    if (typeof repo.permissions?.push === 'boolean') standings[own] = repo.permissions.push ? 'writes' : 'reads';
    const lastOf = (login) => publishes.find((c) => c.author?.login?.toLowerCase() === login.toLowerCase())?.commit.author?.date ?? null;
    return json({
      logins: logins.map((login, i) => ({ login, last: lastOf(login), standing: standings[i] })),
      // How many of the latest publishes `last` is read from.
      kept: PUBLISHES_KEPT,
      // Fewer publishes than the history holds are all there are, so a login not among them has never published.
      whole: publishes.length < PUBLISHES_KEPT,
      repo: repo.full_name,
      owner: { login: repo.owner.login, kind: repo.owner.type === 'Organization' ? 'organisation' : 'person' },
    });
  } catch (err) {
    if (err.status === 401) return json({ error: 'Invalid or expired sign-in', code: 'loginExpired' }, 401);
    console.error('Urd access: GitHub answered', err.status ?? 'nothing');
    if (err.status >= 400 && err.status < 500 && err.status !== 429) return json({ error: 'Could not read who can publish from GitHub', code: 'accessFailed' }, 502);
    return json({ error: 'GitHub is unavailable right now - try again shortly', code: 'githubUnavailable' }, 503);
  }
}
