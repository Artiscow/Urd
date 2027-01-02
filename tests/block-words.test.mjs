/**
 * A block's words in its settings and on the page: writing them in the preview (block-words.js), where the editor puts them (bridge.svelte.js, own-words.js), the rows that lead to them, and the line over the page.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ENGINE_DIR, engineImport } from './_engine.mjs';
import { StubElement, stubDocument, holdGlobals } from './_dom.mjs';
import './_svelte-loader.mjs';

const stored = new Map();
globalThis.localStorage = { getItem: (k) => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, String(v)), removeItem: (k) => stored.delete(k), key: (i) => [...stored.keys()][i] ?? null, get length() { return stored.size; } };
globalThis.window = globalThis;
globalThis.innerWidth = 1440;
globalThis.innerHeight = 900;
globalThis.addEventListener ??= () => {};
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location = { search: '', hash: '', pathname: '/admin/', origin: 'http://localhost', href: 'http://localhost/admin/' };
globalThis.history = { state: null, pushState() {}, replaceState() {} };
const root = { clientWidth: 1440, clientHeight: 900, dataset: {}, style: { setProperty() {}, getPropertyValue: () => '' }, classList: { add() {}, remove() {}, toggle() {} } };
globalThis.document = { documentElement: root, activeElement: null, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };
globalThis.fetch = async () => Response.json({ schemaVersion: 1, id: 'hjem', title: 'Hjem', sections: [] });

const { render } = await import('svelte/server');
await import('../editor/src/App.svelte');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { historyState } = await import('../editor/src/state/history.svelte.js');
const { bridgeState } = await import('../editor/src/state/bridge.svelte.js');
const { previewState } = await import('../editor/src/state/preview.svelte.js');
const { sharedWordsState } = await import('../editor/src/state/shared-words.svelte.js');
const { createDraftStore } = await import('../editor/src/lib/draftStore.js');
const { typedForPhone, wordsShown } = await import('../editor/src/lib/own-words.js');
const { default: Quote } = await import('../editor/src/menu/families/Quote.svelte');
const { default: Timeline } = await import('../editor/src/menu/families/Timeline.svelte');
const { default: Faq } = await import('../editor/src/menu/families/Faq.svelte');
const { writeWords, wordsNamed, typedIn } = await engineImport('block-words.js');
const { formBlock } = await engineImport('blocks/form.js');

// ---- On the page ----

class Node extends StubElement {
  matches() { return false; }
  get isContentEditable() { return Boolean(this.contentEditable); }
  after(next) { this.parent?.appendChild(next); }
  click() { this.pressed = (this.pressed ?? 0) + 1; }
}
class StubButton extends Node {}

/** Runs `check` with a page to write on; `sent` holds what it posts. */
function onPage(check) {
  const sent = [];
  const give = holdGlobals({
    HTMLButtonElement: StubButton, parent: { postMessage: (msg) => sent.push(msg) },
    document: { ...stubDocument(), createElement: (tag) => new Node(tag), getSelection: () => null },
  });
  try { check(sent); } finally { give(); }
}
const blockOf = (type, viewport = 'desktop') => {
  const el = new Node('div');
  el.dataset.blockId = 'b';
  return [el, { viewport, section: { id: 's', blocks: [{ id: 'b', type }] } }];
};
const type = (node, words, inputType = 'insertText') => {
  node.textContent = words;
  node.listeners.input({ inputType });
};

test('each word written is posted as the prop it belongs to, alone', () => onPage((sent) => {
  const [el, ctx] = blockOf('quote');
  const name = new Node('span');
  writeWords(el, ctx, [{ node: name, key: 'attribution', hint: 'lbl.quoteName' }]);
  type(name, 'Kari');
  assert.deepEqual(sent, [{ type: 'urd-edit', sectionId: 's', blockId: 'b', words: { attribution: 'Kari' } }]);
  assert.equal(name.dataset.words, 'attribution');
  assert.ok(name.dataset.hint, 'its name stands faint where it is emptied');
}));

test('on phones a quote\'s words are the phone\'s own and a statistic\'s number is shared, each told as the caret comes', () => onPage((sent) => {
  const [quote, quoteCtx] = blockOf('quote', 'mobile');
  const text = new Node('p');
  writeWords(quote, quoteCtx, [{ node: text, key: 'text', long: true }]);
  text.listeners.focusin();
  type(text, 'Kort');
  const [stats, statsCtx] = blockOf('stats', 'mobile');
  const value = new Node('span');
  writeWords(stats, statsCtx, [{ node: value, key: 'value' }]);
  value.listeners.focusin();
  type(value, '9');
  assert.deepEqual(sent.map((m) => [m.type, m.shared ?? m.words, m.phone]), [
    ['urd-words-pressed', false, undefined], ['urd-edit', { text: 'Kort' }, true],
    ['urd-words-pressed', true, undefined], ['urd-edit', { value: '9' }, undefined],
  ]);
}));

test('a field emptied of its words is emptied whole, and a formatted text keeps what it holds without words', () => onPage(() => {
  const [el, ctx] = blockOf('faq');
  const q = new Node('span');
  const a = new Node('div');
  writeWords(el, ctx, [{ node: q, key: 'items' }, { node: a, key: 'items', rich: true }]);
  q.append(new Node('br'));
  q.listeners.input({});
  assert.equal(q.children.length, 0);
  a.append(new Node('h2'));
  a.listeners.input({ inputType: 'formatBlock' });
  assert.equal(a.children.length, 1, 'a line just given a level stays');
  a.listeners.input({ inputType: 'deleteContentBackward' });
  assert.equal(a.children.length, 0);
}));

test('one-line words take no line break, typed or pasted; longer words do', () => onPage((sent) => {
  const [el, ctx] = blockOf('timeline');
  const title = new Node('div');
  const text = new Node('div');
  writeWords(el, ctx, [{ node: title, key: 'title' }, { node: text, key: 'text', long: true }]);
  let stopped = 0;
  title.listeners.keydown({ key: 'Enter', preventDefault: () => { stopped += 1; } });
  assert.equal(stopped, 1);
  assert.equal(text.listeners.keydown, undefined);
  type(title, 'a \n b');
  type(text, 'a\nb');
  assert.deepEqual(sent.map((m) => Object.values(m.words)[0]), ['a b', 'a\nb']);
}));

test('Ctrl+Z goes to the editor where the page rewrote what was typed, and stays with the browser else', () => onPage(() => {
  const [el, ctx] = blockOf('quote');
  const name = new Node('span');
  writeWords(el, ctx, [{ node: name, key: 'attribution' }]);
  const typed = (words) => {
    typedIn.add(name);
    type(name, words);
    return typedIn.has(name);
  };
  assert.deepEqual([typed('Kari'), typed('Kari\nHansen'), typed('Kari Hansen!')], [true, false, false], 'until the field is left');
  name.listeners.focus();
  assert.deepEqual([typed('Kari'), typed('')], [true, false]);
}));

test('each press in words tells the line, also while they are being written, and a press that only selects the block does not', () => onPage((sent) => {
  const [el, ctx] = blockOf('faq', 'mobile');
  const answer = new Node('div');
  writeWords(el, ctx, [{ node: answer, key: 'items', rich: true }]);
  answer.listeners.pointerup();
  assert.equal(sent.length, 0);
  answer.listeners.focusin();
  document.activeElement = answer;
  answer.listeners.pointerup();
  assert.deepEqual(sent.map((m) => [m.type, m.shared]), [['urd-words-pressed', true], ['urd-words-pressed', true]]);
}));

test('words that must not be empty get their first words back as the caret leaves, unless the field was drawn anew', (t) => onPage((sent) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const [el, ctx] = blockOf('form');
  const label = new Node('span');
  writeWords(el, ctx, [{ node: label, key: 'submitLabel', empty: () => 'Send' }]);
  type(label, '');
  label.isConnected = false;
  label.listeners.blur();
  t.mock.timers.tick(1);
  assert.equal(sent.length, 1);
  label.isConnected = true;
  label.listeners.blur();
  t.mock.timers.tick(1);
  assert.equal(label.textContent, 'Send');
  assert.equal(sent.at(-1).words.submitLabel, 'Send');
}));

test('a button is drawn by a box whose words are written in, and a press on the box works the button hidden beside it', () => onPage(() => {
  const [el, ctx] = blockOf('form');
  const form = new Node('form');
  const button = new StubButton('button');
  button.className = 'urd-form-submit';
  button.textContent = 'Send';
  form.append(button);
  writeWords(el, ctx, [{ node: button, key: 'submitLabel' }]);
  const box = form.lastChild;
  assert.equal(button.hidden, true);
  assert.deepEqual([box.className, box.getAttribute('role'), box.firstChild.textContent], ['urd-form-submit', 'button', 'Send']);
  const press = { defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
  box.firstChild.listeners.click(press);
  box.listeners.click(press);
  assert.equal(button.pressed, undefined, 'a press in the words puts the caret there');
  box.listeners.click({ defaultPrevented: false });
  assert.equal(button.pressed, 1);
}));

test('the editor asks for a field by its name, and a question is unfolded for its answer', () => {
  const fold = { open: false };
  const node = { closest: () => fold };
  const give = holdGlobals({ CSS: { escape: (s) => s } });
  assert.equal(wordsNamed({ querySelector: (s) => (s === '[data-words="answer"]' ? node : null) }, 'answer'), node);
  assert.equal(fold.open, true);
  assert.equal(wordsNamed({ querySelector: () => null }, 'text'), null);
  assert.equal(wordsNamed(null, 'text'), null);
  give();
});

test('a visitor\'s form keeps its button and its fields\' names', () => {
  const give = holdGlobals({ document: stubDocument() });
  try {
    const props = { fields: [{ id: 'a', label: 'Name', type: 'text', required: true }, { id: 'b', label: 'News', type: 'checkbox' }], recipient: 'post@example.org', submitLabel: 'Send it' };
    const draw = (more) => {
      const el = new StubElement('div');
      formBlock.render(el, props, { viewport: 'desktop', ...more });
      return el;
    };
    const visitor = draw({});
    assert.deepEqual(visitor.querySelectorAll('.urd-form-label').map((n) => n.textContent), ['Name *', 'News']);
    const button = visitor.querySelector('.urd-form-submit');
    assert.deepEqual([button.tagName, button.textContent, button.hidden], ['BUTTON', 'Send it', false]);
  } finally {
    give();
  }
});

test('a block\'s words are opened through ctx.write, which only the editor\'s preview gives', () => {
  const OWN_WRITING = ['calendar-edit.js', 'calendar.js', 'collection.js', 'product.js', 'text.js'];
  const dir = new URL('blocks/', ENGINE_DIR);
  const src = (name) => readFileSync(new URL(name, dir), 'utf8');
  const names = readdirSync(dir).filter((n) => n.endsWith('.js')).sort();
  assert.deepEqual(names.filter((name) => /contentEditable/.test(src(name))), OWN_WRITING);
  const writing = ['audio', 'button', 'countdown', 'faq', 'form', 'quote', 'ribbon', 'stats', 'table', 'timeline'];
  for (const name of writing) assert.match(src(`${name}.js`), /ctx\.write\b/, name);
  assert.match(readFileSync(new URL('render.js', ENGINE_DIR), 'utf8'), /ctx\.preview && !ctx\.measure[^;]*writeWords/);
});

// ---- In the editor ----

const site = { schemaVersion: 1, title: 'Prøve', grid: { columns: 12 }, pages: [{ id: 'hjem', path: '/', title: 'hjem', file: 'content/pages/hjem.json' }] };
siteState.site = structuredClone(site);
siteState.siteStore = createDraftStore('urd-draft-site', () => structuredClone(site), () => {});
siteState.linkSiteDraft();
await pageState.selectPage('hjem');

const frames = { desktop: { x: 0, y: 0, w: 30, h: 80, z: 1 } };
function put(block) {
  pageState.store.data.sections = [{ id: 's', blocks: [{ id: 'b', version: 1, frames: structuredClone(frames), ...structuredClone(block) }] }];
  historyState.startAnew();
  return () => pageState.store.data.sections[0].blocks[0];
}

test('a written word changes its prop alone, and a shared one typed on phones takes no word of the phone\'s own with it', () => {
  const block = put({ type: 'stats', props: { value: '4', suffix: '+', label: 'Members' }, phoneProps: { label: 'Short' } });
  bridgeState.handleEdit({ type: 'urd-edit', sectionId: 's', blockId: 'b', words: { value: '49' } });
  assert.deepEqual(block().props, { value: '49', suffix: '+', label: 'Members' });
  assert.deepEqual(block().phoneProps, { label: 'Short' });
  historyState.undo();
  assert.equal(block().props.value, '4', 'one undo takes it back');
});

test('the phone\'s own word goes beside the desktop\'s, and is gone where it is the desktop\'s again', () => {
  const block = put({ type: 'quote', props: { text: 'Long words', attribution: 'Kari Hansen' }, phoneProps: { text: 'Words' } });
  const edit = (words) => bridgeState.handleEdit({ type: 'urd-edit', sectionId: 's', blockId: 'b', words, phone: true });
  edit({ attribution: 'Kari' });
  assert.deepEqual([block().props.attribution, block().phoneProps], ['Kari Hansen', { text: 'Words', attribution: 'Kari' }]);
  edit({ attribution: 'Kari Hansen' });
  assert.deepEqual(block().phoneProps, { text: 'Words' });
  edit({ text: 'Long words' });
  assert.equal(block().phoneProps, undefined);
});

test('a name typed in the settings is the phone\'s own in the Phone view on a computer, and on a phone only in a block that has words of its own', () => {
  const quote = { type: 'quote', props: { attribution: 'Kari Hansen' }, phoneProps: { attribution: '' } };
  const computer = { viewMode: 'mobile', phoneLayout: false };
  assert.equal(typedForPhone(quote, 'attribution', computer), true);
  assert.equal(typedForPhone(quote, 'attribution', { ...computer, viewMode: 'desktop' }), false);
  assert.equal(typedForPhone({ type: 'stats' }, 'value', computer), false, 'a number is shared');
  assert.equal(typedForPhone(quote, 'attribution', { viewMode: 'mobile', phoneLayout: true }), false);
  assert.equal(typedForPhone({ ...quote, phoneWords: true }, 'attribution', { viewMode: 'mobile', phoneLayout: true }), true);
  assert.equal(wordsShown(quote, 'attribution', 'mobile'), '', 'emptied for phones is empty there');
  assert.equal(wordsShown(quote, 'attribution', 'desktop'), 'Kari Hansen');
  assert.equal(wordsShown(quote, 'role', 'mobile'), '');
});

test('the line over the page stands by the block whose shared words are pressed, and goes at words of the phone\'s own', (t) => {
  sharedWordsState.onWordsPressed({ blockId: 'b', shared: true });
  assert.equal(sharedWordsState.blockId, 'b');
  sharedWordsState.onWordsPressed({ blockId: 'q', shared: false });
  assert.equal(sharedWordsState.blockId, null);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  sharedWordsState.onWordsPressed({ blockId: 'b', shared: true });
  t.mock.timers.tick(5000);
  sharedWordsState.onWordsPressed({ blockId: 'b', shared: true });
  t.mock.timers.tick(5000);
  assert.equal(sharedWordsState.blockId, 'b', 'a press gives the line its time anew');
  t.mock.timers.tick(1000);
  assert.equal(sharedWordsState.blockId, null, 'six seconds after the last press it goes');
});

test('two fields typed in the settings in the Phone view are two undo steps', () => {
  const block = put({ type: 'quote', props: { text: 'Words', attribution: 'Kari Hansen', role: 'Leader' } });
  previewState.viewMode = 'mobile';
  pageState.onSelectBlock({ sectionId: 's', blockId: 'b' });
  assert.equal(pageState.wordsNote('attribution') !== '', true);
  pageState.setWords('attribution', 'Kari');
  pageState.setWords('role', 'Boss');
  assert.deepEqual(block().phoneProps, { attribution: 'Kari', role: 'Boss' });
  historyState.undo();
  assert.deepEqual(block().phoneProps, { attribution: 'Kari' });
  historyState.undo();
  assert.equal(block().phoneProps, undefined);
  assert.equal(block().props.attribution, 'Kari Hansen');
});

// ---- In the settings ----

const noop = () => {};
/** A block's Content, or an entry of its list, as drawn in a view. */
function drawn(Family, kind, props, { viewMode = 'desktop', ...more } = {}) {
  const selectedBlock = { sectionId: 's', blockId: 'b', type: kind, props, style: {} };
  const handle = new Proxy({ selectedBlock, viewMode, wordsIn: (name) => props[name] ?? '', wordsNote: () => 'NOTE', themeSwatches: () => [] }, { get: (o, k) => (k in o ? o[k] : noop) });
  return render(Family, { props: { area: 'content', ...more }, context: new Map([['urd-editor', handle]]) }).body;
}
const rowOf = (html, name) => (html.includes(name) ? html.slice(html.indexOf(name)).slice(0, 900) : '');

test('a quote has its name and role in Content, and a row that leads to the quote on the page', () => {
  const html = drawn(Quote, 'quote', { text: 'WORDS', attribution: 'KARI', role: '' });
  assert.match(rowOf(html, 'lbl.quoteText'), /entry\.onPage/);
  assert.doesNotMatch(html, /value="WORDS"/);
  assert.match(html, /value="KARI"/);
  assert.match(html, /placeholder="lbl.quoteRole"/);
  assert.match(html, /NOTE/, 'what is typed for phones only says so');
});

test('an event\'s text and a question\'s answer are written on the page in both views', () => {
  for (const viewMode of ['desktop', 'mobile']) {
    const event = drawn(Timeline, 'timeline', { items: [{ year: '1978', title: 'START', text: 'WORDS' }] }, { viewMode, area: 'entry', entry: 0 });
    assert.match(event, /entry\.onPage/, viewMode);
    assert.doesNotMatch(event, /WORDS/, viewMode);
    const faq = drawn(Faq, 'faq', { items: [{ q: 'Q', a: 'WORDS' }] }, { viewMode });
    assert.match(rowOf(faq, 'lbl.answers'), /entry\.onPage/, viewMode);
  }
  assert.doesNotMatch(drawn(Faq, 'faq', { items: [] }), /lbl\.answers/, 'with no question there is no answer to lead to');
});
