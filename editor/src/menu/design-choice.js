/** What the designs opened with «See all», or from a row of the settings, choose: their name, their source, the one in use, and what a pick does. */
import { ta } from '$engine/i18n.js';
import { calCardDesign, calDesign, calPhoneView } from '$engine/calendar-designs.js';
import { lookForm } from '../lib/look-choice.js';
import { SAME_DESIGN, blockDesigns, blockPreview, calendarDesignSource, footerPresetSource, phoneDesignOf, phoneSource } from '../lib/design-sources.js';
import { settingsName } from './settings-head.js';

/** Whether the selected block's phone design is its own, whatever it is. */
export const ownPhoneDesign = (block) => (block.type === 'calendar' && block.props.phoneView != null) || block.props.phoneDesign != null;

/** The phone designs of a block, «Same» first, with the one in use and how one is set; null for a block with none. */
export function phoneChoice(ed, block) {
  if (block.type === 'calendar') {
    const design = calDesign(block.props.design);
    return {
      source: phoneSource(calendarDesignSource({ mode: 'phone', design: design.id, props: block.props }), ta(design.labelKey)),
      current: ownPhoneDesign(block) ? calPhoneView(block.props) : SAME_DESIGN,
      pick: (id) => ed.setCalendarPhoneView(id === SAME_DESIGN ? null : id),
    };
  }
  const designs = blockDesigns(block.type, ed.pluginBlocks);
  if (!designs?.phone) return null;
  return {
    source: phoneSource({ ...designs, picture: designs.phonePicture }, designs.name(designs.read(block.props))),
    current: phoneDesignOf(designs, block.props),
    pick: (id) => ed.setBlockProp('phoneDesign', id === SAME_DESIGN ? undefined : id),
  };
}

/** The selected block's designs, with the one in use and how one is set; null for a block with none. */
function ownChoice(ed, block) {
  if (block.type === 'calendar') {
    const current = calDesign(block.props.design).id;
    return { source: calendarDesignSource({ design: current, props: block.props }), current, pick: ed.setCalendarDesign };
  }
  const designs = blockDesigns(block.type, ed.pluginBlocks);
  if (!designs) return null;
  const section = ed.store?.data.sections.find((s) => s.id === block.sectionId);
  const stored = section?.blocks.find((b) => b.id === block.blockId);
  const preview = stored && blockPreview({ block: stored, site: ed.siteDraft, designs, sectionWidth: section.size?.maxWidth });
  return { source: { ...designs, preview }, current: designs.read(block.props), pick: (id) => ed.setBlockProp(designs.prop, id) };
}

/** Applies a footer preset with the footer in view on the page. */
export function pickFooterPreset(ed, id) {
  ed.applyFooterPreset(id);
  ed.showFooter();
}

/** Every one of a choice's designs, by name: in a sheet the way back says whose they are. */
const allOf = (ed, name) => (ed.touchLayout ? ta('lookChoice.title') : ta('lookChoice.titleOf', { name }));

/**
 * What the open designs (`ed.designPicker`) choose, or null where none stand open or the block they are of is gone.
 * @returns {{ of: string, name: string, source: object, current: string|null, pick: (id: string) => void, many: boolean }|null} `many`: more than a panel of groups holds
 */
export function designChoice(ed) {
  const at = ed.designPicker;
  if (!at) return null;
  const done = (name, choice) => choice && { of: at.of, name, ...choice, many: lookForm(choice.source.families().reduce((n, f) => n + f.designs.length, 0)) === 'gallery' };
  if (at.of === 'footer') return done(`${ta('panel.footer')} · ${ta('group.footerPresets')}`, { source: footerPresetSource(), current: null, pick: (id) => pickFooterPreset(ed, id) });
  if (at.of === 'add') return done(allOf(ed, ta('blocks.calendar')), { source: calendarDesignSource({ mode: 'add' }), current: null, pick: (id) => ed.addCalendarDesign(id, at.place) });
  const block = ed.selectedBlock;
  if (!block || block.blockId !== at.blockId) return null;
  if (at.of === 'card') {
    return block.type === 'calendar' ? done(ta('calendar.card'), { source: calendarDesignSource({ mode: 'card' }), current: calCardDesign(block.props), pick: ed.setCalendarCard }) : null;
  }
  if (at.of === 'phone') {
    const choice = phoneChoice(ed, block);
    return done(block.type === 'calendar' ? allOf(ed, ta('lbl.phoneDesign')) : ta('lbl.phoneDesign'), choice);
  }
  return done(allOf(ed, settingsName(block, ed)), ownChoice(ed, block));
}
