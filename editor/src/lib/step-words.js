/** A step in words, as the list of the latest changes, undo and redo name it. */
import { ta, adminLang } from '$engine/i18n.js';
import { ICONS } from './icons.js';
import { stepKind } from './history-model.js';

/** A word of Urd's own by its key, or null where the dictionary has none. */
const wordOf = (key) => (ta(key) === key ? null : ta(key));

/** A setting's name inside a sentence: in lower case, but for a short form such as URL. */
const inside = (setting) => (/^\p{Lu}(?!\p{Lu})/u.test(setting) ? setting[0].toLocaleLowerCase(adminLang()) + setting.slice(1) : setting);

/** Whether a setting's own name says it is the phone's, as «Width on phones». */
const saysPhone = (setting) => setting.toLocaleLowerCase(adminLang()).includes(ta('panel.phone').toLocaleLowerCase(adminLang()));

/** What a step changed in the admin's language (stepName in step-name.js); null for a step without a name. */
function nameWords(name) {
  if (!name) return null;
  const setting = name.settingKey ? ta(name.settingKey) : name.setting ?? '';
  const act = name.of === 'block' && /etting$/.test(name.act) && saysPhone(setting) ? 'phoneOwn' : name.act;
  const key = `history.name.${[name.of !== 'block' && name.of, act].filter(Boolean).join('.')}`;
  const words = (params) => ta(key, params);
  if (act === 'part' && name.part === 'phone' && saysPhone(setting)) return setting;
  if (act === 'part') return words({ part: ta(`panel.${name.part}`), setting });
  const kind = name.type ? wordOf(`blocks.${name.type}`) ?? name.type : '';
  const said = name.cut ? ta('history.name.cut', { words: name.name }) : name.name || kind;
  // A section without words is told by the setting, and a picture without words by its kind of change.
  if (name.of === 'section' && !said && setting) return ta('history.name.part', { part: ta('lbl.section'), setting });
  if ((!said && !name.n) || (name.act === 'picture' && name.type)) return null;
  // The setting stands in lower case where it does not begin the words.
  const first = !name.setting && !name.settingKey ? true : words({ setting: '\u0000', name: '' }).startsWith('\u0000');
  return words({ setting: first ? setting : inside(setting), name: said, n: String(name.n ?? ''), to: name.to ?? '' });
}

/**
 * What a step changed, or its kind of change where that is not known, with its drawing, and the page it was made on where the words leave it out.
 * @param {{key: string, typed?: boolean, pageId?: string, name?: import('./step-name.js').StepName}} step
 * @param {Array<{id: string, title?: string}>} [pages]
 */
export function stepWords(step, pages = []) {
  const kind = stepKind(step.key, { typed: step.typed });
  const page = kind.onPage && step.name?.of !== 'page' ? pages.find((p) => p.id === step.pageId)?.title : null;
  return { text: nameWords(step.name) ?? ta(kind.labelKey), page, icon: (step.name?.act?.startsWith('moved') && step.name.of === 'block' ? ICONS.fit : ICONS[kind.icon]) ?? ICONS.pencil };
}

/** The names of undo and redo, each with the step it takes. */
export const undoWords = (steps) => (steps.undo.length ? ta('tip.undoStep', { step: stepWords(steps.undo[0]).text }) : ta('tip.undoNone'));
export const redoWords = (steps) => (steps.redo.length ? ta('tip.redoStep', { step: stepWords(steps.redo[0]).text }) : ta('tip.redoNone'));

/**
 * What an undo or a redo did, as the line at the foot of the page says it: the one step it took by its name, several by their number.
 * @param {'back'|'forward'} way
 * @param {Array<object>} steps The steps it took
 */
export function passedWords(way, steps) {
  const key = way === 'back' ? 'status.undone' : 'status.redone';
  return steps.length === 1 ? ta(key, { step: stepWords(steps[0]).text }) : ta(`${key}Many`, { n: String(steps.length) });
}
