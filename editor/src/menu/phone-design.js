/** The name of the design a block has for phones of its own, as the «Phone» row and the phone's settings say it. */
import { ta } from '$engine/i18n.js';
import { calPhoneView, calPhoneDesignDef } from '$engine/calendar-designs.js';
import { blockDesigns, phoneDesignOf, SAME_DESIGN } from '../lib/design-sources.js';

/**
 * The name of the block's own phone design, or '' where the phone keeps the desktop's.
 * @param {{ type: string, props: object }} block
 * @param {object[]} [plugins] The plugins' blocks
 * @returns {string}
 */
export function phoneDesignIn(block, plugins = []) {
  const props = block.props ?? {};
  if (block.type === 'calendar') return props.phoneView != null || props.phoneDesign != null ? ta(calPhoneDesignDef(calPhoneView(props), props).labelKey) : '';
  const designs = props.phoneDesign != null ? blockDesigns(block.type, plugins) : null;
  const id = designs ? phoneDesignOf(designs, props) : SAME_DESIGN;
  return id === SAME_DESIGN ? '' : designs.name(id);
}
