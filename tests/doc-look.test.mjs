/**
 * Documents (engine/doc-designs.js, engine/doc-look.js): the designs a stored value reads as, the look written as custom properties only where the owner set it and only when it is safe, and the settings each design draws.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { engineImport } from './_engine.mjs';
import { StubElement, stubDocument, holdGlobals } from './_dom.mjs';

const { PRIVACY_DESIGNS, TEXT_DESIGNS, TERMS_DESIGNS, privacyDesign, textDesign, termsDesign } = await engineImport('doc-designs.js');
const { DOC_CORNERS, docColor, docRadius, docLookVars, docLookSettings, buildContents } = await engineImport('doc-look.js');

test('a stored design reads as one of the block\'s, a missing or unknown one as its first', () => {
  assert.deepEqual(PRIVACY_DESIGNS, ['long', 'contents', 'glance', 'questions', 'ledger', 'ledger-cards']);
  assert.deepEqual(TEXT_DESIGNS, ['plain', 'long', 'contents', 'glance', 'questions', 'clauses']);
  for (const id of PRIVACY_DESIGNS) assert.equal(privacyDesign(id), id);
  for (const id of TEXT_DESIGNS) assert.equal(textDesign(id), id);
  assert.equal(privacyDesign(undefined), 'long');
  assert.equal(privacyDesign('clauses'), 'long', 'numbered clauses are a text\'s design');
  assert.equal(textDesign('ledger'), 'plain', 'the ledger is the privacy page\'s');
  assert.equal(textDesign(null), 'plain');
  assert.deepEqual(TERMS_DESIGNS, TEXT_DESIGNS.filter((id) => id !== 'plain'), 'the terms of sale take the document designs');
  for (const id of TERMS_DESIGNS) assert.equal(termsDesign(id), id);
  assert.equal(termsDesign(undefined), 'long');
  assert.equal(termsDesign('plain'), 'long', 'the terms of sale are always a document');
});

test('the look: a colour is a hex value or a theme token, a font a plain stack, the corners one of four', () => {
  assert.equal(docColor('#15b39a'), '#15b39a');
  assert.equal(docColor('accent'), 'var(--urd-pick-accent, var(--urd-color-accent))');
  assert.equal(docColor('red; background: url(x)'), null);
  assert.equal(docColor(undefined), null);
  assert.deepEqual(DOC_CORNERS, ['none', 'sm', 'md', 'round']);
  assert.equal(docRadius('none'), '0px');
  assert.equal(docRadius('md'), null, 'the theme\'s medium radius needs no property');
  assert.equal(docRadius('nope'), null);
  assert.deepEqual(docLookVars({}), {}, 'nothing set, nothing written: the theme draws it');
  assert.deepEqual(docLookVars({ accent: 'text', headingColor: '#123', cardColor: 'surface', corners: 'round', headingFont: "Georgia, 'Times New Roman', serif", font: 'system-ui, sans-serif' }), {
    '--urd-doc-accent': 'var(--urd-pick-text, var(--urd-color-text))',
    '--urd-doc-heading': '#123',
    '--urd-doc-card': 'var(--urd-pick-surface, var(--urd-color-surface))',
    '--urd-doc-radius': 'calc(var(--urd-radius-md) * 2.2)',
    '--urd-doc-heading-font': "Georgia, 'Times New Roman', serif",
    '--urd-doc-font': 'system-ui, sans-serif',
  });
  assert.deepEqual(docLookVars({ headingFont: 'x; color: red', font: 'a{b}' }), {}, 'a font that is not a plain stack is left out');
});

test('the menu shows the settings a design draws, and none for plain text', () => {
  const on = (s) => Object.entries(s).filter(([, v]) => v).map(([k]) => k).sort();
  assert.deepEqual(on(docLookSettings('text', 'plain')), []);
  assert.deepEqual(on(docLookSettings('terms', 'long', { html: '<h2>A</h2>' })), ['accent', 'headingColor', 'headingFont', 'rules']);
  assert.deepEqual(on(docLookSettings('terms', 'long', { html: '<blockquote data-urd-form></blockquote>' })), ['accent', 'cardColor', 'corners', 'headingColor', 'headingFont', 'rules'], 'a withdrawal form is a card');
  assert.deepEqual(on(docLookSettings('terms', 'glance', {})), ['accent', 'cardColor', 'corners', 'headingColor', 'headingFont', 'rules']);
  assert.deepEqual(on(docLookSettings('terms', 'contents', {})), ['accent', 'align', 'cardColor', 'corners', 'headingColor', 'headingFont', 'rules', 'side'], 'the side the contents stand on and the text\'s place, with the contents alone');
  assert.deepEqual(on(docLookSettings('text', 'clauses', {})), ['accent', 'corners', 'headingColor', 'headingFont'], 'numbered clauses have no lines, and their numbers have corners');
  for (const design of PRIVACY_DESIGNS) {
    const contents = design === 'contents';
    assert.deepEqual(on(docLookSettings('privacy', design)), ['accent', 'align', 'cardColor', 'corners', 'font', 'headingColor', 'headingFont', 'rules', ...(contents ? ['side'] : [])], `${design}: the placement in the block in every design`);
  }
});

test('the contents mark the part the reader is in, a part a jump went past included', () => {
  let watch = null;
  let asked = null;
  // The stub finds by class alone, and the list is read by its links.
  const all = (el, tag) => el.children.flatMap((c) => [...(c.tagName === tag ? [c] : []), ...all(c, tag)]);
  const doc = stubDocument();
  const createElement = (tag) => Object.assign(new StubElement(tag), { querySelectorAll(name) { return all(this, name.toUpperCase()); } });
  const page = { ...doc, createElement };
  const letGo = holdGlobals({
    document: page,
    Element: StubElement,
    IntersectionObserver: class {
      constructor(fn, options) { watch = fn; asked = options; }
      observe() {}
      disconnect() {}
    },
  });
  try {
    const headings = ['A', 'B', 'C'].map((text) => Object.assign(new StubElement('h2'), { textContent: text }));
    const { nav } = buildContents(headings, 'doc');
    const links = nav.children[1].children.map((li) => li.children[0]);
    const current = () => links.findIndex((a) => a.getAttribute('aria-current'));
    assert.equal(current(), 0, 'the first while none has been reached');
    // All above the window's upper third is watched, so a heading gone past counts as seen wherever it stands.
    assert.match(asked.rootMargin, /^\d{6,}px 0px -66% 0px$/);
    assert.equal(asked.root, page, 'measured on the document, so the canvas\'s frame counts as the window does');
    watch(headings.map((target) => ({ target, isIntersecting: true })));
    assert.equal(current(), 2);
    watch([{ target: headings[2], isIntersecting: false }]);
    assert.equal(current(), 1);
    globalThis.IntersectionObserver = class { constructor() { throw new TypeError('root'); } };
    assert.doesNotThrow(() => buildContents(headings, 'doc'), 'no mark where the document cannot be measured on');
  } finally {
    letGo();
  }
});
