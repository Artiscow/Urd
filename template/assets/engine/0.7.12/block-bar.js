/** The bar over a selected block: its tools by the view and by the bar's form (BAR in bar-tools.js), each press passed on as an act. */
import { ta } from './i18n.js';
import { adminIcon } from './admin-icons.js';
import { barTools, BAR_ICONS, TOOL_FORMS } from './bar-tools.js';
import { DRAWS_NOTHING, PHONE_DESIGNS } from './push-model.js';
import { calendarExamples, toggleCalendarExamples } from './blocks/calendar-edit.js';
import { barButton, barForm, barGear, barLook, barPhone, barSize, opensMenu, phoneLayout, toolPlacer, touchLayout } from './canvas-bar.js';
import { moreButton } from './canvas-menu.js';
import { allHeadings } from './text-whole.js';

/** A block's name on the bar: a text whose every line is a heading is a heading, as the editor's settings call it. */
function barName(el, block) {
  const text = block.type === 'text' ? el.querySelector('.urd-text') : null;
  if (text && allHeadings(text)) return ta('blocks.heading');
  const def = window.Urd?.blocks.get(block.type);
  return def?.labelKey ? ta(def.labelKey) : (def?.label ?? block.type);
}

/** The bar in the admin's phone layout, and on the phone's page in its tablet layout: the block's name, which goes up to its section, «Design» and «More». */
function drawPhoneBar(el, block, act) {
  const toolbar = document.createElement('div');
  toolbar.className = 'urd-edit-toolbar urd-bar-phone';
  const body = document.createElement('div');
  body.className = 'urd-bar-body';
  const name = barName(el, block);
  const up = barButton({ words: name, label: ta('canvas.bar.up', { name }), tip: '', run: act.up, className: 'urd-bar-name', own: true });
  up.innerHTML = `${adminIcon('chevronLeft')}<span></span>`;
  up.querySelector('span').textContent = name;
  // A level chosen while the text is written names it again.
  const rename = () => {
    if (!up.isConnected) {
      el.removeEventListener('input', rename);
      return;
    }
    const now = barName(el, block);
    up.querySelector('span').textContent = now;
    up.setAttribute('aria-label', ta('canvas.bar.up', { name: now }));
  };
  if (block.type === 'text') el.addEventListener('input', rename);
  const design = barButton({ words: ta('canvas.cap.design'), run: act.look, className: 'urd-bar-word', own: true });
  const line = document.createElement('span');
  line.className = 'urd-bar-line';
  body.append(up, design, line, moreButton(act.menu, ta('canvas.cap.more')));
  toolbar.appendChild(body);
  return { toolbar, grip: null };
}

/**
 * Draws a block's bar; the caller hangs it on the block and gives its grip a drag.
 * @param {HTMLElement} el The block element
 * @param {object} block
 * @param {{phone: boolean, flows: boolean, designs: boolean, picture: ''|'image'|'cover'}} of
 *   `flows`: the block stands in the phone's order; `designs`: it has designs to choose among; `picture`: the picture its bar opens the editor for
 * @param {object} act What a press does, as enhanceBlock gives it
 * @returns {{toolbar: HTMLElement, grip: HTMLButtonElement|null}} No grip on the bar of names
 */
export function drawBlockBar(el, block, { phone, flows, designs, picture }, act) {
  if (phoneLayout() || (phone && touchLayout())) return drawPhoneBar(el, block, act);
  const form = barForm();
  const look = barLook();
  const toolbar = document.createElement('div');
  toolbar.className = `urd-edit-toolbar urd-bar-${look} urd-bar-size-${barSize()}`;
  // The bar itself, which a look frames: the toolbar around it keeps the invisible bridge down to the block.
  const body = document.createElement('div');
  body.className = 'urd-bar-body';
  toolbar.appendChild(body);

  /** A tool with a drawing, its tooltip and its caption from the canvas's words. */
  const tool = (icon, label, cap, run, more) => barButton({ icon: adminIcon(icon), label: ta(label), cap: ta(`canvas.cap.${cap}`), run, ...more });
  /** A tool that opens a group of the block's menu. */
  const group = (only, title, name, icon) => opensMenu(barButton({ icon: BAR_ICONS[icon] ?? BAR_ICONS.pencil, label: name, cap: name, run: () => act.tool(only, title, icon), own: true }));

  const grip = tool('grip', flows ? 'canvas.dragPhone' : 'canvas.dragMove', 'move', null, { className: 'urd-edit-move' });
  const designButton = (forPhone) => opensMenu(tool('designs', forPhone ? 'canvas.blockPhoneDesign' : 'canvas.blockDesign', 'design', () => act.design(forPhone), { className: 'urd-edit-design', own: true }));
  const gear = () => opensMenu(tool('gear', 'canvas.blockMenu', 'settings', act.settings, { own: true }));
  /** The word «Settings», in place of the gear where the bar's tools open small panels. */
  const settingsWord = () => opensMenu(barButton({ words: ta('canvas.ctx.settings'), label: ta('canvas.blockMenu'), run: act.settings, className: 'urd-edit-lead', own: true }));
  const pictureLabel = picture === 'cover' ? 'canvas.editCover' : 'canvas.editImage';
  /** The image or cover editor, one press away: by its drawing, or by its word first on the bar. */
  const pictureButton = () => tool('pencil', pictureLabel, 'image', () => act.picture(picture), { className: 'urd-edit-image' });
  const pictureWord = () => barButton({ words: ta(picture === 'cover' ? 'canvas.bar.editCover' : 'canvas.bar.editImage'), label: ta(pictureLabel), run: () => act.picture(picture), className: 'urd-edit-lead', own: true });
  /** The block's bin: it deletes the block at a press, and undo brings it back; on every form of the bar, in both views, before ⋮ (ADR-0019). */
  const bin = () => tool('bin', 'canvas.deleteBlock', 'delete', act.remove, { className: 'urd-edit-delete' });

  /** Shows or hides the block on the phone (hideMobile), its drawing the state. */
  const phoneButton = () => {
    const btn = tool('phone', 'canvas.hideMobileOff', 'phone', () => {
      act.hide();
      sync();
    }, { className: 'urd-edit-decor' });
    const sync = () => {
      const hidden = Boolean(block.hideMobile);
      btn.innerHTML = adminIcon(hidden ? 'phoneOff' : 'phone');
      btn.dataset.tip = ta(hidden ? 'canvas.hideMobileOn' : 'canvas.hideMobileOff');
      btn.setAttribute('aria-label', btn.dataset.tip);
      btn.classList.toggle('on', hidden);
    };
    sync();
    return btn;
  };

  /** Turns a calendar's example events on and off (blocks/calendar-edit.js), its tooltip read again each time the calendar is drawn. */
  const exampleButton = () => {
    const btn = tool('calendarExamples', 'calendar.showExample', 'examples', () => {
      toggleCalendarExamples(block.id);
      sync();
    }, { className: 'urd-edit-examples', own: true });
    const sync = () => {
      const state = calendarExamples(block.id);
      const on = Boolean(state?.examples);
      btn.dataset.tip = [ta(on ? 'calendar.hideExample' : 'calendar.showExample'), state?.reason].filter(Boolean).join('\n');
      btn.setAttribute('aria-label', btn.dataset.tip);
      btn.setAttribute('aria-pressed', String(on));
    };
    sync();
    const onShown = () => {
      if (btn.isConnected) sync();
      else el.removeEventListener('urd-cal-shown', onShown);
    };
    el.addEventListener('urd-cal-shown', onShown);
    return btn;
  };

  body.appendChild(grip);
  if (phone) {
    // The pin stands first after ⠿: it pins a flowing block where it stands, and crossed, it unpins a pinned one.
    body.appendChild(flows ? tool('pinBlock', 'canvas.pinOnPhone', 'pin', act.pin) : tool('unpinBlock', 'canvas.unpinOnPhone', 'unpin', act.unpin));
    // The arrows move a flowing block in the phone's reading order, and ↺ takes away its own place in it.
    if (flows) {
      body.appendChild(tool('up', 'canvas.orderUp', 'earlier', () => act.step(-1)));
      body.appendChild(tool('down', 'canvas.orderDown', 'later', () => act.step(1)));
      if (block.frames.mobile) body.appendChild(tool('reset', 'canvas.mobileResetBlock', 'reset', act.reset));
    }
    // The design button opens the block's phone design where it has one (PHONE_DESIGNS, the calendar), else its design.
    if (designs) body.appendChild(designButton(block.type === 'calendar' || Boolean(PHONE_DESIGNS[block.type])));
    if (block.type === 'calendar') body.appendChild(exampleButton());
    body.appendChild(TOOL_FORMS.includes(form) ? settingsWord() : gear());
    body.appendChild(bin());
    body.appendChild(moreButton(act.menu));
  } else if (form === 'full') {
    body.appendChild(tool('toFront', 'canvas.zFront', 'front', () => act.layer(1)));
    body.appendChild(tool('toBack', 'canvas.zBack', 'back', () => act.layer(-1)));
    body.appendChild(phoneButton());
    if (picture) body.appendChild(pictureButton());
    if (block.type === 'calendar') body.appendChild(exampleButton());
    body.appendChild(tool('copy', 'canvas.duplicate', 'copy', act.copy));
    if (designs) body.appendChild(designButton(false));
    body.appendChild(gear());
    body.appendChild(bin());
    body.appendChild(moreButton(act.menu));
  } else {
    // The shorter bars: the acts the full bar holds besides these stand in the right-click menu under ⋮.
    const place = toolPlacer(body, look);
    // The bar of small panels starts with a word for the block's main act: its picture's editor, else its settings.
    if (picture) body.appendChild(form === 'short' ? pictureButton() : pictureWord());
    else if (form === 'panels') body.appendChild(settingsWord());
    if (block.type === 'calendar') place(exampleButton(), 'content');
    if (form === 'groups') {
      for (const { labelKey, only, icon, area, design } of barTools(block.type, { designs, block })) {
        place(design ? designButton(false) : group(only, ta(labelKey), ta(labelKey), icon), area);
      }
    } else if (designs) place(designButton(false), 'style');
    if (form === 'panels') {
      if (!DRAWS_NOTHING.has(block.type)) place(group('motion', '', ta('group.motion'), 'motion'), 'style');
      place(group('placement', '', ta('props.tabPlacement'), 'arrange'), 'placement');
    }
    if (barPhone()) body.appendChild(phoneButton());
    // The gear stands on the short bar, on the bar of small panels where no word opens the settings, and wherever «Settings gear on the bar» asks.
    if (form === 'short' || (form === 'panels' && picture) || barGear()) body.appendChild(gear());
    body.appendChild(bin());
    body.appendChild(moreButton(act.menu));
  }
  return { toolbar, grip };
}
