/**
 * What the Access tab says of each login, and where its buttons lead at Cloudflare and GitHub.
 */

/** Cloudflare's own page of the account's projects, where the site's settings hold the list of logins. */
export const CLOUDFLARE_URL = 'https://dash.cloudflare.com/?to=/:account/workers-and-pages';

/**
 * When a login last published, as the key of its words: a day, never, or longer ago than the history reaches.
 * @param {{last: string|null}} person
 * @param {boolean} whole Whether the history holds every publish
 */
export const lastKey = (person, whole) => (person.last ? 'access.last' : whole ? 'access.never' : 'access.older');

/** What is wrong with a login, as { key, tone } for the line on its card; null where nothing is, or GitHub does not tell. */
export function faultOf(person) {
  if (person.standing === 'noUser') return { key: 'access.noUser', tone: 'error' };
  if (person.standing === 'reads') return { key: 'access.noWrite', tone: 'warn' };
  return null;
}

/**
 * The tab's ways to GitHub: the repository, who has access to it, and an organisation's audit log or, with a person as owner, the reader's own security log.
 * @param {{repo: string, owner: {login: string, kind: string}}} access
 * @returns {{repo: string, people: string, log: string}}
 */
export function githubLinks({ repo, owner }) {
  const at = `https://github.com/${repo.split('/').map(encodeURIComponent).join('/')}`;
  const log = owner.kind === 'organisation' ? `https://github.com/organizations/${encodeURIComponent(owner.login)}/settings/audit-log` : 'https://github.com/settings/security-log';
  return { repo: at, people: `${at}/settings/access`, log };
}
