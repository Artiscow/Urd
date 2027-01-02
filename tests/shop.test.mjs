/**
 * Contract tests for the shop's pure cart logic (engine/shop.js): lines merge per key, quantity is clamped, total and count are computed correctly, and the price display is deterministic.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ENGINE_DIR, engineImport } from './_engine.mjs';
import { StubElement, stubDocument, holdGlobals } from './_dom.mjs';

const {
  cartAdd, readCart, writeCart, basketKept, cartSetQty, cartRemove, cartCount, cartTotal, itemKey, variantLabel, formatPrice,
  quantityLimits, lineLimits, limitNote, cartRelimit, cartReprice, cartDrop,
  isEmail, orderLines, orderSummary, buildOrderBody, buildOrderMailto, buildOrderPayload,
  methodText, shownMethods, paymentsOf, orderRecord, saveOrder, readOrder, ORDER_KEY,
} = await engineImport('shop.js');

// Deliberate Norwegian product fixtures throughout: shop items are user data.
const CAKE = { key: 'kake|Stor', id: 'kake', title: 'Sjokoladekake', price: 350 };

test('itemKey and variantLabel: key and label from the choices', () => {
  assert.equal(variantLabel('M', 'Rød'), 'M · Rød');
  assert.equal(variantLabel(null, 'Rød'), 'Rød');
  assert.equal(variantLabel(null, null), '');
  assert.equal(itemKey('kake', 'M · Rød'), 'kake|M · Rød');
  assert.equal(itemKey('kake', ''), 'kake');
});

test('cartAdd: a new line is added, the same key increases the quantity', () => {
  const one = cartAdd([], CAKE);
  assert.equal(one.length, 1);
  assert.equal(one[0].qty, 1);
  const two = cartAdd(one, CAKE);
  assert.equal(two.length, 1);
  assert.equal(two[0].qty, 2);
  const other = cartAdd(two, { ...CAKE, key: 'kake|Liten' });
  assert.equal(other.length, 2);
});

test('cartAdd: never mutates the input and discards invalid lines', () => {
  const start = [CAKE];
  cartAdd(start, CAKE);
  assert.equal(start[0].qty, undefined);
  assert.equal(cartAdd([], { key: 'x', title: 'Uten pris' }).length, 0);
  assert.equal(cartAdd([], { ...CAKE, price: -5 }).length, 0);
});

test('cartSetQty: sets the quantity, clamps to 99, and 0 removes the line', () => {
  const items = cartAdd([], CAKE);
  assert.equal(cartSetQty(items, CAKE.key, 5)[0].qty, 5);
  assert.equal(cartSetQty(items, CAKE.key, 500)[0].qty, 99);
  assert.equal(cartSetQty(items, CAKE.key, 0).length, 0);
  assert.equal(cartSetQty(items, CAKE.key, -1).length, 0);
});

test('cartRemove/cartCount/cartTotal: removal, count and total', () => {
  let items = cartAdd([], CAKE);
  items = cartAdd(items, { key: 'boller', id: 'boller', title: 'Kanelboller', price: 120, qty: 2 });
  assert.equal(cartCount(items), 3);
  assert.equal(cartTotal(items), 350 + 240);
  assert.equal(cartRemove(items, 'boller').length, 1);
});

test('formatPrice: integers without decimals, otherwise a comma, the currency word after', () => {
  assert.equal(formatPrice(350), '350 kr');
  assert.equal(formatPrice(49.5), '49,50 kr');
  assert.equal(formatPrice(120, ''), '120');
  assert.equal(formatPrice('tull'), '');
});


test('isEmail: common addresses accepted, obvious errors rejected', () => {
  assert.ok(isEmail('kari@forening.no'));
  assert.ok(!isEmail('kari@forening'));
  assert.ok(!isEmail('kari forening.no'));
  assert.ok(!isEmail(''));
});

const ORDER = [
  { key: 'kake|Stor', id: 'kake', title: 'Sjokoladekake', price: 350, qty: 2, variant: 'Stor' },
  { key: 'boller', id: 'boller', title: 'Kanelboller', price: 120, qty: 1 },
];

test('orderLines: quantity, variant in parentheses and line total', () => {
  const lines = orderLines(ORDER);
  assert.equal(lines[0], '2 × Sjokoladekake (Stor) - 700 kr');
  assert.equal(lines[1], '1 × Kanelboller - 120 kr');
});

test('orderSummary: the order in one line, quantity and variant, for the summary above the order buttons', () => {
  assert.equal(orderSummary(ORDER), '2 × Sjokoladekake (Stor), 1 × Kanelboller');
  assert.equal(orderSummary([]), '');
});

test('buildOrderBody: lines, total and only filled-in contact fields', () => {
  const body = buildOrderBody(ORDER, { Navn: 'Kari', Telefon: '', 'E-post': 'kari@forening.no' }, 'kr', 'Sum');
  assert.ok(body.includes('Sum: 820 kr'));
  assert.ok(body.includes('Navn: Kari'));
  assert.ok(!body.includes('Telefon'));
});

test('buildOrderMailto: encoded mailto, null without a recipient', () => {
  const url = buildOrderMailto('post@forening.no', 'Bestilling', 'Navn: Kari & venner');
  assert.ok(url.startsWith('mailto:post@forening.no?'));
  assert.ok(url.includes(encodeURIComponent('Kari & venner')));
  assert.ok(!url.includes(' '));
  assert.equal(buildOrderMailto('', 'x', 'y'), null);
});

test('buildOrderPayload: contact fields + order lines as data with a total', () => {
  const payload = buildOrderPayload(ORDER, { name: 'Kari', email: 'kari@forening.no' });
  assert.equal(payload.total, 820);
  assert.equal(payload.order.length, 2);
  assert.equal(payload.order[0].variant, 'Stor');
  assert.equal(payload.order[1].variant, undefined);
  assert.ok(!('key' in payload.order[0]));
});

test('buildOrderPayload: the chosen way to pay as payment, only when there is one', () => {
  assert.deepEqual(buildOrderPayload(ORDER, { name: 'Kari' }, { id: 'x', label: 'Vipps', text: 'Vipps til 12345' }).payment, { label: 'Vipps', text: 'Vipps til 12345' });
  assert.equal('payment' in buildOrderPayload(ORDER, { name: 'Kari' }), false);
  assert.equal('payment' in buildOrderPayload(ORDER, { name: 'Kari' }, null), false);
});

test('methodText and shownMethods: an instruction in one line, and only the rows that hold something', () => {
  assert.equal(methodText({ label: 'Vipps', text: 'Vipps til 12345' }), 'Vipps: Vipps til 12345');
  assert.equal(methodText({ label: '', text: 'Betal ved henting' }), 'Betal ved henting');
  assert.equal(methodText({ label: ' Bank ', text: '' }), 'Bank');
  assert.equal(methodText(null), '');
  const pays = paymentsOf({ payments: { manual: [{ id: 'a', label: 'Vipps', text: '1' }, { id: 'b', label: '', text: ' ' }, { id: 'c', label: '', text: 'Kontant' }] } });
  assert.deepEqual(shownMethods(pays).map((m) => m.id), ['a', 'c']);
  assert.deepEqual(shownMethods(paymentsOf({})), []);
});

test('buildOrderBody: the chosen way to pay stands among the contact lines, and an empty one is left out', () => {
  const body = buildOrderBody(ORDER, { Navn: 'Kari', Betaling: methodText({ label: 'Vipps', text: 'Vipps til 12345' }) }, 'kr', 'Sum');
  assert.match(body, /\nBetaling: Vipps: Vipps til 12345$/);
  assert.ok(!buildOrderBody(ORDER, { Navn: 'Kari', Betaling: '' }).includes('Betaling'));
});

test('orderRecord: the lines, the total, the buyer, how it is paid and when, as plain data; a provider or reference outside the pattern is dropped', () => {
  const record = orderRecord(ORDER, { name: ' Kari ', email: 'kari@forening.no', phone: '', comment: 'ignored' }, { currency: 'kr', payment: 'Vipps: 12345', at: '2026-10-23T10:00:00.000Z' });
  assert.equal(record.at, '2026-10-23T10:00:00.000Z');
  assert.equal(record.currency, 'kr');
  assert.equal(record.lines.length, ORDER.length);
  assert.deepEqual(Object.keys(record.lines[0]), ['title', 'variant', 'qty', 'price']);
  assert.equal(record.total, ORDER.reduce((sum, l) => sum + l.price * l.qty, 0));
  assert.deepEqual(record.contact, { name: 'Kari', email: 'kari@forening.no', phone: '' });
  assert.equal(record.payment, 'Vipps: 12345');
  assert.equal(record.provider, '');
  assert.equal(record.reference, '');
  const paid = orderRecord(ORDER, {}, { provider: 'stripe', reference: 'urd-' + 'b'.repeat(24) });
  assert.equal(paid.provider, 'stripe');
  assert.equal(paid.reference, 'urd-' + 'b'.repeat(24));
  assert.match(paid.at, /^\d{4}-\d{2}-\d{2}T/);
  const odd = orderRecord(ORDER, {}, { provider: 'evil', reference: '../x' });
  assert.equal(odd.provider, '');
  assert.equal(odd.reference, '');
});

test('saveOrder and readOrder: the record kept in sessionStorage and read back; nothing, or a value that is no record, reads as null', () => {
  const session = new Map();
  globalThis.sessionStorage = { getItem: (k) => session.get(k) ?? null, setItem: (k, v) => session.set(k, v), removeItem: (k) => session.delete(k) };
  try {
    assert.equal(readOrder(), null);
    const record = orderRecord(ORDER, { name: 'Kari' }, { at: '2026-10-23T10:00:00.000Z' });
    saveOrder(record);
    assert.deepEqual(readOrder(), record);
    session.set(ORDER_KEY, '{"total":1}');
    assert.equal(readOrder(), null, 'no lines, no record');
    session.set(ORDER_KEY, 'not json');
    assert.equal(readOrder(), null);
  } finally {
    delete globalThis.sessionStorage;
  }
});

test('a basket block without a checkout page of its own links to the menu basket\'s; its own page wins', async () => {
  const { cartCheckoutHref } = await engineImport('blocks/cart.js');
  const site = { pages: [{ id: 'kasse', path: '/kasse' }, { id: 'butikk', path: '/butikk' }], nav: { cart: { show: true, page: 'kasse' } } };
  assert.equal(cartCheckoutHref({ href: '' }, site), '/kasse', 'the menu basket\'s page');
  assert.equal(cartCheckoutHref({ page: 'butikk' }, site), '/butikk', 'the block\'s own page');
  assert.equal(cartCheckoutHref({ href: '/egen' }, site), '/egen', 'the block\'s own path');
  assert.equal(cartCheckoutHref({ page: 'gone' }, site), '/kasse', 'a page that is gone falls back');
  assert.equal(cartCheckoutHref({}, { pages: site.pages, nav: { cart: { show: true, href: '/checkout' } } }), '/checkout', 'the menu basket\'s path');
  const hidden = (id) => ({ ...site, pages: site.pages.map((p) => ({ ...p, hidden: p.id === id })) });
  assert.equal(cartCheckoutHref({ page: 'butikk' }, hidden('butikk')), '/kasse', 'a page hidden from visitors falls back');
  assert.equal(cartCheckoutHref({}, hidden('kasse')), '', 'the menu basket\'s page is hidden');
  assert.equal(cartCheckoutHref({}, { pages: site.pages, nav: {} }), '', 'neither: the drawer looks for the page itself');
});

test('quantity limits: a product\'s least and most, held by the line it adds and by its steps, with the words that tell them', () => {
  const BOLLER = { key: 'boller', id: 'boller', title: 'Kanelboller', price: 120 };
  assert.deepEqual(quantityLimits({ quantity: { min: 2, max: 10 } }), { min: 2, max: 10 });
  assert.deepEqual(quantityLimits({ quantity: { max: '' } }), { min: 1, max: 99 }, 'an empty field leaves the limit open');
  assert.equal(quantityLimits({}), null);
  let items = cartAdd([], { ...BOLLER, qty: 1, min: 2, max: 10 });
  assert.equal(items[0].qty, 2, 'a line under the least is raised to it');
  assert.deepEqual(lineLimits(items[0]), { min: 2, max: 10 });
  items = cartAdd(items, { ...BOLLER, qty: 9, min: 2, max: 10 });
  assert.equal(items[0].qty, 10, 'adding to a line stops at the most');
  assert.equal(cartSetQty(items, 'boller', 11)[0].qty, 10);
  assert.equal(cartSetQty(items, 'boller', 1)[0].qty, 2, 'a step under the least keeps the least');
  assert.equal(cartSetQty(items, 'boller', 0).length, 0, 'a removal still removes');
  assert.deepEqual(cartAdd([], CAKE)[0].min, undefined, 'a product without limits stores none');
  assert.deepEqual(limitNote({ min: 1, max: 99 }), null);
  assert.deepEqual(limitNote({ min: 1, max: 10 }), { key: 'shop.qtyMost', vars: { max: 10 } });
  assert.deepEqual(limitNote({ min: 6, max: 99 }), { key: 'shop.qtyLeast', vars: { min: 6 } });
  assert.deepEqual(limitNote({ min: 2, max: 10 }), { key: 'shop.qtyRange', vars: { min: 2, max: 10 } });
  assert.deepEqual(limitNote({ min: 4, max: 4 }), { key: 'shop.qtyExactly', vars: { min: 4, max: 4 } });
});

test('cartRelimit: the lines the checkout names take the limits that hold, and the rest stand', () => {
  const items = [
    { key: 'boller', id: 'boller', title: 'Boller', price: 120, qty: 8, max: 10 },
    { key: 'boller|Stor', id: 'boller', title: 'Boller', price: 120, qty: 8, variant: 'Stor', max: 10 },
    { key: 'kake', id: 'kake', title: 'Kake', price: 350, qty: 3 },
  ];
  const out = cartRelimit(items, [{ id: 'boller', min: 2, max: 5 }]);
  assert.deepEqual(out[0], { key: 'boller', id: 'boller', title: 'Boller', price: 120, qty: 5, min: 2, max: 5 });
  assert.equal(out[1].qty, 8, 'another variant is another line');
  assert.equal(out[2], items[2]);
  assert.deepEqual(cartRelimit(items, null), items);
});

test('cartReprice: the lines the checkout names take the price that holds, by product and variant, and the others stay', () => {
  const items = [
    { key: 'kake|Stor', id: 'kake', title: 'Kake', price: 300, qty: 2, variant: 'Stor' },
    { key: 'kake|Liten', id: 'kake', title: 'Kake', price: 150, qty: 1, variant: 'Liten' },
    { key: 'bolle', id: 'bolle', title: 'Bolle', price: 10, qty: 3 },
  ];
  const next = cartReprice(items, [{ id: 'kake', variant: 'Stor', price: 350 }, { id: 'bolle', price: 12 }, { id: 'ukjent', price: 1 }]);
  assert.deepEqual(next.map((i) => i.price), [350, 150, 12]);
  assert.deepEqual(next.map((i) => i.qty), [2, 1, 3]);
  assert.equal(items[0].price, 300, 'a new list');
  assert.deepEqual(cartReprice(items, null), items);
  const limited = cartReprice([{ key: 'te', id: 'te', title: 'Te', price: 5, qty: 4, min: 2, max: 6 }], [{ id: 'te', price: 6 }])[0];
  assert.deepEqual([limited.price, limited.min, limited.max, limited.qty], [6, 2, 6, 4], 'a line\'s limits stay');
});

test('cartDrop: the lines the checkout names go, by product and variant, and the others stay', () => {
  const items = [
    { key: 'skjorte', id: 'skjorte', title: 'Skjorte', price: 200, qty: 1 },
    { key: 'kake|Liten', id: 'kake', title: 'Kake', price: 150, qty: 1, variant: 'Liten' },
    { key: 'kake|Stor', id: 'kake', title: 'Kake', price: 350, qty: 1, variant: 'Stor' },
  ];
  assert.deepEqual(cartDrop(items, [{ id: 'skjorte' }, { id: 'kake', variant: 'Liten' }]).map((i) => i.key), ['kake|Stor']);
  assert.deepEqual(cartDrop(items, null), items);
});

test('orderRecord: the total is the amount the provider confirms where it is given, else the basket\'s sum', () => {
  const items = [{ key: 'kake', id: 'kake', title: 'Kake', price: 300, qty: 2 }];
  assert.equal(orderRecord(items, {}, { total: 700 }).total, 700);
  assert.equal(orderRecord(items, {}).total, 600);
  assert.equal(orderRecord(items, {}, { total: 'x' }).total, 600);
  assert.equal(orderRecord(items, {}, { total: -1 }).total, 600);
});

test('the checkout\'s payment settings are written whole, through paymentsOf, wherever the editor writes them', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const root = new URL('../editor/src/', import.meta.url);
  const family = readFileSync(new URL('menu/families/Checkout.svelte', root), 'utf8');
  assert.match(family, /\n {2}const pays = \$derived\(paymentsOf\(selectedBlock\.props\)\);\n/, 'the family reads them through paymentsOf');
  const setPay = family.match(/\n {2}const setPay = (\(patch\) => [^\n]*);\n/);
  assert.ok(setPay, 'and writes them through setPay');
  const written = [];
  new Function('setBlockProp', 'pays', `return ${setPay[1]};`)((key, value) => written.push([key, value]), paymentsOf({ payments: { vipps: true } }))({ paypal: true });
  assert.deepEqual(written, [['payments', { vipps: true, card: 'none', paypal: true, capture: 'ship', manual: [] }]], 'a change keeps every field');
  const sources = readdirSync(root, { recursive: true }).filter((name) => /\.(?:js|svelte)$/.test(name)).map((name) => [name, readFileSync(new URL(name, root), 'utf8')]);
  let writes = 0;
  let whole = 0;
  for (const [name, source] of sources) {
    for (const m of source.matchAll(/setBlockProp\('payments', ([^\n]*)/g)) {
      writes += 1;
      assert.match(m[1], /^\{ \.\.\.(?:pays|paymentsOf\(\w+\)), /, `${name}: a write starts from paymentsOf`);
    }
    // A whole object written at once, a new block's seed, holds every field at its standard; a group's way back is standardPayments.
    for (const m of source.matchAll(/\bpayments: (\{[^{}]*\})/g)) {
      whole += 1;
      assert.deepEqual(new Function(`return ${m[1]};`)(), paymentsOf({}), `${name}: ${m[1]}`);
    }
  }
  assert.ok(writes >= 5 && whole >= 1, `the writes are read (${writes}, ${whole})`);
  assert.doesNotMatch(sources.map(([, s]) => s).join('\n'), /\.payments\s*=[^=]/, 'never set field by field');
});

/** A page's data holding one block of a type. */
const pageOf = (type, props = {}) => ({ sections: [{ id: 's', blocks: [{ id: 'b', type, props }] }] });

test('pageWithCheckout: the first shown page with a checkout, the pages after it never read', async () => {
  const { pageWithCheckout } = await engineImport('shop.js');
  const pages = [{ id: 'hjem', path: '/' }, { id: 'gammel', path: '/gammel', hidden: true }, { id: 'borte', path: '/borte' }, { id: 'kasse', path: '/kasse' }, { id: 'sist', path: '/sist' }];
  const data = { hjem: pageOf('cart'), gammel: pageOf('checkout'), kasse: pageOf('checkout'), sist: pageOf('checkout') };
  const read = [];
  const reader = async (entry) => { read.push(entry.id); if (!data[entry.id]) throw new Error('404'); return data[entry.id]; };
  assert.equal((await pageWithCheckout(pages, reader))?.id, 'kasse');
  assert.deepEqual(read, ['hjem', 'borte', 'kasse'], 'a hidden page is passed over, and one that cannot be read');
  assert.equal(await pageWithCheckout(pages.slice(0, 2), reader), null);
  await assert.rejects(pageWithCheckout(pages.slice(0, 3), reader), /404/, 'none found and one unread is no answer');
  assert.equal(await pageWithCheckout(undefined, reader), null);
});

test('the basket\'s drawer leads to the page that holds a checkout where none is chosen, and looks for it once, with goods in it', async () => {
  const { createCartDrawer } = await engineImport('blocks/cart.js');
  const site = { pages: [{ id: 'hjem', path: '/', file: 'content/pages/hjem.json' }, { id: 'kasse', path: '/kasse', file: 'content/pages/kasse.json' }] };
  const files = { '/content/pages/hjem.json': pageOf('cart'), '/content/pages/kasse.json': pageOf('checkout') };
  const store = new Map();
  const asked = [];
  const release = holdGlobals({
    document: stubDocument(),
    window: { addEventListener() {} },
    location: { search: '', pathname: '/' },
    localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    fetch: async (url) => { asked.push(url); return { ok: true, json: async () => ({ schemaVersion: 2, ...files[url] }) }; },
  });
  try {
    const drawer = createCartDrawer({ site });
    drawer.dialog.showModal = () => { drawer.dialog.open = true; };
    const links = () => drawer.dialog.querySelectorAll('.urd-cart-checkout').map((a) => a.href);
    drawer.open();
    await new Promise((done) => { setTimeout(done, 20); });
    assert.deepEqual([links(), asked], [[], []], 'an empty basket looks for nothing');
    store.set('urd-cart', JSON.stringify([{ key: 'kake', id: 'kake', title: 'Kake', price: 100, qty: 1 }]));
    drawer.open();
    await new Promise((done) => { setTimeout(done, 50); });
    assert.deepEqual(links(), ['/kasse']);
    const reads = asked.length;
    drawer.open();
    assert.deepEqual(links(), ['/kasse']);
    assert.equal(asked.length, reads, 'the page is looked for once');
  } finally {
    release();
  }
});

test('a search for the checkout page the network cut short is made again the next time the drawer opens', async () => {
  const { createCartDrawer } = await engineImport('blocks/cart.js');
  const site = { pages: [{ id: 'kasse', path: '/kasse', file: 'content/pages/kasse.json' }] };
  let online = false;
  const release = holdGlobals({
    document: stubDocument(),
    window: { addEventListener() {} },
    location: { search: '', pathname: '/' },
    localStorage: { getItem: () => JSON.stringify([{ key: 'kake', id: 'kake', title: 'Kake', price: 100, qty: 1 }]), setItem() {} },
    fetch: async () => {
      if (!online) throw new TypeError('offline');
      return { ok: true, status: 200, json: async () => ({ schemaVersion: 2, ...pageOf('checkout') }) };
    },
  });
  try {
    const drawer = createCartDrawer({ site });
    drawer.dialog.showModal = () => { drawer.dialog.open = true; };
    const links = () => drawer.dialog.querySelectorAll('.urd-cart-checkout').map((a) => a.href);
    drawer.open();
    await new Promise((done) => { setTimeout(done, 20); });
    assert.deepEqual(links(), []);
    online = true;
    drawer.open();
    await new Promise((done) => { setTimeout(done, 20); });
    assert.deepEqual(links(), ['/kasse']);
  } finally {
    release();
  }
});

test('a product put in the basket again brings its price, title and picture of now to the whole line', () => {
  const old = cartAdd([], { ...CAKE, price: 100, image: '/media/old.webp' });
  const [line] = cartAdd(old, { ...CAKE, title: 'Ny kake', price: 150, image: undefined });
  assert.deepEqual([line.qty, line.price, line.title, line.image], [2, 150, 'Ny kake', undefined]);
});

test('a total holds no leftovers of the sum, and a whole price shows no decimals', () => {
  assert.equal(29.9 * 3 === 89.7, false);
  assert.equal(cartTotal([{ price: 29.9, qty: 3 }]), 89.7);
  assert.equal(formatPrice(0.07 * 100), '7 kr');
});

test('where the browser\'s storage is full or blocked, the basket holds what is put in it for as long as the page is open', () => {
  let blocked = true;
  const store = new Map();
  const fail = () => { if (blocked) throw new Error('blocked'); };
  const release = holdGlobals({
    document: { dispatchEvent() {} },
    localStorage: { getItem: (k) => { fail(); return store.get(k) ?? null; }, setItem: (k, v) => { fail(); store.set(k, v); } },
  });
  try {
    assert.equal(basketKept(), false, 'told at a checkout nothing was put in from');
    writeCart(cartAdd(readCart(), CAKE));
    writeCart(cartAdd(readCart(), CAKE));
    assert.equal(cartCount(readCart()), 2);
    blocked = false;
    assert.equal(basketKept(), false, 'a basket the storage did not take stands on this page alone');
    writeCart(readCart());
    assert.equal(basketKept(), true);
    store.clear();
    assert.equal(cartCount(readCart()), 0, 'the storage is read again once it takes the basket');
  } finally {
    release();
  }
});

/** The stub with a focus, and the selectors the drawer asks with: a class, a tag, and a control that is not disabled. */
class Live extends StubElement {
  focus() { globalThis.document.activeElement = this; }

  get parentElement() { return this.parent; }

  removeAttribute(name) { delete this.attributes[name]; }

  remove() { this.parent.children = this.parent.children.filter((c) => c !== this); }

  insert(nodes, at) {
    for (const node of nodes) {
      if (node.parent) node.parent.children = node.parent.children.filter((c) => c !== node);
      node.parent = this.parent;
    }
    this.parent.children.splice(this.parent.children.indexOf(this) + at, 0, ...nodes);
  }

  before(...nodes) { this.insert(nodes, 0); }

  after(...nodes) { this.insert(nodes, 1); }

  append(...nodes) {
    for (const node of nodes) if (node.parent) node.parent.children = node.parent.children.filter((c) => c !== node);
    super.append(...nodes);
  }

  contains(node) { for (let at = node; at; at = at.parent) if (at === this) return true; return false; }

  fits(selector) {
    const [name, rest] = selector.split(':not(');
    return (name.startsWith('.') ? this.classList.contains(name.slice(1)) : this.tagName === name.toUpperCase()) && !(rest && this.disabled);
  }

  closest(selector) { for (let at = this; at; at = at.parent) if (at.fits(selector)) return at; return null; }

  querySelectorAll(selector) {
    return this.children.filter((c) => c instanceof Live).flatMap((c) => [...(c.fits(selector) ? [c] : []), ...c.querySelectorAll(selector)]);
  }
}

function liveDocument() {
  const doc = stubDocument();
  doc.createElement = (tag) => new Live(tag);
  doc.dispatchEvent = () => {};
  return doc;
}

test('a press in the basket\'s drawer leaves the focus on the control pressed, or on one that is still there', async () => {
  const { createCartDrawer } = await engineImport('blocks/cart.js');
  const doc = liveDocument();
  const store = new Map([['urd-cart', JSON.stringify([{ ...CAKE, qty: 1, max: 2 }, { key: 'b', id: 'b', title: 'Boller', price: 20, qty: 1 }])]]);
  const release = holdGlobals({ document: doc, window: { addEventListener() {} }, localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } });
  try {
    const drawer = createCartDrawer({ href: '/kasse' });
    drawer.dialog.showModal = () => { drawer.dialog.open = true; };
    drawer.open();
    const press = (line, n) => {
      const button = drawer.dialog.querySelectorAll('.urd-cart-line')[line].querySelectorAll('button')[n];
      button.focus();
      button.listeners.click();
      drawer.refresh();
      const on = doc.activeElement;
      return [drawer.dialog.contains(on), on.closest('.urd-cart-line')?.dataset.key ?? null, on.className];
    };
    assert.deepEqual(press(1, 1), [true, 'b', 'urd-cart-step'], 'plus keeps it');
    assert.equal(doc.activeElement, drawer.dialog.querySelectorAll('.urd-cart-line')[1].querySelectorAll('button')[1]);
    press(0, 1);
    assert.equal(doc.activeElement, drawer.dialog.querySelectorAll('.urd-cart-line')[0].querySelectorAll('button')[0], 'the minus has it where the plus is at its most');
    assert.deepEqual(press(0, 2), [true, null, 'urd-cart-close'], 'a line taken out gives it to the close button');
  } finally {
    release();
  }
});

test('the quick view stands in the middle of the window, its margin set against the reset\'s', async () => {
  const css = await readFile(new URL('blocks/product.css', ENGINE_DIR), 'utf8');
  assert.match(css.match(/\.urd-product-dialog \{[^}]*\}/)[0], /margin: auto;/);
});

test('where the browser keeps no basket, the first product put in says so under its button, and the basket says so with goods in it and without', async () => {
  const { productBlock } = await engineImport('blocks/product.js');
  const { createCartDrawer } = await engineImport('blocks/cart.js');
  const { t } = await engineImport('i18n.js');
  const doc = liveDocument();
  let blocked = true;
  const store = new Map();
  const fail = () => { if (blocked) throw new Error('blocked'); };
  const entries = ['boller', 'kaker'].map((id) => ({ id, price: 20 }));
  const release = holdGlobals({
    document: doc, window: { addEventListener() {} }, setTimeout: () => 0, fetch: async () => Response.json({ kind: 'products', entries }),
    DOMParser: class { parseFromString() { return { body: new Live('body') }; } },
    localStorage: { getItem: (k) => { fail(); return store.get(k) ?? null; }, setItem: (k, v) => { fail(); store.set(k, v); } },
  });
  try {
    const drawer = createCartDrawer({ href: '/kasse' });
    drawer.dialog.showModal = () => { drawer.dialog.open = true; };
    const words = () => drawer.dialog.querySelectorAll('.urd-cart-unkept').map((note) => note.textContent);
    drawer.open();
    assert.deepEqual(words(), [t('shop.basketNotKept')], 'an empty basket says why');

    const block = new Live('div');
    block.className = 'urd-block';
    productBlock.render(block, { collection: 'products' }, { preview: true, viewport: 'mobile' });
    await new Promise((done) => setImmediate(done));
    const buttons = block.querySelectorAll('.urd-product-buy');
    assert.equal(buttons.length, 2);
    buttons[0].focus();
    for (const button of buttons) button.listeners.click();
    const notes = block.querySelectorAll('.urd-product-unkept');
    assert.deepEqual(notes.map((note) => [note.textContent, note.getAttribute('role')]), [[t('shop.basketNotKept'), 'status']], 'said once');
    assert.deepEqual(notes[0].parent.children, [buttons[0], notes[0]], 'under the button, in the button\'s row');
    assert.equal(notes[0].parent.className, 'urd-product-buyrow');
    assert.equal(doc.activeElement, buttons[0]);
    drawer.refresh();
    assert.deepEqual(words(), [t('shop.basketNotKept')]);

    blocked = false;
    buttons[1].listeners.click();
    drawer.refresh();
    assert.deepEqual([block.querySelectorAll('.urd-product-unkept').length, words()], [0, []], 'gone once the browser keeps it');
  } finally {
    release();
  }
});
