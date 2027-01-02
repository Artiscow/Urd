/**
 * Whether a site's baskets lead to a checkout (editor/src/lib/basket-check.js), as the question before a publish asks it.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';

const { basketLeadsNowhere, checkoutChosen } = await import('../editor/src/lib/basket-check.js');

const pageOf = (type, props = {}) => ({ sections: [{ id: 's', blocks: [{ id: 'b', type, props }] }] });
const PAGES = [{ id: 'hjem', path: '/' }, { id: 'butikk', path: '/butikk' }, { id: 'kasse', path: '/kasse' }];

/** Asks over the pages' data, and says how many pages were read. */
async function ask(data, nav = {}, pages = PAGES) {
  let reads = 0;
  const nowhere = await basketLeadsNowhere({ pages, nav }, async (entry) => { reads += 1; return data[entry.id] ?? null; });
  return [nowhere, reads];
}

test('a checkout page is chosen by a link that points somewhere, the basket\'s own or the menu\'s, so the settings else look for one', () => {
  assert.equal(checkoutChosen({ label: 'Kurv' }, { show: true }), false);
  assert.equal(checkoutChosen({}, undefined), false);
  assert.equal(checkoutChosen(undefined, { show: true, href: '' }), false);
  assert.equal(checkoutChosen({ page: 'kasse' }, undefined), true);
  assert.equal(checkoutChosen({}, { show: true, href: '/kjop' }), true);
  const pages = [{ id: 'kasse', path: '/kasse', hidden: true }, { id: 'butikk', path: '/butikk' }];
  assert.equal(checkoutChosen({ page: 'kasse' }, undefined, pages), false, 'visitors cannot open a hidden page');
  assert.equal(checkoutChosen({ page: 'kasse' }, { page: 'butikk' }, pages), true, 'the menu\'s takes over');
});

test('a basket on a page or in the menu leads nowhere when it names no page and no shown page holds a checkout', async () => {
  assert.deepEqual(await ask({ butikk: pageOf('cart') }), [true, 3]);
  assert.deepEqual(await ask({}, { cart: { show: true } }), [true, 3]);
  assert.equal((await ask({ butikk: pageOf('cart', { page: 'borte' }) }))[0], true, 'a page that is gone');
  assert.equal((await ask({ butikk: pageOf('cart'), kasse: pageOf('checkout') }, {}, PAGES.map((p) => ({ ...p, hidden: p.id === 'kasse' }))))[0], true, 'a hidden checkout page');
  const pages = PAGES.map((p) => ({ ...p, hidden: p.id === 'kasse' }));
  assert.equal((await ask({ butikk: pageOf('cart', { page: 'kasse' }) }, {}, pages))[0], true, 'a hidden page named by the basket');
  assert.equal((await ask({}, { cart: { show: true, page: 'kasse' } }, pages))[0], true, 'a hidden page named by the menu');
});

test('nothing is asked where the basket has somewhere to lead, or where there is no basket', async () => {
  assert.equal((await ask({ butikk: pageOf('cart'), kasse: pageOf('checkout') }))[0], false);
  assert.equal((await ask({ butikk: pageOf('cart', { href: '/kjop' }) }))[0], false);
  assert.equal((await ask({ butikk: pageOf('text') }))[0], false);
  assert.deepEqual(await ask({ butikk: pageOf('cart') }, { cart: { show: true, page: 'kasse' } }), [false, 0], 'the menu basket\'s page holds for every basket, and no page is read');
});
