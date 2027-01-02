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

/** The rows a menu of preview-edit.js gives with `names` in reach, as [words, keys, {disabled, danger, arm, rows, coming}]. */
function menuRows(from, names, ...args) {
  const engine = readFileSync(new URL('preview-edit.js', ENGINE_DIR), 'utf8');
  const cut = (start, end) => { const i = engine.indexOf(start); assert.ok(i > 0, start); return engine.slice(i, engine.indexOf(end, i) + end.length); };
  let rows = null;
  const fill = (build) => {
    const list = [];
    build({
      item: (words, keys, run, more = {}) => list.push([words, keys, more]),
      sep: () => list.push(null),
      sub: (words, inner) => list.push([words, '', { rows: fill(inner) }]),
      coming: (words, coming) => list.push([words, '', { coming }]),
    });
    return list;
  };
  const known = { ta: (key) => key, showContextMenu: (el, x, y, label, build) => { rows = fill(build); }, document: { body: { classList: { contains: () => false } } }, multiIds: new Set(), selectBlock() {}, markActiveVisual() {}, clipboard: null, styleClipboard: null, args, ...names };
  const scope = new Proxy(known, { has: (t, k) => typeof k === 'string' && !(k in globalThis && !(k in t)), get: (t, k) => (k === Symbol.unscopables ? undefined : k in t ? t[k] : () => null) });
  const body = [cut('const keysHere = ', ';'), cut('function helpRow(', '\n}'), cut('const ALIGNS = [', '\n];'), cut(`function ${from}(`, '\n}')].join('\n');
  new Function('scope', `with (scope) { ${body}\n${from}(...args); }`)(scope);
  return rows;
}

test('what the scenes ask the engine for is there: each name they import is one its module gives out, and each text key they write is in the dictionary', async () => {
  const { default: { strings: words } } = await import(new URL('locales/admin/en-GB.js', ENGINE_DIR));
  for (const file of ['editor/kit/canvas.js', 'editor/kit/stage.js', 'editor/kit/Canvas.svelte']) {
    const source = text(file);
    for (const [, names, module] of source.matchAll(/^\s*import \{([^}]+)\} from '\$engine\/([^']+)'/gm)) {
      const given = readFileSync(new URL(module, ENGINE_DIR), 'utf8');
      for (const name of names.split(',').map((n) => n.trim().split(' as ')[0])) {
        assert.match(given, new RegExp(`^export (?:(?:async )?function|const|let|class) ${name}\\b|^export \\{[^}]*\\b${name}\\b`, 'm'), `${file}: ${name} from ${module}`);
      }
    }
    for (const [, key] of source.matchAll(/\bta\('([^']+)'/g)) assert.ok(key in words, `${file}: ${key}`);
    assert.doesNotMatch(source, /\bta\(`/, `${file} writes its keys outright`);
  }
});

test('the sample menus on the page hold the rows the engine gives them, with their keys, in both views and with help where there is any', async () => {
  const { MENUS } = await import('../editor/kit/menu-rows.js');
  const { default: words } = await import(new URL('locales/admin/en-GB.js', ENGINE_DIR));
  /** A sample's rows as the engine gives them: its keys in that view, «Help» only where there is some. */
  const shown = (rows, phone, help) => rows.filter((row) => !row?.[2]?.help || help).map((row) => {
    if (!row) return null;
    const [key, keys, { phone: there = '', rows: inner, coming, danger = false } = {}] = row;
    assert.ok(words.translations?.[key] ?? JSON.stringify(words).includes(`"${key}"`), key);
    return [key, phone ? there : keys, inner ? { rows: shown(inner, phone, help) } : coming ? { coming } : danger];
  });
  const given = (rows) => rows.map((row) => row && [row[0], row[1], row[2].rows ? { rows: given(row[2].rows) } : row[2].coming ? { coming: row[2].coming } : Boolean(row[2].danger)]);
  const handed = { layerStep: () => new Map(), phoneTree: () => [] };
  for (const phone of [false, true]) {
    for (const help of [false, true]) {
      const names = { ...handed, isMobile: () => phone, helpOf: () => (help ? { title: 'Calendar' } : null) };
      const el = { _urdCtx: { section: { blocks: [] }, block: { id: 'a', frames: {} } } };
      assert.deepEqual(given(menuRows('openContextMenu', names, el, 0, 0)), shown(MENUS.block.rows, phone, help), `an element's, phone ${phone}, help ${help}`);
      // A section's help is its own, or why it shows its phone layout while it does.
      for (const handoff of [false, true]) {
        const host = { _urdSection: { id: 's', blocks: [] }, _urdGrid: {}, classList: { contains: (name) => handoff && name === 'urd-handoff' }, nextElementSibling: null };
        const why = { ...names, handoffHelp: () => ({ title: 'Phone layout' }) };
        assert.deepEqual(given(menuRows('openSectionContextMenu', why, host, 0, 0)), shown(MENUS.section.rows, phone, help || handoff), `a section's, phone ${phone}, help ${help}, handoff ${handoff}`);
      }
    }
  }
});

test('a block\'s menu: what it can take back stands in place of what it can do, and a row that would act on nothing is greyed', () => {
  const open = (block, more = {}) => menuRows('openContextMenu', { isMobile: () => false, helpOf: () => null, layerStep: () => new Map(), phoneTree: () => [], ...more }, { _urdCtx: { section: { blocks: [] }, block: { id: 'a', frames: {}, ...block } } }, 0, 0);
  const row = (rows, key) => rows.flatMap((r) => [r, ...(r?.[2]?.rows ?? [])]).find((r) => r?.[0] === `canvas.ctx.${key}`);
  const phones = (rows) => row(rows, 'onPhones')[2].rows.filter(Boolean).map(([key]) => key.replace('canvas.ctx.', ''));
  assert.deepEqual(phones(open({})), ['hideMobile', 'phoneOnly', 'groupPhone', 'pinPhone']);
  const grouped = { phoneTree: () => [{ children: [{ id: 'a' }] }], phoneUngroupAll: () => ({}) };
  assert.deepEqual(phones(open({ hideDesktop: true, frames: { mobile: { row: 2 } } }, grouped)), ['hideMobile', 'allScreens', 'groupPhone', 'takeOutPhone', 'ungroupPhone', 'unpinPhone']);
  assert.deepEqual(phones(open({ hideMobile: true })), ['showMobile', 'phoneOnly', 'groupPhone', 'pinPhone']);
  const off = (rows, ...keys) => keys.map((key) => Boolean(row(rows, key)[2].disabled));
  assert.deepEqual(off(open({}), 'paste', 'pasteStyle', 'toFront', 'forward', 'backward', 'toBack'), [true, true, true, true, true, true]);
  const between = { clipboard: { kind: 'section' }, styleClipboard: {}, layerStep: () => new Map([['a', 2]]) };
  assert.deepEqual(off(open({}, between), 'paste', 'pasteStyle', 'toFront', 'forward', 'backward', 'toBack', 'left', 'middle'), [false, false, false, false, false, false, false, false]);
  const phone = open({}, { ...between, isMobile: () => true, phoneAlignCells: (blocks, setup, ids, side) => (side === 'middle' ? {} : null) });
  assert.deepEqual(off(phone, 'left', 'centre', 'right', 'top', 'middle', 'bottom'), [true, false, true, true, true, true], 'the phone view aligns across its cells');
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
