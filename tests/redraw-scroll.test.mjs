/**
 * A page drawn anew in the preview keeps its place from the first frame (keepScroll in urd.js), read at every frame in a headless browser.
 * Skipped on a machine without a Chromium-family browser.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_DIR } from './_engine.mjs';
import { findBrowser, openPage } from './_browser.mjs';

const BROWSER = findBrowser();
const source = readFileSync(new URL('urd.js', ENGINE_DIR), 'utf8');
const start = source.indexOf('  const keepScroll = (fn) => {');
const keep = source.slice(start, source.indexOf('\n  };\n', start) + 6);

test('far down a page no frame of a redraw stands anywhere else, nor where two redraws overlap, and a page grown shorter ends at its foot', { skip: BROWSER ? false : 'no Chromium-family browser on this machine' }, async () => {
  assert.ok(start > 0 && keep.includes('fn();'), 'the redraw is read');
  const page = await openPage(BROWSER, `<!doctype html><meta charset="utf-8"><style>body { margin: 0 }</style><main id="root"></main><script>
    const root = document.getElementById('root');
    let restoring = 0;
    let holding = 0;
    const showing = null;
    const scrolling = false;
    const jumpControl = null;
    ${keep}
    /** Ten sections, each measured while the page is still short, and as high as its content two frames later. */
    const draw = (high) => {
      root.replaceChildren();
      for (let i = 0; i < 10; i++) {
        const section = document.createElement('section');
        section.style.height = '40px';
        root.append(section);
        void section.offsetHeight;
        requestAnimationFrame(() => { section.style.height = high + 'px'; });
      }
    };
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    async function redrawn(high, times, together = false) {
      draw(600);
      for (let i = 0; i < 3; i++) await frame();
      scrollTo(0, 4000);
      await frame();
      const seen = new Set();
      addEventListener('scroll', () => seen.add(scrollY));
      for (let i = 0; i < times; i++) {
        keepScroll(() => draw(high));
        if (!together) await frame();
        seen.add(scrollY);
      }
      for (let i = 0; i < 6; i++) { await frame(); seen.add(scrollY); }
      return [[...seen], root.style.minHeight, document.documentElement.scrollHeight - innerHeight];
    }</script>`);
  try {
    assert.deepEqual((await page.evaluate('redrawn(600, 1)')).slice(0, 2), [[4000], ''], 'one redraw');
    assert.deepEqual((await page.evaluate('redrawn(600, 3)')).slice(0, 2), [[4000], ''], 'three, each begun before the one before has settled');
    assert.deepEqual((await page.evaluate('redrawn(600, 3, true)')).slice(0, 2), [[4000], ''], 'three in one frame');
    assert.equal(await page.evaluate(`(() => { try { keepScroll(() => { throw new Error('failed'); }); } catch { return root.style.minHeight; } })()`), '', 'a redraw that fails lets go at once');
    const [seen, held, foot] = await page.evaluate('redrawn(300, 1)');
    assert.deepEqual([seen.at(-1), held], [foot, ''], 'the height is let go of');
  } finally {
    await page.close();
  }
});
