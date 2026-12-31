/**
 * Module hooks that let a test import the editor's Svelte components in node: a .svelte file is compiled for the server, a .svelte.js module the same, the editor's $engine alias resolves to the engine directory named in template/urd.json, and a bare `svelte/...` import from a test resolves against the editor's own node_modules.
 * Imported as `./_svelte-loader.mjs?client` it compiles for the browser instead, so the effects of the state modules run (`$effect.root` and `flushSync`).
 * A test that needs it imports this module before its first dynamic import of the editor's code, and node:module's registerHooks() runs the hooks in the test's own thread.
 */
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = new URL('../', import.meta.url);
const generate = import.meta.url.endsWith('?client') ? 'client' : 'server';
const EDITOR_SRC = new URL('editor/src/x.js', ROOT).href;
const ENGINE = JSON.parse(readFileSync(new URL('template/urd.json', ROOT), 'utf8')).engine;
const compilerUrl = new URL('editor/node_modules/svelte/src/compiler/index.js', ROOT).href;
// The hooks run synchronously, so the compiler is loaded once, here.
const { compile, compileModule } = await import(compilerUrl);

/** The browser's build of Svelte where the effects run. */
const conditions = (context) => (generate === 'client' ? ['browser', ...context.conditions] : context.conditions);

function resolve(specifier, context, next) {
  if (specifier.startsWith('$engine/')) {
    return { url: new URL(`template/assets/engine/${ENGINE}/${specifier.slice(8)}`, ROOT).href, shortCircuit: true };
  }
  if ((specifier === 'svelte' || specifier.startsWith('svelte/')) && context.parentURL?.includes('/tests/')) {
    return next(specifier, { ...context, parentURL: EDITOR_SRC, conditions: conditions(context) });
  }
  if (generate === 'client') return next(specifier, { ...context, conditions: conditions(context) });
  return next(specifier, context);
}

function load(url, context, next) {
  if (url.endsWith('.svelte') || url.endsWith('.svelte.js')) {
    const filename = fileURLToPath(url);
    const source = readFileSync(filename, 'utf8');
    const { js } = url.endsWith('.svelte')
      ? compile(source, { generate, filename })
      : compileModule(source, { generate, filename });
    return { format: 'module', source: js.code, shortCircuit: true };
  }
  return next(url, context);
}

registerHooks({ resolve, load });

export const engineUrl = pathToFileURL(fileURLToPath(new URL(`template/assets/engine/${ENGINE}/`, ROOT))).href;
