/**
 * A headless Chromium-family browser for the tests that measure what the browser draws: started on a DevTools port it finds itself, driven
 * over the platform WebSocket, and closed with its profile. URD_TEST_BROWSER names the program; else the first of the usual names on PATH is taken.
 * A machine without one gets null from findBrowser, and the test that needs it is skipped there; CI's runner has Chrome.
 */
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { closeBrowser } from '../scripts/browser.mjs';

const NAMES = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'brave-browser'];
/** The longest the browser may take to open its first page, and to answer: about a second on a machine at rest, and far more beside a full round of tests. */
const LONGEST_MS = 60_000;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** The browser program to start, or null where the machine has none. */
export function findBrowser() {
  if (process.env.URD_TEST_BROWSER) return process.env.URD_TEST_BROWSER;
  for (const name of NAMES) {
    if (spawnSync('sh', ['-c', `command -v ${name}`], { encoding: 'utf8' }).status === 0) return name;
  }
  return null;
}

/** A minimal DevTools client: send() a method, evaluate() an expression for its value. */
function connect(url) {
  const ws = new WebSocket(url);
  const waiters = new Map();
  let id = 0;
  const open = new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve);
    ws.addEventListener('error', reject);
  });
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && waiters.has(msg.id)) {
      waiters.get(msg.id)(msg);
      waiters.delete(msg.id);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error(`the browser did not answer ${method} in ${LONGEST_MS / 1000} s`)), LONGEST_MS).unref();
    const mid = ++id;
    waiters.set(mid, resolve);
    open.then(() => ws.send(JSON.stringify({ id: mid, method, params }))).catch(reject);
  });
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  return { send, evaluate, close: () => ws.close() };
}

/**
 * Opens `html` as a file in the browser at `width` and hands back evaluate(), hover() and close().
 * @param {string} program From findBrowser
 * @param {string} html A whole page
 * @param {{width?: number}} [opts]
 */
export async function openPage(program, html, { width = 1280 } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'urd-browser-test-'));
  const file = join(dir, 'page.html');
  writeFileSync(file, html);
  const browser = spawn(program, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${join(dir, 'profile')}`, '--no-first-run', '--disable-gpu', `--window-size=${width},900`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  // What the browser says while it starts: the port it has found, and the end of it for the error where no page opens.
  let port = null;
  let said = '';
  browser.stderr.setEncoding('utf8').on('data', (words) => {
    said += words;
    port ??= Number(said.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//)?.[1]) || null;
    said = said.slice(-2000);
  });
  const failed = new Promise((_, reject) => browser.on('error', (error) => reject(new Error(`the browser could not start: ${error.message}`))));
  const close = async () => {
    cdp?.close();
    await closeBrowser(browser, port);
    browser.stderr.destroy();
    rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };
  let cdp = null;
  try {
    let page = null;
    // A browser that ended with an error opens no page, while a starter that ended well may have left its browser running.
    const lost = () => Boolean(browser.exitCode || browser.signalCode);
    for (const until = Date.now() + LONGEST_MS; !page && !lost() && Date.now() < until;) {
      await Promise.race([wait(100), failed]);
      if (port) page = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(5000) }).then((r) => r.json()).then((targets) => targets.find((t) => t.type === 'page')).catch(() => null);
    }
    if (!page) throw new Error(`the browser opened no page (${lost() ? `it ended with ${browser.signalCode ?? browser.exitCode}` : `waited ${LONGEST_MS / 1000} s`}, port ${port ?? 'not told'}): ${said.trim()}`);
    cdp = connect(page.webSocketDebuggerUrl);
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    const { result } = await cdp.send('Page.navigate', { url: pathToFileURL(file).href });
    if (result?.errorText) throw new Error(`the browser could not open ${file}: ${result.errorText}`);
    for (let i = 0; i < 40; i++) {
      if (await cdp.evaluate('document.readyState === "complete" && document.fonts.status === "loaded"').catch(() => false)) break;
      await wait(100);
    }
  } catch (err) {
    await close();
    throw err;
  }
  /** Moves the mouse to a point of the window, and waits for what fades in under it. */
  const hover = async (x, y) => {
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await wait(400);
  };
  return { evaluate: cdp.evaluate, hover, close };
}
