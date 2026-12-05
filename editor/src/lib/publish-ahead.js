/**
 * The pictures a publish sends ahead of its commit (functions/api/github/blobs.js): none while the commit's own call has room for them all.
 */

/** The pictures one call to blobs.js takes (AHEAD_BATCH in functions/_lib/publish-files.js). */
export const AHEAD_BATCH = 20;

/** The pictures the commit's own call takes (COMMIT_BLOB_ROOM in functions/_lib/publish-files.js). */
export const COMMIT_BLOB_ROOM = 20;

/**
 * The batches of pictures to send ahead: those beyond the commit's room, in calls of AHEAD_BATCH; the commit keeps the rest.
 * @param {Array<{path: string, content?: string, encoding?: string, delete?: boolean, from?: string}>} files
 * @returns {Array<Array<{path: string, content: string, encoding: 'base64'}>>}
 */
export function picturesAhead(files) {
  const pictures = files.filter((f) => f.encoding === 'base64' && typeof f.content === 'string' && f.delete !== true && f.from === undefined);
  const ahead = pictures.slice(0, Math.max(0, pictures.length - COMMIT_BLOB_ROOM));
  const batches = [];
  for (let i = 0; i < ahead.length; i += AHEAD_BATCH) {
    batches.push(ahead.slice(i, i + AHEAD_BATCH).map(({ path, content }) => ({ path, content, encoding: 'base64' })));
  }
  return batches;
}
