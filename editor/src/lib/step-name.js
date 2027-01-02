/**
 * What an undo step changed, found by comparing the drafts before and after it: the parts step-words.js puts into words.
 * Pure, node-tested.
 */
import { blockWords, sectionWords } from '$engine/anchor-model.js';
import { settingsPage, stepKind, stepPage } from './history-model.js';
import { readableFrom } from './redirects-model.js';

/**
 * @typedef {{ act: string, of?: string, name?: string, cut?: boolean, type?: string, n?: number, to?: string, part?: string, setting?: string, settingKey?: string, at?: { blocks?: string[], section?: string } }} StepName
 * `name` is what the step changed, `cut` a text's first words alone, `type` the kind of a block without words, `at` the blocks or the section on its page.
 */

/** How many of a text's first words name it. */
const WORDS = 6;

/** The parts of the site file a step names by the part and the setting. */
const SITE_PARTS = new Set(['nav', 'footer', 'theme', 'site', 'legal']);

/** The drafts each kind of step is found in; a kind left out is named without them. */
const DRAFTS = { collections: ['collectionsIndex', 'collections'], templates: ['templatesIndex', 'templates'], plugins: ['plugins'], redirects: ['redirects'], pages: ['site'], pageSettings: ['site'] };
const PAGE_DRAFTS = ['page', 'site'];
const NO_DRAFTS = new Set([...SITE_PARTS, 'discard', 'useSaved', 'otherTab', 'point']);

const kindOf = (step) => stepKind(step.key, { typed: step.typed }).labelKey.slice('history.step.'.length);

/** Which drafts a step's name is found in, by their names in the history's state. */
export function draftsFor(step) {
  const kind = kindOf(step);
  return NO_DRAFTS.has(kind) ? [] : DRAFTS[kind] ?? PAGE_DRAFTS;
}

/** Whether a step's name is found on the page it was made on. */
export const namedByPage = (step) => draftsFor(step).includes('page');

const differs = (a, b) => JSON.stringify(a) !== JSON.stringify(b);
const byId = (list) => new Map((list ?? []).map((item) => [item.id, item]));

/** Words as a name, the first of them alone where there are more. */
function shortened(words) {
  const all = words.split(' ').filter(Boolean);
  return all.length > WORDS ? { name: all.slice(0, WORDS).join(' '), cut: true } : { name: all.join(' ') };
}

/** A block by its name for links, its first words, an image's description, or its kind, and where it stands. */
const blockNamed = (block) => ({ ...blockWord(block), at: { blocks: [block.id] } });
function blockWord(block) {
  if (block.anchor) return { name: block.anchor };
  const words = blockWords(block, Infinity) || (block.type === 'image' && blockWords({ props: { text: block.props?.alt } }));
  return words ? shortened(words) : { type: block.type };
}

/** A section by its name for links or its first words, without either by where it stands alone. */
const sectionNamed = (section) => ({ ...sectionWord(section), at: { section: section.id } });
function sectionWord(section) {
  if (section.anchor) return { name: section.anchor };
  const words = sectionWords(section, Infinity);
  return words ? shortened(words) : {};
}

const entryNamed = (entry) => shortened(blockWords({ props: { text: entry.title } }) || entry.id);

/** One thing added, moved or deleted by its name, several by their number. */
const counted = (act, of, list, named) => (list.length === 1 ? { act, of, ...named(list[0]) } : { act: `${act}Many`, of, n: list.length });

/** What changed in a thing: its setting where one is known, else that it changed. */
const changed = (of, named, step) => (step.setting ? { act: 'setting', of, ...named, setting: step.setting } : { act: 'changed', of, ...named });

const blocksOf = (page) => new Map((page?.sections ?? []).flatMap((section) => (section.blocks ?? []).map((block) => [block.id, block])));
const withoutBlocks = ({ blocks, ...section }) => section;

/** The one of `ids` a step is about: what its key names, what it was pushed with, what was selected, or the only one there is. */
function meant(ids, step, selected) {
  return ids.find((id) => step.key.includes(id)) ?? ids.find((id) => step.about?.includes(id)) ?? ids.find((id) => id === selected) ?? (ids.length === 1 ? ids[0] : null);
}

/** The one thing moved from `was` to `is`, both the same ids: the one without which the order stands. */
function movedOne(was, is, step) {
  const rest = (ids, id) => ids.filter((other) => other !== id).join('\n');
  return meant(is.filter((id) => rest(was, id) === rest(is, id)), step) ?? null;
}

function sectionStep(kind, step, before, after) {
  const was = byId(before.sections);
  const is = byId(after.sections);
  if (kind === 'addSection' || kind === 'duplicateSection') {
    const added = [...is.values()].find((section) => !was.has(section.id));
    return added ? { act: kind === 'addSection' ? 'added' : 'duplicated', of: 'section', ...sectionNamed(added) } : null;
  }
  if (kind === 'deleteSection') {
    const gone = [...was.values()].find((section) => !is.has(section.id));
    return gone ? { act: 'deleted', of: 'section', ...sectionNamed(gone) } : null;
  }
  const id = movedOne([...was.keys()], [...is.keys()], step);
  return id ? { act: 'moved', of: 'section', ...sectionNamed(is.get(id)) } : null;
}

const PHONE_ORDER = /^(edit:)?(phone-order|phone-step|mobile-order)/;
const RESIZE = /^(resize-block|edit:size-)/;
const SPACE = /^(edit:)?section-space/;
/** Whether only a frame's size changed: a block that moves may take its box's height on the way. */
const sized = (a, b) => a && b && (a.w !== b.w || a.h !== b.h) && a.x === b.x && a.y === b.y && a.row === b.row && a.col === b.col;
const turned = (a, b) => (a.frames?.desktop?.rot ?? 0) !== (b.frames?.desktop?.rot ?? 0);

/** A change in the blocks or the sections of a page. */
function pageStep(kind, step, before, after, pages) {
  const was = blocksOf(before);
  const is = blocksOf(after);
  const added = [...is.keys()].filter((id) => !was.has(id));
  const gone = [...was.keys()].filter((id) => !is.has(id));
  const other = [...is.keys()].filter((id) => was.has(id) && differs(was.get(id), is.get(id)));
  const block = (id) => blockNamed(is.get(id) ?? was.get(id));
  const blocks = (act, ids) => ({ ...counted(act, 'block', ids, block), at: { blocks: ids } });
  if (kind === 'addBlock' && added.length) return blocks('added', added);
  if (kind === 'deleteBlock' && gone.length) return blocks('deleted', gone);
  if (kind === 'phone' && PHONE_ORDER.test(step.key)) {
    const title = pages.find((page) => page.id === step.pageId)?.title;
    return title ? { act: 'phoneOrder', of: 'page', name: title } : null;
  }
  // A section's space moves its blocks, its height, or both.
  if (SPACE.test(step.key)) {
    const was = byId(before.sections);
    const spaced = (after.sections ?? []).find((section) => was.has(section.id) && differs(was.get(section.id), section));
    return spaced ? { act: 'setting', of: 'section', ...sectionNamed(spaced), settingKey: 'group.space' } : null;
  }
  // What several blocks are given together is told by their number.
  if (step.key.startsWith('sticky-group:') && other.length > 1) return { ...blocks('setting', other), settingKey: 'set.pin' };
  // A block put in another layer can move the others', so those the step is about are counted where it says which.
  const acted = other.filter((id) => step.about?.includes(id));
  const laid = acted.length ? acted : other;
  if (step.key.startsWith('phone-layout') && laid.length > 1) return blocks('phone', laid);
  const selected = meant(other, step, step.view?.caret?.blockId ?? step.view?.blockId);
  // The arrow keys and the fields of the place move a block under the block's own key.
  const placed = (id) => id && !step.setting && !differs({ ...was.get(id), frames: null }, { ...is.get(id), frames: null }) && !turned(was.get(id), is.get(id));
  if (kind === 'moveBlock' || (kind === 'block' && placed(selected))) {
    const about = other.filter((id) => step.about?.includes(id));
    const moved = kind === 'block' || (selected && step.key.includes(selected)) ? [selected] : about.length ? about : other;
    if (moved.length === 1 && turned(was.get(moved[0]), is.get(moved[0]))) return { act: 'changed', of: 'block', ...block(moved[0]) };
    if (moved.length !== 1) return moved.length ? blocks('moved', moved) : null;
    // A gallery's picture moved among the others leaves the block where it stood.
    if (!differs(was.get(moved[0]).frames, is.get(moved[0]).frames)) return { act: 'changed', of: 'block', ...block(moved[0]) };
    const [a, b] = [was.get(moved[0]).frames ?? {}, is.get(moved[0]).frames ?? {}];
    if (RESIZE.test(step.key) || sized(a.desktop, b.desktop) || sized(a.mobile, b.mobile)) return { act: 'setting', of: 'block', ...block(moved[0]), settingKey: 'lbl.size' };
    return { act: 'moved', of: 'block', ...block(moved[0]) };
  }
  const sections = byId(before.sections);
  const ownChange = (after.sections ?? []).filter((section) => sections.has(section.id) && differs(withoutBlocks(sections.get(section.id)), withoutBlocks(section)));
  const sectionId = meant(ownChange.map((section) => section.id), step, step.view?.sectionId);
  const section = () => {
    const named = sectionNamed(ownChange.find((s) => s.id === sectionId));
    if (!step.setting && step.key === 'section-size') return { act: 'setting', of: 'section', ...named, settingKey: 'lbl.height' };
    return changed('section', named, step);
  };
  if (kind === 'section' && sectionId) return section();
  if (selected) {
    if (kind === 'typed') return { act: 'typed', of: 'block', ...block(selected) };
    if (kind === 'picture') return { act: 'picture', of: 'block', ...block(selected) };
    if (kind === 'phone') return { act: step.setting ? 'phoneSetting' : 'phone', of: 'block', ...block(selected), ...(step.setting ? { setting: step.setting } : {}) };
    if (kind === 'addBlock' || kind === 'deleteBlock') return { act: 'changed', of: 'block', ...block(selected) };
    return changed('block', block(selected), step);
  }
  if (kind === 'phone') return step.setting ? { act: 'part', part: 'phone', setting: step.setting } : null;
  return sectionId ? section() : null;
}

/** A change in the list of pages, or in one page's settings. */
function pagesStep(kind, step, before, after) {
  const was = byId(before);
  const is = byId(after);
  const title = (page) => ({ name: page.title || page.id });
  if (kind === 'pageSettings') {
    const id = settingsPage(step.key) ?? step.pageId;
    return is.has(id) ? changed('page', title(is.get(id)), step) : null;
  }
  const added = [...is.values()].find((page) => !was.has(page.id));
  if (added) return { act: 'added', of: 'page', ...title(added) };
  const gone = [...was.values()].find((page) => !is.has(page.id));
  if (gone) return { act: 'deleted', of: 'page', ...title(gone) };
  const other = [...is.values()].filter((page) => differs(was.get(page.id), page));
  if (!other.length) {
    const id = movedOne([...was.keys()], [...is.keys()], step);
    return id && differs([...was.keys()], [...is.keys()]) ? { act: 'moved', of: 'page', ...title(is.get(id)) } : null;
  }
  if (other.length > 1) return null;
  if (was.get(other[0].id).title !== other[0].title) return { act: 'renamed', of: 'page', ...title(other[0]) };
  return changed('page', title(other[0]), step);
}

/** A change in the collections: a collection, its entries, or one entry's field. */
function collectionStep(step, before, after) {
  const [was, is] = [before.collections ?? {}, after.collections ?? {}];
  const named = (collection) => ({ name: collection.name || collection.id });
  const entries = (collection) => byId(collection?.entries);
  const touched = Object.keys(is).filter((id) => differs(was[id], is[id]));
  const added = touched.flatMap((id) => [...entries(is[id]).values()].filter((entry) => !entries(was[id]).has(entry.id)).map((entry) => ({ entry, id })));
  const gone = touched.flatMap((id) => [...entries(was[id]).values()].filter((entry) => !entries(is[id]).has(entry.id)));
  // Entries taken out of one collection and put into another are moved, into a new one too.
  if (added.length && gone.length === added.length && touched.length > 1) {
    const to = named(is[added[0].id]).name;
    return added.length === 1 ? { act: 'movedTo', of: 'entry', ...entryNamed(added[0].entry), to } : { act: 'movedMany', of: 'entry', n: added.length, to };
  }
  const made = touched.find((id) => !was[id]);
  if (made) return { act: 'added', of: 'collection', ...named(is[made]) };
  const lost = Object.keys(was).find((id) => !is[id]);
  if (lost) return { act: 'deleted', of: 'collection', ...named(was[lost]) };
  if (touched.length !== 1) return added.length ? counted('added', 'entry', added.map((one) => one.entry), entryNamed) : null;
  const collection = is[touched[0]];
  if (added.length && !gone.length) return counted('added', 'entry', added.map((one) => one.entry), entryNamed);
  if (gone.length && !added.length) return counted('deleted', 'entry', gone, entryNamed);
  const old = entries(was[touched[0]]);
  const other = (collection.entries ?? []).filter((entry) => old.has(entry.id) && differs(old.get(entry.id), entry));
  if (!added.length && other.length === 1) return changed('entry', entryNamed(other[0]), step);
  const order = (data) => (data.entries ?? []).map((entry) => entry.id);
  if (!other.length && differs(order(was[touched[0]]), order(collection))) {
    const id = movedOne(order(was[touched[0]]), order(collection), step);
    return id ? { act: 'moved', of: 'entry', ...entryNamed(entries(collection).get(id)) } : { act: 'changed', of: 'collection', ...named(collection) };
  }
  return other.length || added.length ? { act: 'changed', of: 'collection', ...named(collection) } : changed('collection', named(collection), step);
}

/** A plugin that came to the site or was removed from it; one switched on or off is told by its kind. */
function pluginStep(was, is) {
  const known = (plugins) => [...(plugins.enabled ?? []), ...(plugins.disabled ?? [])];
  const came = (is.enabled ?? []).filter((id) => !known(was).includes(id));
  const went = (is.remove ?? []).filter((id) => !was.remove?.includes(id));
  if (came.length + went.length !== 1) return null;
  return { act: came.length ? 'added' : 'deleted', of: 'plugin', name: came[0] ?? went[0] };
}

/** One template or redirect that came or went, by its name. */
function listStep(of, was, is, nameIn) {
  const came = [...is.keys()].filter((id) => !was.has(id));
  const went = [...was.keys()].filter((id) => !is.has(id));
  if (came.length + went.length !== 1) return null;
  const from = came.length ? is : was;
  return { act: came.length ? 'added' : 'deleted', of, name: nameIn(from.get(came[0] ?? went[0])) };
}

/**
 * What a step changed, as parts; null where that is not found, and the step is told by its kind (stepKind).
 * @param {{ key: string, typed?: boolean, view?: object, pageId?: string|null, setting?: string|null, about?: string[], name?: StepName|null }} step `setting` is the name of the setting pressed, `about` the ids the change was made to, `name` the one it has
 * @param {object} before The drafts before the step, those draftsFor names
 * @param {object} after The same drafts after it
 * @returns {StepName|null}
 */
export function stepName(step, before, after) {
  const kind = kindOf(step);
  if (kind === 'point') return step.name ?? null;
  if (['discard', 'useSaved', 'otherTab'].includes(kind)) return null;
  if (SITE_PARTS.has(kind)) return step.setting ? { act: 'part', part: kind, setting: step.setting } : null;
  if (draftsFor(step).some((draft) => !before?.[draft] || !after?.[draft])) return null;
  if (kind === 'pages' || kind === 'pageSettings') return pagesStep(kind, step, before.site.pages, after.site.pages);
  if (kind === 'collections') return collectionStep(step, before, after);
  if (kind === 'templates') return listStep('template', new Map(Object.entries(before.templates)), new Map(Object.entries(after.templates)), (data) => data.mal?.name);
  if (kind === 'plugins') return pluginStep(before.plugins, after.plugins);
  if (kind === 'redirects') {
    const rules = (redirects) => new Map((redirects.rules ?? []).map((rule) => [rule.from, rule]));
    return listStep('redirect', rules(before.redirects), rules(after.redirects), (rule) => readableFrom(rule.from));
  }
  if (kind.endsWith('Section')) return sectionStep(kind, step, before.page, after.page);
  return pageStep(kind, step, before.page, after.page, after.site.pages ?? []);
}

/**
 * Where a step's change stands: its page, and the blocks or the section on it; null for a change that is on no page, or whose place is not known.
 * @param {{ name?: StepName|null, pageId?: string|null, view?: object }} step
 * @returns {{ pageId: string, blocks: string[], section: string|null }|null}
 */
export function stepPlace(step) {
  const at = step?.name?.at;
  const pageId = at && stepPage(step);
  return pageId ? { pageId, blocks: at.blocks ?? [], section: at.section ?? null } : null;
}
