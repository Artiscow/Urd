/**
 * What each panel's fold shows while closed, worked out from the editor handle: drawn by the fold, and shown by the search across the site.
 */
import { ta } from '$engine/i18n.js';
import { fontChoices } from '$engine/fonts.js';
import { MOBILE_GAP, mobileGapOf } from '$engine/migrate.js';
import { toTopOf } from '$engine/totop.js';
import { hasRichFooter } from '$engine/footer-model.js';
import { siteContact, contactParts, legalParts } from '$engine/contact-model.js';
import { navFolds } from '../panels/nav/nav-actions.js';
import { groupChip } from './legal-model.js';

/** A font stack by its name in the font list, or «Custom font». */
const fontName = (stack) => fontChoices(ta, []).find(([v]) => v === stack)?.[1] ?? ta('opt.customFont');

/** A count, or «None». */
const countOr = (n) => (n ? `${n}` : ta('common.none'));

/** The footer's alignment by default: left for a footer with columns or a brand, centred otherwise. */
export const footerAlignDefault = (site) => (hasRichFooter(site) ? 'left' : 'center');

/** The parts the footer can show from the site's links and contact details, each only where there is something to show. */
export function footerSharedParts(site) {
  const contact = siteContact(site);
  return ['links', legalParts(contact).length > 0 && 'legal', Boolean(contactParts(contact)) && 'contact'].filter(Boolean);
}

/** The words of a Legal fold's state, as its chip says it. */
const legalWords = (ed, group) => {
  if (!ed.legal) return '';
  const c = groupChip(group, ed.legal);
  return ta(c.key, { n: c.n });
};

/** Each panel's folds by id: what the fold shows while closed. */
export const FOLD_VALUES = {
  theme: {
    presets: (ed) => ed.THEME_PRESETS?.find((pr) => pr.id === ed.activeThemePreset)?.name ?? ta('opt.custom'),
    colours: (ed) => (ed.siteDraft?.theme.alt ? `${ta('lbl.light')} · ${ta('lbl.dark')}` : ta('lbl.light')),
    typography: (ed) => `${fontName(ed.siteDraft.theme.tokens.font.heading)} · ${fontName(ed.siteDraft.theme.tokens.font.body)}`,
    shape: (ed) => `${ed.siteDraft.theme.tokens.radius.sm} · ${ed.siteDraft.theme.tokens.radius.md}`,
  },
  nav: {
    items: (ed) => navFolds(ed).itemsValue(),
    logo: (ed) => navFolds(ed).logoValue(),
    layout: (ed) => navFolds(ed).layoutValue(),
    colours: (ed) => navFolds(ed).coloursValue(),
    mobile: (ed) => navFolds(ed).mobileValue(),
    scroll: (ed) => navFolds(ed).scrollValue(),
    tools: (ed) => navFolds(ed).toolsValue(),
    announcement: (ed) => navFolds(ed).announcementValue(),
  },
  footer: {
    pages: (ed) => {
      const site = ed.siteDraft;
      if (!site.footer?.show) return ta('common.off');
      const pages = site.pages ?? [];
      return `${pages.filter((pg) => !(site.footer?.hideOn ?? []).includes(pg.id)).length} / ${pages.length}`;
    },
    presets: () => '',
    appearance: (ed) => {
      const footer = ed.siteDraft.footer;
      if (footer?.cta?.big === true) return '';
      const align = footer?.align ?? footerAlignDefault(ed.siteDraft);
      return ta(align === 'center' ? 'common.center' : align === 'right' ? 'common.right' : 'common.left');
    },
    brand: (ed) => ed.siteDraft.footer?.brand?.title || '',
    columns: (ed) => countOr((ed.siteDraft.footer?.columns ?? []).length),
    shared: (ed) => {
      const parts = footerSharedParts(ed.siteDraft);
      return `${parts.filter((key) => ed.siteDraft.footer?.[key] !== false).length} / ${parts.length}`;
    },
    cta: (ed) => {
      const cta = ed.siteDraft.footer?.cta;
      if (!cta) return ta('common.off');
      return ta((cta.kind ?? 'button') === 'button' ? 'opt.cta.button' : 'opt.cta.newsletter');
    },
    bottom: (ed) => {
      const footer = ed.siteDraft.footer;
      return footer?.copyright || `${(footer?.linkRow?.length ?? 0) + (footer?.baseline?.length ?? 0)}`;
    },
  },
  phone: {
    'nav-phone-bar': (ed) => navFolds(ed).phoneBarValue(),
    'nav-phone-logo': (ed) => navFolds(ed).phoneLogoValue(),
    'nav-phone': (ed) => navFolds(ed).mobileValue(),
    'site-phone': (ed) => `${mobileGapOf(null, ed.siteDraft)} px`,
    'totop-phone': (ed) => ta(toTopOf(ed.siteDraft).phone ? 'opt.showHide.show' : 'opt.showHide.hide'),
  },
  site: {
    identity: (ed) => ed.siteDraft.site.title || ta('common.none'),
    region: (ed) => ed.siteLangOptions().find(([code]) => code === ed.siteLangValue())?.[1] ?? ed.siteLangValue(),
    width: (ed) => [ed.layoutWidth === 'full' ? ta('lbl.width.full') : `${ed.layoutWidth} px`, `${ed.layoutGutter} vw`,
      mobileGapOf(null, ed.siteDraft) !== MOBILE_GAP ? ta('lbl.mobileGapValue', { n: mobileGapOf(null, ed.siteDraft) }) : ''].filter(Boolean).join(' · '),
    totop: (ed) => {
      const set = toTopOf(ed.siteDraft);
      return set.show ? ta(`toTopDesign.${set.design}`) : ta('opt.showHide.hide');
    },
    calendars: (ed) => countOr(ed.siteCalendars().length),
    links: (ed) => countOr(ed.siteLinks().length),
    shop: (ed) => `${ed.shopBlocksOn() ? ta('opt.shopBlocks.shown') : ta('opt.shopBlocks.hidden')} · ${ed.siteDraft.site.commerce?.currency || 'NOK'}`,
  },
  legal: {
    who: (ed) => legalWords(ed, 'who'),
    privacy: (ed) => legalWords(ed, 'privacy'),
    terms: (ed) => legalWords(ed, 'terms'),
  },
};

/**
 * What a fold shows while closed; empty for a fold with no value, or where the site is not read yet.
 * @param {string} panel
 * @param {string} fold
 * @param {object} ed The editor handle
 * @returns {string}
 */
export function foldValue(panel, fold, ed) {
  try {
    return ed?.siteDraft ? (FOLD_VALUES[panel]?.[fold]?.(ed) ?? '') : '';
  } catch {
    return '';
  }
}
