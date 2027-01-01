/**
 * The commit each draft was begun from, for the check before a publish; kept in this browser, as a kept draft is as old after a reload.
 */
import { INDEX_PATH, LEGACY_INDEX_PATH, INDEX_DRAFT_KEY } from './collection-index.js';

const KEY = 'urd-publish-base';

/** The commit of a draft begun where the baseline could not be read. */
export const UNKNOWN = '';

/** The keys of the drafts stored in this browser. */
export const storedDrafts = () => Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter((key) => key?.startsWith('urd-draft-'));

/** What was kept: the baseline last known, the drafts begun from another commit, and one's own publishes, each by key. */
function readKept() {
  const held = (value) => (value && typeof value === 'object' ? value : {});
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return { base: typeof kept?.base === 'string' ? kept.base : null, begun: held(kept?.begun), mine: held(kept?.mine) };
  } catch {
    return { base: null, begun: {}, mine: {} };
  }
}

/** Keeps the baseline, or the last one known where it is null, the drafts begun from another commit, and one's own publishes. */
export function keepBase(base, begun, mine) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ base: base ?? readKept().base, begun, mine }));
  } catch { /* the storage is full: it holds for this session */ }
}

/** As the editor loads: the stored drafts, each with its own commit or the baseline of the session that left it. */
export function begunBefore() {
  const { base, begun } = readKept();
  return Object.fromEntries(storedDrafts().map((key) => [key, begun[key] ?? base]).filter(([, sha]) => sha !== null));
}

/** One's own last publish of each part, by key, as the session before left them: the commit, null where it was not told, and when. */
export const publishedBefore = () => readKept().mine;

/**
 * The commits of drafts an undo or a redo put back: as they were in the step, or one's own publish of the part since.
 * @param {{base: string|null, begun: Record<string, string>, at: number}} from How it stood as the step was made
 * @param {Record<string, {sha: string|null, at: number}>} mine
 * @param {string[]} keys
 * @returns {Array<[string, string]>} None for a draft whose commit was not known
 */
export const begunThen = (from, mine, keys) => keys
  .map((key) => [key, mine[key]?.at >= from.at ? mine[key].sha : from.begun[key] ?? from.base])
  .filter(([, sha]) => sha !== null);

/** The keys of the drafts a state of the undo history holds. */
export const keysIn = (state) => [
  ...[state.pageId, ...Object.keys(state.others ?? {})].filter(Boolean).map((id) => `urd-draft-${id}`),
  'urd-draft-site', INDEX_DRAFT_KEY, 'urd-draft-templates', 'urd-draft-plugins', 'urd-draft-redirects',
  ...Object.keys(state.collections ?? {}).map((id) => `urd-draft-collection-${id}`),
  ...Object.keys(state.templates ?? {}).map((id) => `urd-draft-template-${id}`),
];

/** As the baseline moves to one's own publish: what is held here and did not go stays on the commit it was begun from. */
export const heldBack = (begun, base, keys) => Object.fromEntries(keys.map((key) => [key, begun[key] ?? base ?? UNKNOWN]));

/**
 * The draft a file of a publish is written from, by its key; null for one built anew at each publish.
 * @param {{path: string, delete?: boolean}} file
 * @param {Array<{id: string, file: string}>} pages The pages the site has after the publish
 */
export function draftKeyOf(file, pages) {
  const { path } = file;
  const page = pages.find((p) => p.file === path);
  if (page) return `urd-draft-${page.id}`;
  if (['content/site.json', 'content/theme.css'].includes(path) || path.startsWith('content/pages/')) return 'urd-draft-site';
  if (['content/redirects.json', '_redirects'].includes(path)) return 'urd-draft-redirects';
  if (path.startsWith('plugins/')) return 'urd-draft-plugins';
  if ([INDEX_PATH, LEGACY_INDEX_PATH].includes(path)) return INDEX_DRAFT_KEY;
  if (path === 'content/maler.json') return 'urd-draft-templates';
  // A collection or a template taken away is the list's change.
  const [, folder, id] = /^content\/(samlinger|maler)\/(.+)\.(?:json|xml)$/.exec(path) ?? [];
  if (folder === 'samlinger') return file.delete && path.endsWith('.json') ? INDEX_DRAFT_KEY : `urd-draft-collection-${id}`;
  if (folder === 'maler') return file.delete ? 'urd-draft-templates' : `urd-draft-template-${id}`;
  return null;
}
