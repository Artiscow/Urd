/** The setting pressed last in the admin, by the name its row shows, so an undo step can say which setting it changed. */

/** What a press or a key in the admin arrives as; a drag is its press's, wherever the pointer goes. */
const PRESSES = ['pointerdown', 'click', 'keydown', 'input', 'change', 'drop', 'paste'];

let pressed = null;
let inCanvas = 0;

/** A row's name as it is read, without the quiet words after it. */
function nameIn(el) {
  const label = el?.querySelector('.row-label');
  if (!label) return null;
  const words = [...label.childNodes].filter((node) => !node.classList?.contains('where')).map((node) => node.textContent).join('');
  return words.replace(/\s+/g, ' ').trim() || null;
}

/**
 * The name of the setting a control belongs to: in a pop-up the row that opened it, else the nearest row, else its setting's first row.
 * @param {Element|null} el
 * @returns {string|null}
 */
export function settingOf(el) {
  // A line of a list is an entry, no setting.
  if (el?.closest?.('.open-list')) return null;
  const pop = el?.closest?.('[popover]');
  const opener = pop?.id ? pop.ownerDocument.querySelector(`[popovertarget="${CSS.escape(pop.id)}"]`) : null;
  return (opener && settingOf(opener)) ?? nameIn(el?.closest?.('.row')) ?? nameIn(el?.closest?.('.setting'));
}

/** Follows the presses in the admin's window. */
export function watchPresses(win) {
  const follow = (event) => {
    pressed = settingOf(event.target?.nodeType === 1 ? event.target : null);
  };
  for (const type of PRESSES) win.addEventListener(type, follow, { capture: true, passive: true });
}

/** Runs what the canvas asked for: a change made there is no setting's, whatever was pressed in the admin before it. */
export function fromCanvas(run) {
  inCanvas += 1;
  try {
    return run();
  } finally {
    inCanvas -= 1;
  }
}

/** The name of the setting pressed last, or null for a change made on the canvas or outside a setting. */
export const pressedSetting = () => (inCanvas ? null : pressed);
