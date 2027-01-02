/**
 * Tests of the pure footer logic: brand, columns, social links, baseline and safe-URL guards.
 * The DOM building (footer.js) is covered by the headless checkpoints.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { engineImport } from './_engine.mjs';
const {
  isSafeUrl,
  footerBrand,
  footerColumns,
  footerSocial,
  footerBaseline,
  footerBaselineLinks,
  footerPrivacyLink,
  sitePageLink,
  footerLinkRow,
  footerCta,
  hasRichFooter,
} = await engineImport('footer-model.js');

// Deliberate Norwegian page ids, labels and texts throughout: footer content is user data.
const PAGES = [
  { id: 'hjem', path: '/' },
  { id: 'om', path: '/om-oss' },
];

test('isSafeUrl accepts http(s)/mailto/tel and rejects the rest', () => {
  for (const ok of ['https://x.no', 'http://x.no/a', 'mailto:a@b.no', 'tel:+4712345678']) {
    assert.equal(isSafeUrl(ok), true, ok);
  }
  for (const bad of [
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    ' javascript:x',
    'vbscript:x',
    'data:text/html,x',
    'ftp://x',
    '',
    '  ',
    null,
    42,
  ]) {
    assert.equal(isSafeUrl(bad), false, String(bad));
  }
});

test('footerBrand: title, tagline, no site title fallback, null when empty', () => {
  const b = footerBrand({ footer: { brand: { title: 'Urd', tagline: 'Hei' } } });
  assert.equal(b.title, 'Urd');
  assert.equal(b.tagline, 'Hei');
  assert.equal(b.mode, 'text');
  // No fallback to the site title: an empty brand must stay empty.
  assert.equal(footerBrand({ site: { title: 'Min side' }, footer: { brand: {} } }), null);
  assert.equal(footerBrand({ footer: {} }), null);
  assert.equal(footerBrand({}), null);
  // A logo alone (image/both mode) makes the brand non-empty; text mode without a title is empty.
  assert.ok(footerBrand({ footer: { brand: { mode: 'image', logo: '/media/x.webp' } } }));
  assert.equal(footerBrand({ footer: { brand: { mode: 'text', logo: '/media/x.webp' } } }), null);
});

test('footer-model: non-string fields (hand-edited data) never topple the renderer', () => {
  // Numbers/booleans/objects where the model expects text must give an empty string, not a TypeError.
  assert.doesNotThrow(() => footerBrand({ footer: { brand: { title: 2026, tagline: true, logo: 5 } } }));
  assert.equal(footerBrand({ footer: { brand: { title: 2026 } } }), null);
  assert.doesNotThrow(() => footerBaseline({ footer: { text: 42, copyright: {} } }));
  assert.deepEqual(footerBaseline({ footer: { text: 42 } }), []);
  assert.doesNotThrow(() => footerCta({ footer: { cta: { kind: 'button', label: 99 } } }));
  assert.equal(footerCta({ footer: { cta: { kind: 'button', label: 99 } } }), null);
  assert.doesNotThrow(() => hasRichFooter({ footer: { copyright: 5 } }));
  assert.doesNotThrow(() => footerColumns({ footer: { columns: [{ title: 7, links: [{ label: 3 }] }] } }));
});

test('footerCta: the button keeps every part of its link, the wish to save a file included', () => {
  const cta = footerCta({ pages: PAGES, footer: { cta: { kind: 'button', label: 'Meny', href: '/media/meny-1a2b3c4d.pdf', download: true, newTab: true } } });
  assert.equal(cta.target.href, '/media/meny-1a2b3c4d.pdf');
  assert.equal(cta.target.download, true);
  assert.equal(cta.target.newTab, true);
});

test('footerColumns: resolves links, skips empty ones', () => {
  const cols = footerColumns({
    pages: PAGES,
    footer: {
      columns: [
        { title: 'Sider', links: [{ label: 'Hjem', page: 'hjem' }, { label: 'Ekstern', href: 'https://x.no' }] },
        { title: 'Tom', links: [{ label: '' }] },
        { title: '', links: [] },
      ],
    },
  });
  assert.equal(cols.length, 1);
  assert.equal(cols[0].title, 'Sider');
  assert.deepEqual(cols[0].links[0], { label: 'Hjem', href: '/', external: false, missing: false });
  assert.equal(cols[0].links[1].external, true);
  assert.equal(cols[0].links[1].href, 'https://x.no');
});

test('footerColumns: an unknown page gives # with missing', () => {
  const cols = footerColumns({ pages: PAGES, footer: { columns: [{ title: 'X', links: [{ label: 'Vekk', page: 'finnes-ikke' }] }] } });
  assert.equal(cols[0].links[0].href, '#');
  assert.equal(cols[0].links[0].missing, true);
});

test('footerSocial: the site\'s links, each with an icon or an image, a safe URL and a name', () => {
  const file = {
    site: {
      links: [
        { id: 'a', icon: 'facebook', url: 'https://facebook.com/x' },
        { id: 'b', icon: 'x', url: 'javascript:alert(1)' },
        { id: 'c', icon: '', url: 'https://y.no' },
        { id: 'd', icon: 'mail', label: 'Write to us', url: 'mailto:a@b.no' },
        { id: 'e', image: '/media/own-icon.svg', url: 'https://z.no' },
      ],
    },
    footer: {},
  };
  assert.deepEqual(footerSocial(file), [
    { id: 'a', icon: 'facebook', image: '', label: 'Facebook', url: 'https://facebook.com/x' },
    { id: 'd', icon: 'mail', image: '', label: 'Write to us', url: 'mailto:a@b.no' },
    { id: 'e', icon: '', image: '/media/own-icon.svg', label: 'https://z.no', url: 'https://z.no' },
  ]);
  assert.deepEqual(footerSocial({ ...file, footer: { links: false } }), [], 'the footer can leave the row out');
  assert.deepEqual(footerSocial({ footer: { social: [{ icon: 'facebook', url: 'https://f.com' }] } }), [], 'the footer\'s old list is read only through the migration');
});

test('footerBaseline: copyright wins, otherwise text lines', () => {
  assert.deepEqual(footerBaseline({ footer: { copyright: '© Urd', text: 'ignorert' } }), ['© Urd']);
  assert.deepEqual(footerBaseline({ footer: { text: 'Linje 1\n\nLinje 2' } }), ['Linje 1', 'Linje 2']);
  assert.deepEqual(footerBaseline({ footer: {} }), []);
});

test('hasRichFooter: true with new fields, false for text only (backwards compat)', () => {
  assert.equal(hasRichFooter({ footer: { show: true, text: 'Bare tekst', align: 'center' } }), false);
  assert.equal(hasRichFooter({ footer: { columns: [{ title: 'A', links: [{ label: 'B', href: 'https://x.no' }] }] } }), true);
  assert.equal(hasRichFooter({ footer: { copyright: '© Urd' } }), true);
  assert.equal(hasRichFooter({ footer: { brand: { title: 'Urd' } } }), true);
  // Site title only, no footer fields of its own: not rich (the footer stays empty).
  assert.equal(hasRichFooter({ site: { title: 'S' }, footer: { show: true } }), false);
  // The new fields (v0.6.6.5.2) make the footer rich.
  assert.equal(hasRichFooter({ pages: PAGES, footer: { baseline: [{ label: 'Personvern', page: 'hjem' }] } }), true);
  assert.equal(hasRichFooter({ pages: PAGES, footer: { linkRow: [{ label: 'Hjem', page: 'hjem' }] } }), true);
  assert.equal(hasRichFooter({ footer: { cta: { kind: 'button', label: 'Bli medlem', href: 'https://x.no' } } }), true);
});

test('footerColumns: wide with many links (> 6) or col.wide', () => {
  const many = footerColumns({ footer: { columns: [{ title: 'Sider', links: Array.from({ length: 8 }, (_, i) => ({ label: `L${i}`, href: 'https://x.no' })) }] } });
  assert.equal(many[0].wide, true);
  const few = footerColumns({ footer: { columns: [{ title: 'Sider', links: [{ label: 'A', href: 'https://x.no' }] }] } });
  assert.equal(few[0].wide, false);
  const forced = footerColumns({ footer: { columns: [{ title: 'X', wide: true, links: [{ label: 'A', href: 'https://x.no' }] }] } });
  assert.equal(forced[0].wide, true);
});

test('footerBaselineLinks + footerLinkRow: resolve like columns, skip empty ones', () => {
  const bl = footerBaselineLinks({ pages: PAGES, footer: { baseline: [{ label: 'Personvern', page: 'om' }, { label: '' }, { label: 'Ekstern', href: 'https://x.no' }] } });
  assert.equal(bl.length, 2);
  assert.deepEqual(bl[0], { label: 'Personvern', href: '/om-oss', external: false, missing: false });
  assert.equal(bl[1].external, true);
  const row = footerLinkRow({ pages: PAGES, footer: { linkRow: [{ label: 'Hjem', page: 'hjem' }] } });
  assert.equal(row[0].href, '/');
  assert.deepEqual(footerBaselineLinks({ footer: {} }), []);
});

test('footerCta: button requires a label, newsletter requires a heading, the model is language free', () => {
  assert.equal(footerCta({ footer: {} }), null);
  assert.equal(footerCta({ footer: { cta: { kind: 'button' } } }), null); // button without a label
  const btn = footerCta({ pages: PAGES, footer: { cta: { kind: 'button', label: 'Bli medlem', page: 'om' } } });
  assert.equal(btn.kind, 'button');
  assert.equal(btn.target.href, '/om-oss');
  const nl = footerCta({ footer: { cta: { kind: 'newsletter', heading: 'Meld på', endpoint: 'https://formspree.io/f/x' } } });
  assert.equal(nl.kind, 'newsletter');
  // An empty label/success is filled by the render layer in the visitor language (ADR-0012);
  // the model never carries Norwegian default texts.
  assert.equal(nl.label, '');
  assert.equal(nl.success, '');
  assert.equal(nl.target, null);
  assert.equal(footerCta({ footer: { cta: { kind: 'newsletter' } } }), null); // without a heading/label
});

test('the footer\'s presets: each has its name and its description in nb, en-GB and tr, and its picture', async () => {
  const dict = async (lang) => (await engineImport(`locales/admin/${lang}.js`)).default.strings;
  const dicts = await Promise.all(['nb', 'en-GB', 'tr'].map(dict));
  const { existsSync } = await import('node:fs');
  const { FOOTER_PRESETS } = await engineImport('footer-presets.js');
  for (const id of FOOTER_PRESETS) {
    for (const strings of dicts) {
      assert.ok(strings[`footerTemplate.${id}`], `footerTemplate.${id}`);
      assert.ok(strings[`design.footerPreset.${id}`], `design.footerPreset.${id}`);
    }
    assert.ok(existsSync(new URL(`../template/admin/designs/footer-preset-${id}.webp`, import.meta.url)), `footer-preset-${id}.webp`);
  }
});

test('the footer leads to no hidden page, in its columns, its rows or its call to action', () => {
  const pages = [{ id: 'kaker', path: '/kaker' }, { id: 'skjult', path: '/skjult', hidden: true }];
  const links = [{ label: 'Kaker', page: 'kaker' }, { label: 'Skjult', page: 'skjult' }, { label: 'Ut', href: 'https://example.org' }];
  const site = { pages, footer: { columns: [{ title: 'A', links }, { title: 'B', links: [links[1]] }], baseline: links, linkRow: links } };
  const labels = (list) => list.map((l) => l.label);
  assert.deepEqual(footerColumns(site).map((c) => [c.title, labels(c.links)]), [['A', ['Kaker', 'Ut']]], 'a column left without links goes');
  assert.deepEqual(labels(footerBaselineLinks(site)), ['Kaker', 'Ut']);
  assert.deepEqual(labels(footerLinkRow(site)), ['Kaker', 'Ut']);
  const cta = (more) => footerCta({ pages, footer: { cta: { heading: 'Bli med', label: 'Her', ...more } } });
  assert.equal(cta({ page: 'skjult' }), null);
  assert.equal(cta({ page: 'kaker' }).target.href, '/kaker');
  assert.equal(hasRichFooter({ pages, footer: { linkRow: [links[1]] } }), true, 'the footer keeps its shape');
  assert.ok(cta({ kind: 'newsletter', page: 'skjult' }), 'a sign-up leads nowhere, so an old link in it does not hide it');
});

test('footerPrivacyLink: the chosen page by its title, nothing for no choice, a page that is gone or one hidden', () => {
  const pages = [{ id: 'personvern', title: 'Personvern', path: '/personvern' }, { id: 'skjult', title: 'Skjult', path: '/skjult', hidden: true }];
  assert.deepEqual(footerPrivacyLink({ pages, footer: { privacyPage: 'personvern' } }), { label: 'Personvern', href: '/personvern' });
  assert.equal(footerPrivacyLink({ pages, footer: {} }), null);
  assert.equal(footerPrivacyLink({ pages, footer: { privacyPage: 'borte' } }), null);
  assert.equal(footerPrivacyLink({ pages, footer: { privacyPage: 'skjult' } }), null);
  assert.equal(footerPrivacyLink({ pages: [{ id: 'ut', title: 'Ut', path: '//evil.example' }], footer: { privacyPage: 'ut' } })?.href?.startsWith('//') ?? false, false, 'a path edited by hand never leads off the site');
});

test('sitePageLink: a page by its id, nothing for no id, a page that is gone or one hidden', () => {
  const pages = [{ id: 'vilkar', title: 'Kjøpsvilkår', path: '/vilkar' }, { id: 'skjult', title: 'Skjult', path: '/skjult', hidden: true }];
  assert.deepEqual(sitePageLink({ pages }, 'vilkar'), { label: 'Kjøpsvilkår', href: '/vilkar' });
  assert.equal(sitePageLink({ pages }, ''), null);
  assert.equal(sitePageLink({ pages }, undefined), null);
  assert.equal(sitePageLink({ pages }, 'borte'), null);
  assert.equal(sitePageLink({ pages }, 'skjult'), null);
});

test('whenSettled: at once with nothing busy, as the last busy mark goes, and at the ceiling', async () => {
  const { whenSettled } = await engineImport('footer-model.js');
  const realObserver = globalThis.MutationObserver;
  const observers = [];
  globalThis.MutationObserver = class { constructor(cb) { this.cb = cb; this.on = false; observers.push(this); } observe() { this.on = true; } disconnect() { this.on = false; } };
  const root = (busy) => ({ busy, querySelector: (sel) => (sel === '[aria-busy="true"]' && root.current.busy ? {} : null) });
  try {
    root.current = root(false);
    let done = false;
    whenSettled(root.current, 5000).then(() => { done = true; });
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(done, true, 'nothing busy: at once');
    root.current = root(true);
    done = false;
    whenSettled(root.current, 5000).then(() => { done = true; });
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(done, false, 'waits while a block is busy');
    root.current.busy = false;
    observers.at(-1).cb();
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(done, true, 'goes as the last busy mark goes');
    assert.equal(observers.at(-1).on, false, 'and lets go of the page');
    root.current = root(true);
    done = false;
    whenSettled(root.current, 30).then(() => { done = true; });
    await new Promise((r) => setTimeout(r, 60));
    assert.equal(done, true, 'a block that stays busy holds the footer no longer than the ceiling');
  } finally {
    globalThis.MutationObserver = realObserver;
  }
});
