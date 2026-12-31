/**
 * The segmented choice (editor/src/lib/kit/Segments.svelte) measured in a headless browser: under its name in the Urd settings' panel, where it fills the panel's
 * width, and in a panel's row (ChoiceRow.svelte), every part as wide as the widest while they all fit so.
 * The components are compiled with their real styles and the en-GB words; the test is skipped on a machine without a Chromium-family browser.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { findBrowser, openPage } from './_browser.mjs';
import { engineUrl } from './_svelte-loader.mjs';

const ROOT = new URL('../', import.meta.url);
const { compile } = await import(new URL('editor/node_modules/svelte/src/compiler/index.js', ROOT).href);
// The browser globals the editor's state modules touch as they load.
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
const { render } = await import('svelte/server');
const { addAdminDict, ta } = await import(`${engineUrl}i18n.js`);
addAdminDict((await import(`${engineUrl}locales/admin/nb.js`)).default.strings);
addAdminDict((await import(`${engineUrl}locales/admin/en-GB.js`)).default.strings);
const { default: ChoiceRow } = await import('../editor/src/lib/kit/ChoiceRow.svelte');
const { default: SettingControl } = await import('../editor/src/settings/SettingControl.svelte');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { layoutState } = await import('../editor/src/state/layout.svelte.js');
const { SETTINGS_GROUPS } = await import('../editor/src/lib/settings-model.js');

/** A component's own styles as the build scopes them: compiled from the same file, so its class hash is the one its markup carries. */
function stylesOf(path) {
  const filename = fileURLToPath(new URL(path, ROOT));
  return compile(readFileSync(filename, 'utf8'), { generate: 'server', filename }).css?.code ?? '';
}

const CSS = [readFileSync(new URL('editor/src/app.css', ROOT), 'utf8'), stylesOf('editor/src/settings/SettingControl.svelte'), stylesOf('editor/src/lib/kit/Row.svelte'), stylesOf('editor/src/lib/kit/ChoiceRow.svelte'), stylesOf('editor/src/lib/kit/Segments.svelte'), stylesOf('editor/src/lib/kit/Tabs.svelte')].join('\n');

/** A context for the settings' options: the editor's own state, whose words are in en-GB, with nothing for what it does not hold. */
const c = { ta, ed: new Proxy({}, { get: (_, field) => shellState[field] ?? layoutState[field] }) };

/** Each segmented setting of Urd settings at the width it has in the docked panel. */
const rows = SETTINGS_GROUPS.flatMap((g) => g.settings).filter((s) => s.kind === 'seg').flatMap((s) => {
  let options;
  try { options = s.options(c); } catch { return []; }
  if (!options?.length) return [];
  const setting = { ...s, options: () => options, get: () => options[0][0] };
  const { body } = render(SettingControl, { props: { setting, c, nameId: `n-${s.id}` } });
  return [`<div class="setting-row" data-id="${s.id}">${body}</div>`];
});

/** Choices in a panel's row: three short parts, one of them longer, and four parts that fit on a line and that do not. */
const short = [['on', ta('common.on')], ['off', ta('common.off')], ['auto', ta('opt.auto')]];
const long = [['auto', ta('opt.auto')], ['light', ta('lbl.light')], ['custom', ta('opt.custom')]];
const four = (...words) => render(ChoiceRow, { props: { label: 'Size', value: words[0], options: words.map((w) => [w, w]), onchange() {} } }).body;
const panel = [
  render(ChoiceRow, { props: { label: ta('lbl.colors'), value: 'on', options: short, onchange() {} } }).body,
  render(ChoiceRow, { props: { label: ta('lbl.colors'), value: 'auto', options: long, onchange() {} } }).body,
  four('S', 'M', 'L', 'XL'),
  four('Standard', 'Large', 'Extra large', 'Giga'),
].map((body, i) => `<div class="panel-row" data-id="panel-${['short', 'long', 'four', 'four-wide'][i]}">${body}</div>`);

/** The same choice as small tabs that fill the row. */
const tabs = render(ChoiceRow, { props: { tabs: true, title: 'The row', label: ta('menu.areas'), value: 'on', options: short, onchange() {} } }).body;

const PAGE = `<!doctype html><meta charset="utf-8"><style>${CSS}
  .settings { width: 291px; }
  .panel { width: 296px; padding: 0 12px; }
  .panel-row { padding: 6px 0; }
</style><div class="settings">${rows.join('')}</div><div class="panel">${panel.join('')}<div class="panel-row" id="tabs">${tabs}</div></div>`;

const BROWSER = findBrowser();

test('a small tab shows a tooltip of its own or none, and never its row\'s', () => {
  assert.equal([...tabs.matchAll(/role="tab"[^>]* data-tip=""/g)].length, short.length);
  const own = render(ChoiceRow, { props: { tabs: true, label: 'Size', value: 'a', options: [['a', 'A', 'Of its own'], ['b', 'B']], onchange() {} } }).body;
  assert.match(own, /data-tip="Of its own"/);
});

test('every part of a segmented choice is as wide as the widest, while they fit so, in the Urd settings and in a panel', { skip: BROWSER ? false : 'no Chromium-family browser on this machine' }, async () => {
  assert.ok(rows.length >= 6, `the settings' segmented choices render (${rows.length})`);
  const page = await openPage(BROWSER, PAGE);
  try {
    const measured = await page.evaluate(`[...document.querySelectorAll('[data-id]')].map((row) => ({
      id: row.dataset.id,
      parts: [...row.querySelectorAll('.choice-seg button')].map((b) => Math.round(b.getBoundingClientRect().width * 10) / 10),
      lines: Object.values(Object.groupBy(row.querySelectorAll('.choice-seg button'), (b) => Math.round(b.getBoundingClientRect().top))).map((line) => line.length),
      track: row.querySelector('.choice-seg').clientWidth - 6,
      inside: row.querySelector('.choice-seg').getBoundingClientRect().right <= row.getBoundingClientRect().right + 0.5,
    }))`);
    assert.equal(measured.length, rows.length + panel.length);
    // The parts share the line by their words where the widest, taken as many times as there are parts, would not fit on it.
    const tight = (row) => Math.max(...row.parts) * row.parts.length > row.track;
    assert.deepEqual(measured.filter((row) => rows.some((html) => html.includes(`data-id="${row.id}"`)) && row.lines.length > 1).map(({ id }) => id), [], 'every choice of the settings on one line');
    const uneven = measured.filter((row) => !tight(row)).filter(({ parts }) => Math.max(...parts) - Math.min(...parts) > 1).map(({ id, parts }) => `${id}: ${parts.join(', ')}`);
    assert.deepEqual(uneven, [], 'parts of one width');
    assert.deepEqual(measured.filter(({ inside }) => !inside).map(({ id }) => id), [], 'each choice inside its row');
    const linesOf = (id) => measured.find((row) => row.id === id).lines;
    assert.deepEqual(linesOf('panel-four'), [4], 'four parts stand on one line where they fit');
    assert.deepEqual(linesOf('panel-four-wide'), [2, 2], 'and two and two where they do not');
    const [row, track] = await page.evaluate(`['#tabs .row-label', '#tabs .tabs'].map((q) => Math.round((q.endsWith('.tabs') ? document.querySelector(q) : document.querySelector(q).parentElement).getBoundingClientRect().width))`);
    assert.equal(track, row, 'small tabs span their row, as the line their name stands on');
  } finally {
    await page.close();
  }
});
