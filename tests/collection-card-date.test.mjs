/**
 * The date on a collection's card (engine/blocks/collection.js): written in the order and with the marks of the site's language, as the calendar writes a day and its month.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { engineImport } from './_engine.mjs';
import { StubElement, holdGlobals, stubDocument } from './_dom.mjs';

const { collectionBlock } = await engineImport('blocks/collection.js');
const { setCollectionsDraft } = await engineImport('collections.js');
const { initSiteLocale, addSiteDict, t } = await engineImport('i18n.js');
const sv = (await import('../template/plugins/lang-sv/locales/site/sv.js')).default.strings;

/** The dates a card view draws, each with the element it stands in. */
async function cardDates(entries) {
  // The titles are left out: node has no parser for their rich text.
  const document = { ...stubDocument(), createDocumentFragment: () => new StubElement('fragment') };
  const release = holdGlobals({ document, DOMParser: class { parseFromString() { return { body: { childNodes: [] } }; } } });
  try {
    setCollectionsDraft({ news: { schemaVersion: 1, id: 'news', name: 'News', kind: 'news', entries } });
    const el = new StubElement('div');
    collectionBlock.render(el, { ...collectionBlock.defaults(), collection: 'news', view: 'cards' }, { preview: false, site: { pages: [] } });
    await new Promise((done) => setTimeout(done, 0));
    const found = [];
    const walk = (node) => {
      if (node.className === 'urd-collection-date') found.push([node.tagName, node.attributes.datetime, node.textContent]);
      for (const child of node.children ?? []) walk(child);
    };
    walk(el);
    return found;
  } finally {
    setCollectionsDraft(null);
    release();
  }
}

test('a card\'s date follows the site\'s language, and agrees with the calendar on the day and the month', async () => {
  const entries = [{ id: 'a', title: 'A', date: '2026-07-19' }, { id: 'b', title: 'B' }];
  const written = {};
  for (const lang of ['nb', 'nn', 'se', 'en-GB', 'tr', 'sv']) {
    await initSiteLocale(lang);
    if (lang === 'sv') addSiteDict(sv);
    const dates = await cardDates(entries);
    assert.equal(dates.length, 1, `${lang}: an entry without a date has none`);
    const [tag, datetime, words] = dates[0];
    assert.deepEqual([tag, datetime], ['TIME', '2026-07-19'], lang);
    const month = words.split(' ')[1];
    assert.equal(words, `${t('calendar.dayMonth', { d: 19, m: month })} 2026`, lang);
    written[lang] = words.replace(month, 'M');
  }
  assert.deepEqual(written, { nb: '19. M 2026', nn: '19. M 2026', se: '19. M 2026', 'en-GB': '19 M 2026', tr: '19 M 2026', sv: '19 M 2026' });
});
