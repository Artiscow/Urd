/**
 * A headless Chromium-family browser for the tests that measure what the browser draws: started on a free DevTools port, driven over the
 * platform WebSocket, and closed with its profile. URD_TEST_BROWSER names the program; else the first of the usual names on PATH is taken.
 * A machine without one gets null from findBrowser, and the test that needs it is skipped there; CI's runner has Chrome.
 */
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { closeBrowser, freePort } from '../scripts/browser.mjs';

const NAMES = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'brave-browser'];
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
  const send = (method, params = {}) => open.then(() => new Promise((resolve) => {
    const mid = ++id;
    waiters.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  }));
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  return { send, evaluate, close: () => ws.close() };
}

/**
 * Opens `html` as a file in the browser at `width` and hands back evaluate() and close().
 * @param {string} program From findBrowser
 * @param {string} html A whole page
 * @param {{width?: number}} [opts]
 */
export async function openPage(program, html, { width = 1280 } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'urd-browser-test-'));
  const file = join(dir, 'page.html');
  writeFileSync(file, html);
  const port = await freePort();
  const browser = spawn(program, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${join(dir, 'profile')}`, '--no-first-run', '--disable-gpu', `--window-size=${width},900`, 'about:blank'], { stdio: 'ignore' });
  const failed = new Promise((_, reject) => browser.on('error', (error) => reject(new Error(`the browser could not start: ${error.message}`))));
  const close = async () => {
    cdp?.close();
    await closeBrowser(browser, port);
    rmSync(dir, { recursive: true, force: true });
  };
  let cdp = null;
  try {
    let targets = null;
    for (let i = 0; i < 40 && !targets; i++) {
      await Promise.race([wait(250), failed]);
      targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).catch(() => null);
    }
    const page = targets?.find((t) => t.type === 'page');
    if (!page) throw new Error(`the browser did not answer with a page on port ${port}`);
    cdp = connect(page.webSocketDebuggerUrl);
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: pathToFileURL(file).href });
    for (let i = 0; i < 40; i++) {
      if (await cdp.evaluate('document.readyState === "complete" && document.fonts.status === "loaded"').catch(() => false)) break;
      await wait(100);
    }
  } catch (err) {
    await close();
    throw err;
  }
  return { evaluate: cdp.evaluate, close };
}
