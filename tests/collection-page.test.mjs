/** The page a collection's feed leads to (editor/src/lib/collection-page.js). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageOfCollection } from '../editor/src/lib/collection-page.js';

const page = (...blocks) => ({ sections: [{ blocks: [] }, { blocks }] });
const block = (collection, type = 'collection') => ({ type, props: { collection } });

test('the first shown page with a block that shows the collection, and none where no page does', async () => {
  const pages = ['front', 'hidden', 'broken', 'news', 'more'].map((id) => ({ id, path: `/${id}`, hidden: id === 'hidden' }));
  const data = { front: page(block('other'), block('news', 'text')), hidden: page(block('news')), news: page(block('news')), more: page(block('news')) };
  const read = async ({ id }) => { if (id === 'broken') throw new Error('not read'); return data[id]; };
  assert.equal((await pageOfCollection('news', pages, read)).path, '/news');
  assert.equal(await pageOfCollection('gone', pages, read), null);
});
