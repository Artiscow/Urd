/** The bar over several selected blocks: the desktop's, which aligns, spaces, saves, pins, drags and deletes them, and the phone's, which groups them. */
import { ta } from './i18n.js';
import { adminIcon } from './admin-icons.js';
import { barButton } from './canvas-bar.js';

/** The bar's own surface; its presses never reach the document's selection listener. */
function surface(className) {
  const bar = document.createElement('div');
  bar.className = className;
  bar.addEventListener('pointerdown', (event) => event.stopPropagation());
  const count = document.createElement('span');
  count.className = 'urd-multi-count';
  /** Writes how many are selected, only as it changes, so the editor's copy of the bar hears of nothing else. */
  const write = (n) => {
    const text = ta('canvas.selectedCount', { n });
    if (count.textContent !== text) count.textContent = text;
  };
  return { bar, count, write };
}

const tool = (icon, label, run, more) => barButton({ icon: adminIcon(icon), label: ta(label), run, ...more });

/**
 * Draws the desktop's bar for a set.
 * @param {object} act What a press does, as updateMultiToolbar gives it
 * @returns {{bar: HTMLElement, show(n: number): void}} `show` writes the count, and spaces the blocks out from three
 */
export function drawSetBar(act) {
  const { bar, count, write } = surface('urd-multi-toolbar');
  const spacing = [
    tool('distributeAcross', 'canvas.distributeH', () => act.distribute('x')),
    tool('distributeDown', 'canvas.distributeV', () => act.distribute('y')),
  ];
  const grip = tool('gripAcross', 'canvas.dragSelected', null, { className: 'urd-multi-drag' });
  grip.addEventListener('pointerdown', act.drag);
  bar.append(
    count,
    tool('alignLeft', 'canvas.alignLeft', () => act.align('left')),
    tool('alignCentre', 'canvas.alignCenterH', () => act.align('center')),
    tool('alignRight', 'canvas.alignRight', () => act.align('right')),
    tool('alignTop', 'canvas.alignTop', () => act.align('top')),
    tool('alignMiddle', 'canvas.alignMiddleV', () => act.align('middle')),
    tool('alignBottom', 'canvas.alignBottom', () => act.align('bottom')),
    ...spacing,
    tool('bookmark', 'canvas.saveGroup', act.save, { className: 'urd-multi-save' }),
    tool('pinBlock', 'canvas.stickyGroup', act.pin),
    grip,
    tool('bin', 'canvas.deleteSelected', act.remove, { className: 'urd-multi-delete' }),
  );
  return {
    bar,
    show(n) {
      write(n);
      for (const btn of spacing) btn.style.display = n >= 3 ? '' : 'none';
    },
  };
}

/**
 * Draws the phone view's bar for a set: «Group» and «Ungroup», the cell alignment and the pinned blocks' layer order.
 * @param {object} act What a press does, as updatePhoneSetBar gives it
 * @returns {{bar: HTMLElement, body: HTMLElement, show(n: number, can: Record<string, boolean>): void}} `show` greys a button with nothing to do
 */
export function drawPhoneSetBar(act) {
  const { bar, count, write } = surface('urd-multi-toolbar urd-phone-set');
  bar.setAttribute('role', 'toolbar');
  bar.setAttribute('aria-label', ta('canvas.setTools'));
  const body = document.createElement('div');
  body.className = 'urd-phone-set-body';
  const tools = {
    group: tool('group', 'canvas.phoneSet.group', act.group),
    ungroup: tool('ungroup', 'canvas.phoneSet.ungroup', act.ungroup),
    left: tool('rowLeft', 'canvas.phoneSet.left', () => act.align('left')),
    middle: tool('rowMiddle', 'canvas.phoneSet.middle', () => act.align('middle')),
    right: tool('rowRight', 'canvas.phoneSet.right', () => act.align('right')),
    front: tool('toFront', 'canvas.ctx.toFront', () => act.layer(1)),
    back: tool('toBack', 'canvas.ctx.toBack', () => act.layer(-1)),
  };
  body.append(count, ...Object.values(tools));
  bar.appendChild(body);
  return {
    bar,
    body,
    show(n, can) {
      write(n);
      for (const [name, btn] of Object.entries(tools)) {
        if (btn.disabled === can[name]) btn.disabled = !can[name];
      }
    },
  };
}
