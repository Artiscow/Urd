/**
 * POST /api/github/commit: publishes as one commit. Body: { message, expect?, files }, each file written, deleted, moved or sent ahead.
 */
import { commitFiles, triggerDeploy } from '../../_lib/github.js';
import { requirePublisher } from '../../_lib/auth.js';
import { isAllowedPath, isDeletablePath, isAllowedMove, isPageIndexCopy } from '../../_lib/guard.js';
import { BLOB_SHA, COMMIT_BLOB_ROOM, aheadReceiptHolds, writeRefusal } from '../../_lib/publish-files.js';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export async function onRequestPost({ request, env }) {
  const auth = await requirePublisher(request, env);
  if (auth.response) return auth.response;
  const { config, token } = auth;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON in the request', code: 'badJson' }, 400);
  }
  const { message, files, expect } = body ?? {};
  if (typeof message !== 'string' || !message.trim()) {
    return json({ error: 'Commit message is missing', code: 'missingMessage' }, 400);
  }
  if (expect !== undefined && typeof expect !== 'string') {
    return json({ error: 'expect must be a commit sha', code: 'badExpect' }, 400);
  }
  if (!Array.isArray(files) || files.length === 0 || files.length > 200) {
    return json({ error: 'files must be a list of 1 to 200 files', code: 'badFiles' }, 400);
  }
  // The pictures this call turns into blobs itself; a publish with more sends them ahead (blobs.js).
  if (files.filter((f) => f?.encoding === 'base64' && typeof f.content === 'string').length > COMMIT_BLOB_ROOM) {
    return json({ error: `One call can send at most ${COMMIT_BLOB_ROOM} images`, code: 'tooManyBlobs', count: COMMIT_BLOB_ROOM }, 400);
  }
  const written = [];
  for (const file of files) {
    // A move (from) is checked on its own: a file in media/ to another path in media/ with the same extension. A sha from the client is never read.
    if (typeof file?.from === 'string') {
      if (typeof file.path !== 'string' || !isAllowedMove(file.from, file.path)) {
        return json({ error: `The file '${file.from}' cannot be moved to '${file.path}'`, code: 'moveNotAllowed', path: file.path }, 400);
      }
      written.push({ path: file.path, from: file.from });
      continue;
    }
    // A deletion (delete: true) may also take a plugin's whole folder; a write never goes there.
    if (file?.delete === true) {
      if (typeof file.path !== 'string' || !isDeletablePath(file.path)) {
        return json({ error: `The path '${file.path}' cannot be published from here`, code: 'pathNotAllowed', path: file.path }, 400);
      }
      written.push({ path: file.path, delete: true });
      continue;
    }
    // A page's copy of index.html (<slug>/index.html) is written from the index.html the repository holds, never from what is sent.
    if (typeof file?.path === 'string' && typeof file.content === 'string' && isAllowedPath(file.path) && isPageIndexCopy(file.path)) {
      written.push({ path: file.path, copyOf: 'index.html' });
      continue;
    }
    // A picture sent ahead is taken by its blob only where its receipt is the one blobs.js made for this path and blob.
    if (typeof file?.path === 'string' && typeof file.content !== 'string' && typeof file.sha === 'string') {
      if (!isAllowedPath(file.path)) return json({ error: `The path '${file.path}' cannot be published from here`, code: 'pathNotAllowed', path: file.path }, 400);
      if (!BLOB_SHA.test(file.sha) || !(await aheadReceiptHolds(config.clientSecret, file.path, file.sha, file.receipt))) {
        return json({ error: `The image '${file.path}' was not sent ahead by this site`, code: 'badReceipt', path: file.path }, 400);
      }
      written.push({ path: file.path, ahead: file.sha });
      continue;
    }
    const refused = writeRefusal(file);
    if (refused) return json(refused, 400);
    written.push({ path: file.path, content: file.content, encoding: file.encoding === 'base64' ? 'base64' : 'utf-8' });
  }

  // The editor's paths are relative to the site: the repository's root folder is prefixed here, after the checks above.
  const prefix = (path) => `${config.rootDir}/${path}`;
  const repoFiles = config.rootDir
    ? written.map((f) => ({ ...f, path: prefix(f.path), ...(typeof f.from === 'string' ? { from: prefix(f.from) } : {}), ...(f.copyOf ? { copyOf: prefix(f.copyOf) } : {}) }))
    : written;

  try {
    // expect: the HEAD the editor's conflict check gave; any other HEAD answers 409.
    const { sha } = await commitFiles(token, config, { message, files: repoFiles, expect });
    await triggerDeploy(env);
    return json({ sha });
  } catch (err) {
    // 409 from the expect check, or 422 non-fast-forward from the ref update (someone managed to publish inside the commit window itself).
    if (err.status === 409 || (err.status === 422 && /fast.?forward/i.test(err.message))) {
      return json({ error: 'Someone just published - try publishing again', code: 'publishRace' }, 409);
    }
    // A move of a file the repository does not hold: the editor's listing is stale.
    if (err.code === 'moveMissing') {
      return json({ error: err.message, code: 'moveMissing' }, 400);
    }
    console.error('Urd publish:', err.message);
    // GitHub is down or out of reach: the editor says so and offers the publish again.
    if (err.status >= 500 || err.unreached) return json({ error: 'GitHub is unavailable right now - try again shortly', code: 'githubUnavailable' }, 503);
    // GitHub's actual response is shown to the signed-in editor - without it debugging is impossible.
    // The token is never part of the message.
    return json({ error: `Could not commit to GitHub: ${err.message}`, code: 'commitFailed', detail: err.message }, 502);
  }
}
