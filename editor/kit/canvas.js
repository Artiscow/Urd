/** The pieces the engine draws on the canvas, each by the engine's own module and stylesheet, in the scene the address names. */
import { asked, askedScene, tokens, phone, drawn } from './scene.js';
import '$engine/preview.css';
import { initAdminLocale, ta } from '$engine/i18n.js';
import { installTips } from '$engine/tip.js';
import { BAR_CHOICES } from '$engine/bar-tools.js';
import { drawBlockBar } from '$engine/block-bar.js';
import { drawSectionBar, drawHandoffBar } from '$engine/section-bar.js';
import { drawSetBar, drawPhoneSetBar } from '$engine/set-bar.js';
import { showContextMenu } from '$engine/canvas-menu.js';
import { drawSizeHandles, drawTurnHandle, sizeReadout } from '$engine/block-handles.js';
import { drawSeamGrip } from '$engine/seam-grip.js';
import { createDropdown } from '$engine/dropdown.js';
import { attachHint } from '$engine/hint.js';
import { openColorPicker } from '$engine/color-picker.js';
import { canvasColours } from '../src/lib/admin-themes.js';
import { MENUS } from './menu-rows.js';

const root = document.getElementById('urd-scene');

/** What a piece's presses do here: nothing, but for the acts given. */
const acts = (given = {}) => new Proxy(given, { get: (known, name) => known[name] ?? (() => {}) });

/** One of the bar's choices in Urd settings, as the engine reads it. */
const choose = (name, value) => localStorage.setItem(BAR_CHOICES[name].key, value);

const make = (className, words = '', tag = 'div') => {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = words;
  return el;
};

/** A menu on an element, under what opened it. */
const menuOn = (el, name) => (x, y, from) => showContextMenu(el, x, y, ta(MENUS[name].label), (item, sep) => {
  MENUS[name].rows.forEach((row, i) => {
    if (!row) { sep(); return; }
    const [words, key, more = {}] = row;
    const drawnRow = item(ta(words), key, () => {}, { ...more, arm: more.arm && ta(more.arm) });
    if (i === 0) drawnRow.classList.add('urd-ctx-first');
  });
}, from);

/** Opens the menu under a bar's ⋮ as a mouse resting there does, which leaves the focus where it is, and again once a change of the window's size has closed it. */
function openMore(bar, open) {
  const button = bar.querySelector('.urd-edit-more');
  const show = () => {
    const { left, bottom } = button.getBoundingClientRect();
    open(left, bottom + 4, { button, rest: true });
  };
  show();
  window.addEventListener('resize', () => requestAnimationFrame(show));
}

const WORDS = { button: 'Join us', image: '', calendar: 'August 2027' };

/** A selected element on the page. */
function selected(type = 'button', words = WORDS[type]) {
  const el = make('urd-block urd-editable urd-selected scene-block');
  el.append(make(`scene-${type}`, words, 'span'));
  return root.appendChild(el);
}

const HELP = { title: 'Calendar', lines: ['Shows the events of a collection, by month or as a list.'] };

/** A selected element with its bar over it; `pinned` where the phone has it at a place of its own. */
function withBar({ type = 'button', words, help = false, pinned = false } = {}) {
  const el = selected(type, words);
  const block = { id: 'kit', type, props: {}, frames: { desktop: {}, ...(pinned && { mobile: { row: 0 } }) } };
  if (help) attachHint(el, HELP);
  const { toolbar } = drawBlockBar(el, block, { phone, flows: phone && !pinned, designs: true, picture: type === 'image' ? 'image' : '' }, acts({ menu: menuOn(el, 'block') }));
  el.append(toolbar);
  return el;
}

/** A section of the page with its heading. */
function page(words) {
  const el = make('urd-section scene-section', '', 'section');
  el.append(make('scene-heading', words));
  return el;
}

/** A section with its bar shown, as under the pointer. */
function section(bar) {
  const el = page('Upcoming events');
  bar.style.display = 'flex';
  bar.style.alignItems = 'center';
  el.prepend(bar);
  return root.appendChild(el);
}

const SECTION = { id: 'kit', blocks: [{ id: 'a', frames: { desktop: { x: 0, y: 0, w: 4, h: 40 } } }, { id: 'b', frames: { desktop: { x: 4, y: 0, w: 4, h: 40 } } }] };

/** The bar over a set, on the page where the engine places it by what is selected. */
function setBar({ bar, show }, ...shown) {
  show(...shown);
  bar.classList.add('visible');
  bar.style.left = '16px';
  bar.style.top = '20px';
  document.body.append(bar);
}

const SCENES = {
  'block-bar': () => {
    const el = withBar({ type: asked.get('type') ?? undefined, help: asked.has('help'), pinned: asked.has('pinned') });
    if (asked.has('open')) openMore(el, menuOn(el, 'block'));
  },
  // Each look and each size by its name, one element under the other
  'block-bar-looks': () => BAR_CHOICES.look.options.forEach((id) => { choose('look', id); withBar({ words: ta(`opt.toolbarLook.${id}`) }); }),
  'block-bar-sizes': () => ['small', 'regular', 'medium', 'large'].forEach((id) => { choose('size', id); withBar({ words: ta(`opt.toolbarSize.${id}`) }); }),
  'section-bar': () => {
    let el = null;
    const bar = drawSectionBar(SECTION, { phone, item: asked.get('item') ?? '' }, acts({ menu: (...at) => menuOn(el, 'section')(...at) }));
    el = section(bar);
    if (asked.has('open')) openMore(bar, menuOn(el, 'section'));
  },
  handoff: () => {
    let el = null;
    el = section(drawHandoffBar('760', acts({ menu: (...at) => menuOn(el, 'section')(...at) })));
  },
  'set-bar': () => setBar(drawSetBar(acts()), Number(asked.get('n') ?? 3)),
  'phone-set-bar': () => setBar(drawPhoneSetBar(acts()), 2, { group: true, ungroup: false, left: true, middle: true, right: true, front: false, back: false }),
  handles: () => {
    const el = selected('card', 'Open practice');
    drawSizeHandles(el, { flows: phone, sides: asked.has('sides') });
    if (!phone) drawTurnHandle(el);
    if (asked.has('sizing')) sizeReadout(el).show(42.5, 120);
  },
  seam: () => {
    const sides = { above: asked.get('of') !== 'below', below: asked.get('of') !== 'above' };
    const bar = make(`urd-add-section${phone ? ' urd-phone-seam' : ''}`);
    const grip = drawSeamGrip({ ...sides, phone }, () => {});
    bar.style.opacity = '1';
    bar.style.pointerEvents = 'auto';
    bar.append(grip);
    if (asked.has('near') || asked.has('drag')) grip.classList.add('urd-seam-active');
    if (asked.has('drag')) {
      grip.querySelector('.urd-seam-pill').classList.add('urd-seam-on');
      const readout = grip.querySelector('.urd-seam-readout');
      readout.hidden = false;
      readout.textContent = ta(phone ? 'canvas.phoneSeam.room' : 'canvas.seam.height', { n: phone ? 48 : 420 });
    }
    if (sides.above) root.append(page('Upcoming events'));
    root.append(bar);
    if (sides.below) root.append(page('News'));
  },
  dropdown: () => {
    const host = make('scene-block');
    const { el } = createDropdown({ value: 'week', options: [['week', 'Every week'], ['month', 'Every month'], ['year', 'Every year']], onchange() {} });
    host.append(el);
    root.append(host);
    if (asked.has('open')) el.querySelector('button').click();
  },
  help: () => withBar({ type: 'calendar', help: true }).querySelector('.urd-hint-chip').click(),
  colour: () => openColorPicker(selected(), { value: '#18b39b', onpick() {} }),
};

document.body.classList.toggle('urd-mobile', phone);
for (const [key, value] of Object.entries(canvasColours(tokens))) document.documentElement.style.setProperty(`--urd-admin-${key}`, value);

initAdminLocale('en-GB').then(() => {
  installTips(document);
  if (asked.has('form')) choose('form', asked.get('form'));
  askedScene(SCENES)();
  drawn();
});
