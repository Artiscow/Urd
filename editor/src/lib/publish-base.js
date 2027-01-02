/**
 * The commit each draft was begun from, for the check before a publish; kept in this browser beside the drafts, which every tab of the admin shares.
 */
import { INDEX_PATH, LEGACY_INDEX_PATH, INDEX_DRAFT_KEY } from './collection-index.js';

export const BASE_KEY = 'urd-publish-base';

/** The commit of a draft begun where the baseline could not be read. */
export const UNKNOWN = '';

/** The keys of the drafts stored in this browser. */
export const storedDrafts = () => Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter((key) => key?.startsWith('urd-draft-'));

/** What was kept: the baseline last known, the commit of each stored draft, and one's own publishes, the two by key. */
function readKept() {
  const held = (value) => (value && typeof value === 'object' ? value : {});
  try {
    const kept = JSON.parse(localStorage.getItem(BASE_KEY) ?? 'null');
    return { base: typeof kept?.base === 'string' ? kept.base : null, begun: held(kept?.begun), mine: held(kept?.mine) };
  } catch {
    return { base: null, begun: {}, mine: {} };
  }
}

/** Changes what is kept through `fn`, on what stands there now, so what another tab kept stands. */
function change(fn) {
  const kept = readKept();
  const before = JSON.stringify(kept);
  fn(kept);
  const after = JSON.stringify(kept);
  if (after === before) return;
  try {
    localStorage.setItem(BASE_KEY, after);
  } catch { /* the storage is full: it holds for this session */ }
}

/** Keeps the baseline as the last one known. */
export const keepBase = (base) => change((kept) => { kept.base = base; });

/** Keeps the commits of the stored drafts named, by key; one without a commit is let go. */
export const keepBegun = (commits) => change(({ begun }) => {
  for (const [key, sha] of Object.entries(commits)) {
    if (sha === undefined || sha === null) delete begun[key];
    else begun[key] = sha;
  }
});

/** Keeps one's own publishes, by key. */
export const keepMine = (publishes) => change(({ mine }) => { Object.assign(mine, publishes); });

/** The commits of the stored drafts, by key, as the tab that wrote each of them kept it. */
export const keptBegun = () => readKept().begun;

/** As the editor loads: the stored drafts, each with its own commit or the baseline of the session that left it, kept so from now on. */
export function begunBefore() {
  const { base, begun } = readKept();
  const drafts = Object.fromEntries(storedDrafts().map((key) => [key, begun[key] ?? base]).filter(([, sha]) => sha !== null));
  change((kept) => { kept.begun = drafts; });
  return drafts;
}

/** The baseline last known in this browser, null for none. */
export const baseBefore = () => readKept().base;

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
