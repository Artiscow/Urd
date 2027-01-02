/**
 * The full view of a picture (engine lightbox.js): its first picture is drawn once the view stands on the page, where a duotone can read the theme's colours.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { engineImport } from './_engine.mjs';
import { StubElement, stubDocument, holdGlobals } from './_dom.mjs';

test('the first picture is drawn with the view on the page', async () => {
  const body = new StubElement('body');
  const onPage = (el) => { for (let node = el; node; node = node.parent) if (node === body) return true; return false; };
  const asked = [];
  const doc = stubDocument();
  const letGo = holdGlobals({
    document: {
      ...doc,
      body,
      createElement: (tag) => {
        const el = new StubElement(tag);
        el.showModal = () => { el.open = true; };
        if (tag === 'img') Object.defineProperty(el, 'src', { set() { asked.push(onPage(el)); } });
        return el;
      },
    },
    Image: StubElement.bind(null, 'img'),
  });
  try {
    const { openLightbox } = await engineImport('lightbox.js');
    openLightbox([{ src: '/media/a.webp', style: { look: 'duotone' } }]);
    assert.deepEqual(asked, [true]);
    assert.equal(body.children[0].open, true);
  } finally {
    letGo();
  }
});
