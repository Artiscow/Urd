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
 * @param {number} port The DevTools port it was started on
 */
export async function closeBrowser(command, port) {
  if (command.exitCode !== null || command.signalCode !== null) return;
  const ended = once(command, 'exit', { signal: AbortSignal.timeout(5000) }).then(() => true, () => false);
  const url = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(2000) })
    .then((r) => r.json()).then((v) => v.webSocketDebuggerUrl).catch(() => null);
  if (url) {
    const ws = new WebSocket(url);
    ws.addEventListener('open', () => ws.send(JSON.stringify({ id: 1, method: 'Browser.close' })));
    if (await ended) return;
  }
  command.kill();
  console.warn(`The browser on port ${port} did not answer when it was asked to close, and may still be running.`);
}
