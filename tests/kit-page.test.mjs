/**
 * The UI kit's page (editor/kit/, ADR-0039): the look its address asks for, the pieces it draws by level and name with their states, every piece of the kit among them, the canvas's pieces each in a scene the engine draws, that the admin never reads the folder, and that its server gives out nothing of the site but what the pieces ask for.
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
import { CANVAS_MODULES, ENGINE_DIR } from './_engine.mjs';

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
      scenes: [...piece.matchAll(/<iframe src="\.\/(canvas|stage)\.html\?([^"]+)"/g)].map((m) => ({ on: m[1], asks: new URLSearchParams(m[2].replaceAll('&amp;', '&')) })),
    })),
  }));
}

test('the page draws the kit\'s three levels and the pieces on the canvas, each piece with a name of its own, the file that draws it, and its states', async () => {
  const levels = await drawnLevels();
  assert.deepEqual(levels.map(({ id }) => id), ['controls', 'rows', 'composite', 'canvas']);
  const pieces = levels.flatMap((level) => level.pieces);
  assert.equal(new Set(pieces.map(({ id }) => id)).size, pieces.length, 'every piece has an address of its own');
  for (const { name, from, states } of pieces) {
    const [file, inEngine] = from.split(', in the ');
    assert.ok(existsSync(inEngine ? new URL(file, ENGINE_DIR) : at(`editor/src/${file}`)), `${name}: ${from} is no file`);
    assert.ok(states.length > 0, `${name} shows no state`);
    assert.equal(new Set(states).size, states.length, `${name} names two states alike`);
  }
});

test('every piece of the kit stands on the page, and a piece names a component the page draws', async () => {
  const drawn = new Set((await drawnLevels()).flatMap((level) => level.pieces.map(({ from }) => from)));
  const piecesIn = (folder) => readdirSync(at(`editor/src/lib/${folder}/`)).filter((name) => name.endsWith('.svelte'));
  assert.ok(piecesIn('kit').length >= 35);
  assert.deepEqual(piecesIn('kit').filter((name) => !drawn.has(`lib/kit/${name}`)), []);
  // What the engine opens at a control, for the admin, the canvas and the plugins alike.
  assert.deepEqual(['tip.js', 'hint.js', 'dropdown.js', 'color-picker.js'].filter((name) => !drawn.has(`${name}, in the engine`)), []);
  const page = readdirSync(at('editor/kit/')).filter((name) => name.endsWith('.svelte')).map((name) => text(`editor/kit/${name}`)).join('\n');
  for (const from of [...drawn].filter((file) => file.endsWith('.svelte'))) {
    const name = page.match(new RegExp(`import (\\w+) from '\\.\\./src/${from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}';`))?.[1];
    assert.ok(name && page.includes(`<${name} `), `${from} is named and not drawn`);
  }
});

test('the canvas\'s pieces stand in scenes in the page\'s look, each drawn by the engine\'s own module, and every scene that is written is shown', async () => {
  const { pieces } = (await drawnLevels()).find(({ id }) => id === 'canvas');
  const drawnBy = pieces.map(({ from }) => from);
  const parts = CANVAS_MODULES.filter((name) => !['preview-edit.js', 'canvas-bar.js', 'phone-layout.js'].includes(name));
  assert.deepEqual(parts.filter((name) => !drawnBy.includes(`${name}, in the engine`)), [], 'a module that draws a part of the canvas is a piece');
  for (const on of ['canvas', 'stage']) {
    const script = text(`editor/kit/${on}.js`);
    const written = [...script.slice(script.indexOf('const SCENES = {')).matchAll(/^ {2}'?([\w-]+)'?: (?:async )?\(/gm)].map((m) => m[1]);
    const shown = pieces.flatMap(({ scenes }) => scenes).filter((scene) => scene.on === on);
    assert.deepEqual([...new Set(shown.map(({ asks }) => asks.get('scene')))].sort(), written.sort(), `${on}.js`);
    assert.ok(shown.every(({ asks }) => lookFrom(`?${asks}`).theme === asks.get('theme') && asks.has('scheme')), 'a scene is asked for in the page\'s look');
    for (const name of [...drawnBy].filter((from) => from.endsWith(', in the engine')).map((from) => from.split(',')[0])) {
      if (on === 'canvas') assert.ok(script.includes(`from '$engine/${name}';`), `${name} draws its scene`);
    }
  }
});

test('the sample menus on the page hold the rows the engine gives them, with their keys', async () => {
  const { MENUS } = await import('../editor/kit/menu-rows.js');
  const engine = readFileSync(new URL('preview-edit.js', ENGINE_DIR), 'utf8');
  const { default: words } = await import(new URL('locales/admin/en-GB.js', ENGINE_DIR));
  for (const [name, from] of [['block', 'function openContextMenu('], ['section', 'function openSectionContextMenu(']]) {
    const body = engine.slice(engine.indexOf(from), engine.indexOf('\n}\n', engine.indexOf(from)));
    const given = [...body.matchAll(/ item\(ta\(([^\n]*?)\), /g)].map((m) => [...m[1].matchAll(/'(canvas\.[\w.]+)'/g)].map((key) => key[1]));
    // A row with two names, by what it does now, and a paste that follows what was copied, are shown once.
    for (const row of MENUS[name].rows.filter(Boolean)) assert.ok(given.some((keys) => keys.includes(row[0])), `${name}: ${row[0]}`);
    const twins = { 'canvas.ctx.showMobile': true, 'canvas.ctx.unpinPhone': true, 'canvas.ctx.pasteSection': true };
    assert.deepEqual(given.flat().filter((key) => !twins[key]), MENUS[name].rows.filter(Boolean).map(([key]) => key), `${name}'s rows, in their order`);
    for (const row of MENUS[name].rows.filter(Boolean)) assert.ok(JSON.stringify(words).includes(`"${row[0]}"`), row[0]);
    // The keys beside a row, on the desktop and in the phone view, and the rows that delete.
    for (const [key, keys, more = {}] of MENUS[name].rows.filter(Boolean)) {
      const row = body.slice(body.lastIndexOf(' item(ta(', body.indexOf(`'${key}'`))).split(/\n\s*(?:sep|item|if|else|const|\/\/)/)[0];
      const [, both, desktop, , onPhone] = row.match(/\), (?:'([^']*)'|keysHere\('([^']*)'\)|(phone) \? '([^']*)' : ''), /);
      assert.deepEqual([keys, more.phone ?? ''], [both ?? desktop ?? '', both ?? onPhone ?? ''], `${key}'s keys`);
      assert.equal(Boolean(more.danger), /danger: true/.test(row), `${key} deletes`);
    }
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
    for (const path of ['/', '/main.js', '/canvas.html', '/canvas.js', '/stage.html', '/assets/styles/base.css', '/assets/urd/locales/admin/en-GB.js', '/admin/designs/block-contact-card.webp']) assert.equal(await status(path), 200, path);
    for (const path of ['/urd.json', '/content/site.json', '/admin/index.html', '/functions/api/ics.js', '/assets/../urd.json', '/assets/%2e%2e/urd.json', `/@fs${site}urd.json`, `/@fs${site}content/site.json`]) assert.ok([403, 404].includes(await status(path)), `${path} is given out`);
  } finally {
    http.closeAllConnections();
    await new Promise((resolve) => http.close(resolve));
    await vite.close();
    rmSync(cacheDir, { recursive: true, force: true });
  }
});
