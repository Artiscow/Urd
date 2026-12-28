/**
 * Starting and closing a headless browser, for the scripts and the tests that drive one: a port of its own, and an end that is seen.
 */
import { once } from 'node:events';
import { createServer } from 'node:net';

/** A port nothing answers on, so the browser started on it is the only one there. */
export const freePort = () => new Promise((resolve, reject) => {
  const server = createServer();
  server.on('error', reject);
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address();
    server.close(() => resolve(port));
  });
});

/**
 * Closes the browser `command` started on `port`, and says so where it may still run. The command may be a starter that the browser
 * outlives, such as Flatpak's, so the browser itself is asked to close, and the command ends with it.
 * @param {import('node:child_process').ChildProcess} command
 * @param {number|null} port The DevTools port it answers on, or null where it never told one
 */
export async function closeBrowser(command, port) {
  const over = command.exitCode !== null || command.signalCode !== null;
  const seen = (what, event) => once(what, event, { signal: AbortSignal.timeout(5000) }).then(() => true, () => false);
  let ended = over || seen(command, 'exit');
  const url = port && await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(2000) })
    .then((r) => r.json()).then((v) => v.webSocketDebuggerUrl).catch(() => null);
  if (over && !url) return;
  if (url) {
    const ws = new WebSocket(url);
    if (over) ended = seen(ws, 'close');
    ws.addEventListener('open', () => ws.send(JSON.stringify({ id: 1, method: 'Browser.close' })));
    if (await ended) return;
  }
  command.kill();
  console.warn(`The browser ${port ? `on port ${port} did not answer when it was asked to close` : 'told no port to ask it to close on'}, and may still be running.`);
}
