/** The bar at a section's top right: its tools by the view and by the bar's form (Urd settings «Toolbar», ADR-0030), each press passed on as an act. */
import { ta } from './i18n.js';
import { adminIcon } from './admin-icons.js';
import { BAR_ICONS, SECTION_TOOLS } from './bar-tools.js';
import { isAnchorName } from './nav-model.js';
import { applicableLayouts } from './section-layouts.js';
import { attachHint } from './hint.js';
import { armedButton, barButton, barForm, barGear, barSize, opensMenu } from './canvas-bar.js';
import { moreButton } from './canvas-menu.js';

/** A tool with a drawing, and its tooltip from the canvas's words. */
const tool = (icon, label, run, more) => barButton({ icon: adminIcon(icon), label: ta(label), run, ...more });

/** The gear: the section's settings in the floating menu, beside the section; with small panels it is their word. */
const gear = (act, asWord = false) => opensMenu(barButton({
  ...(asWord ? { words: ta('canvas.ctx.settings'), className: 'urd-edit-lead' } : { icon: adminIcon('gear') }),
  label: ta('canvas.ctx.sectionSettings'),
  run: act.settings,
  own: true,
}));

/**
 * Draws a section's bar.
 * @param {object} section
 * @param {{phone: boolean, item?: string}} of `item`: what a preset that grows calls its next item, such as «Card»
 * @param {object} act What a press does, as addSectionToolbar gives it
 */
export function drawSectionBar(section, { phone, item = '' }, act) {
  const form = barForm();
  const bar = document.createElement('div');
  bar.className = `urd-section-toolbar urd-bar-size-${barSize()}`;

  // The section's name for links, so the owner sees which spot a link lands on.
  if (isAnchorName(section.anchor)) {
    const tag = document.createElement('span');
    tag.className = 'urd-anchor-tag';
    tag.textContent = `#${section.anchor}`;
    tag.dataset.tip = ta('tip.anchorTag');
    bar.appendChild(tag);
  }

  /** The chip for the blocks this view does not draw: hidden on phones in the phone view, phone-only on the desktop; a press lists them. */
  const hiddenChip = () => {
    const flag = phone ? 'hideMobile' : 'hideDesktop';
    const n = section.blocks.filter((b) => b[flag]).length;
    if (!n) return;
    bar.appendChild(barButton({ words: ta(phone ? 'canvas.hiddenCount' : 'canvas.phoneOnlyCount', { n }), tip: ta(phone ? 'canvas.hiddenList' : 'canvas.phoneOnlyList'), run: () => act.hidden(flag), className: 'urd-hidden-chip' }));
  };

  if (phone) {
    // Reset is shown only when the section actually has mobile overrides.
    if (section.blocks.some((b) => b.frames?.mobile)) bar.appendChild(tool('reset', 'canvas.mobileReset', act.reset));
    bar.appendChild(tool('phoneLayout', 'canvas.phoneLayout', act.phoneLayout, { className: 'urd-layout-btn' }));
    hiddenChip();
  } else {
    hiddenChip();
    if (item) bar.appendChild(barButton({ words: `+ ${item}`, tip: ta('canvas.addItemTitle', { label: item }), run: (event) => act.addItem(event.currentTarget) }));
    if (form === 'full') {
      bar.appendChild(tool('up', 'canvas.sectionUp', () => act.move(-1)));
      bar.appendChild(tool('down', 'canvas.sectionDown', () => act.move(1)));
      bar.appendChild(tool('copy', 'canvas.duplicateSection', act.copy));
      bar.appendChild(tool('fitHeight', 'canvas.fitHeight', act.fit));
    }
    // "Change layout" stands only when the section has something to change: at least two movable blocks.
    if (applicableLayouts(section.blocks).length) bar.appendChild(tool('layout', 'canvas.changeLayout', act.layout, { className: 'urd-layout-btn' }));
    if (form === 'panels') bar.appendChild(opensMenu(barButton({ icon: BAR_ICONS.motion, label: ta('group.motion'), run: () => act.tool('motion', '', 'motion'), own: true })));
    // Every group a tool: each group of the section's menu, which the right-click menu under ⋮ follows with the rest.
    if (form === 'groups') {
      for (const { labelKey, only, icon } of SECTION_TOOLS) {
        const label = ta(labelKey);
        bar.appendChild(opensMenu(barButton({ icon: BAR_ICONS[icon] ?? BAR_ICONS.pencil, label, run: () => act.tool(only, label, icon), cap: label, own: true })));
      }
    }
    if (form === 'full') bar.appendChild(tool('bookmark', 'canvas.saveTemplate', act.save, { className: 'urd-save-template' }));
  }
  // With every group a tool, the gear stands in the phone view or where «Settings gear on the bar» asks for it.
  if (form !== 'groups' || phone || barGear()) bar.appendChild(gear(act, form === 'panels'));
  if (!phone && form === 'full') bar.appendChild(armedButton({ icon: adminIcon('bin'), label: ta('canvas.deleteSection'), run: act.remove, className: 'urd-sec-delete' }));
  else bar.appendChild(moreButton(act.menu));

  // New block and New section at the bar's right end; the phone view adds blocks for the phone only and draws no section adder.
  const adds = document.createElement('span');
  adds.className = 'urd-sec-adds';
  adds.append(tool('addBlock', phone ? 'canvas.addBlockPhone' : 'canvas.addBlock', (event) => act.addBlock(event.currentTarget), { className: 'urd-sec-add-block' }));
  if (!phone) adds.append(tool('addSection', 'canvas.addSection', act.addSection, { className: 'urd-sec-add-section' }));
  bar.appendChild(adds);
  return bar;
}

/**
 * Draws the bar of a section showing its phone layout on the desktop (urd-handoff): what it shows, how to edit it on the phone, its settings and menu.
 * @param {string} width The window's width in px at which it goes over to the phone layout, for its help
 * @param {object} act What a press does, as addHandoffBar gives it
 */
export function drawHandoffBar(width, act) {
  const bar = document.createElement('div');
  bar.className = `urd-section-toolbar urd-handoff-bar urd-bar-size-${barSize()}`;
  const mark = document.createElement('span');
  mark.className = 'urd-handoff-mark';
  mark.innerHTML = adminIcon('phone');
  mark.append(ta('canvas.handoff'));
  bar.appendChild(mark);
  attachHint(bar, { title: ta('canvas.handoff'), lines: [ta('canvas.handoffWhy', { n: width }), ta('canvas.handoffEdit')] });
  bar.appendChild(barButton({ words: ta('canvas.editOnPhone'), run: act.editOnPhone, className: 'urd-handoff-edit' }));
  bar.appendChild(gear(act));
  bar.appendChild(moreButton(act.menu));
  return bar;
}
