/**
 * A publish too large for one call on Cloudflare's free plan (at most 50 subrequests a call): the pictures beyond the commit's room go ahead through
 * api/github/blobs.js, each coming back with a receipt the commit takes it by, and every call stays under the limit. GitHub is a stand-in fetch.
 */
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost as commit } from '../template/functions/api/github/commit.js';
import { onRequestPost as blobs } from '../template/functions/api/github/blobs.js';
import * as server from '../template/functions/_lib/publish-files.js';
import * as editor from '../editor/src/lib/publish-ahead.js';

const ORIGIN = 'https://site.pages.dev';
const ENV = { GITHUB_REPO: 'site/repo', GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'secret', ALLOWED_LOGINS: 'owner' };
/** The free plan's subrequests a call. */
const LIMIT = 50;
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

/** A stand-in GitHub that counts the calls; a blob is named by its content, as git names it. */
function github() {
  const seen = { calls: 0, blobs: [], tree: null };
  globalThis.fetch = async (url, init = {}) => {
    seen.calls += 1;
    const path = new URL(String(url)).pathname;
    const method = init.method ?? 'GET';
    if (path === '/user') return reply({ login: 'owner' });
    if (path.endsWith('/git/ref/heads/main')) return reply({ object: { sha: 'c0' } });
    if (path.endsWith('/git/commits/c0')) return reply({ tree: { sha: 't0' } });
    if (path.endsWith('/git/blobs') && method === 'POST') {
      const { content } = JSON.parse(init.body);
      seen.blobs.push(content);
      return reply({ sha: Buffer.from(content).toString('hex').padEnd(40, '0').slice(0, 40) }, 201);
    }
    if (path.endsWith('/git/trees') && method === 'POST') { seen.tree = JSON.parse(init.body).tree; return reply({ sha: 't1' }, 201); }
    if (path.endsWith('/git/commits') && method === 'POST') return reply({ sha: 'c1' }, 201);
    if (path.endsWith('/git/refs/heads/main')) return reply({ object: { sha: 'c1' } });
    return reply({ message: 'unexpected' }, 404);
  };
  return seen;
}

const request = (path, body) => new Request(`${ORIGIN}${path}`, {
  method: 'POST',
  headers: { cookie: 'urd_gh=tok', 'sec-fetch-site': 'same-origin', 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

/** A picture of its own content. */
const picture = (i) => ({ path: `media/p${i}.png`, content: Buffer.from(`picture ${i}`).toString('base64'), encoding: 'base64' });

test('the editor and the functions count the same room and batch', () => {
  assert.equal(editor.AHEAD_BATCH, server.AHEAD_BATCH);
  assert.equal(editor.COMMIT_BLOB_ROOM, server.COMMIT_BLOB_ROOM);
  assert.ok(server.AHEAD_BATCH + 1 <= LIMIT && server.COMMIT_BLOB_ROOM + 8 <= LIMIT);
});

test('nothing goes ahead while the commit has room, and the pictures beyond it go in batches; text, deletions and moves stay with the commit', () => {
  const text = { path: 'content/site.json', content: '{}' };
  assert.deepEqual(editor.picturesAhead([text, ...Array.from({ length: 20 }, (_, i) => picture(i))]), []);
  const batches = editor.picturesAhead([text, { path: 'media/x.png', delete: true }, { path: 'media/y.png', from: 'media/z.png' }, ...Array.from({ length: 65 }, (_, i) => picture(i))]);
  assert.deepEqual(batches.map((b) => b.length), [20, 20, 5]);
  assert.deepEqual(batches.flat().map((f) => f.path), Array.from({ length: 45 }, (_, i) => `media/p${i}.png`));
});

test('a publish of 200 changed files, 65 of them pictures, goes through as one commit with every call under the free plan\'s limit', async () => {
  const files = [
    ...Array.from({ length: 135 }, (_, i) => ({ path: `content/pages/p${i}.json`, content: `{"n":${i}}` })),
    ...Array.from({ length: 65 }, (_, i) => picture(i)),
  ];
  let sent = files;
  const counts = [];
  for (const batch of editor.picturesAhead(files)) {
    const seen = github();
    const res = await blobs({ request: request('/api/github/blobs', { files: batch }), env: ENV });
    assert.equal(res.status, 200);
    counts.push(seen.calls);
    const ahead = new Map((await res.json()).blobs.map((b) => [b.path, b]));
    sent = sent.map((f) => ahead.get(f.path) ?? f);
  }
  const seen = github();
  const res = await commit({ request: request('/api/github/commit', { message: 'Publish', files: sent }), env: ENV });
  assert.equal(res.status, 200);
  counts.push(seen.calls);
  assert.deepEqual(counts.filter((n) => n > LIMIT), [], `GitHub calls per call: ${counts.join(', ')}`);
  assert.equal(seen.tree.length, 200, 'one commit holds every file');
  assert.equal(seen.tree.filter((e) => typeof e.content === 'string').length, 135, 'the text stands in the tree');
  assert.equal(seen.blobs.length, 20, 'the commit posts only the pictures it has room for');
  assert.ok(seen.tree.filter((e) => e.path.startsWith('media/')).every((e) => server.BLOB_SHA.test(e.sha)));
});

test('a picture sent ahead is taken only by the receipt made for its path and blob', async () => {
  github();
  const res = await blobs({ request: request('/api/github/blobs', { files: [picture(1)] }), env: ENV });
  const [ahead] = (await res.json()).blobs;
  const other = await server.aheadReceipt('another secret', ahead.path, ahead.sha);
  const old = await server.aheadReceipt(ENV.GITHUB_CLIENT_SECRET, ahead.path, ahead.sha, Date.now() - (server.RECEIPT_HOLDS + 1) * 1000);
  const [made, mac] = ahead.receipt.split('.');
  for (const [name, file] of [
    ['no receipt', { path: ahead.path, sha: ahead.sha }],
    ['another path', { ...ahead, path: 'media/elsewhere.png' }],
    ['another blob', { ...ahead, sha: 'a'.repeat(40) }],
    ['another site\'s secret', { ...ahead, receipt: other }],
    ['not a blob\'s name', { ...ahead, sha: 'x' }],
    ['made over an hour ago', { ...ahead, receipt: old }],
    ['its time moved', { ...ahead, receipt: `${Number(made) + 1}.${mac}` }],
  ]) {
    const seen = github();
    const refused = await commit({ request: request('/api/github/commit', { message: 'Publish', files: [file] }), env: ENV });
    assert.equal(refused.status, 400, name);
    assert.equal((await refused.json()).code, 'badReceipt', name);
    assert.equal(seen.calls, 1, `${name}: nothing but the sign-in is asked`);
  }
  const seen = github();
  const taken = await commit({ request: request('/api/github/commit', { message: 'Publish', files: [ahead] }), env: ENV });
  assert.equal(taken.status, 200);
  assert.deepEqual(seen.tree, [{ path: ahead.path, mode: '100644', type: 'blob', sha: ahead.sha }]);
});

test('a call over its room is refused, and only pictures that pass the commit\'s own checks go ahead', async () => {
  github();
  let res = await commit({ request: request('/api/github/commit', { message: 'Publish', files: Array.from({ length: 21 }, (_, i) => picture(i)) }), env: ENV });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).code, 'tooManyBlobs');
  res = await blobs({ request: request('/api/github/blobs', { files: Array.from({ length: 21 }, (_, i) => picture(i)) }), env: ENV });
  assert.equal((await res.json()).code, 'tooManyBlobs');
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>').toString('base64');
  for (const [file, code] of [
    [{ path: 'content/site.json', content: '{}' }, 'badFileEntry'],
    [{ path: 'om-oss/index.html', content: 'PGh0bWw+', encoding: 'base64' }, 'badFileEntry'],
    [{ path: 'functions/api/x.js', content: 'eA==', encoding: 'base64' }, 'pathNotAllowed'],
    [{ path: 'media/x.svg', content: svg, encoding: 'base64' }, 'svgNotAllowed'],
  ]) {
    const seen = github();
    res = await blobs({ request: request('/api/github/blobs', { files: [file] }), env: ENV });
    assert.equal(res.status, 400, file.path);
    assert.equal((await res.json()).code, code, file.path);
    assert.equal(seen.blobs.length, 0, `${file.path}: no blob is made`);
  }
});
