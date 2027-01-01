/**
 * Words read whole at a desktop and a phone width, in English and in Norwegian: the link editor, the groups of «+ New section» and the fields of the canvas's colour picker.
 * Measured in a headless browser with the real styles; skipped on a machine without a Chromium-family browser.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { engineUrl } from './_svelte-loader.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ENGINE_DIR } from './_engine.mjs';
import { findBrowser, openPage } from './_browser.mjs';

globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
const ROOT = new URL('../', import.meta.url);
const { compile } = await import(new URL('editor/node_modules/svelte/src/compiler/index.js', ROOT).href);
const { render } = await import('svelte/server');
const { addAdminDict, ta } = await import(`${engineUrl}i18n.js`);
const { default: LinkDialog } = await import('../editor/src/lib/LinkDialog.svelte');
const BROWSER = findBrowser();
const WIDTHS = [1500, 390];

/** A component's own styles, scoped as its markup is. */
const stylesOf = (name) => {
  const filename = fileURLToPath(new URL(`editor/src/lib/${name}.svelte`, ROOT));
  return compile(readFileSync(filename, 'utf8'), { generate: 'server', filename }).css?.code ?? '';
};
const EDITOR_CSS = readFileSync(new URL('editor/src/app.css', ROOT), 'utf8') + ['LinkDialog', 'kit/Button', 'kit/Row', 'kit/SwitchRow', 'kit/Switch', 'kit/SearchField', 'kit/TextRow'].map(stylesOf).join('\n');
const PREVIEW_CSS = readFileSync(new URL('preview.css', ENGINE_DIR), 'utf8');

/** What is cut: an element whose words or value go past its own box, by the words. */
const CUT = '(all) => [...document.querySelectorAll(all)].filter((e) => e.scrollWidth > e.clientWidth && e.clientWidth).map((e) => `${e.value || e.textContent.trim()} ${e.scrollWidth} in ${e.clientWidth}`)';

/** The three places drawn with the words of one language. */
function drawn() {
  const pages = [{ id: 'a', title: 'Arrangementskalenderen for hele året', path: '/arrangementskalender-for-hele-aret' }, { id: 'b', title: 'Om oss', path: '/om-oss' }];
  const context = new Map([['urd-editor', { siteDraft: { pages }, pageId: 'a', store: { data: {} } }]]);
  const dialog = render(LinkDialog, { props: { request: { value: { page: 'b' }, apply() {} }, onclose() {} }, context }).body;
  const groups = ['canvas.groupAll', 'presetGroup.basic', 'presetGroup.cards', 'presetGroup.highlight', 'presetGroup.shop', 'canvas.groupOther', 'canvas.tabMyTemplates'];
  const rail = groups.map((key) => `<button type="button"><span class="urd-preset-dot"></span>${ta(key)}</button>`).join('');
  return { dialog, canvas: `<div class="urd-add-section open" style="position: relative; height: 500px"><div class="urd-preset-menu"><div class="urd-preset-rail"><span class="urd-preset-rail-title">${ta('canvas.newSectionTitle')}</span>${rail}</div><div class="urd-preset-main" style="flex: 1"></div></div></div>
    <div class="urd-cp" style="top: 520px; left: 8px"><div class="urd-cp-fields"><input class="urd-cp-hex" value="#dddddddd">${'<input class="urd-cp-number" value="255">'.repeat(3)}</div></div>` };
}

test('no word or number is cut in the link editor, in the groups of a new section or in the colour picker', { skip: BROWSER ? false : 'no Chromium-family browser on this machine' }, async () => {
  addAdminDict((await import(`${engineUrl}locales/admin/nb.js`)).default.strings);
  const places = { nb: drawn() };
  addAdminDict((await import(`${engineUrl}locales/admin/en-GB.js`)).default.strings);
  places['en-GB'] = drawn();
  await Promise.all(Object.entries(places).flatMap(([lang, { dialog, canvas }]) => WIDTHS.flatMap((width) => [
    (async () => {
      const page = await openPage(BROWSER, `<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>${EDITOR_CSS}</style>${dialog}</html>`, { width });
      try {
        await page.evaluate("document.querySelector('dialog').showModal()");
        assert.deepEqual(await page.evaluate(`(${CUT})('.ld-text, .ld-aside, .ld-kind, .ld-card, .ld-head, h2, .row-label, button')`), [], `the link editor, ${lang} at ${width}`);
        const row = await page.evaluate(`(() => {
          const name = document.querySelector('.ld-head .row-label');
          const range = document.createRange();
          range.selectNodeContents(name);
          const words = [...new Set([...range.getClientRects()].map((r) => Math.round(r.top)))];
          const at = name.getBoundingClientRect();
          const knob = name.closest('.row').querySelector('[role=switch], input').getBoundingClientRect();
          return { lines: words.length, beside: knob.top < at.bottom && knob.bottom > at.top };
        })()`);
        assert.deepEqual(row, { lines: 1, beside: true }, `the switch stands on one line with its words, ${lang} at ${width}`);
        // A page's address stands clear of its name.
        assert.equal(await page.evaluate("[...document.querySelectorAll('.ld-row')].some((row) => { const [a, b] = [...row.children].map((e) => e.getBoundingClientRect()); return b && a.right > b.left + 1 && a.bottom > b.top + 1 && b.bottom > a.top + 1; })"), false, `${lang} at ${width}`);
      } finally {
        await page.close();
      }
    })(),
    (async () => {
      const page = await openPage(BROWSER, `<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>${PREVIEW_CSS}</style><body class="urd-preview">${canvas}</body></html>`, { width });
      try {
        assert.ok(await page.evaluate("document.querySelector('.urd-preset-rail').clientWidth > 60"), 'the groups are drawn');
        assert.deepEqual(await page.evaluate(`(${CUT})('.urd-preset-rail, .urd-preset-rail button, .urd-cp input, .urd-cp-fields')`), [], `the canvas, ${lang} at ${width}`);
      } finally {
        await page.close();
      }
    })(),
  ])));
});
