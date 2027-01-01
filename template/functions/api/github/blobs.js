/**
 * POST /api/github/blobs: the pictures of a publish too large for one call, made blobs ahead of its commit. Body: { files: [{path, content, encoding}] }.
 */
import { gh } from '../../_lib/github.js';
import { requirePublisher } from '../../_lib/auth.js';
import { isPageIndexCopy } from '../../_lib/guard.js';
import { AHEAD_BATCH, aheadReceipt, writeRefusal } from '../../_lib/publish-files.js';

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
  const files = body?.files;
  if (!Array.isArray(files) || files.length === 0) {
    return json({ error: 'files must be a list of 1 to 200 files', code: 'badFiles' }, 400);
  }
  if (files.length > AHEAD_BATCH) {
    return json({ error: `One call can send at most ${AHEAD_BATCH} images`, code: 'tooManyBlobs', count: AHEAD_BATCH }, 400);
  }
  for (const file of files) {
    // Only a file sent as base64 travels ahead, and never a page's copy of index.html, which the commit takes from the repository.
    if (file?.encoding !== 'base64' || typeof file.path !== 'string' || isPageIndexCopy(file.path)) {
      return json({ error: 'Each file needs path, and content (or delete: true, or from)', code: 'badFileEntry' }, 400);
    }
    const refused = writeRefusal(file);
    if (refused) return json(refused, 400);
  }

  try {
    const blobs = [];
    for (const file of files) {
      const { sha } = await gh(token, `/repos/${config.repo}/git/blobs`, {
        method: 'POST',
        body: JSON.stringify({ content: file.content, encoding: 'base64' }),
      });
      blobs.push({ path: file.path, sha, receipt: await aheadReceipt(config.clientSecret, file.path, sha) });
    }
    return json({ blobs });
  } catch (err) {
    console.error('Urd publish, pictures ahead:', err.message);
    if (err.status >= 500 || err.unreached) return json({ error: 'GitHub is unavailable right now - try again shortly', code: 'githubUnavailable' }, 503);
    return json({ error: `Could not send the images to GitHub: ${err.message}`, code: 'blobsFailed', detail: err.message }, 502);
  }
}
