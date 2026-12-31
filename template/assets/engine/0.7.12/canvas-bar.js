/**
 * What the canvas's bars are built from: their choices in Urd settings, their buttons, and how a look sets the tools out.
 */
import { ta } from './i18n.js';
import { BAR_CHOICES, TOOL_FORMS, AREA_LOOKS } from './bar-tools.js';

/** Whether the canvas shows the phone view; the engine sets the body's class from the breakpoint. */
export const isMobile = () => document.body.classList.contains('urd-mobile');

/** Whether the admin stands in its phone layout, where the canvas's bars and menus stand on the page alone (phone-layout.js). */
export const phoneLayout = () => document.body.classList.contains('urd-admin-phone');

/** Whether the admin stands in its phone or its tablet layout: bars and menus at touch sizes, a finger that scrolls, and a tap that opens the settings. */
export const touchLayout = () => document.body.classList.contains('urd-admin-touch');

/** A choice of the bar as stored in the shared localStorage (BAR_CHOICES in bar-tools.js), its first option where none is stored or storage is closed. */
export function barChoice({ key, options }) {
  try {
    const v = localStorage.getItem(key);
    return options.includes(v) ? v : options[0];
  } catch {
    return options[0];
  }
}
/** The bar's form (Urd settings «Toolbar», ADR-0030): `groups` as tools, `full` every action, `panels`, or `short`, which a touch layout always takes. */
export const barForm = () => (touchLayout() ? 'short' : barChoice(BAR_CHOICES.form));
/** Whether the gear stands on a bar whose tools open the settings themselves (Urd settings «Settings gear on the bar», on by default). */
export const barGear = () => barChoice(BAR_CHOICES.gear) === 'on';
/** Whether the phone button stands on a bar that leaves it to the right-click menu (Urd settings «Phone button on the bar», shown by default). */
export const barPhone = () => barChoice(BAR_CHOICES.phone) === 'on';
/** How large the bar is drawn (Urd settings «Toolbar size», in a touch layout a finger's size): its class, which preview.css sizes the bar by. */
export const barSize = () => (touchLayout() ? 'touch' : barChoice(BAR_CHOICES.size));
/** Whether the editor draws the phone view's bars beside the phone (Urd settings «Bars in the phone view»), and not on the page alone, as a touch layout has them. */
export const phoneBars = () => isMobile() && !touchLayout() && barChoice(BAR_CHOICES.place) !== 'canvas';

/**
 * The bar's look from Urd settings «Toolbar look», as `urd-bar-<look>`.
 * An area look holds only on a bar of tools; another form takes the plain look.
 */
export function barLook(form = barForm()) {
  const v = barChoice(BAR_CHOICES.look);
  return !TOOL_FORMS.includes(form) && AREA_LOOKS[v] ? AREA_LOOKS[v] : v;
}

/** Returns the function that places a bar's tool by its menu area: in its area's cluster where the look sets the areas apart, else in a row. */
export function toolPlacer(barBody, look) {
  const clustered = look === 'areas' || look === 'capsule-areas';
  const clusters = new Map();
  return (btn, area) => {
    if (!clustered) { barBody.appendChild(btn); return; }
    if (!clusters.has(area)) {
      const cluster = document.createElement('span');
      cluster.className = `urd-bar-cluster urd-bar-${area}`;
      clusters.set(area, cluster);
      barBody.appendChild(cluster);
    }
    clusters.get(area).appendChild(btn);
  };
}

/**
 * A button on a bar.
 * @param {object} tool
 * @param {string} [tool.icon] Its drawing, an SVG
 * @param {string} [tool.words] Its words, in place of a drawing
 * @param {string} [tool.label] Its name to a screen reader, where the words do not say it
 * @param {string} [tool.tip] Its tooltip, the name unless told otherwise
 * @param {(event: MouseEvent) => void} [tool.run] What a press does
 * @param {string} [tool.className]
 * @param {string} [tool.cap] The word the look «Small captions» draws under it
 * @param {boolean} [tool.own] Its press stops before the document's selection listener, which can draw the section again before the click
 */
export function barButton({ icon = '', words = '', label = '', tip = label, run, className = '', cap = '', own = false }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  if (className) btn.className = className;
  if (cap) btn.dataset.cap = cap;
  if (icon) btn.innerHTML = icon;
  else btn.textContent = words;
  if (label) btn.setAttribute('aria-label', label);
  if (tip) btn.dataset.tip = tip;
  if (own) btn.addEventListener('pointerdown', (event) => event.stopPropagation());
  if (run) btn.addEventListener('click', run);
  return btn;
}

/** Marks a bar button that opens the editor's menu or a small window of it: a press on it leaves the open menu to the editor (state/preview.svelte.js). */
export const opensMenu = (btn) => {
  btn.dataset.opensMenu = '';
  return btn;
};

/**
 * A button that acts at its second press: the first arms it, red, its tooltip asking for the second; a mouse or the focus leaving it disarms it.
 * @param {Parameters<typeof barButton>[0]} tool
 */
export function armedButton({ run, ...tool }) {
  let armed = false;
  const name = (label) => {
    btn.dataset.tip = label;
    btn.setAttribute('aria-label', label);
  };
  const disarm = () => {
    armed = false;
    btn.classList.remove('urd-armed');
    name(tool.label);
  };
  const btn = barButton({
    ...tool,
    run: () => {
      if (!armed) {
        armed = true;
        btn.classList.add('urd-armed');
        name(ta('canvas.ctx.pressAgain'));
        return;
      }
      disarm();
      run();
    },
  });
  btn.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') disarm(); });
  btn.addEventListener('blur', disarm);
  return btn;
}

/** A tool as the editor draws it: its drawing or words, name, tooltip, and whether it is pressed, removes, opens a menu or a pop-up, is words only or greyed. */
export const toolOf = (btn) => ({
  html: btn.innerHTML.trim().startsWith('<svg') ? btn.innerHTML : '',
  text: btn.innerHTML.trim().startsWith('<svg') ? '' : btn.textContent.trim(),
  label: btn.getAttribute('aria-label') || btn.dataset.tip || '',
  tip: btn.dataset.tip || '',
  pressed: btn.hasAttribute('aria-pressed') ? btn.getAttribute('aria-pressed') === 'true' : null,
  danger: btn.classList.contains('urd-edit-delete') || btn.classList.contains('urd-sec-delete'),
  more: Boolean(btn._urdMenu),
  help: btn.classList.contains('urd-hint-chip'),
  opensMenu: btn.hasAttribute('data-opens-menu'),
  pagePop: btn.matches('.urd-sec-add-block, .urd-layout-btn, .urd-hidden-chip'),
  tag: btn.classList.contains('urd-anchor-tag') || btn.classList.contains('urd-multi-count'),
  disabled: Boolean(btn.disabled),
});
