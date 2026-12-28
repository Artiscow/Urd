/** The grip between two sections: a pill that grows a section, and a tab above and below that shrinks the one it stands in. */
import { ta } from './i18n.js';
import { adminIcon } from './admin-icons.js';

/**
 * @param {{above?: boolean, below?: boolean, phone?: boolean}} seam Which sections it stands between; in the phone view its parts set the room there
 * @param {(btn: HTMLButtonElement, part: 'shrinkAbove'|'grow'|'shrinkBelow', grip: HTMLElement) => void} wire Gives a part its drag and its keys
 */
export function drawSeamGrip({ above = false, below = false, phone = false }, wire) {
  const names = phone ? 'canvas.phoneSeam' : 'canvas.seam';
  const grip = document.createElement('div');
  grip.className = 'urd-seam-grip';
  const part = (kind, className, icon, name = kind) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = className;
    btn.dataset.seam = kind;
    btn.dataset.tip = ta(`${names}.${name}`);
    btn.setAttribute('aria-label', btn.dataset.tip);
    btn.innerHTML = adminIcon(icon);
    wire(btn, kind, grip);
    grip.append(btn);
  };
  if (above) part('shrinkAbove', 'urd-seam-tab urd-seam-up', 'chevronUp');
  part('grow', 'urd-seam-pill', 'grip', above && below ? 'grow' : above ? 'growAbove' : 'growBelow');
  if (below) part('shrinkBelow', 'urd-seam-tab urd-seam-down', 'chevronDown');
  const readout = document.createElement('span');
  readout.className = 'urd-seam-readout';
  readout.hidden = true;
  grip.append(readout);
  return grip;
}
