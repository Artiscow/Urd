/**
 * An undo step named by what it changed: the parts found by comparing the drafts before and after it (editor/src/lib/step-name.js), the words they are put in (step-words.js) and the setting pressed (pressed-setting.js).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_site-paths.mjs';
import './_svelte-loader.mjs';
import { engineImport } from './_engine.mjs';

const { stepName, stepPlace, draftsFor, namedByPage } = await import('../editor/src/lib/step-name.js');
const { stepWords, undoWords, passedWords } = await import('../editor/src/lib/step-words.js');
const { settingOf, watchPresses, pressedSetting, fromCanvas } = await import('../editor/src/lib/pressed-setting.js');
const { walkSteps } = await import('../editor/src/lib/history-model.js');
const { initAdminLocale: setAdminLanguage } = await engineImport('i18n.js');

const frame = (x, y, w = 10, h = 10) => ({ desktop: { x, y, w, h } });
const hero = { id: 'blk-hero', type: 'image', anchor: 'Hero', props: { src: 'a.jpg' }, frames: frame(0, 0) };
const button = { id: 'blk-btn', type: 'button', props: { label: 'Les mer', color: 'accent' }, frames: frame(0, 20) };
const text = { id: 'blk-text', type: 'text', props: { html: '<p>Bli med i Urd og støtt arbeidet vårt</p>' }, frames: frame(0, 40) };
const calendar = { id: 'blk-cal', type: 'calendar', props: {}, frames: frame(0, 60) };
const PAGES = [{ id: 'hjem', title: 'Hjem' }, { id: 'kaker', title: 'Kaker' }];
const state = () => structuredClone({
  page: { sections: [{ id: 'sec-1', anchor: 'Kontakt', blocks: [hero, button, text, calendar] }, { id: 'sec-2', blocks: [] }] },
  site: { pages: PAGES },
  collectionsIndex: { samlinger: ['produkter', 'arkiv'] },
  collections: {
    produkter: { id: 'produkter', name: 'Produkter', entries: [{ id: 'e-1', title: 'Sjokoladekake', price: 350 }, { id: 'e-2', title: 'Bolle' }, { id: 'e-3', title: 'Terte' }] },
    arkiv: { id: 'arkiv', name: 'Arkiv', entries: [] },
  },
  templatesIndex: { maler: [] }, templates: {},
  plugins: { enabled: [], disabled: ['lang-sv'] },
  redirects: { rules: [] },
});
const blocks = (s) => s.page.sections[0].blocks;
/** The step's parts after `change`, and its words. */
function named(step, change = () => {}) {
  const before = state();
  const after = state();
  change(after);
  const name = stepName({ typed: false, pageId: 'hjem', setting: null, about: [], ...step }, before, after);
  return { name, words: stepWords({ typed: false, pageId: 'hjem', ...step, name }, PAGES).text };
}
const entries = (s, id = 'produkter') => s.collections[id].entries;

test('the words of each kind of change, in English', async () => {
  await setAdminLanguage('en-GB');
  const cases = [
    ['Moved Hero', { key: 'move-block', about: ['blk-hero'] }, (s) => { blocks(s)[0].frames.desktop.x = 5; }],
    ['Moved Hero', { key: 'edit:blk-hero', about: ['blk-hero'] }, (s) => { blocks(s)[0].frames.desktop.x = 5; }],
    ['Moved Hero', { key: 'move-block', about: ['blk-hero'] }, (s) => { Object.assign(blocks(s)[0].frames.desktop, { y: 5, h: 12 }); }],
    ['Size of Hero', { key: 'resize-block', about: ['blk-hero'] }, (s) => { Object.assign(blocks(s)[0].frames.desktop, { y: 5, h: 12 }); }],
    ['Size of Hero', { key: 'edit:blk-hero' }, (s) => { blocks(s)[0].frames.desktop.w = 50; }],
    ['Changed Hero', { key: 'move-block', about: ['blk-hero'] }, (s) => { blocks(s)[0].frames.desktop.rot = 50; }],
    ['Changed Hero', { key: 'gallery-move', view: { blockId: 'blk-hero' } }, (s) => { blocks(s)[0].props.images = ['b.jpg', 'a.jpg']; }],
    ['Moved Calendar', { key: 'move-block', about: ['blk-cal'] }, (s) => { blocks(s)[3].frames.desktop.x = 5; }],
    ['Moved 3 blocks', { key: 'edit:multi-arrow', about: ['blk-hero', 'blk-btn', 'blk-text'] }, (s) => { for (const b of blocks(s).slice(0, 3)) b.frames.desktop.x = 5; }],
    ['Pin as one group: 2 blocks', { key: 'sticky-group:sec-1', setting: 'Pin as one group', view: { blockId: 'blk-hero' } }, (s) => { for (const b of blocks(s).slice(0, 2)) b.sticky = { offset: 16, until: null, group: 'g1' }; }],
    ['Phone: 2 blocks', { key: 'phone-layout', view: { blockId: 'blk-hero' } }, (s) => { for (const b of blocks(s).slice(0, 2)) b.frames.mobile = { col: 1, cols: 4 }; }],
    ['Phone: Hero', { key: 'phone-layout', about: ['blk-hero'] }, (s) => { blocks(s).slice(0, 3).forEach((b, i) => { b.frames.mobile = { row: 0, z: i + 1 }; }); }],
    ['Phone: 2 blocks', { key: 'phone-layout', about: ['blk-hero', 'blk-btn'] }, (s) => { blocks(s).slice(0, 3).forEach((b, i) => { b.frames.mobile = { row: 0, z: i + 1 }; }); }],
    ['Colour of Les mer', { key: 'edit:blk-btn:color', setting: 'Colour' }, (s) => { blocks(s)[1].props.color = 'text'; }],
    ['Changed Les mer', { key: 'edit:blk-btn:color', setting: '' }, (s) => { blocks(s)[1].props.color = 'text'; }],
    ['Typed in “Bli med i Urd og støtt…”', { key: 'edit:blk-text', typed: true }, (s) => { blocks(s)[2].props.html += '!'; }],
    ['Deleted Les mer', { key: 'delete-block' }, (s) => { blocks(s).splice(1, 1); }],
    ['Deleted 2 blocks', { key: 'delete-block' }, (s) => { blocks(s).splice(1, 2); }],
    ['Added Calendar', { key: 'add-block' }, (s) => { blocks(s).push({ ...calendar, id: 'blk-new' }); }],
    ['Edited the picture Hero', { key: 'edit:picture:blk-hero:1' }, (s) => { blocks(s)[0].props.src = 'b.jpg'; }],
    ['Background of the section Kontakt', { key: 'bg-type', setting: 'Background', view: { blockId: 'blk-hero', sectionId: 'sec-1' } }, (s) => { s.page.sections[0].background = { type: 'solid' }; }],
    ['Section: Background', { key: 'bg-type', setting: 'Background', view: { sectionId: 'sec-2' } }, (s) => { s.page.sections[1].background = { type: 'solid' }; }],
    ['Height of the section Kontakt', { key: 'section-size' }, (s) => { s.page.sections[0].size = { minHeight: '300px' }; blocks(s)[0].frames.desktop.y = 9; }],
    ['Space of the section Kontakt', { key: 'section-space', setting: 'Top' }, (s) => { for (const b of blocks(s)) b.frames.desktop.y += 32; }],
    ['Space of the section Kontakt', { key: 'edit:section-space-bottom:sec-1', setting: 'Bottom' }, (s) => { s.page.sections[0].size = { minHeight: '300px' }; }],
    ['Deleted the section Kontakt', { key: 'delete-section' }, (s) => { s.page.sections.shift(); }],
    ['Moved the section Kontakt', { key: 'move-section', about: ['sec-1'] }, (s) => { s.page.sections.reverse(); }],
    ['Phone: order on Hjem', { key: 'phone-order' }, (s) => { blocks(s)[0].phonePlace = {}; }],
    ['Phone: height of Hero', { key: 'edit:phone-height-blk-hero', setting: 'Height' }, (s) => { blocks(s)[0].phoneHeight = 40; }],
    ['Hero: height on phones', { key: 'edit:phone-height-blk-hero', setting: 'Height on phones' }, (s) => { blocks(s)[0].phoneHeight = 40; }],
    ['Hero: size on phones', { key: 'edit:block-phone-size-blk-hero', setting: 'Size on phones' }, (s) => { blocks(s)[0].phoneSize = 1.2; }],
    ['Theme: Accent colour', { key: 'edit:theme-color-accent', setting: 'Accent colour' }],
    ['Changed the theme', { key: 'theme' }],
    ['Added the page Nytt', { key: 'pages' }, (s) => { s.site.pages.push({ id: 'nytt', title: 'Nytt' }); }],
    ['Renamed the page Boller', { key: 'pages' }, (s) => { s.site.pages[1].title = 'Boller'; }],
    ['Deleted the page Kaker', { key: 'pages' }, (s) => { s.site.pages.pop(); }],
    ['Hide from search engines of Kaker', { key: 'edit:page-noindex:kaker', setting: 'Hide from search engines' }],
    ['Search title of Kaker', { key: 'page-meta:kaker:searchTitle', setting: 'Search title' }],
    ['Price of Sjokoladekake', { key: 'edit:collection:produkter:e-1:price', setting: 'Price' }, (s) => { entries(s)[0].price = 360; }],
    ['Added the entry Årsmøte', { key: 'collection:produkter:add-entry' }, (s) => { entries(s).push({ id: 'e-9', title: 'Årsmøte' }); }],
    ['Deleted the entry Bolle', { key: 'collection:produkter:remove-entry' }, (s) => { entries(s).splice(1, 1); }],
    ['Moved 3 entries to Arkiv', { key: 'collections:move' }, (s) => { s.collections.arkiv.entries = entries(s).splice(0); }],
    ['Moved Bolle to Arkiv', { key: 'collections:move' }, (s) => { s.collections.arkiv.entries = entries(s).splice(1, 1); }],
    ['Saved the template Kort', { key: 'templates' }, (s) => { s.templates.kort = { mal: { name: 'Kort' } }; }],
    ['Added the plugin kart', { key: 'plugins' }, (s) => { s.plugins.enabled.push('kart'); }],
    ['Changed the plugins', { key: 'plugins' }, (s) => { s.plugins = { enabled: ['lang-sv'], disabled: [] }; }],
    ['Added the redirect /kaker', { key: 'redirects' }, (s) => { s.redirects.rules.push({ from: '/kaker', to: '/' }); }],
    ['Discarded the drafts', { key: 'discard' }, (s) => { blocks(s).pop(); }],
    ['Changed a block', { key: 'block-style' }],
  ];
  for (const [words, step, change] of cases) assert.equal(named(step, change).words, words);
});

test('the words follow the admin\'s language, and a setting inside them stands in lower case', async () => {
  const colour = [{ key: 'edit:blk-btn:color', setting: 'Renk' }, (s) => { blocks(s)[1].props.color = 'text'; }];
  await setAdminLanguage('tr');
  assert.equal(named(...colour).words, 'Les mer: renk');
  assert.equal(named({ key: 'theme', setting: 'Vurgu rengi' }).words, 'Tema: Vurgu rengi');
  await setAdminLanguage('nb');
  assert.equal(named({ key: 'edit:blk-btn:color', setting: 'Farge' }, colour[1]).words, 'Farge på Les mer');
  assert.equal(named({ key: 'delete-section' }, (s) => { s.page.sections.shift(); }).words, 'Slettet seksjonen Kontakt');
  await setAdminLanguage('en-GB');
});

test('what follows a change moves no name: the blocks pushed along, and another block\'s fitted height', () => {
  const { name } = named({ key: 'move-block', about: ['blk-hero'] }, (s) => { blocks(s)[0].frames.desktop.x = 5; blocks(s)[1].frames.desktop.y = 90; });
  assert.deepEqual(name, { act: 'moved', of: 'block', name: 'Hero', at: { blocks: ['blk-hero'] } });
  assert.deepEqual(named({ key: 'edit:blk-btn:size', setting: 'Size' }, (s) => { blocks(s)[1].size = 2; blocks(s)[2].frames.desktop.y = 90; }).name, { act: 'setting', of: 'block', name: 'Les mer', at: { blocks: ['blk-btn'] }, setting: 'Size' });
});

test('a text that grew and pushed the blocks under it is named by the text, and a block put in front by itself', () => {
  const pushed = ['blk-btn', 'blk-cal'];
  const grown = named({ key: 'edit:blk-text', about: pushed }, (s) => { blocks(s)[2].props.html += ' igjen'; blocks(s)[1].frames.desktop.y = 90; blocks(s)[3].frames.desktop.y = 95; });
  assert.deepEqual([grown.name.act, grown.name.name], ['changed', 'Bli med i Urd og støtt']);
  const raised = named({ key: 'edit:z-blk-hero', about: ['blk-hero', 'blk-btn'] }, (s) => { blocks(s)[0].frames.desktop.z = 2; blocks(s)[1].frames.desktop.z = 1; });
  assert.deepEqual(raised.name, { act: 'moved', of: 'block', name: 'Hero', at: { blocks: ['blk-hero'] } });
});

test('a step that changed nothing, or whose drafts are not read yet, has no name', () => {
  assert.equal(named({ key: 'edit:blk-btn:color', setting: 'Colour' }).name, null);
  assert.equal(stepName({ key: 'collections', about: [] }, { collectionsIndex: null, collections: {} }, state()), null);
  assert.deepEqual(draftsFor({ key: 'theme' }), []);
  assert.equal(namedByPage({ key: 'move-block' }), true);
  assert.equal(namedByPage({ key: 'collections' }), false);
});

test('where a change stands: its own blocks or section alone, on its page, and nowhere for what is on no page', () => {
  const at = (step, change) => stepPlace({ pageId: 'hjem', name: named(step, change).name });
  const block = (...blocks) => ({ pageId: 'hjem', blocks, section: null });
  const section = { pageId: 'hjem', blocks: [], section: 'sec-1' };
  assert.deepEqual(at({ key: 'move-block', about: ['blk-hero'] }, (s) => { blocks(s)[0].frames.desktop.x = 5; blocks(s)[1].frames.desktop.y = 90; }), block('blk-hero'), 'not the block pushed along');
  assert.deepEqual(at({ key: 'edit:multi-arrow', about: ['blk-hero', 'blk-btn'] }, (s) => { for (const b of blocks(s).slice(0, 2)) b.frames.desktop.x = 5; }), block('blk-hero', 'blk-btn'));
  assert.deepEqual(at({ key: 'delete-block' }, (s) => { blocks(s).splice(1, 1); }), block('blk-btn'), 'a deleted block, which an undo brings back');
  assert.deepEqual(at({ key: 'section-size' }, (s) => { s.page.sections[0].size = { minHeight: '300px' }; }), section);
  assert.deepEqual(at({ key: 'move-section', about: ['sec-1'] }, (s) => { s.page.sections.reverse(); }), section);
  assert.equal(at({ key: 'edit:theme-color-accent', setting: 'Accent colour' }), null);
  assert.equal(at({ key: 'collection:produkter:add-entry' }, (s) => { entries(s).push({ id: 'e-9', title: 'Årsmøte' }); }), null);
  assert.equal(stepPlace({ key: 'block-style', pageId: 'hjem', name: null }), null);
  assert.deepEqual(stepPlace({ view: { pageId: 'kaker' }, name: { at: { blocks: ['blk-hero'] } } }), { pageId: 'kaker', blocks: ['blk-hero'], section: null }, 'a step kept with its view alone');
});

test('the undo button names its step, and a jump in the list carries each step\'s name', () => {
  const name = { act: 'moved', of: 'block', name: 'Hero' };
  assert.equal(undoWords({ undo: [{ key: 'move-block', name }], redo: [] }), 'Undo: Moved Hero (Ctrl+Z)');
  const walk = walkSteps([{ snap: '{}', view: {}, key: 'move-block', at: 1, name, setting: 'Colour', about: ['blk-hero'] }], { state: '{}', view: {} }, () => null);
  assert.deepEqual(walk.passed[0].name, name);
  assert.equal(walk.passed[0].setting, 'Colour');
});

test('the line after an undo or a redo names the one step it took, and counts several', async () => {
  await setAdminLanguage('en-GB');
  const moved = { key: 'move-block', name: { act: 'moved', of: 'block', name: 'Hero' } };
  assert.equal(passedWords('back', [moved]), 'Undone: Moved Hero');
  assert.equal(passedWords('forward', [moved]), 'Redone: Moved Hero');
  assert.equal(passedWords('back', [{ key: 'theme', name: { act: 'part', part: 'theme', setting: 'Accent colour' } }]), 'Undone: Theme: Accent colour');
  assert.equal(passedWords('back', [moved, moved, moved, moved]), 'Undone: 4 changes');
  assert.equal(passedWords('forward', [moved, moved]), 'Redone: 2 changes');
  await setAdminLanguage('nb');
  assert.equal(passedWords('back', [moved]), 'Angret: Flyttet Hero');
  await setAdminLanguage('en-GB');
});

test('an entry moved one place is the one the step was pushed with, as its neighbour is moved as much', async () => {
  await setAdminLanguage('en-GB');
  const swap = (s) => { const [a, b, c] = entries(s); s.collections.produkter.entries = [b, a, c]; };
  const key = 'collection:produkter:move-entry';
  assert.equal(named({ key, about: ['e-1'] }, swap).words, 'Moved the entry Sjokoladekake');
  assert.equal(named({ key, about: ['e-2'] }, swap).words, 'Moved the entry Bolle');
});

test('words with a dollar sign or braces stand as written', async () => {
  await setAdminLanguage('en-GB');
  const name = { act: 'moved', of: 'block', name: 'Menu $$ and $& {setting}' };
  assert.equal(stepWords({ key: 'move-block', name }).text, 'Moved Menu $$ and $& {setting}');
  assert.match(undoWords({ undo: [{ key: 'move-block', name }], redo: [] }), /Moved Menu \$\$ and \$& \{setting\}/);
});

/** An element as settingOf reads it: the row or the setting it stands in, by the words of its name, and the pop-up. */
function control({ row, where, setting, pop, opener } = {}) {
  const named = (words, quiet) => ({
    querySelector: () => ({ childNodes: [{ textContent: words }, ...(quiet ? [{ textContent: ` · ${quiet}`, classList: { contains: (c) => c === 'where' } }] : [])] }),
  });
  const near = { '.row': row && named(row, where), '.setting': setting && named(setting), '[popover]': pop && { id: pop, ownerDocument: { querySelector: () => opener ?? null } } };
  return { nodeType: 1, closest: (selector) => near[selector] ?? null };
}

test('the setting a control belongs to: its row, its setting, or in a pop-up the row that opened it', () => {
  globalThis.CSS ??= { escape: (text) => text };
  assert.equal(settingOf(control({ row: 'Text  colour', where: 'for this browser', setting: 'Colours' })), 'Text colour');
  assert.equal(settingOf(control({ setting: 'Corners' })), 'Corners');
  assert.equal(settingOf(control({ row: 'Hue', pop: 'pop-1', opener: control({ row: 'Background' }) })), 'Background');
  assert.equal(settingOf(control({ row: 'Hue', pop: 'pop-1' })), 'Hue');
  assert.equal(settingOf(control()), null);
  const line = control({ row: 'Shop' });
  const inList = { closest: (selector) => (selector === '.open-list' ? {} : line.closest(selector)) };
  assert.equal(settingOf(inList), null, 'a line of a list is an entry, no setting');
  assert.equal(settingOf(null), null);
});

test('the setting pressed last: kept through a drag over other rows, none for what the canvas asks for', () => {
  const heard = new Map();
  watchPresses({ addEventListener: (type, run) => heard.set(type, run) });
  heard.get('pointerdown')({ type: 'pointerdown', target: control({ row: 'Gradient' }) });
  assert.equal(heard.has('pointermove'), false);
  assert.equal(pressedSetting(), 'Gradient');
  assert.equal(fromCanvas(() => pressedSetting()), null);
  assert.throws(() => fromCanvas(() => { throw new Error('stopped'); }));
  assert.equal(pressedSetting(), 'Gradient', 'an error on the way leaves the next press readable');
  heard.get('click')({ type: 'click', target: control() });
  assert.equal(pressedSetting(), null);
});
