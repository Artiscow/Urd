/** The pieces the editor lays over the canvas, drawn from what the canvas tells it, in the scene the address names. */
import { asked, askedScene, look, tokens, phone, drawn } from './scene.js';
import { flushSync, mount, tick } from 'svelte';
import { initAdminLocale, ta } from '$engine/i18n.js';
import { installTips } from '$engine/tip.js';
import { drawBlockBar } from '$engine/block-bar.js';
import { drawSectionBar } from '$engine/section-bar.js';
import { toolOf } from '$engine/canvas-bar.js';
import { drawLook } from '../src/lib/admin-themes.js';
import { textBarState } from '../src/state/text-bar.svelte.js';
import { canvasBarState } from '../src/state/canvas-bar.svelte.js';
import { MENUS } from './menu-rows.js';
import Stage from './Stage.svelte';
import '../src/app.css';

const nothing = new Proxy({}, { get: () => () => {} });

/** What an element's bar on the page holds, as the canvas tells it: every tool but the grip that moves the element. */
function blockTools() {
  const el = document.createElement('div');
  const block = { id: 'button', type: 'button', props: {}, frames: { desktop: {} } };
  const { toolbar } = drawBlockBar(el, block, { phone: true, flows: true, designs: true, picture: '' }, nothing);
  return [...toolbar.firstChild.children].filter((tool) => !tool.classList.contains('urd-edit-move')).map(toolOf);
}

const sectionTools = () => [...drawSectionBar({ id: 'section', blocks: [] }, { phone: true }, nothing).querySelectorAll('button')].map(toolOf);

/** A menu's rows as the canvas tells them, with the keys that act in the phone view. */
const told = (rows) => rows.filter((row) => !row?.[2]?.help).map((row) => {
  if (!row) return { sep: true };
  const [words, , { phone: key = '', rows: inner, coming, disabled = false, danger = false } = {}] = row;
  if (inner) return { text: ta(words), rows: told(inner) };
  return coming ? { text: ta(words), coming } : { text: ta(words), key, run: 0, disabled, danger, arm: '' };
});

/** How the scene's site draws each level, as the canvas tells it. */
const LOOKS = Object.fromEntries([['p', 16, 400], ['h1', 34, 700], ['h2', 26, 700], ['h3', 21, 700], ['h4', 17.6, 700], ['h5', 16, 700], ['h6', 16, 700]]
  .map(([level, size, weight]) => [level, { font: 'system-ui, sans-serif', size, weight, style: 'normal', caps: level === 'h6' ? 'small-caps' : 'normal', transform: 'none' }]));

const SCENES = {
  text: async ({ words }) => {
    textBarState.onTextState({ blockId: 'heading', rect: words, state: { level: 'h1', quote: false, marks: { bold: true, justifyLeft: true }, size: 34, font: '', colour: '', highlight: '', spacing: { line: 1.12, ownLine: '', tracking: 0, ownTracking: null }, looks: LOOKS, linkable: true }, caret: words });
    await tick();
    const open = { level: 'tt.level', font: 'tt.font', spacing: 'tt.letterSpacing', insert: 'tt.insert', more: 'tt.more', fold: 'tt.fold' }[asked.get('open')];
    if (open) document.querySelector(`.text-strip button[aria-label^="${ta(open)}"]`).click();
  },
  bars: async ({ section, button }) => {
    canvasBarState.onSectionBar({ sectionId: 'section', rect: section, tools: sectionTools() });
    canvasBarState.onBlockBar({ blockId: 'button', rect: button, tools: blockTools() });
    await tick();
    if (!asked.has('open')) return;
    // The menu a rest on the element's ⋮ opens, which leaves the focus where it is and stands while the mouse is on that ⋮.
    canvasBarState.onCtxMenu({ label: ta(MENUS.block.label), rows: told(MENUS.block.rows), at: { x: 0, y: 0 }, editor: 'block', rest: true });
    canvasBarState.onCtxHover({ over: true });
  },
  nav: async ({ nav }) => canvasBarState.onNavBar({ on: true, rect: nav }),
};

drawLook(document.documentElement, tokens, { density: look.density, smallTabs: look.tabs, touch: matchMedia('(pointer: coarse)').matches });
initAdminLocale('en-GB').then(async () => {
  installTips(document);
  mount(Stage, { target: document.getElementById('urd-scene'), props: { phone, room: phone ? 20 : 110, over: asked.has('over'), see: asked.has('see'), width: Number(asked.get('width')) } });
  flushSync();
  /** The marked parts of the canvas, each by its box in the canvas's own px. */
  const canvas = document.querySelector('[data-canvas]').getBoundingClientRect();
  const parts = Object.fromEntries([...document.querySelectorAll('[data-part]')].map((el) => {
    const { left, top, right, bottom } = el.getBoundingClientRect();
    return [el.dataset.part, { left: left - canvas.left, top: top - canvas.top, right: right - canvas.left, bottom: bottom - canvas.top }];
  }));
  await askedScene(SCENES)(parts);
  drawn();
});
