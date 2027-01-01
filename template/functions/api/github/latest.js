/**
 * GET /api/github/latest[?base=<sha>]: the publishing branch's HEAD and, with base, the files changed in base..HEAD, for the editor's conflict check.
 */
import { cfg, gh } from '../../_lib/github.js';
import { readCookie } from '../../_lib/cookies.js';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

/** The paths whose file differs between two commits, a file gone among them; null where GitHub cuts a list of files too. */
async function changedBetween(token, repo, base, head) {
  const trees = await Promise.all([base, head].map((sha) => gh(token, `/repos/${repo}/git/trees/${sha}?recursive=1`)));
  if (trees.some((tree) => tree.truncated || !Array.isArray(tree.tree))) return null;
  const [before, after] = trees.map((tree) => new Map(tree.tree.filter((entry) => entry.type !== 'tree').map((entry) => [entry.path, entry.sha])));
  return [...new Set([...before.keys(), ...after.keys()])].filter((path) => before.get(path) !== after.get(path));
}

export async function onRequestGet({ request, env }) {
  let config;
  try {
    config = cfg(env);
  } catch (err) {
    return json({ error: err.message, code: err.code, key: err.key }, 503);
  }

  const token = readCookie(request, 'urd_gh');
  if (!token) return json({ error: 'Not signed in', code: 'notLoggedIn' }, 401);

  try {
    const ref = await gh(token, `/repos/${config.repo}/git/ref/heads/${config.branch}`);
    const head = ref.object.sha;

    const base = new URL(request.url).searchParams.get('base');
    if (!base || base === head) return json({ head, changedFiles: [] });
    // base goes into the GitHub API path and must be a real commit sha, not arbitrary text.
    if (!/^[0-9a-f]{7,64}$/i.test(base)) return json({ error: 'Invalid base', code: 'badBase' }, 400);

    let diff;
    try {
      diff = await gh(token, `/repos/${config.repo}/compare/${base}...${head}`);
    } catch (err) {
      // HEAD has moved and what changed is unknown, as where base is gone from the repository: the editor asks the owner.
      console.error('Urd latest:', err.message);
      return json({ head, changedFiles: [], truncated: true });
    }
    // GitHub cuts the file list at 300: the two commits' files are then held against each other.
    const cut = (diff.files ?? []).length >= 300;
    const whole = cut ? await changedBetween(token, config.repo, base, head).catch(() => null) : null;
    // Report paths relative to the site (the same space the editor uses).
    const prefix = config.rootDir ? `${config.rootDir}/` : '';
    const changedFiles = (whole ?? (diff.files ?? []).map((f) => f.filename))
      .filter((name) => name.startsWith(prefix))
      .map((name) => name.slice(prefix.length));
    return json({ head, changedFiles, truncated: cut && !whole });
  } catch (err) {
    console.error('Urd latest:', err.message);
    return json({ error: 'Could not read repository status from GitHub', code: 'statusFailed' }, 502);
  }
}
