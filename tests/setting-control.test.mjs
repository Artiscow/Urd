/**
 * One Urd setting's control (editor/src/settings/SettingControl.svelte) rendered in node through tests/_svelte-loader.mjs: a setting of the `range` kind draws the kit's slider with its bounds, its value in its unit and its name for a screen reader.
 * And where the phone order column stands (editor/src/App.svelte): through the phone view, on the desktop with the Phone panel, never under a table over the stage.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { findBrowser, openPage } from './_browser.mjs';

// The browser globals the editor's state modules touch as they load.
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
const { render } = await import('svelte/server');
const { default: SettingControl } = await import('../editor/src/settings/SettingControl.svelte');
const { SETTINGS_GROUPS } = await import('../editor/src/lib/settings-model.js');

test('the grid\'s cell size draws a slider from 4 to 96 px in steps of 2, its value in px in a field beside it, its name for a screen reader', () => {
  const setting = SETTINGS_GROUPS.flatMap((g) => g.settings).find((s) => s.id === 'gridSize');
  const c = { ed: { grid: { size: 24, snap: true }, setGrid() {} }, ta: (k) => k };
  const { body } = render(SettingControl, { props: { setting, c, nameId: 'n' } });
  assert.match(body, /<input type="range" min="4" max="96" step="2" value="24" aria-label="settings.gridSize" aria-valuetext="24 px"/);
  assert.match(body, /<input type="text" inputmode="decimal" value="24"[^>]*\/?>[^]*?>px<\/span>/);
});

test('the phone order column stands through the phone view, on the desktop while Design\'s Phone tab is open, and never in the phone layout or under a table over the stage', () => {
  const app = readFileSync(new URL('../editor/src/App.svelte', import.meta.url), 'utf8');
  assert.match(app, /\{#if ed\.chromeVisible && !ed\.phoneLayout && !stageTable && \(ed\.phoneInView \|\| ed\.activePanel === 'phone'\)\}\s*<PhoneDock \/>/);
});

test('«Text size» goes no farther than the window takes, and rests where it takes no more than 100 %', () => {
  const setting = SETTINGS_GROUPS.flatMap((g) => g.settings).find((s) => s.id === 'textSize');
  const drawn = (adminTextSize, adminTextSizeMost) => render(SettingControl, { props: { setting, c: { ed: { adminTextSize, adminTextSizeMost }, ta: (k) => k }, nameId: 'n' } }).body;
  assert.match(drawn(120, 120), /<input type="range" min="100" max="200" step="10" value="120"/);
  assert.match(drawn(120, 120), /class="slider[^"]* stops"[^>]*--stop:/, 'the track is drawn whole, with a mark where it stops');
  assert.doesNotMatch(drawn(120, 120), /<input type="range"[^>]*disabled/);
  assert.doesNotMatch(drawn(120, 200), /class="slider[^"]* stops"/, 'and with none where the window takes it all');
  assert.match(drawn(100, 100), /<input type="range" min="100"[^>]*disabled/);
});

const BROWSER = findBrowser();

test('a key pressed where the slider stops sets nothing, and a value under it is set as it is let go', { skip: !BROWSER && 'no Chromium-family browser on this machine' }, async () => {
  const editor = fileURLToPath(new URL('../editor/', import.meta.url));
  const { build } = await import(new URL('../editor/node_modules/vite/dist/node/index.js', import.meta.url).href);
  const { svelte } = await import(new URL('../editor/node_modules/@sveltejs/vite-plugin-svelte/src/index.js', import.meta.url).href);
  const { engineUrl } = await import('./_svelte-loader.mjs');
  const entry = { name: 'one-slider', resolveId: (id) => (id === 'one-slider' ? id : null), load: (id) => (id === 'one-slider' ? `
    import { mount } from 'svelte';
    import Slider from '${editor}src/lib/kit/Slider.svelte';
    window.told = [];
    mount(Slider, { target: document.body, props: { value: 120, min: 100, max: 200, reach: 120, step: 10, unit: '%', label: 'Size', oninput: (v) => told.push('on ' + v), onchange: (v) => told.push('set ' + v) } });` : null) };
  const { output } = await build({ root: editor, configFile: false, logLevel: 'silent', plugins: [entry, svelte({ configFile: false })], resolve: { alias: { $engine: fileURLToPath(engineUrl).replace(/\/$/, '') } }, build: { write: false, minify: false, rollupOptions: { input: 'one-slider' } } });
  const code = output.find((file) => file.type === 'chunk' && file.isEntry).code;
  const page = await openPage(BROWSER, `<!doctype html><meta charset="utf-8"><body><script type="module">${code.replaceAll('</script', '<\\/script')}</script>`);
  try {
    const told = await page.evaluate(`(() => {
      const knob = document.querySelector('[type="range"]');
      const go = (value) => { told.length = 0; knob.value = value; knob.dispatchEvent(new Event('input', { bubbles: true })); knob.dispatchEvent(new Event('change', { bubbles: true })); return [...told, 'at ' + knob.value]; };
      return [go(130), go(110), go(200)];
    })()`);
    assert.deepEqual(told, [['at 120'], ['on 110', 'set 110', 'at 110'], ['on 120', 'set 120', 'at 120']]);
  } finally {
    await page.close();
  }
});
