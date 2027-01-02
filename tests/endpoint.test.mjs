/**
 * How a form, an order and a newsletter sign-up are sent to an address of the owner's own: as JSON, marked as plain text for a Google Apps Script alone.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { engineImport } from './_engine.mjs';
import { StubElement, stubDocument, holdGlobals } from './_dom.mjs';

const { endpointRequest } = await engineImport('endpoint.js');
const { formBlock } = await engineImport('blocks/form.js');
const { checkoutBlock } = await engineImport('blocks/checkout.js');
const { renderFooter } = await engineImport('footer.js');

const SCRIPT = 'https://script.google.com/macros/s/abc/exec';
const PLAIN = 'text/plain;charset=utf-8';
const JSON_TYPE = 'application/json';

const typeFor = (endpoint) => endpointRequest(endpoint, {}).headers['content-type'];

test('a Google Apps Script gets the JSON marked as plain text, and every other address gets it as JSON', () => {
  assert.deepEqual(endpointRequest(SCRIPT, { name: 'Åse' }), { method: 'POST', headers: { 'content-type': PLAIN }, body: '{"name":"Åse"}' });
  assert.equal(typeFor('https://SCRIPT.google.com/macros/s/abc/exec'), PLAIN);
  for (const other of [
    'https://formspree.io/f/abc', '/api/contact', 'api/contact', 'https://google.com/x', 'https://a.script.google.com/x',
    'https://script.google.com.example.org/x', 'https://example.org/?to=script.google.com', 'https://script.google.com@example.org/x', '',
  ]) assert.equal(typeFor(other), JSON_TYPE, other);
});

/** The page's globals over a basket of one cake, and every request a block sends on it. */
function holdPage() {
  const sent = [];
  const kept = new Map([['urd-cart', JSON.stringify([{ key: 'kake', id: 'kake', title: 'Kake', price: 350, qty: 1 }])]]);
  const store = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) };
  const document = { ...stubDocument(), body: new StubElement('body'), documentElement: new StubElement('html') };
  const release = holdGlobals({
    document,
    window: { addEventListener() {} },
    CSS: { escape: (text) => text },
    location: { search: '', href: 'https://example.org/kontakt', pathname: '/kontakt' },
    localStorage: store,
    sessionStorage: store,
    fetch: async (url, init) => {
      sent.push([url, init.method, init.headers['content-type'], JSON.parse(init.body)]);
      return { ok: true, status: 200, json: async () => null };
    },
  });
  return { sent, release };
}

/** Renders with `draw` into an element, fills in what `fill` says by class, and presses send. */
async function send(draw, form, fill) {
  const { sent, release } = holdPage();
  try {
    const el = new StubElement('div');
    draw(el);
    const drawn = el.querySelector(form);
    drawn.reset = () => {};
    fill(drawn);
    await drawn.listeners.submit({ preventDefault() {} });
    return sent;
  } finally {
    release();
  }
}

const inputs = (el) => el.children.flatMap((c) => [...(c.tagName === 'INPUT' ? [c] : []), ...(c.children ? inputs(c) : [])]);

test('a form, an order and a newsletter sign-up each go out the way their address takes them', async () => {
  for (const [endpoint, type] of [[SCRIPT, PLAIN], ['https://formspree.io/f/abc', JSON_TYPE]]) {
    const form = await send(
      (el) => formBlock.render(el, { mode: 'endpoint', endpoint, fields: [{ id: 'name', label: 'Name', type: 'text' }] }, { preview: false }),
      '.urd-form-form', () => {},
    );
    assert.deepEqual(form, [[endpoint, 'POST', type, { page: '/kontakt', side: '/kontakt', name: '' }]]);

    const order = await send(
      (el) => checkoutBlock.render(el, { ...checkoutBlock.defaults(), endpoint }, { preview: false, site: {} }),
      '.urd-checkout-form',
      (drawn) => {
        const [name, email] = inputs(drawn);
        name.value = 'Åse';
        email.value = 'ase@example.org';
      },
    );
    assert.equal(order.length, 1);
    assert.deepEqual(order[0].slice(0, 3), [endpoint, 'POST', type]);
    assert.equal(order[0][3].email, 'ase@example.org');

    const signUp = await send(
      (el) => renderFooter({ footer: { show: true, cta: { kind: 'newsletter', heading: 'News', endpoint } } }, el),
      '.urd-footer-nl',
      (drawn) => { inputs(drawn).find((i) => i.type === 'email').value = 'ase@example.org'; },
    );
    assert.deepEqual(signUp, [[endpoint, 'POST', type, { side: '/kontakt', email: 'ase@example.org' }]]);
  }
});
