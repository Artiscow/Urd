/**
 * The boards of the design canvas as pictures: those a step's «Drawing:» line in the backlog names, and a board beside what is built from it.
 *
 *     node scripts/boards.mjs --step "The rows"            every board on that open step's «Drawing:» line; its file and line, as
 *                                                          0.7.43.2.md:120, name the step too, where several have the same name
 *     node scripts/boards.mjs S1 "E1 to E4" 1way:2c        boards by code, by range, or a choice on the page «Urd admin, one way each»
 *     node scripts/boards.mjs --find "slider"              which boards have the words, in the title or in the drawing
 *     node scripts/boards.mjs --beside S1@30,480,300,220 E14 --built rows-slider-row shot.png
 *                                                          one picture: the boards at the left (x,y,w,h after @ takes a part of one),
 *                                                          and at the right what is built, each a piece of the UI kit's page by its id
 *                                                          or a picture file
 *     --look "scheme=light&density=compact"                the look the kit's page is drawn in (dark and comfortable without it)
 *     --list                                               names the boards and draws nothing
 *
 * The path of each picture is printed, to be opened. What no board answers to is named at the end, and the script then ends with 1.
 * A picture is written over the one before it of the same part, and nothing is deleted.
 *
 * The canvases are private, so the boards come from a copy outside the repo. scripts/boards.local.json, which git ignores, says where:
 *
 *     { "boards":   the folder with canvas.json and the *.dc.html files,
 *       "support":  the support.js that draws them,
 *       "out":      the folder the pictures are written in,
 *       "version":  a file with the copy's version, "images": the folder of the images the boards show under /_blob/,
 *       "oneWay":   the page «Urd admin, one way each» as a file,
 *       "browser":  the command that starts a Chromium-family browser, "profiles": a folder it may keep a profile in }
 *
 * The last five are optional; without «oneWay» a choice on that page is among what is not found. Without the file the script says
 * that this machine has no copy, and draws nothing.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { closeBrowser, freePort } from './browser.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const SETUP = join(ROOT, 'scripts/boards.local.json');
/** A taller board is drawn as several pictures, so its words can be read in each. */
const TALLEST = 1500;

// ---- Which boards ----

/**
 * The boards of a canvas, each with its code (what its title begins with), its file's name and its page's.
 * @param {{pages: {id: string, name: string}[], boards: Record<string, {title: string, page: string, w: number, h: number}>}} canvas
 */
export function boardsOf(canvas) {
  const pages = new Map(canvas.pages.map(({ id, name }) => [id, name]));
  return Object.entries(canvas.boards).map(([file, board]) => {
    const title = board.title.replaceAll('&#x27;', "'");
    return { ...board, title, file: file.replace('.dc.html', ''), code: title.split(' · ')[0].split(',')[0].trim(), page: pages.get(board.page) };
  });
}

const undotted = (code) => code.replaceAll('.', '');
const plainly = (words) => words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The words standing alone in a text, not as a part of a longer code. */
const alone = (words) => new RegExp(`(^|[^\\w.])${plainly(words)}($|[^\\w.])`);
/** The words as a whole part of a title, whose parts stand between dots. */
const wholePart = (words) => new RegExp(`(^| · )${plainly(words)}($| · |, )`);
/** The boards that gather decisions or the field, and name the code of every other. */
const GATHERS = /^(Dec|Field|MainOverview|Overview|R\d+Decided)/;
/** Those that say what was decided. */
const SHEET = /^(Decided|R\d+Decided)/;

/**
 * The boards a code, a file's name or a title's words name: the closest way of naming that finds any.
 * @param {ReturnType<typeof boardsOf>} boards
 * @param {string} name
 * @param {(board: object) => string} [textOf] What a board says
 */
export function named(boards, name, textOf = () => '') {
  const ways = [
    (b) => b.code === name || b.file === name,
    (b) => b.file.replaceAll('_', '.') === name,
    (b) => name.length > 5 && b.title.includes(name),
    (b) => undotted(b.code) === undotted(name),
    // Drawn again under a longer code: P1 is P1.3.
    (b) => b.code.startsWith(`${name}.`),
    (b) => alone(name).test(b.title.split(' · redrawn')[0]),
    // One frame of a board: PG0b4 stands on PG0b.3.
    (b) => /[a-z]\d+$/.test(name) && b.code.startsWith(`${name.replace(/\d+$/, '')}.`),
    (b) => /\d/.test(name) && !GATHERS.test(b.file) && alone(name).test(textOf(b)),
    // A sheet named by its own heading, which its title may word otherwise.
    (b) => name.includes(' ') && SHEET.test(b.file) && alone(name).test(textOf(b)),
  ];
  for (const way of ways) {
    const found = boards.filter(way);
    if (found.length) return found;
  }
  return [];
}

const CODE = String.raw`\b[A-Z]{1,4}\d[A-Za-z0-9]*(?:\.\d[A-Za-z0-9]*)*\b`;
const RANGE = `${CODE} to ${CODE}`;

/**
 * A range as every code from its one end to its other, by the one number or letter the two differ in: «E1 to E10», «US1a to US4a»,
 * «T5a.2 to T5i.2». Anything but a range is given back as itself, and a range whose ends differ in more is null.
 */
export function spread(words) {
  if (!new RegExp(`^${RANGE}$`).test(words)) return [words];
  const [from, to] = words.split(' to ').map((code) => code.match(/\d+|[a-z]|[A-Z]+|\./g));
  const differ = from.flatMap((part, i) => (part === to[i] ? [] : [i]));
  if (from.length !== to.length || differ.length !== 1) return null;
  const [at] = differ;
  const ends = [from[at], to[at]];
  const number = ends.every((part) => /^\d+$/.test(part));
  if (!number && !ends.every((part) => /^[a-z]$/.test(part))) return null;
  const [first, last] = ends.map((part) => (number ? Number(part) : part.charCodeAt(0)));
  if (last < first) return null;
  return Array.from({ length: last - first + 1 }, (_, i) => from.with(at, number ? String(first + i) : String.fromCharCode(first + i)).join(''));
}

/**
 * The files the open steps stand in, as paths from docs/: BACKLOG, every stage's file in the folders of the phases, and the file of each later phase.
 * @param {string} root
 * @returns {{file: string, text: string}[]}
 */
export function backlogFiles(root) {
  const docs = join(root, 'docs');
  const entries = readdirSync(join(docs, 'backlog'), { withFileTypes: true });
  const phases = entries.filter((entry) => entry.isDirectory()).map(({ name }) => name).sort();
  const later = entries.filter((entry) => entry.isFile() && /^(after-)?v\d.*\.md$/.test(entry.name)).map(({ name }) => `backlog/${name}`).sort();
  const stages = phases.flatMap((phase) => readdirSync(join(docs, 'backlog', phase)).filter((name) => name.endsWith('.md')).sort().map((name) => `backlog/${phase}/${name}`));
  return ['BACKLOG.md', ...stages, ...later].map((file) => ({ file, text: readFileSync(join(docs, file), 'utf8') }));
}

/**
 * The open steps the words name, by the beginning of the name or by the file and the line, each with its «Drawing:» line, '' where it has none.
 * A step whose whole name is the words comes before those that only begin with them.
 * @param {{file: string, text: string}[]} files
 * @param {string} words
 * @returns {{file: string, line: number, name: string, drawing: string}[]}
 */
export function stepsNamed(files, words) {
  const isStep = (line) => /^\s*- \[/.test(line);
  const place = words.match(/^(\S+\.md):(\d+)$/);
  const found = files.flatMap(({ file, text }) => {
    if (place && file !== place[1] && !file.endsWith(`/${place[1]}`)) return [];
    const lines = text.split('\n');
    return lines.flatMap((row, i) => {
      if (!/^\s*- \[ \]/.test(row)) return [];
      const title = row.replace(/^\s*- \[ \]\s*/, '').replaceAll('**', '');
      if (place ? i + 1 !== Number(place[2]) : !title.toLowerCase().startsWith(words.toLowerCase())) return [];
      const next = lines.findIndex((line, n) => n > i && isStep(line));
      const drawing = lines.slice(i, next < 0 ? undefined : next).find((line) => /^\s*Drawing:/.test(line))?.trim() ?? '';
      return [{ file, line: i + 1, name: title.split(/[:,.] | \(/)[0], drawing }];
    });
  });
  const whole = found.filter(({ name }) => name.toLowerCase() === words.toLowerCase());
  return whole.length ? whole : found;
}

/**
 * What a «Drawing:» line names: codes and ranges on the agreed canvas, a board named by its title as its file, and `1way:` before a choice
 * on the page «one way each». `elsewhere` holds the codes it names on another canvas.
 */
export function namesIn(drawing, boards) {
  const names = [], elsewhere = [];
  const codesIn = (text) => text.match(new RegExp(CODE, 'g')) ?? [];
  // What stands after another canvas's name belongs to that canvas, to the end of that part of the line, and so does a code «on» it.
  let rest = drawing.replace(/\]\([^)]*\)/g, ']')
    .replace(/«Urd admin, one way each»([^.;]*)/g, (_, choices) => {
      names.push(...(choices.match(/\b\d+[a-z]\b/g) ?? []).map((choice) => `1way:${choice}`));
      return ' ';
    })
    .replace(new RegExp(`(${CODE}(?:(?:, | and )${CODE})*)? (?:on )?(?:the )?(?:canvas |page )?«Urd admin, choices from the check»([^.;]*)`, 'g'), (_, before = '', after) => {
      elsewhere.push(...codesIn(before), ...codesIn(after));
      return ' ';
    });
  const pages = new Set(boards.map((b) => b.page));
  for (const [, sheet, quoted] of rest.matchAll(/(\bsheet )?«([^»]+)»/g)) {
    if (pages.has(quoted)) continue;
    const found = boards.filter((b) => !b.file.startsWith('Field') && wholePart(quoted).test(b.title));
    // Other words in «» are the admin's own, but a sheet is always a board.
    names.push(...(found.length || !sheet ? found.map((b) => b.file) : [quoted]));
  }
  rest = rest.replace(/«[^»]*»/g, ' ');
  names.push(...(rest.match(new RegExp(`${CODE}(?: to ${CODE})?`, 'g')) ?? []));
  // A block family's board has letters alone as its code.
  names.push(...(rest.match(/\b[A-Z]{2,4}\b/g) ?? []).filter((word) => boards.some((b) => b.code === word)));
  return { names, elsewhere };
}

/** The look the UI kit's page is drawn in, as the end of its address: dark where the words name no scheme. */
export function lookOf(words) {
  const look = new URLSearchParams(words.join('&'));
  if (!look.has('scheme')) look.set('scheme', 'dark');
  return look.toString();
}

// ---- The pictures ----

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

/** Serves the copy to the browser, and the pages and pictures in `made` by their addresses. A name is looked up in its own folder alone. */
async function serve(setup, made) {
  const port = await freePort();
  const server = createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://127.0.0.1');
    try {
      const path = decodeURIComponent(pathname);
      const name = basename(path);
      const [file, type] = path === '/support.js' ? [setup.support, TYPES['.js']]
        : path === '/one-way' ? [setup.oneWay, TYPES['.html']]
        : path.startsWith('/_blob/') ? [setup.images && join(setup.images, name), TYPES['.png']]
        : [join(setup.boards, name), TYPES[extname(name)]];
      const body = made.get(path) ?? readFileSync(file);
      res.setHeader('content-type', path === '/beside' ? TYPES['.html'] : type ?? 'application/octet-stream');
      res.end(body);
    } catch {
      if (pathname !== '/favicon.ico') console.warn(`Missing in the copy: ${pathname}`);
      res.statusCode = 404;
      res.end();
    }
  });
  await new Promise((done) => server.listen(port, '127.0.0.1', done));
  return { url: `http://127.0.0.1:${port}`, close: () => server.close() };
}

const NAMES = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'brave-browser'];
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** What is started and not closed yet, so that a run that is broken off closes it too. */
const running = new Set();
function closing(close) {
  running.add(close);
  return async () => {
    if (running.delete(close)) await close();
  };
}

async function openBrowser(setup) {
  const command = setup.browser ?? process.env.BROWSER ?? NAMES.find((name) => spawnSync('sh', ['-c', `command -v ${name}`]).status === 0);
  if (!command) throw new Error('No Chromium-family browser was found. Name one as «browser» in scripts/boards.local.json.');
  const [program, ...first] = command.split(' ');
  const port = await freePort();
  const profile = mkdtempSync(join(setup.profiles ?? tmpdir(), 'urd-boards-'));
  const started = spawn(program, [...first, '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  const failed = new Promise((_, reject) => started.on('error', (error) => reject(new Error(`the browser could not start: ${error.message}`))));
  failed.catch(() => {});
  const close = closing(async () => {
    await closeBrowser(started, port);
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  });
  try {
    let address;
    for (let i = 0; i < 80 && !address; i++) {
      await Promise.race([wait(250), failed]);
      address = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).then((all) => all.find((t) => t.type === 'page')?.webSocketDebuggerUrl).catch(() => null);
    }
    if (!address) throw new Error(`the browser did not answer with a page on port ${port}`);
    const socket = new WebSocket(address);
    await new Promise((done, reject) => { socket.onopen = done; socket.onerror = reject; });
    const waiting = new Map();
    let id = 0, loaded = () => {}, gone = null;
    const ended = new Promise((_, reject) => {
      socket.onclose = () => {
        gone = new Error('the browser closed before the pictures were taken');
        for (const asked of waiting.values()) asked.reject(gone);
        waiting.clear();
        reject(gone);
      };
    });
    ended.catch(() => {});
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (message.method === 'Page.loadEventFired') loaded();
      if (!waiting.has(message.id)) return;
      const asked = waiting.get(message.id);
      waiting.delete(message.id);
      if (message.error) asked.reject(new Error(message.error.message));
      else asked.resolve(message.result);
    };
    const send = (method, params = {}) => new Promise((done, reject) => {
      if (gone) { reject(gone); return; }
      waiting.set(++id, { resolve: done, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
    await send('Page.enable');
    return {
      close,
      async go(url, width, height) {
        await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
        await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
        const drawn = new Promise((done) => { loaded = done; });
        await send('Page.navigate', { url });
        await Promise.race([drawn, ended, wait(15000)]);
        await wait(500);
      },
      async ask(expression) {
        const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        if (exceptionDetails) throw new Error(`the page answered with an error: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`);
        return result.value;
      },
      shot: async (place) => Buffer.from((await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...place, scale: 1 } })).data, 'base64'),
    };
  } catch (error) {
    await close();
    throw error;
  }
}

/** Starts the UI kit's page (`npm run kit` in editor/). */
async function openKit() {
  const vite = join(ROOT, 'editor/node_modules/vite/bin/vite.js');
  if (!existsSync(vite)) throw new Error('The UI kit\'s page needs `npm ci` in editor/ first.');
  const port = await freePort();
  const server = spawn(process.execPath, [vite, 'kit', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { cwd: join(ROOT, 'editor'), stdio: 'ignore' });
  const close = closing(() => server.kill());
  const url = `http://127.0.0.1:${port}/`;
  for (let i = 0; i < 80; i++) {
    if (await fetch(url).then((r) => r.ok).catch(() => false)) return { url, close };
    await wait(250);
  }
  await close();
  throw new Error('The UI kit\'s page did not start.');
}

/** The place of an element on its page, with a little room round it, as an expression for the browser. */
const placeOf = (selector) => `(() => {
  const r = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect();
  return r ? { x: Math.max(0, r.x + scrollX - 8), y: Math.max(0, r.y + scrollY - 8), width: r.width + 16, height: r.height + 16 } : null;
})()`;

/** Opens what a part stands for, and gives the place its picture is taken of. */
async function openPart(browser, site, { board, choice, clip }) {
  let whole;
  if (choice) {
    await browser.go(`${site.url}/one-way`, 1280, 900);
    await browser.ask(`document.querySelector('.top').style.position = 'static'; document.querySelector('#dark').click()`);
    whole = await browser.ask(placeOf(`.o:has(#r${choice})`));
    if (!whole) throw new Error(`«Urd admin, one way each» has no choice ${choice}.`);
  } else {
    await browser.go(`${site.url}/${board.file}.dc.html`, board.w, board.h);
    whole = { x: 0, y: 0, width: board.w, height: board.h };
  }
  if (!clip) return whole;
  const [x, y, width, height] = clip.split(',').map(Number);
  if (!(x >= 0 && y >= 0 && width > 0 && height > 0)) throw new Error(`«@${clip}» is not a place: write x,y,w,h.`);
  return { x: whole.x + x, y: whole.y + y, width, height };
}

const fileOf = ({ board, choice, clip }) => (board?.file ?? `one-way-${choice}`) + (clip ? `@${clip}` : '');
const wordsOf = ({ board, choice }) => (choice ? `«Urd admin, one way each», ${choice}` : `${board.title}  ·  page «${board.page}»  ·  ${board.file}`);

async function drawBoards(browser, site, out, parts) {
  for (const part of parts) {
    const place = await openPart(browser, site, part);
    const pieces = part.clip ? 1 : Math.ceil(place.height / TALLEST);
    console.log(wordsOf(part));
    for (let i = 0; i < pieces; i++) {
      const file = join(out, `${fileOf(part)}${pieces > 1 ? `-${i + 1}` : ''}.png`);
      const height = pieces > 1 ? Math.min(TALLEST, place.height - i * TALLEST) : place.height;
      writeFileSync(file, await browser.shot({ ...place, y: place.y + i * TALLEST, height }));
      console.log(`    ${file}`);
    }
  }
}

async function drawBeside(browser, site, made, out, parts, built, look) {
  const boards = [], results = [];
  const add = (list, picture, words) => {
    const path = `/shot-${boards.length + results.length}.png`;
    made.set(path, picture);
    list.push({ path, words });
  };
  for (const part of parts) add(boards, await browser.shot(await openPart(browser, site, part)), wordsOf(part));
  let kit;
  try {
    for (const one of built) {
      if (extname(one)) { add(results, readFileSync(resolve(one)), basename(one)); continue; }
      if (!kit) {
        kit = await openKit();
        await browser.go(`${kit.url}?${lookOf(look)}`, 900, 900);
        // The page draws all its pieces at once, when its words are read.
        await browser.ask(`new Promise((done) => {
          const from = Date.now();
          const see = () => (document.querySelector('.piece') || Date.now() - from > 15000 ? setTimeout(done, 400) : setTimeout(see, 50));
          see();
        })`);
      }
      const piece = `[id=${JSON.stringify(one)}]`;
      // A piece on the canvas stands in frames that load as they come near, each marked once it is drawn.
      await browser.ask(`new Promise((done) => {
        const frames = [...document.querySelectorAll(${JSON.stringify(`${piece} iframe`)})];
        for (const frame of frames) frame.loading = 'eager';
        const from = Date.now();
        const see = () => (frames.every((frame) => frame.contentDocument?.documentElement?.dataset.drawn === '') || Date.now() - from > 15000 ? done() : setTimeout(see, 50));
        see();
      })`);
      const place = await browser.ask(placeOf(piece));
      if (place) { add(results, await browser.shot(place), `Built: ${one}`); continue; }
      const ids = await browser.ask(`[...document.querySelectorAll('.piece')].map((piece) => piece.id).join(', ')`);
      console.warn(`The UI kit's page has no piece «${one}». It has: ${ids}`);
      process.exitCode = 1;
    }
  } finally {
    await kit?.close();
  }
  const plain = (words) => words.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  const column = (title, list) => `<div><h1>${title}</h1>${list.map(({ path, words }) => `<p>${plain(words)}</p><img src="${path}">`).join('')}</div>`;
  made.set('/beside', `<!doctype html><meta charset="utf-8"><style>
    body { display: inline-flex; gap: 32px; align-items: flex-start; margin: 0; padding: 20px; color: #fff; background: #777; font: 14px system-ui; }
    h1 { margin: 0 0 8px; font-size: 18px; } p { max-width: 900px; margin: 14px 0 6px; } img { display: block; }
  </style>${column('The board', boards)}${column('Built', results)}`);
  await browser.go(`${site.url}/beside`, 1200, 900);
  const size = await browser.ask(`(() => { const r = document.body.getBoundingClientRect(); return { x: 0, y: 0, width: Math.ceil(r.width), height: Math.ceil(r.height) }; })()`);
  mkdirSync(join(out, 'beside'), { recursive: true });
  const file = join(out, 'beside', `${[...parts.map(fileOf), ...built.map((one) => basename(one, extname(one))), ...look].join('+').slice(0, 200)}.png`);
  writeFileSync(file, await browser.shot(size));
  console.log(`Side by side, the board at the left:\n    ${file}`);
}

// ---- What was asked ----

async function main(args) {
  const help = readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace(/^\/\*\*\n|^ \* ?/gm, '');
  const asked = { boards: [], step: [], find: [], beside: [], built: [], look: [], list: [] };
  let into = 'boards';
  for (const arg of args) {
    if (!arg.startsWith('--')) { asked[into].push(arg); continue; }
    into = arg.slice(2);
    if (!Object.hasOwn(asked, into)) throw new Error(`There is no «${arg}».\n\n${help}`);
    if (into === 'list') { asked.list.push(true); into = 'boards'; }
  }
  if (!args.length) { console.log(help); return; }
  if (!existsSync(SETUP)) throw new Error('This machine has no copy of the design canvas: scripts/boards.local.json is missing. The canvases are private, so ask the user for the boards.');
  const setup = JSON.parse(readFileSync(SETUP, 'utf8'));

  const boards = boardsOf(JSON.parse(readFileSync(join(setup.boards, 'canvas.json'), 'utf8')));
  const texts = new Map();
  const textOf = (board) => {
    if (!texts.has(board)) texts.set(board, readFileSync(join(setup.boards, `${board.file}.dc.html`), 'utf8').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
    return texts.get(board);
  };
  const version = setup.version ? readFileSync(setup.version, 'utf8').trim() : 'unknown';
  console.log(`The copy of the design canvas has version ${version}. Compare it with the canvas's own.\n`);

  if (asked.find.length) {
    const words = asked.find.join(' ').toLowerCase();
    for (const board of boards) {
      const text = textOf(board);
      const at = text.toLowerCase().indexOf(words);
      if (at < 0 && !board.title.toLowerCase().includes(words)) continue;
      console.log(wordsOf({ board }) + (at < 0 ? '' : `\n    …${text.slice(Math.max(0, at - 50), at + words.length + 60).trim()}…`));
    }
    return;
  }

  const wanted = [...asked.boards, ...asked.beside];
  if (asked.step.length) {
    const words = asked.step.join(' ');
    const steps = stepsNamed(backlogFiles(ROOT), words);
    if (!steps.length) throw new Error(`No open step in the backlog begins with «${words}».`);
    const at = ({ file, line }) => `${basename(file)}:${line}`;
    if (steps.length > 1) throw new Error(`Several open steps begin with «${words}». Name one by its file and line, as --step ${at(steps[0])}:\n${steps.map((step) => `    ${at(step)}  ${step.name}`).join('\n')}`);
    const [{ name, drawing }] = steps;
    if (!drawing) throw new Error(`«${name}» (${at(steps[0])}) has no «Drawing:» line.`);
    const { names, elsewhere } = namesIn(drawing, boards);
    console.log(`«${name}» (${at(steps[0])})\n${drawing}\n`);
    if (elsewhere.length) console.log(`On another canvas, «Urd admin, choices from the check», and not drawn here: ${elsewhere.join(', ')}\n`);
    wanted.push(...names);
  }

  const parts = new Map(), missing = [];
  for (const one of wanted) {
    const [words, clip] = one.split('@');
    if (words.startsWith('1way:')) {
      if (setup.oneWay) parts.set(one, { choice: words.slice(5), clip });
      else missing.push(`${words.slice(5)} on «Urd admin, one way each», which this copy lacks`);
      continue;
    }
    const codes = spread(words);
    if (!codes) { missing.push(`${words}, which cannot be read as a range`); continue; }
    codes.forEach((code, i) => {
      const within = i > 0 && i < codes.length - 1;
      const found = named(boards, code, within ? undefined : textOf);
      if (!found.length && within) console.log(`Between ${words}, no board has the code ${code}.`);
      else if (!found.length) missing.push(code);
      for (const board of found) parts.set(`${board.file}@${clip}`, { board, clip });
    });
  }
  if (asked.list.length) for (const part of parts.values()) console.log(wordsOf(part));
  else if (parts.size) {
    const out = join(setup.out, version);
    mkdirSync(out, { recursive: true });
    const made = new Map(), site = await serve(setup, made);
    let browser;
    try {
      browser = await openBrowser(setup);
      if (asked.beside.length) await drawBeside(browser, site, made, out, [...parts.values()], asked.built, asked.look);
      else await drawBoards(browser, site, out, [...parts.values()]);
    } finally {
      await browser?.close();
      site.close();
    }
  }
  if (missing.length) {
    console.warn(`\nNOT FOUND on the canvas: ${missing.join(', ')}. Try --find with words from the drawing.`);
    process.exitCode = 1;
  } else if (!parts.size) console.log('No board is named there.');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.once(signal, async () => {
      await Promise.allSettled([...running].map((close) => close()));
      process.exit(1);
    });
  }
  await main(process.argv.slice(2)).then(() => process.exit(), (error) => { console.error(error.message); process.exit(1); });
}
