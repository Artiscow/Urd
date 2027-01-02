/**
 * What one tab of the admin publishes, as another takes it in (editor/src/state/other-tabs.svelte.js): what waits, and what is published, is the same in both (_two-tabs.mjs).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABOUT, begin, deploy, docIn, during, shared } from './_two-tabs.mjs';

test('a publish during a look at a saved draft sends what the other tab wrote, and both are then at rest', async () => {
  begin();
  const first = await shared();
  const second = await shared();
  await first.look();
  await second.title('A word');
  assert.equal(docIn(await first.publish(), ABOUT).title, 'A word');
  for (const tab of [first, second]) {
    assert.equal(tab.page().title, 'A word');
    assert.deepEqual(tab.waiting(), []);
  }
});

test('what ends in a tab out of sight is written beside what the other tab wrote, not over it', async () => {
  begin();
  const first = await shared();
  const second = await shared();
  globalThis.document.visibilityState = 'hidden';
  try {
    await second.siteTitle('Theirs');
    await first.behind('Ended here');
  } finally {
    delete globalThis.document.visibilityState;
  }
  for (const tab of [first, second]) assert.deepEqual([tab.site().site.title, tab.site().site.tagline], ['Theirs', 'Ended here']);
});

test('a tab that hears of a new collection, a new page and their publish in one go has nothing waiting', async () => {
  begin();
  const first = await shared();
  const second = await shared();
  await first.together(async () => {
    await first.siteTitle('The bakery');
    await first.addCollection('Cakes');
    await first.addPage('Opening hours');
    await first.publish();
  });
  for (const tab of [first, second]) {
    assert.deepEqual(tab.ids(), ['news', 'cakes']);
    assert.equal(tab.site().site.title, 'The bakery');
    assert.deepEqual(tab.waiting(), []);
  }
});

test('a page changed while its publish is on its way: the other tab measures it against what went', async () => {
  begin();
  const first = await shared();
  const second = await shared();
  await first.title('Goes');
  during(() => first.title('Since'));
  assert.equal(docIn(await first.publish(), ABOUT).title, 'Goes');
  for (const tab of [first, second]) assert.deepEqual([tab.page().title, tab.waiting()], ['Since', ['page-om-oss']]);
  await second.title('Goes');
  for (const tab of [first, second]) assert.deepEqual([tab.page().title, tab.waiting()], ['Goes', []]);
});

test('a page published elsewhere is no step where another page is open, and the redo stands', async () => {
  begin();
  const first = await shared('om-oss');
  const second = await shared('hjem');
  await first.title('A word');
  await second.siteTitle('The bakery');
  await second.undo();
  const before = [second.steps(), second.redoable()];
  assert.equal(before[1], 1);
  await first.publish();
  assert.deepEqual([second.steps(), second.redoable()], before);
  assert.deepEqual(second.waiting(), []);
});

test('a picture published elsewhere is no change, and an undo past it leaves nothing waiting for it', async () => {
  begin();
  const first = await shared();
  const second = await shared();
  await first.icon('data:image/png;base64,iVBORw0KGgo=');
  await second.title('A word');
  const steps = second.steps();
  assert.equal(steps.length, 2);
  await first.publish();
  assert.match(second.site().site.icon, /^\/media\//);
  assert.deepEqual(second.steps(), steps);
  await second.undo();
  for (const tab of [first, second]) assert.deepEqual(tab.waiting(), ['page-om-oss']);
  await second.redo();
  for (const tab of [first, second]) assert.deepEqual(tab.waiting(), []);
});

test('a new page that stands open keeps its words as another tab opens it from the site, and still goes with a later change', async () => {
  begin();
  const first = await shared();
  const second = await shared();
  const id = await first.addPage('Opening hours');
  await first.title('Nine to five');
  deploy(await first.publish());
  await second.open(id);
  for (const tab of [first, second]) assert.deepEqual([tab.page().title, tab.waiting()], ['Nine to five', []]);
  assert.ok(!first.steps()[0].startsWith('other-tab:'), 'and that is no step');
  await first.title('Nine to six');
  for (const tab of [first, second]) assert.deepEqual([tab.page().title, tab.waiting()], ['Nine to six', [`page-${id}`]]);
});

test('a page published from the other tab since opens as it went, before the site serves it', async () => {
  begin();
  const first = await shared();
  const second = await shared();
  await first.title('Version one');
  await first.publish();
  await first.open('hjem');
  await second.title('Version two');
  await second.publish();
  await first.open('om-oss');
  assert.equal(first.page().title, 'Version two');
  assert.deepEqual(first.waiting(), []);
});

test('a page and a collection deleted by a publish, and brought back in the other tab meanwhile, keep what they hold', async () => {
  begin();
  const first = await shared('hjem');
  const second = await shared('om-oss');
  const about = second.page().sections;
  await first.removePage('om-oss');
  during(async () => {
    await second.undo();
    first.atWork();
  });
  await first.publish();
  await second.open('om-oss');
  await second.title('Typed');
  await second.undo();
  assert.deepEqual(second.page().sections, about);
  for (const tab of [first, second]) assert.ok(tab.waiting().includes('page-om-oss'), 'the page goes out again');
  const files = await first.publish();
  assert.deepEqual(docIn(files, ABOUT).sections, about);

  await first.removeNews();
  during(async () => {
    await second.undo();
    first.atWork();
  });
  await first.publish();
  await second.newsName('Typed');
  await second.undo();
  for (const tab of [first, second]) {
    assert.equal(tab.news().name, 'News');
    assert.ok(tab.waiting().includes('collection-news'));
  }
  assert.equal(docIn(await first.publish(), 'content/samlinger/news.json').name, 'News');
});

test('a new page changed and published again before its deploy waits in no tab, whichever of them sent it', async () => {
  begin();
  const first = await shared();
  const second = await shared();
  const id = await first.addPage('Opening hours');
  await first.publish();
  await first.title('Nine to five');
  await first.publish();
  for (const tab of [first, second]) assert.deepEqual(tab.waiting(), []);
  await second.open(id);
  await second.title('Nine to six');
  await second.publish();
  for (const tab of [first, second]) assert.deepEqual([tab.page().title, tab.waiting()], ['Nine to six', []]);
});

test('a new page deleted by a publish before its deploy, and brought back, goes out again with its file from either tab', async () => {
  for (const back of ['first', 'second']) {
    begin();
    const first = await shared();
    const second = await shared();
    const id = await first.addPage('Opening hours');
    await first.title('Nine to five');
    await first.publish();
    await second.siteTitle('The bakery');
    await first.removePage(id);
    await first.publish();
    await { first, second }[back].undo();
    for (const tab of [first, second]) assert.ok(tab.waiting().includes(`page-${id}`), `undone in the ${back}`);
    second.agrees();
    assert.equal(docIn(await second.publish(), `content/pages/${id}.json`).title, 'Nine to five');
    for (const tab of [first, second]) assert.deepEqual(tab.waiting(), []);
  }
});
