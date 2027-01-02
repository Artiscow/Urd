/**
 * The parts of a block that open from a row in Design: which a block has, and what each row says. The engine's block-parts.js finds them on the page.
 */
import { ta, adminLang } from '$engine/i18n.js';
import { calDesign, calView, calPhoneView, calSwitcher, calSwitcherViews, CAL_FIELDS } from '$engine/calendar-designs.js';
import { fontChoices } from '$engine/fonts.js';

/** The part that holds a calendar's text, by the text's key. */
export const calTextPart = (field) => `cal-text-${field}`;

const RIBBON = [
  { id: 'ribbon-text', name: 'lbl.ribbonText', scope: 'scope.of.ribbonText' },
  { id: 'ribbon-stripes', name: 'lbl.ribbonStripes', scope: 'scope.of.ribbonStripes' },
];
const CALENDAR = CAL_FIELDS.map((field) => ({
  id: calTextPart(field), name: `calendar.field.${field}`, scope: `scope.of.cal${field[0].toUpperCase()}${field.slice(1)}`,
}));

/**
 * The parts of a block, each with its name and what its scope line says; none for a block without any.
 * @param {{ type: string } | null | undefined} block
 * @returns {{ id: string, name: string, scope: string }[]}
 */
export const partsOf = (block) => (block?.type === 'ribbon' ? RIBBON : block?.type === 'calendar' ? CALENDAR : []);

/** What draws no large numerals: designs, the phone's own designs, the switcher's plain month, and the views of the plain design. */
export const NO_NUMERALS = new Set(['table', 'photo', 'layers', 'apMonth', 'stacked', 'noticeboard', 'band', 'oneLine', 'apSeries', 'index', 'departures', 'marquee', 'receipt',
  'agenda', 'depRows', 'depStrip', 'marqueeRows', 'month']);
const PLAIN_WITHOUT = ['cards', 'month'];

/** The texts a calendar can style: its large numerals only where the design, the phone's or one behind the view switcher draws them, or they hold a style. */
export function calTexts(props) {
  const draws = (id) => (id === 'plain' ? !PLAIN_WITHOUT.includes(calView(props)) : !NO_NUMERALS.has(id));
  const drawn = [calDesign(props.design).id, calPhoneView(props), ...(calSwitcher(props) ? Object.values(calSwitcherViews(props)) : [])];
  const numerals = drawn.some(draws) || Boolean(props.fieldStyle?.number);
  return CAL_FIELDS.filter((field) => field !== 'number' || numerals);
}

/** A word inside a line of values, its first letter small. */
const small = (word) => word.charAt(0).toLocaleLowerCase(adminLang()) + word.slice(1);

/** The theme's colours by name. */
const TOKENS = { bg: 'color.bg', surface: 'color.surface', text: 'color.text', accent: 'color.accent', 'accent-text': 'palette.accentText' };
const colourWords = (value) => (/^(#|rgb|hsl|okl)/.test(value) ? ta('cp.tab.custom') : TOKENS[value] ? ta(TOKENS[value]) : value);

/** What the row of a calendar's text says: what it has of its own, or that it is as the design draws it. */
export function calTextValue(style) {
  const s = style ?? {};
  const words = [
    s.font && (fontChoices(ta).find(([stack]) => stack === s.font)?.[1] ?? s.font),
    s.size != null && `${s.size} px`,
    s.bold === true && small(ta('format.bold')),
    s.bold === false && small(ta('calendar.fieldNormal')),
    s.italic === true && small(ta('format.italic')),
    s.underline === true && small(ta('calendar.fieldUnderline')),
    s.color && small(colourWords(s.color)),
  ].filter(Boolean);
  return words.length ? words.join(', ') : ta('part.sameAsDesign');
}

/** What the row of a ribbon's words says: their size and their colour. */
export function ribbonTextValue(props) {
  const colour = props.color || (props.variant === 'plain' ? 'text' : 'accent-text');
  return `${ta(`opt.size.${props.size ?? 'md'}`)}, ${small(colourWords(colour))}`;
}

/** What the row of a ribbon's stripes says: where they stand, else what the band draws in the words' place. */
export function ribbonStripesValue(props) {
  const above = (props.above ?? 'none') !== 'none';
  const below = (props.below ?? 'none') !== 'none';
  if (above || below) return ta(`part.stripes.${above && below ? 'both' : above ? 'above' : 'below'}`);
  const main = props.main ?? 'text';
  return main === 'text' ? ta('common.none') : ta(`opt.ribbonStripe.${main}`);
}
