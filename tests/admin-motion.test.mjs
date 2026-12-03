/**
 * The admin's motion (editor/src/lib/motion.svelte.js): an admin dialog's close waits out the fade app.css gives `dialog.dx.dx-closing`, read from its computed style.
 * The module is compiled for the server through tests/_svelte-loader.mjs and run on a stand-in dialog whose computed style answers with app.css's own durations.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs';

let reduced = false;
globalThis.matchMedia = (query) => ({ matches: reduced && query.includes('prefers-reduced-motion'), addEventListener() {}, removeEventListener() {} });
globalThis.HTMLDialogElement = class {
  close(value) {
    this.open = false;
    this.returnValue = value;
  }
};

const { fadingDialog, dialogOut } = await import('../editor/src/lib/motion.svelte.js');
const CSS = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** The motion tokens app.css sets on :root, by name. */
const TOKENS = Object.fromEntries([...CSS.matchAll(/(--urd-motion-[a-z]+): ([\d.]+m?s|var\(--urd-motion-[a-z]+\));/g)].map(([, name, time]) => [name, time]));
/** A CSS time, or a motion token, as the time a browser computes. */
const timeOf = (time) => TOKENS[time.match(/^var\((--urd-motion-[a-z]+)\)$/)?.[1]] ?? time;
/** A CSS time as milliseconds. */
const msOf = (time) => Number.parseFloat(timeOf(time)) * (timeOf(time).endsWith('ms') ? 1 : 1000);

/** The closing fade's durations in app.css, a dialog's and a large one's, beside the opening fade's, which stands while the dialog is open. */
function closingFades() {
  const plain = CSS.match(/\n\s*dialog\.dx\.dx-closing,\s*dialog\.dx\.dx-closing::backdrop \{\s*opacity: 0;\s*transition: opacity ([\d.]+m?s|var\(--urd-motion-[a-z]+\)) [\w-]+;\s*\}/);
  const large = CSS.match(/\n\s*dialog\.dx\.dx-large\.dx-closing,\s*dialog\.dx\.dx-large\.dx-closing::backdrop \{ transition-duration: ([\d.]+m?s|var\(--urd-motion-[a-z]+\)); \}/);
  const opening = CSS.match(/\n\s*dialog\.dx\[open\],\s*dialog\.dx\[open\]::backdrop \{\s*opacity: 1;\s*transition: opacity ([\d.]+m?s|var\(--urd-motion-[a-z]+\)) [\w-]+;\s*\}/);
  const openingLarge = CSS.match(/\n\s*dialog\.dx\.dx-large\[open\],\s*dialog\.dx\.dx-large\[open\]::backdrop \{ transition-duration: ([\d.]+m?s|var\(--urd-motion-[a-z]+\)); \}/);
  assert.ok(plain, 'app.css fades a closing dialog and its backdrop out');
  assert.ok(large, 'and a large one faster');
  assert.ok(opening && openingLarge, 'and fades an open one in');
  // The stand-in keeps its opening time apart from the closing one, so a wait read without the closing class shows.
  const apart = (open, close) => (msOf(open) === msOf(close) ? `${msOf(open) + 1}ms` : timeOf(open));
  return { plain: timeOf(plain[1]), large: timeOf(large[1]), opening: apart(opening[1], plain[1]), openingLarge: apart(openingLarge[1], large[1]) };
}

/** A stand-in dialog whose computed style holds the closing fade while the dx-closing class stands on it and the opening fade otherwise, as a browser's would. */
function dialog(fades, ...classes) {
  const list = new Set(['dx', ...classes]);
  const node = {
    open: true,
    classList: {
      add: (name) => list.add(name),
      remove: (name) => list.delete(name),
      contains: (name) => list.has(name),
      toggle: (name, on) => (on ? list.add(name) : list.delete(name)),
    },
    addEventListener() {},
    removeEventListener() {},
  };
  globalThis.getComputedStyle = (el) => {
    if (el !== node) return { transitionProperty: 'none', transitionDuration: '0s' };
    const closing = list.has('dx-closing');
    const large = list.has('dx-large');
    return { transitionProperty: 'opacity', transitionDuration: closing ? (large ? fades.large : fades.plain) : (large ? fades.openingLarge : fades.opening) };
  };
  return { node, list };
}

/** Runs fn with setTimeout held: the delays asked for and the callbacks, run when the test says. */
function withTimers(fn) {
  const real = globalThis.setTimeout;
  const timers = [];
  globalThis.setTimeout = (callback, ms) => timers.push({ callback, ms });
  try {
    fn(timers);
  } finally {
    globalThis.setTimeout = real;
  }
}

test('an admin dialog\'s close waits the closing fade app.css gives dialog.dx.dx-closing, and closes once it has run', () => {
  const fades = closingFades();
  for (const [classes, time] of [[[], fades.plain], [['dx-large'], fades.large]]) {
    const { node, list } = dialog(fades, ...classes);
    const action = fadingDialog(node);
    withTimers((timers) => {
      node.close('done');
      assert.ok(list.has('dx-closing'), 'the fade starts');
      assert.equal(node.open, true, 'still open while it fades');
      assert.deepEqual(timers.map((t) => t.ms), [msOf(time)], `${classes.join(' ') || 'dx'}: the wait is the fade's own duration`);
      timers[0].callback();
    });
    assert.equal(node.open, false, 'closed once the fade has run');
    assert.equal(node.returnValue, 'done');
    assert.equal(list.has('dx-closing'), false, 'the class leaves with the close');
    action.destroy();
  }
});

test('a dialog taken away while open waits its closing fade too, read with the closing class on it, and two frames more', () => {
  const fades = closingFades();
  for (const [classes, time] of [[[], fades.plain], [['dx-large'], fades.large]]) {
    const { node, list } = dialog(fades, ...classes);
    const out = dialogOut(node);
    assert.equal(out.duration, msOf(time) + 40, `${classes.join(' ') || 'dx'}: the closing fade and two frames`);
    assert.ok(list.has('dx-closing'), 'the fade starts');
    out.tick(0);
    assert.ok(list.has('dx-closing'), 'it holds to the fade\'s end, where an outro\'s time reaches 0');
    out.tick(1);
    assert.equal(list.has('dx-closing'), false, 'a dialog brought back before the fade ends loses it');
  }
  const { node } = dialog(fades);
  node.open = false;
  assert.equal(dialogOut(node).duration, 0, 'a closed dialog has nothing to fade');
});

test('under reduced motion a dialog closes at once, in app.css and in the module alike', () => {
  assert.match(CSS, /@media \(prefers-reduced-motion: reduce\) \{\s*dialog\.dx\[open\],\s*dialog\.dx\[open\]::backdrop,\s*dialog\.dx\.dx-closing,\s*dialog\.dx\.dx-closing::backdrop \{ transition: none; \}/);
  reduced = true;
  try {
    const { node } = dialog(closingFades());
    fadingDialog(node);
    withTimers((timers) => {
      node.close();
      assert.deepEqual(timers, [], 'no wait');
    });
    assert.equal(node.open, false);
    const taken = dialog(closingFades());
    assert.equal(dialogOut(taken.node).duration, 0, 'a dialog taken away waits for nothing');
    assert.equal(taken.list.has('dx-closing'), false, 'and keeps no closing class, so a dialog brought back stands as it was');
  } finally {
    reduced = false;
  }
});

const MOTION_SRC = readFileSync(new URL('../editor/src/lib/motion.svelte.js', import.meta.url), 'utf8');
const { MOTION } = await import('../editor/src/lib/motion.svelte.js');
const PREVIEW = readFileSync(new URL(`../template/assets/engine/${JSON.parse(readFileSync(new URL('../template/urd.json', import.meta.url), 'utf8')).engine}/preview.css`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const SRC = new URL('../editor/src/', import.meta.url);
const { readdirSync, statSync } = await import('node:fs');
const { fileURLToPath } = await import('node:url');
const ROOT = fileURLToPath(SRC);
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(dir + name).isDirectory() ? walk(`${dir}${name}/`) : [dir + name]));
/** Each admin style sheet: app.css whole, and each component's <style> blocks, comments taken out. */
const SHEETS = walk(ROOT).filter((f) => /\.(css|svelte)$/.test(f)).map((f) => {
  const text = readFileSync(f, 'utf8');
  const css = f.endsWith('.css') ? text : [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style[^>]*>/gi)].map((m) => m[1]).join('\n');
  return [f.slice(ROOT.length), css.replace(/\/\*[\s\S]*?\*\//g, '')];
});
/** The properties a transition keeps under reduced motion: colour, light and fades, nothing that moves. */
const STILL = 'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, opacity, box-shadow, filter !important';

test('motion stands on two tokens, 150 ms for a change of state and 240 ms for what opens and closes, the same in the script and on the canvas', () => {
  assert.deepEqual(MOTION, { state: 150, open: 240 });
  assert.equal(TOKENS['--urd-motion-state'], '150ms');
  assert.equal(TOKENS['--urd-motion-open'], '240ms');
  assert.match(PREVIEW, /--urd-chrome-motion-state: 150ms;\s*--urd-chrome-motion-open: 240ms;/);
  for (const name of ['cardFold', 'menuMotion', 'dockMotion', 'rowMotion']) {
    const body = MOTION_SRC.slice(MOTION_SRC.indexOf(`export function ${name}`)).split('\n}\n')[0];
    assert.match(body, /still\(\) \? 0 : (?:\(duration \?\? )?MOTION\.open/, `${name} opens and closes on MOTION.open, at once under reduced motion`);
  }
});

test('under reduced motion a transition in the admin, and in the chrome on the canvas, carries colour, light and fades alone', () => {
  assert.ok(CSS.includes(`@media (prefers-reduced-motion: reduce) {\n    *, ::before, ::after {\n      transition-property: ${STILL};`));
  assert.ok(PREVIEW.includes(`transition-property: ${STILL};`));
  assert.doesNotMatch(STILL, /transform|translate|scale|rotate|height|width|top|left|margin|padding|inset|grid-template/);
});

test('no admin sheet writes out a state or open duration: above 0.1 s, at once, and up to 0.3 s a time stands on a token', () => {
  const at = (css) => [...css.matchAll(/(?<![\w-])(?:transition|animation)(?:-duration|-delay)?\s*:\s*([^;}]+)/g)]
    .flatMap(([, value]) => value.match(/(?<![\w.-])\d*\.?\d+m?s\b/g) ?? [])
    .filter((time) => msOf(time) > 100 && msOf(time) <= 300);
  const found = [...SHEETS.map(([f, css]) => [f, at(css)]), ['preview.css', at(PREVIEW)]].filter(([, times]) => times.length).map(([f, times]) => `${f}: ${times.join(' ')}`);
  assert.deepEqual(found, []);
});

test('an animation that moves something is turned off under reduced motion for the element it runs on, or runs only where motion is welcome', () => {
  const moving = /(?:^|[\s;{])(?:transform|translate|scale|rotate|height|min-height|width|top|left|margin[\w-]*|padding[\w-]*|inset)\s*:/;
  /** The rules inside each media block of a query, as [selector, body]. */
  const inMedia = (css, query) => [...css.matchAll(new RegExp(`@media \\(${query}\\) \\{((?:[^{}]*\\{[^{}]*\\})*)\\s*\\}`, 'g'))]
    .flatMap((m) => [...m[1].matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, sel, body]) => [sel.trim().replace(/\s+/g, ' '), body]));
  const classes = (sel) => sel.match(/\.[\w-]+/g) ?? [];
  for (const [f, css] of SHEETS) {
    const reduced = inMedia(css, 'prefers-reduced-motion: reduce').filter(([, body]) => /animation(?:-name)?: none|animation-duration: 0s|display: none/.test(body));
    const welcome = inMedia(css, 'prefers-reduced-motion: no-preference');
    for (const [, name, frames] of css.matchAll(/@keyframes ([\w-]+) \{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)) {
      if (!moving.test(frames)) continue;
      const users = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, sel, body]) => [sel.trim().replace(/\s+/g, ' '), body])
        .filter(([, body]) => new RegExp(`animation(?:-name)?:\\s*${name}\\b`).test(body));
      for (const [sel] of users) {
        if (welcome.some(([s]) => s === sel)) continue;
        // The reduced rule names the element, or a class it begins with, as a ripple's ring stands in its hidden ripple.
        const own = reduced.some(([s]) => s.split(',').some((one) => classes(one.trim()).some((c) => classes(sel).some((k) => k.startsWith(c)))));
        assert.ok(own, `${f} @keyframes ${name} on ${sel}`);
      }
    }
  }
});

test('the script\'s motion stands on MOTION: no state or open time written out in the editor\'s scripts', () => {
  const scripts = walk(ROOT).filter((name) => /\.(js|svelte)$/.test(name)).map((name) => [name.slice(ROOT.length), readFileSync(name, 'utf8')]);
  const found = scripts.flatMap(([name, text]) => [...text.matchAll(/duration:\s*(?:still\(\)\s*\?\s*0\s*:\s*)?(\d+)\b/g)]
    .filter((m) => Number(m[1]) > 100 && Number(m[1]) <= 300).map((m) => `${name}: ${m[0]}`));
  assert.deepEqual(found, []);
});
