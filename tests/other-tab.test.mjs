/**
 * What one tab of the admin writes, taken in by another (editor/src/state/other-tabs.svelte.js): the two over one browser storage (_two-tabs.mjs).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABOUT, begin, docIn, during, memory, shared } from './_two-tabs.mjs';

test('what one tab writes stands in the other, which publishes it, and both are then at rest', async () => {
  begin();
  const first = await shared();
  const second = await shared();
  await second.title('A word');
  await second.siteTitle('The bakery');
  await second.newsName('What is new');
  await second.cardName('My card');
  assert.equal(first.page().title, 'A word');
  assert.equal(first.site().site.title, 'The bakery');
  assert.equal(first.news().name, 'What is new');
  assert.equal(first.card().mal.name, 'My card');
  assert.deepEqual(first.steps(), ['other-tab:'], 'one step for it all');

  const files = await first.publish();
  assert.equal(docIn(files, ABOUT).title, 'A word');
  assert.equal(docIn(files, 'content/site.json').site.title, 'The bakery');
  assert.equal(docIn(files, 'content/samlinger/news.json').name, 'What is new');
  assert.equal(docIn(files, 'content/maler/card.json').mal.name, 'My card');
  for (const tab of [first, second]) assert.deepEqual(tab.waiting(), []);

  // The tab that did not publish goes on from what went, and is asked nothing.
  await second.title('One more');
  assert.equal(second.page().title, 'One more');
  assert.equal(docIn(await second.publish(), ABOUT).title, 'One more');
  assert.equal(first.page().title, 'One more');
  for (const tab of [first, second]) assert.deepEqual(tab.waiting(), []);
});

test('an undo where the other tab\'s change was taken in says so as a step, and the redo brings it back in both', async () => {
  begin();
  const first = await shared();
  const second = await shared();
  await first.title('Mine');
  await second.title('Theirs');
  assert.equal(first.page().title, 'Theirs');
  assert.deepEqual(first.steps(), ['other-tab:', 't:Mine']);
  await first.undo();
  assert.equal(second.page().title, 'Mine');
  await first.redo();
  assert.equal(second.page().title, 'Theirs');
  await second.undo();
  await second.undo();
  assert.deepEqual([first, second].map((tab) => tab.page().title === 'Theirs'), [false, false]);
});

test('an undo never takes away a page the other tab has written since without a step for it', async () => {
  begin();
  const first = await shared('om-oss');
  const second = await shared('om-oss');
  await first.title('First on the page');
  await first.open('hjem');
  await second.title('Then theirs');
  const about = () => JSON.parse(memory.get('urd-draft-om-oss')).title;
  assert.deepEqual(first.steps()[0], 'other-tab:om-oss');
  await first.undo();
  assert.equal(about(), 'First on the page');
  await first.redo();
  assert.equal(about(), 'Then theirs');
});

test('a collection deleted in one tab is gone in the other, and back with its undo', async () => {
  begin();
  const first = await shared();
  const second = await shared();
  await first.newsName('What is new');
  await second.removeNews();
  assert.deepEqual([first.ids(), first.news()], [[], undefined]);
  await second.undo();
  assert.deepEqual([first.ids(), first.news().name], [['news'], 'What is new']);
});

test('what is written in another tab while a publish is on its way still waits once it is in', async () => {
  begin();
  const first = await shared();
  const second = await shared();
  await first.title('Goes');
  during(async () => {
    await second.siteTitle('Written since');
    await second.title('Since too');
    first.atWork();
  });
  const files = await first.publish();
  assert.equal(docIn(files, ABOUT).title, 'Goes');
  for (const tab of [first, second]) {
    assert.deepEqual(tab.waiting(), ['page-om-oss', 'site']);
    assert.equal(tab.page().title, 'Since too');
    assert.equal(tab.site().site.title, 'Written since');
  }
});
