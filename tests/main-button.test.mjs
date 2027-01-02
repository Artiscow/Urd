/** Only the mouse's main button, a finger or a pen drags: a press of another button leaves what stands under it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const { engine } = JSON.parse(readFileSync(join(root, 'template/urd.json'), 'utf8'));
const files = [join(root, 'editor/src'), join(root, 'template/assets/engine', engine)].flatMap((dir) =>
  readdirSync(dir, { recursive: true }).filter((f) => /\.(js|svelte)$/.test(f)).map((f) => join(dir, f)));

/** What starts a drag. ShapeWindow's `follow` takes the capture for two presses, which are read where they call it. */
const START = /setPointerCapture\??\.?\(|[^n] followPointer\(|^\s+follow\(e, /gm;
const SHARED = ['lib/follow-pointer.js'];

test('every drag begins with the main button alone', () => {
  const open = [];
  let found = 0;
  for (const file of files) {
    if (SHARED.some((f) => file.endsWith(f))) continue;
    const source = readFileSync(file, 'utf8');
    for (const { index } of source.matchAll(START)) {
      const before = source.slice(0, index);
      if (/function follow\([^}]*$/.test(before)) continue;
      // A capture tried again inside a drag that has begun, as its block is moved in the page.
      if (/preview-edit\.js$/.test(file) && /try \{\n\s+\w+$/.test(source.slice(0, index - 1))) continue;
      found += 1;
      if (!/button !== 0/.test(before.slice(-1400))) open.push(`${file.slice(root.length)}:${before.split('\n').length}`);
    }
  }
  assert.ok(found > 15, `the drags are found (${found})`);
  assert.deepEqual(open, []);
});
