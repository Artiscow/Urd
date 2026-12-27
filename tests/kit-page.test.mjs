/**
 * The UI kit's page (editor/kit/, ADR-0039): the look its address asks for, the pieces it draws by level and name with their states, the row kit whole among them, that the admin never reads the folder, and that its server gives out nothing of the site but what the pieces ask for.
 * The page is compiled for the server through tests/_svelte-loader.mjs, so no effect and no startup runs.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer as createHttp, get } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import './_svelte-loader.mjs';
import { ENGINE_DIR } from './_engine.mjs';

const at = (path) => new URL(`../${path}`, import.meta.url);
const text = (path) => readFileSync(at(path), 'utf8');

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window = globalThis;
globalThis.innerWidth = 1600;
globalThis.innerHeight = 900;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location ??= { search: '', hash: '', origin: 'http://localhost', href: 'http://localhost/' };
globalThis.document ??= { documentElement: { dataset: {}, style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} } }, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

const { render } = await import('svelte/server');
const { lookFrom, addressOf, SCHEMES, DENSITIES, SMALL_TABS } = await import('../editor/kit/look.js');
const { THEME_IDS } = await import('../editor/src/lib/admin-themes.js');

test('the look stands in the address: every theme, scheme, density and colour of small tabs comes back, and what is left out or named wrongly is the default', () => {
  for (const theme of THEME_IDS) for (const scheme of SCHEMES) for (const density of DENSITIES) for (const tabs of SMALL_TABS) {
    assert.deepEqual(lookFrom(addressOf({ theme, scheme, density, tabs })), { theme, scheme, density, tabs });
  }
  assert.deepEqual(lookFrom(''), { theme: 'grey', scheme: 'dark', density: 'comfortable', tabs: 'grey' });
  assert.deepEqual(lookFrom('', { light: true }), { theme: 'grey', scheme: 'light', density: 'comfortable', tabs: 'grey' });
  assert.deepEqual(lookFrom('?theme=neon&scheme=dim&density=tight&tabs=blue'), lookFrom(''));
});

/** The page's levels, each its pieces as { name, from, states }, read from the drawn page. */
async function drawnLevels() {
  const { default: Kit } = await import('../editor/kit/Kit.svelte');
  const { body } = render(Kit);
  const levels = body.split(/<section aria-labelledby="kit-/).slice(1);
  return levels.map((level) => ({
    id: level.match(/^[\w-]+/)[0],
    pieces: level.split(/(?=<section class="piece)/).slice(1).map((piece) => ({
      id: piece.match(/ id="([^"]+)"/)[1],
      name: piece.match(/data-piece="([^"]+)"/)[1],
      from: piece.match(/<code[^>]*>([^<]+)</)[1],
      states: [...piece.matchAll(/data-state="([^"]+)"/g)].map((m) => m[1]),
    })),
  }));
}

test('the page draws the kit\'s three levels, each piece with a name of its own, the file that draws it, and its states', async () => {
  const levels = await drawnLevels();
  assert.deepEqual(levels.map(({ id }) => id), ['controls', 'rows', 'composite']);
  const pieces = levels.flatMap((level) => level.pieces);
  assert.equal(new Set(pieces.map(({ id }) => id)).size, pieces.length, 'every piece has an address of its own');
  for (const { name, from, states } of pieces) {
    const [file, inEngine] = from.split(', in the ');
    assert.ok(existsSync(inEngine ? new URL(file, ENGINE_DIR) : at(`editor/src/${file}`)), `${name}: ${from} is no file`);
    assert.ok(states.length > 0, `${name} shows no state`);
    assert.equal(new Set(states).size, states.length, `${name} names two states alike`);
  }
});

test('every control of the kit and every row of the row kit stands on the page, and a piece names a component the page draws', async () => {
  const drawn = new Set((await drawnLevels()).flatMap((level) => level.pieces.map(({ from }) => from)));
  const piecesIn = (folder) => readdirSync(at(`editor/src/lib/${folder}/`)).filter((name) => name.endsWith('.svelte'));
  assert.ok(piecesIn('kit').length >= 15 && piecesIn('rows').length > 15);
  assert.deepEqual(piecesIn('kit').filter((name) => !drawn.has(`lib/kit/${name}`)), []);
  assert.deepEqual(piecesIn('rows').filter((name) => !drawn.has(`lib/rows/${name}`)), []);
  const page = readdirSync(at('editor/kit/')).filter((name) => name.endsWith('.svelte')).map((name) => text(`editor/kit/${name}`)).join('\n');
  for (const from of [...drawn].filter((file) => file.endsWith('.svelte'))) {
    const name = page.match(new RegExp(`import (\\w+) from '\\.\\./src/${from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}';`))?.[1];
    assert.ok(name && page.includes(`<${name} `), `${from} is named and not drawn`);
  }
});

test('the admin never reads the page: its build starts in src/main.js, and nothing under editor/src/ names the page\'s folder', () => {
  assert.match(text('editor/vite.config.js'), /entry: 'src\/main\.js'/);
  const src = '../editor/src/';
  const files = readdirSync(new URL(src, import.meta.url), { recursive: true }).filter((name) => /\.(js|svelte|css)$/.test(name));
  assert.ok(files.length > 100);
  const reads = files.filter((name) => {
    const file = new URL(name, new URL(src, import.meta.url));
    return [...readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)].some((m) => new URL(m[1], file).href.startsWith(at('editor/kit/').href));
  });
  assert.deepEqual(reads, []);
  assert.match(JSON.parse(text('editor/package.json')).scripts.kit, /^vite kit\b/, 'one command opens the page');
});

test('the page\'s server answers with the page and what its pieces ask the site for, and with nothing else of the site', async () => {
  const { createServer } = await import('../editor/node_modules/vite/dist/node/index.js');
  const cacheDir = mkdtempSync(join(tmpdir(), 'urd-kit-test-'));
  const root = fileURLToPath(at('editor/kit/'));
  const vite = await createServer({ root, configFile: join(root, 'vite.config.js'), cacheDir, logLevel: 'silent', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, ws: false } });
  const http = createHttp(vite.middlewares);
  await new Promise((resolve) => http.listen(0, '127.0.0.1', resolve));
  try {
    // Sent as written: fetch would work out the dots before it asks.
    const status = (path) => new Promise((resolve, reject) => {
      get({ host: '127.0.0.1', port: http.address().port, path, agent: false }, (res) => { res.resume(); resolve(res.statusCode); }).on('error', reject);
    });
    const site = fileURLToPath(at('template/'));
    for (const path of ['/', '/main.js', '/assets/styles/base.css', '/assets/urd/locales/admin/en-GB.js', '/admin/designs/block-contact-card.webp']) assert.equal(await status(path), 200, path);
    for (const path of ['/urd.json', '/content/site.json', '/admin/index.html', '/functions/api/ics.js', '/assets/../urd.json', '/assets/%2e%2e/urd.json', `/@fs${site}urd.json`, `/@fs${site}content/site.json`]) assert.ok([403, 404].includes(await status(path)), `${path} is given out`);
  } finally {
    http.closeAllConnections();
    await new Promise((resolve) => http.close(resolve));
    await vite.close();
    rmSync(cacheDir, { recursive: true, force: true });
  }
});
