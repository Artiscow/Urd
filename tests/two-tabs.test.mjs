/**
 * Two tabs of the admin over one browser storage (_two-tabs.mjs): each draft is as old as the commit it was begun from, whichever tab wrote it, publishes it or is reloaded.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABOUT, FRONT, answers, begin, content, kari, memory, opened } from './_two-tabs.mjs';

test('a page opened before another\'s publish and changed after a second tab is opened is asked about, also when it is reloaded first', async () => {
  for (const reload of [false, true]) {
    begin();
    let first = await opened('om-oss');
    kari('k1', ABOUT);
    await opened('hjem');
    first.write('Mine');
    if (reload) first = await opened('hjem');
    assert.deepEqual(await first.asks('page-om-oss'), [`• ${ABOUT}`], reload ? 'reloaded' : 'not reloaded');
  }
});

test('a draft another tab wrote is as old there as where it is published from', async () => {
  // The older tab publishes what the newer one wrote on Kari's version.
  begin();
  const older = await opened('hjem');
  kari('k1', ABOUT);
  const newer = await opened('om-oss');
  newer.write('On Kari\'s');
  assert.equal(await older.asks('page-om-oss'), null);

  // The newer tab publishes what the older one wrote on the version before.
  begin();
  const before = await opened('om-oss');
  kari('k1', ABOUT);
  const after = await opened('hjem');
  before.write('On the one before');
  assert.deepEqual(await after.asks('page-om-oss'), [`• ${ABOUT}`]);
});

test('a page opened with a draft another tab wrote since is as old as that draft', async () => {
  begin();
  const older = await opened('om-oss');
  kari('k1', ABOUT);
  const newer = await opened('hjem');
  older.write('On the one before');
  await newer.open('om-oss');
  newer.write('More on the one before');
  assert.deepEqual(await newer.asks('page-om-oss'), [`• ${ABOUT}`]);

  // The same page opened once more, which reads the draft from the storage too.
  begin();
  const before = await opened('om-oss');
  kari('k1', ABOUT);
  const after = await opened('om-oss');
  before.write('On the one before');
  await after.open('om-oss');
  after.write('More on the one before');
  assert.deepEqual(await after.asks('page-om-oss'), [`• ${ABOUT}`]);
});

test('an undo in one tab leaves a part another tab wrote as old as it was, and a page it puts back takes the step\'s commit', async () => {
  const NEWS = 'urd-draft-collection-nyheter';
  begin();
  const older = await opened('hjem');
  const index = { samlinger: ['nyheter'] };
  const withNews = (tab) => {
    tab.collections.collectionsIndexStore = tab.store('urd-draft-collections:index', () => index);
    tab.collections.collectionStores = { nyheter: tab.store(NEWS, () => content('samlinger/nyheter.json')) };
    // The steps hold the collections from here on.
    tab.collections.collectionsReady = true;
    return tab.collections.collectionStores.nyheter;
  };
  const theirs = withNews(older);
  kari('k1', 'content/samlinger/nyheter.json');
  const newer = await opened('hjem');
  withNews(newer);
  theirs.data.name = 'On the one before';
  theirs.saveNow();
  newer.write('A word');
  await newer.undo();
  assert.equal((await opened('hjem')).updaterState.begunAt([NEWS]), 'h1');

  begin();
  const first = await opened('hjem');
  memory.set('urd-draft-om-oss', '{}');
  first.updaterState.begunAgain({ base: 'h0', begun: {}, at: Date.now() }, ['urd-draft-om-oss']);
  assert.equal((await opened('hjem')).updaterState.begunAt(['urd-draft-om-oss']), 'h0');
  first.updaterState.begunAs('urd-draft-om-oss', 'h2');
  assert.equal((await opened('hjem')).updaterState.begunAt(['urd-draft-om-oss']), 'h2', 'a saved draft opened too');
});

test('the saved copy of a part with several drafts is as old as the oldest of them, and of no known commit where two are older than the newest', async () => {
  begin();
  const first = await opened('hjem');
  const list = first.store('urd-draft-templates', () => ({ maler: [] }));
  list.data.maler.push('card');
  list.saveNow();
  kari('k1', 'content/maler.json');
  const later = await opened('hjem');
  const card = later.store('urd-draft-template-card', () => null);
  card.replace({ id: 'card' });
  card.saveNow();
  const both = ['urd-draft-template-card', 'urd-draft-templates'];
  assert.equal(later.updaterState.begunAt(both), 'h1');
  kari('k2', 'content/theme.css');
  assert.equal((await opened('hjem')).updaterState.begunAt(both), null);
});

test('one tab\'s publish leaves the other\'s drafts as old as they were', async () => {
  begin();
  const first = await opened('om-oss');
  kari('k1', ABOUT);
  const second = await opened('hjem');
  first.write('Mine');
  second.write('The front');
  assert.equal(await second.asks('page-hjem'), null);
  assert.deepEqual(await (await opened('hjem')).asks('page-om-oss'), [`• ${ABOUT}`]);
});

test('a page published from one tab and changed from an older version of it in another is asked about, also after a reload', async () => {
  for (const reload of [false, true]) {
    begin();
    let first = await opened('om-oss');
    const second = await opened('om-oss');
    second.write('Out');
    assert.equal(await second.asks('page-om-oss'), null);
    first.write('On the one before');
    if (reload) first = await opened('hjem');
    assert.deepEqual(await first.asks('page-om-oss'), [`• ${ABOUT}`], reload ? 'reloaded' : 'not reloaded');
  }
});

test('a draft brought back by an undo is as old as it was after a reload too, though another tab was opened in between', async () => {
  begin();
  const first = await opened('om-oss');
  first.write('Mine');
  await first.undo();
  kari('k1', ABOUT);
  const second = await opened('hjem');
  await first.redo();
  second.write('The front');
  assert.equal(await second.asks('page-hjem'), null);
  assert.deepEqual(await (await opened('hjem')).asks('page-om-oss'), [`• ${ABOUT}`]);
});

test('a draft written before HEAD could be read is as old as the newest commit once it is, and as the last one known until then', async () => {
  begin();
  await opened('hjem');
  kari('k1', FRONT);
  answers(false);
  const first = await opened('hjem');
  answers(true);
  // Another tab reads HEAD before the draft is written.
  await opened('om-oss');
  first.write('Mine');
  const second = await opened('om-oss');
  assert.equal(second.updaterState.begunAt(['urd-draft-hjem']), 'h1', 'kept as the last one known');
  await first.updaterState.refreshBaseSha();
  assert.equal((await opened('om-oss')).updaterState.begunAt(['urd-draft-hjem']), 'k1');
  assert.equal(await first.asks('page-hjem'), null);

  begin();
  answers(false);
  const alone = await opened('hjem');
  alone.write('Mine');
  answers(true);
  await alone.updaterState.refreshBaseSha();
  kari('k1', FRONT);
  assert.deepEqual(await (await opened('om-oss')).asks('page-hjem'), [`• ${FRONT}`]);
});

test('a draft written before HEAD was ever read in this browser is asked about from another tab', async () => {
  begin();
  answers(false);
  const first = await opened('hjem');
  answers(true);
  kari('k1', FRONT);
  await opened('om-oss');
  first.write('Mine');
  assert.deepEqual(await (await opened('om-oss')).asks('page-hjem'), ['not known']);
});
