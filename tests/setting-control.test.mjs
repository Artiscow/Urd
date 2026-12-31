/**
 * One Urd setting's control (editor/src/settings/SettingControl.svelte) rendered in node through tests/_svelte-loader.mjs: a setting of the `range` kind draws the kit's slider with its bounds, its value in its unit and its name for a screen reader.
 * And where the phone order column stands (editor/src/App.svelte): through the phone view, on the desktop with the Phone panel, never under a table over the stage.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { readFileSync } from 'node:fs';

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
  const { body } = render(SettingControl, { props: { setting, c, label: 'Grid cell size', nameId: 'n' } });
  assert.match(body, /<input type="range" min="4" max="96" step="2" value="24" aria-label="Grid cell size" aria-valuetext="24 px"/);
  assert.match(body, /<input type="text" inputmode="decimal" value="24"[^>]*\/?>[^]*?>px<\/span>/);
});

test('the phone order column stands through the phone view, on the desktop while Design\'s Phone tab is open, and never in the phone layout or under a table over the stage', () => {
  const app = readFileSync(new URL('../editor/src/App.svelte', import.meta.url), 'utf8');
  assert.match(app, /\{#if ed\.chromeVisible && !ed\.phoneLayout && !stageTable && \(ed\.phoneInView \|\| ed\.activePanel === 'phone'\)\}\s*<PhoneDock \/>/);
});

test('«Text size» goes no farther than the window takes, and rests where it takes no more than 100 %', () => {
  const setting = SETTINGS_GROUPS.flatMap((g) => g.settings).find((s) => s.id === 'textSize');
  const drawn = (adminTextSize, adminTextSizeMost) => render(SettingControl, { props: { setting, c: { ed: { adminTextSize, adminTextSizeMost }, ta: (k) => k }, label: 'Text size', nameId: 'n' } }).body;
  assert.match(drawn(120, 120), /<input type="range" min="100" max="120" step="10" value="120"/);
  assert.doesNotMatch(drawn(120, 120), /<input type="range"[^>]*disabled/);
  assert.match(drawn(100, 100), /<input type="range" min="100" max="100"[^>]*disabled/);
});
