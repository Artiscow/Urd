/**
 * What a look can be chosen among: a source gives its designs in groups, with names, pictures and words, and the `preview` a gallery draws them on.
 */
import { ta, adminLang } from '$engine/i18n.js';
import { calDesign, calDesignFamilies, calPhoneDesignDef, calPhoneFamilies, calCardDesignDef, calCardFamilies } from '$engine/calendar-designs.js';
import { calendarThumb } from '$engine/calendar-thumb.js';
import { FOOTER_PRESETS } from '$engine/footer-presets.js';
import { TOTOP_DESIGNS } from '$engine/totop.js';
import { matchAny } from '$engine/search-langs.js';
import { BLOCK_DESIGNS, blockDesignOf, blockDesignFamilies, designLabelKey, designAboutKey, designPicture, designPhonePicture, blockDesignSample, blockDesignEmpty, designPreviewFrame } from '$engine/block-designs.js';
import { PHONE_DESIGNS } from '$engine/push-model.js';

/** Phrases joined as the admin language joins a list («a, b og c»), with commas where the language has no rules for it. */
function joined(parts) {
  try {
    return new Intl.ListFormat(adminLang(), { type: 'conjunction' }).format(parts);
  } catch {
    return parts.join(', ');
  }
}

/** The block the gallery's pane draws, by its id. */
export const PREVIEW_BLOCK = 'design-preview';

/** A page with one section holding the block the preview draws, over the page the editor holds (its theme and settings). */
function onePage(page, block) {
  const section = { id: 'design-preview-sec', version: 1, size: { minHeight: '200px' }, grid: null, background: { version: 1, layers: [] }, blocks: [{ ...block, id: PREVIEW_BLOCK }] };
  return { ...(page ?? {}), sections: [section] };
}

/**
 * The calendar's designs: its own for `set` and `add`, those it can draw on a phone for `phone`, and its pop-up's for `card`.
 * @param {{ mode?: 'set'|'add'|'phone'|'card', design?: string, props?: object }} opts The calendar's own design and its props
 */
export function calendarDesignSource({ mode = 'set', design = 'plain', props = {} } = {}) {
  const phone = mode === 'phone';
  const card = mode === 'card';
  const folder = phone ? 'phone-' : card ? 'card-' : '';
  const def = (id) => (phone ? calPhoneDesignDef(id, props) : card ? calCardDesignDef(id) : calDesign(id));
  const names = (d) => d.designs.map((id) => ta(calDesign(id).labelKey));

  return {
    families: () => (phone ? calPhoneFamilies(props) : card ? calCardFamilies() : calDesignFamilies()).map((f) => ({ ...f, label: ta(f.labelKey) })),
    /** A card several designs share is named for its colour set and the first designs that share it; the search finds it by any of their names. */
    name(id) {
      const d = def(id);
      const set = ta(d.labelKey);
      if (!d.setCard) return set;
      const shared = names(d);
      return shared.length > 3 ? ta('calendar.picker.setNameMore', { set, designs: shared.slice(0, 3).join(', '), n: shared.length - 3 }) : ta('calendar.picker.setName', { set, designs: joined(shared) });
    },
    searchText: (id) => (def(id).setCard ? [ta(def(id).labelKey), ...names(def(id))].join(' ') : ta(def(id).labelKey)),
    picture: (id) => `/admin/designs/${folder}${id}.webp`,
    thumb: calendarThumb,
    about(id) {
      const d = def(id);
      if (d.setCard) return ta('calendar.picker.setAbout', { designs: joined(names(d)) });
      if (card && d.desktop) return ta('calendar.picker.cardOf', { name: ta(d.labelKey) });
      return ta(`${d.labelKey}.about`);
    },
    preview: card ? undefined : {
      head: ta(mode !== 'add' && props.sources?.length ? 'calendar.picker.preview' : 'calendar.picker.previewSample'),
      width: phone ? 390 : 1040,
      viewport: phone ? 'mobile' : 'desktop',
      /** One calendar with its own feeds or the sample events, in the design, or in its own with the phone's. */
      page(id, page) {
        const drawn = calDesign(phone ? design : id);
        return onePage(page, {
          type: 'calendar', version: 1, decor: false, hideMobile: false, animation: null,
          // A calendar whose feed cannot be fetched draws the sample events here too, as it does on the canvas.
          props: { sources: mode !== 'add' && Array.isArray(props.sources) ? props.sources : [], limit: 4, view: drawn.view ?? 'list', ...(drawn.id === 'plain' ? {} : { design: drawn.id }), ...(drawn.view === 'next' ? { nextCount: 3, laterCount: 3 } : {}), ...(phone && id !== SAME_DESIGN ? { phoneView: id } : {}) },
          frames: { desktop: { x: 3, y: 24, w: 94, h: 600 }, mobile: null },
        });
      },
    },
  };
}

/**
 * A block's designs, with what the settings read of them: the core catalogue's (block-designs.js), a plugin block's (pluginBlockDesigns), or null for none.
 * @param {string} type
 * @param {Array<object>} [pluginBlocks] the plugin blocks the preview reported
 */
export function blockDesigns(type, pluginBlocks = []) {
  const entry = BLOCK_DESIGNS[type];
  if (entry) {
    return {
      prop: entry.prop,
      phone: Boolean(PHONE_DESIGNS[type]),
      read: (props) => blockDesignOf(type, props),
      families: () => blockDesignFamilies(type).map((f) => ({ family: f.family, label: ta(f.labelKey), designs: f.ids.map((id) => ({ id })) })),
      name: (id) => ta(designLabelKey(type, id)),
      about: (id) => ta(designAboutKey(type, id)),
      picture: (id) => `/admin/designs/${designPicture(type, id)}`,
      phonePicture: (id) => `/admin/designs/${designPhonePicture(type, id)}`,
      frame: entry.frame,
      sample: blockDesignSample(type, ta),
      empty: (props, site) => blockDesignEmpty(type, props, site),
    };
  }
  const plugin = pluginBlocks.find((b) => b.type === type);
  const designs = plugin?.designs;
  if (!designs?.items?.length) return null;
  const byId = new Map(designs.items.map((item) => [item.id, item]));
  return {
    prop: designs.prop,
    read: (props) => (byId.has(props?.[designs.prop]) ? props[designs.prop] : designs.items[0].id),
    families: () => [{ family: type, label: plugin.label ?? type, designs: designs.items.map((item) => ({ id: item.id })) }],
    name: (id) => byId.get(id)?.label ?? id,
    about: (id) => byId.get(id)?.about ?? '',
    picture: (id) => byId.get(id)?.picture ?? '',
    frame: { w: 60, h: 200 },
    sample: { props: {} },
    empty: () => false,
  };
}

/**
 * The page a block is drawn on in each of its designs: the selected block with its own content at its real width, or with the picture's sample where it has none.
 * @param {{block: object, site: object|null, designs: object, sectionWidth?: string}} opts The block as the page stores it and the site, as snapshots, the block's designs, and its section's own width (`size.maxWidth`)
 */
export function blockPreview({ block, site = null, designs, sectionWidth }) {
  const own = block.frames?.desktop ?? {};
  const fit = designPreviewFrame(site, Math.min(100, own.w ?? designs.frame.w), sectionWidth);
  return {
    head: ta('picker.preview'),
    width: fit.width,
    viewport: 'desktop',
    page(id, page, siteNow) {
      const props = designs.empty(block.props, siteNow) ? { ...block.props, ...designs.sample.props } : { ...block.props };
      // The design itself, whatever the block draws while narrow: a phone design never stands in for the one being chosen.
      delete props.phoneDesign;
      return onePage(page, {
        ...block, hideMobile: false, hideDesktop: false, animation: null, sticky: null,
        props: { ...props, [designs.prop]: id },
        frames: { desktop: { x: fit.x, y: 24, w: fit.w, h: own.h ?? designs.frame.h, z: 1, rot: 0 }, mobile: null },
      });
    },
  };
}

/** The first choice among a phone's designs: the block keeps the desktop's. */
export const SAME_DESIGN = 'same';

/** The designs a block can have on a phone: «Same» first, with the `desktop` design's name in it, and then `source`'s. */
export const phoneSource = (source, desktop) => ({
  ...source,
  families: () => source.families().map((f, i) => (i === 0 ? { ...f, designs: [{ id: SAME_DESIGN }, ...f.designs] } : f)),
  same: desktop,
});

/**
 * The phone design a block's props hold, or SAME_DESIGN where none is chosen or the one stored is not among the block's designs.
 * @param {object} designs the block's designs (blockDesigns)
 * @param {object} props
 */
export function phoneDesignOf(designs, props) {
  const id = props?.phoneDesign;
  return typeof id === 'string' && id && designs.read({ [designs.prop]: id }) === id ? id : SAME_DESIGN;
}

/** The footer's presets (footer-presets.js); none is ever the one in use. */
export const footerPresetSource = () => ({
  families: () => [{ family: 'footer', label: ta('group.footerPresets'), designs: FOOTER_PRESETS.map((id) => ({ id })) }],
  name: (id) => ta(`footerTemplate.${id}`),
  picture: (id) => `/admin/designs/footer-preset-${id}.webp`,
  about: (id) => ta(`design.footerPreset.${id}`),
});

/** The «Back to top» button's designs (totop.js). */
export const toTopDesignSource = () => ({
  families: () => [{ family: 'totop', label: ta('group.siteToTop'), designs: TOTOP_DESIGNS.map((id) => ({ id })) }],
  name: (id) => ta(`toTopDesign.${id}`),
  picture: (id) => `/admin/designs/totop-${id}.webp`,
  about: (id) => ta(`design.toTop.${id}`),
});

/** One design as its tile draws it (lib/kit/LookTile.svelte). */
const lookOf = (source, id) => (id === SAME_DESIGN && source.same !== undefined
  ? { id, name: '', words: [ta('settings.phone.same'), source.same] }
  : { id, name: source.name(id), picture: source.picture(id), about: source.about(id), thumb: source.thumb && (() => source.thumb(id)) });

/** A source's designs in their groups, each as its tile draws it. */
export const lookFamilies = (source) => source.families().map((f) => ({ family: f.family, label: f.label, designs: f.designs.map(({ id }) => lookOf(source, id)) }));

/** A source's designs in one list, in the groups' order, each as its tile draws it. */
export const pictureList = (source) => lookFamilies(source).flatMap((f) => f.designs);

/**
 * The groups with the designs a search finds in any language loaded, in the one group chosen in «Show» or in all; an empty group is left out.
 * @param {object} source
 * @param {{ query?: string, show?: string }} narrow
 */
export function looksFound(source, { query = '', show = '' }) {
  const words = ({ id, words: same, name }) => (same ? same.join(' ') : source.searchText?.(id) ?? name);
  return lookFamilies(source).filter((f) => !show || f.family === show)
    .map((f) => ({ ...f, designs: f.designs.filter((look) => !query.trim() || matchAny(words(look), query)) }))
    .filter((f) => f.designs.length);
}
