/**
 * The Access tab in Site: what the function tells of who can publish (api/github/access.js), what the tab says of it (editor/src/lib/access-model.js),
 * the words of its states in every admin language, and the guides' part on handing over the site. GitHub is a stand-in fetch; nothing leaves the machine.
 */
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onRequestGet as access } from '../template/functions/api/github/access.js';
import { onRequestGet as me } from '../template/functions/api/github/me.js';
import { faultOf, githubLinks, lastKey } from '../editor/src/lib/access-model.js';
import { handoverUrl, HANDOVER_PARTS } from '../editor/src/lib/help-links.js';
import { dayWords } from '../editor/src/lib/time-ago.js';
import { engineImport } from './_engine.mjs';

const ENV = { GITHUB_REPO: 'urd-il/site', GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'secret', ALLOWED_LOGINS: 'Kari, ola-h, ola-hh, per-k' };
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const realFetch = globalThis.fetch;
const realError = console.error;
afterEach(() => { globalThis.fetch = realFetch; console.error = realError; });

const commitOf = (login, date) => ({ sha: `${login}${date}`, commit: { message: 'x', author: { name: login, date } }, author: { login } });

/** A stand-in GitHub, where `answers` holds an address' own answer. Returns the addresses asked for. */
function github(answers = {}) {
  const asked = [];
  const all = {
    '/user': () => reply({ login: 'kari' }),
    '/repos/urd-il/site': () => reply({ full_name: 'urd-il/site', owner: { login: 'urd-il', type: 'Organization' } }),
    '/repos/urd-il/site/commits': () => reply([commitOf('kari', '2026-12-29T10:00:00Z'), commitOf('kari', '2026-12-01T10:00:00Z')]),
    '/repos/urd-il/site/collaborators/Kari/permission': () => reply({ permission: 'admin' }),
    '/repos/urd-il/site/collaborators/ola-h/permission': () => reply({ permission: 'write' }),
    '/repos/urd-il/site/collaborators/per-k/permission': () => reply({ permission: 'read' }),
    ...answers,
  };
  globalThis.fetch = async (url) => {
    const u = new URL(String(url));
    asked.push(u.pathname);
    return u.hostname === 'api.github.com' && all[u.pathname] ? all[u.pathname]() : reply({ message: 'Not Found' }, 404);
  };
  return asked;
}

const request = (path = 'access', headers = { cookie: 'urd_gh=tok' }) => new Request(`https://site.pages.dev/api/github/${path}`, { headers: { 'sec-fetch-site': 'same-origin', ...headers } });
const ask = (env = ENV, headers = undefined) => access({ request: request('access', headers), env });

test('each login on the list is told as it is written there, with its last publish and how GitHub has it', async () => {
  github();
  const res = await ask();
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), {
    logins: [
      { login: 'Kari', last: '2026-12-29T10:00:00Z', standing: 'writes' },
      { login: 'ola-h', last: null, standing: 'writes' },
      { login: 'ola-hh', last: null, standing: 'noUser' },
      { login: 'per-k', last: null, standing: 'reads' },
    ],
    kept: 15, whole: true, repo: 'urd-il/site', owner: { login: 'urd-il', kind: 'organisation' },
  });
});

test('a history that is full does not say a login never published, a person who owns the repository is told, and one unsure answer spoils nothing', async () => {
  github({
    '/repos/urd-il/site': () => reply({ full_name: 'urd-il/site', owner: { login: 'kari', type: 'User' } }),
    '/repos/urd-il/site/commits': () => reply(Array.from({ length: 15 }, (_, i) => commitOf('kari', `2026-12-${28 - i}T10:00:00Z`))),
    '/repos/urd-il/site/collaborators/ola-h/permission': () => reply({}, 500),
    '/users/ola-hh': () => reply({ login: 'ola-hh' }),
  });
  const data = await (await ask()).json();
  assert.equal(data.whole, false);
  assert.deepEqual(data.owner, { login: 'kari', kind: 'person' });
  assert.deepEqual(data.logins.map((p) => p.standing), ['writes', 'unknown', 'unknown', 'reads']);
});

test('someone on the list without write access is told so, though GitHub then tells of nobody else', async () => {
  const refused = () => reply({ message: 'Must have push access' }, 403);
  github({
    '/repos/urd-il/site': () => reply({ full_name: 'urd-il/site', owner: { login: 'urd-il', type: 'Organization' }, permissions: { push: false, pull: true } }),
    ...Object.fromEntries(['Kari', 'ola-h', 'ola-hh', 'per-k'].map((login) => [`/repos/urd-il/site/collaborators/${login}/permission`, refused])),
  });
  const data = await (await ask()).json();
  assert.deepEqual(data.logins.map((p) => p.standing), ['reads', 'unknown', 'unknown', 'unknown']);
});

test('a list not set up, signed out, a login off the list and GitHub not answering each have an answer of their own', async () => {
  const asked = github();
  const codeOf = async (res) => [res.status, (await res.json()).code];
  assert.deepEqual(await codeOf(await ask({ ...ENV, ALLOWED_LOGINS: ' , ' })), [503, 'setupMissingEnv']);
  assert.deepEqual(await codeOf(await ask(ENV, {})), [401, 'notLoggedIn']);
  assert.deepEqual(asked, [], 'GitHub is asked by someone signed in alone');
  assert.deepEqual(await codeOf(await ask({ ...ENV, ALLOWED_LOGINS: 'ola-h' })), [403, 'notAllowed']);
  assert.deepEqual(asked, ['/user'], 'nothing of the site is read for a login off the list');
  console.error = () => {};
  github({ '/repos/urd-il/site': () => reply({}, 503) });
  assert.deepEqual(await codeOf(await ask()), [503, 'githubUnavailable']);
  github({ '/repos/urd-il/site': () => reply({}, 401) });
  assert.deepEqual(await codeOf(await ask()), [401, 'loginExpired']);
  github({ '/repos/urd-il/site': () => reply({}, 404) });
  assert.deepEqual(await codeOf(await ask()), [502, 'accessFailed']);
});

test('the sign-in status says when one login alone is on the list, however often it is written', async () => {
  github();
  const alone = async (list) => (await (await me({ request: request('me'), env: { ...ENV, ALLOWED_LOGINS: list } })).json()).alone;
  assert.equal(await alone('Kari, kari'), true);
  assert.ok(!(await alone('Kari, ola-h')));
});

test('a login\'s words and mark follow what is known of it', () => {
  assert.equal(lastKey({ last: '2026-12-29T10:00:00Z' }, false), 'access.last');
  assert.equal(lastKey({ last: null }, true), 'access.never');
  assert.equal(lastKey({ last: null }, false), 'access.older');
  assert.deepEqual(['writes', 'unknown', 'noUser', 'reads'].map((standing) => faultOf({ standing })?.tone ?? null), [null, null, 'error', 'warn']);
});

test('the access log is the organisation\'s audit log, and the security log where a person owns the repository', () => {
  const org = { repo: 'urd-il/site', owner: { login: 'urd-il', kind: 'organisation' } };
  const person = { repo: 'Kari/site', owner: { login: 'Kari', kind: 'person' } };
  assert.deepEqual(githubLinks(org), { repo: 'https://github.com/urd-il/site', people: 'https://github.com/urd-il/site/settings/access', log: 'https://github.com/organizations/urd-il/settings/audit-log' });
  assert.equal(githubLinks(person).log, 'https://github.com/settings/security-log');
});

test('a day is told in days for a week, then by its date', () => {
  const now = new Date(2026, 11, 31, 9).getTime();
  const at = (day, hour = 23) => new Date(2026, 11, day, hour).getTime();
  assert.equal(dayWords(at(31, 1), 'en-GB', now), 'today');
  assert.equal(dayWords(at(29), 'en-GB', now), '2 days ago');
  assert.equal(dayWords(at(24), 'en-GB', now), '24 December 2026');
  assert.equal(dayWords(at(28), 'nb', now), 'for 3 døgn siden');
});

test('what the tab says in each of its states stands in every admin dictionary', async () => {
  const KEYS = ['panel.access', 'access.last', 'access.never', 'access.older', 'access.alone', 'access.aloneTold', 'access.noUser', 'access.noWrite', 'access.personOwns', 'access.local', 'access.signedOut', 'access.reading', 'api.accessFailed', 'api.githubUnavailable', 'api.setupMissingEnv', 'api.notAllowed', 'update.retry'];
  for (const lang of ['nb', 'en-GB', 'nn', 'se', 'tr']) {
    const { default: { strings } } = await engineImport(`locales/admin/${lang}.js`);
    assert.deepEqual(KEYS.filter((key) => !strings[key]), [], lang);
  }
});

test('every guide has its part on handing over the site, under the heading the tab leads to', () => {
  /** A heading's address on GitHub. */
  const slug = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s/g, '-');
  for (const [lang, part] of Object.entries(HANDOVER_PARTS)) {
    const guide = readFileSync(new URL(`../docs/languages/setup-publication/SETUP-${lang}.md`, import.meta.url), 'utf8');
    const heads = [...guide.matchAll(/^## (.+)$/gm)].map((m) => slug(m[1]));
    assert.equal(heads.filter((h) => h === part).length, 1, lang);
  }
  assert.equal(handoverUrl('0.7.12', 'sv'), 'https://github.com/Artiscow/Urd/blob/v0.7.12/docs/languages/setup-publication/SETUP-en-GB.md#handing-over-the-site');
  assert.ok(handoverUrl('0.7.12', 'se').endsWith(`SETUP-se.md#${encodeURIComponent(HANDOVER_PARTS.se)}`));
});
