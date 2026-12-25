/**
 * What a visitor has typed in a form, and how far its sending has come, carried over when its block is drawn again; in the open page alone.
 * Notes: docs/engine-notes/typed.md (Urd repository).
 */

/** The form each block last drew, by the block's id, with its fields by name and what it last said of its sending. */
const standing = new Map();

/** What a field holds: a box's tick, the option chosen in a group of them, or the text. */
export function valueOf(control) {
  if (control.type === 'checkbox') return control.checked;
  if (control.type === 'fieldset') return control.querySelector('input:checked')?.value ?? '';
  return control.value;
}

/** Gives a field what the form before it held; a value the field has no place for leaves it empty. */
function fill(control, value) {
  if (control.type === 'checkbox') {
    control.checked = value === true;
  } else if (control.type === 'fieldset') {
    for (const option of control.querySelectorAll('input')) option.checked = option.value === value;
  } else if (typeof value === 'string') {
    control.value = value;
    if (control.options && control.selectedIndex < 0) control.value = '';
  }
}

/**
 * Fills a form with what its block's form before it held, and stands in for it from then on.
 * @param {string|undefined} key The block's id; without one nothing is carried
 * @param {HTMLFormElement} form
 * @param {Record<string, HTMLElement>} controls The fields by name: an input, a select, a textarea or a fieldset of options
 * @param {(state: object, again?: boolean) => void} show Draws how the sending goes; `again` where the form before it drew it first
 * @returns {(state: object) => void} Says how the sending goes, on the form that stands when it is called
 */
export function carryTyped(key, form, controls, show) {
  if (!key) return show;
  const before = standing.get(key);
  for (const [name, control] of Object.entries(controls)) {
    if (before && Object.hasOwn(before.controls, name)) fill(control, valueOf(before.controls[name]));
  }
  standing.set(key, { form, controls, show, state: before?.state });
  if (before?.state) show(before.state, true);
  return (state) => {
    const now = standing.get(key);
    now.state = state;
    now.show(state);
  };
}

/** Empties a form that is sent, and the one drawn in its place while it was on its way. */
export function emptyTyped(key, form) {
  form.reset();
  standing.get(key)?.form.reset();
}
