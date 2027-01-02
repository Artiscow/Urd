/** The admin's colour themes (ADR-0038), each five colours in a dark and a light version, and the tokens the admin reads as CSS variables. */

/** The five colours a theme is made of, in this order. */
export const FIVE = ['bg', 'panel', 'text', 'accent', 'onAccent'];

/** The eight themes in their order, each five colours dark and light. */
export const THEMES = {
  grey: { dark: ['#0e0f11', '#191b1e', '#e8e8e8', '#9aa5b1', '#000000'], light: ['#eceef0', '#f9fafb', '#191919', '#4b5563', '#ffffff'] },
  purple: { dark: ['#0d0f15', '#181c28', '#e8e8ea', '#7c5cff', '#000000'], light: ['#eaeaf3', '#f8f8fc', '#191919', '#5b3fd9', '#ffffff'] },
  well: { dark: ['#0d1316', '#172226', '#e8e9e9', '#2ec8b5', '#000000'], light: ['#e2eeec', '#f6faf8', '#191919', '#0b7a6d', '#ffffff'] },
  gold: { dark: ['#0f0e0b', '#1a1814', '#e8e8e8', '#d9a441', '#000000'], light: ['#eae5dd', '#f7f6f3', '#191918', '#8a5a0b', '#ffffff'] },
  aurora: { dark: ['#242830', '#2f343f', '#eaebec', '#88c0d0', '#000000'], light: ['#d9dee8', '#eceff3', '#181818', '#4c6a92', '#ffffff'] },
  dusk: { dark: ['#16161e', '#1b1c25', '#e8e8e9', '#7aa2f7', '#000000'], light: ['#d5d6db', '#e9e9ed', '#171718', '#2e5fb0', '#ffffff'] },
  ember: { dark: ['#1d2021', '#282828', '#eaeaea', '#d65d0e', '#000000'], light: ['#e2d7bb', '#f2ebd0', '#181815', '#af3a03', '#ffffff'] },
  heather: { dark: ['#18151d', '#221e28', '#e9e8ea', '#e38aae', '#000000'], light: ['#eee6ef', '#faf8fa', '#191919', '#a33d6c', '#ffffff'] },
};

export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'grey';

/** System shows the light versions once every admin colour stands on the tokens (tests/admin-colours.test.mjs holds the two together). */
export const SYSTEM_SHOWS_LIGHT = true;
/** «Custom» is offered, with its five colour rows in Urd settings. */
export const CUSTOM_OFFERED = true;

/** The colours that keep their meaning in every theme: the removal's red and its edges, an error, what asks for something, what is done and what comes later. */
const FIXED = {
  dark: {
    danger: '#5e1c22', onDanger: '#ffd4d4', dangerHover: '#7a222a', dangerArmed: '#c62828', onDangerArmed: '#ffffff',
    dangerEdge: '#7d2a31', dangerEdgeHover: '#9a3a42', error: '#f8b2ad', mark: '#e2b84a', onMark: '#1a1508', ok: '#7ee2a8', coming: '#86d9c5',
  },
  light: {
    danger: '#a51d2d', onDanger: '#ffffff', dangerHover: '#b42536', dangerArmed: '#c0303f', onDangerArmed: '#ffffff',
    dangerEdge: '#8a1623', dangerEdgeHover: '#7a1420', error: '#9a1c12', mark: '#734500', onMark: '#ffffff', ok: '#0c5a2e', coming: '#0c5a4a',
  },
};
export const SELECTION_BLUE = '#3b6fd8';
/** «Corners» (decision 5): the corners of controls and of what floats at each choice, as app.css draws them and the canvas is sent them. */
export const CORNERS = {
  none: { control: '0px', float: '0px' },
  small: { control: '4px', float: '8px' },
  medium: { control: '7px', float: '12px' },
  large: { control: '12px', float: '18px' },
  full: { control: '999px', float: '24px' },
};
/** The two colours of a handle over a picture or beside the page, the same in every theme: near-black with a white line at rest, white with the keyboard on it. */
export const HANDLE = { light: '#ffffff', dark: '#151515' };
/** The strongest wash a status colour stands on behind its own words. */
export const STATUS_WASH = 0.14;

/** The area round the page stays dark in the light versions too (decision 7), with light marks on it. */
const STAGE_IN_LIGHT = '#1f2124';
const ON_STAGE = '#e8e8e8';

/** Urd's own colours for the logo and the mark, the same in every theme. */
const BRAND = { '--urd-brand': '#15b39a', '--urd-brand-bronze': '#c9a227', '--urd-brand-indigo': '#7c5cff', '--urd-brand-mono': '#eaf1ed' };

/** Shades, the scrim behind a window, and the shadows: `raised` under what is pressed, `sunk` in what is typed in, `track` evenly round a bar's views (decision 5). */
const DEPTH = {
  dark: { shade: [15, 25, 40, 55], scrim: 55, menu: '0 8px 24px rgb(0 0 0 / 40%)', window: '0 16px 48px rgb(0 0 0 / 55%)',
    raised: '0 1px 1px rgb(0 0 0 / 25%)', sunk: 'inset 0 1px 2px rgb(0 0 0 / 55%)', track: 'inset 0 0 2px rgb(0 0 0 / 55%)' },
  light: { shade: [6, 10, 16, 24], scrim: 35, menu: '0 8px 24px rgb(0 0 0 / 14%)', window: '0 16px 48px rgb(0 0 0 / 22%)',
    raised: '0 0 0 1px rgb(0 0 0 / 11%), 0 1px 1px rgb(0 0 0 / 20%)', sunk: 'inset 0 1px 2px rgb(0 0 0 / 12%)', track: 'inset 0 0 2px rgb(0 0 0 / 12%)' },
};

/** The floors every theme's pairs reach (decision 3): text 4.5:1, quiet text 4.5:1 light and 7:1 dark, edges and the accent 3:1. */
export const FLOORS = {
  normal: { text: 4.5, quietLight: 4.5, quietDark: 7, edge: 3 },
  more: { text: 7, quietLight: 7, quietDark: 9, edge: 4.5 },
};

/** A colour as [r, g, b] from 0 to 255, or null when it is not a six-digit hex. */
export function rgbOf(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(String(hex ?? '').trim());
  if (!m) return null;
  return [0, 2, 4].map((i) => Number.parseInt(m[1].slice(i, i + 2), 16));
}

/** Two colours mixed in sRGB, `t` of the way from `a` to `b`. */
export function mix(a, b, t) {
  const [x, y] = [rgbOf(a), rgbOf(b)];
  if (!x || !y) return a;
  const k = Math.min(1, Math.max(0, t));
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
}

/** Each of a channel's 256 values as light. */
const LIGHT_OF = Array.from({ length: 256 }, (_, i) => i / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));

/** A colour's relative luminance (WCAG 2). */
export function luminance(hex) {
  const c = rgbOf(hex);
  return c ? 0.2126 * LIGHT_OF[c[0]] + 0.7152 * LIGHT_OF[c[1]] + 0.0722 * LIGHT_OF[c[2]] : 0;
}

/** The contrast ratio of two luminances. */
const ratioOf = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** The contrast ratio of two colours (WCAG 2). */
export const contrast = (a, b) => ratioOf(luminance(a), luminance(b));

/** Whether a theme is a light one, read from its Background (ADR-0038 decision 4). */
export function isLight(five) {
  return luminance(five[0]) > 0.4;
}

/** The accent lifted toward white until it reads at 3:1 on the dark stage, keeping its hue. */
function lifted(accent, stage) {
  let t = 0;
  while (contrast(mix(accent, '#ffffff', t), stage) < 3.05 && t < 1) t = Math.round((t + 0.05) * 100) / 100;
  return mix(accent, '#ffffff', t);
}

/** The first step from the panel toward the text, up from `from`, that reaches `need` against every ground; the text itself where none does. */
function toward(panel, text, need, from, grounds = [panel]) {
  const under = grounds.map(luminance);
  for (let t = from; ; t = Math.round((t + 0.01) * 100) / 100) {
    const hex = mix(panel, text, t);
    const own = luminance(hex);
    if (t >= 1 || under.every((ground) => ratioOf(own, ground) >= need)) return hex;
  }
}

/** The step from the panel to the fill of what is chosen: 0.16, or less, down to 0.1, where the text itself is under quiet text's floor on it. */
function chosenStep(panel, text, need) {
  let t = 0.16;
  while (contrast(text, mix(panel, text, t)) < need && t > 0.1) t = Math.round((t - 0.01) * 100) / 100;
  return t;
}

/** The grounds each step of quiet text stands on: the panel; the Background, a field, a row and what is raised; what is chosen, and a row or a raised control lit. */
export const QUIET_GROUNDS = { quiet: ['panel'], quietField: ['bg', 'fill', 'well', 'raised', 'fillHover'], quietChosen: ['raisedHover', 'chosen', 'bgHover'] };

/** The surfaces the clear edge is told from: the panels, the Background and an open card's fill. */
export const EDGE_GROUNDS = ['panel', 'bg', 'fill'];

/** Whichever of pure white and black reads best on a colour. */
const farthest = (ground) => (contrast(ground, '#ffffff') >= contrast(ground, '#000000') ? '#ffffff' : '#000000');

/** The grounds the focus line stands on, by token. */
export const FOCUS_GROUNDS = ['panel', 'bg', 'fill', 'fillHover', 'raised', 'raisedHover', 'chosen', 'well'];
/** The edges at rest that the focus line is drawn over. Under more contrast they stand too bright for 3:1, and the line is 2 px on every control. */
export const FOCUS_EDGES = ['edge'];
/** The focus line's floor (decision 3). */
const FOCUS_FLOOR = 3;

/** The focus line's colour (decision 3): the text's, or pure white or black where the text's is under the floor on one of its grounds. */
function focusLine(t) {
  return [...FOCUS_GROUNDS, ...FOCUS_EDGES].every((ground) => contrast(t.text, t[ground]) >= FOCUS_FLOOR) ? t.text : farthest(t.panel);
}

/** The accent under the pointer: moved away from its words' colour until it stands 1.25:1 from itself at rest. */
function accentUnderPointer(accent, onAccent) {
  const far = farthest(onAccent);
  let t = 0;
  while (contrast(mix(accent, far, t), accent) < 1.25 && t < 1) t = Math.round((t + 0.01) * 100) / 100;
  return mix(accent, far, t);
}

/** The Background and the text as they are drawn: under more contrast a darker Background, and pure white or black for the text. */
function drawnPair([bg, panel, text], more) {
  return more ? { bg: mix(bg, '#000000', isLight([bg]) ? 0.08 : 0.5), text: farthest(panel) } : { bg, text };
}

/**
 * The tokens a theme's five colours give: the five, the quiet text and the edges at their floors, the fills, and the fixed colours.
 * @param {string[]} five Background, Panels, Text, Accent and Text on accent
 * @param {{more?: boolean}} [opts] More contrast: pure text, quiet text and edges raised, the background darkened away from the panels
 */
export function deriveTokens(five, { more = false } = {}) {
  const light = isLight(five);
  const [, panel, , accent, onAccent] = five;
  const floors = more ? FLOORS.more : FLOORS.normal;
  const { bg, text } = drawnPair(five, more);
  const fixed = FIXED[light ? 'light' : 'dark'];
  const quietFloor = light ? floors.quietLight : floors.quietDark;
  const step = chosenStep(panel, text, quietFloor);
  const fill = mix(panel, text, 0.06);
  const fillHover = mix(panel, text, Math.min(0.1, step - 0.02));
  const chosen = mix(panel, text, step);
  const bgHover = mix(bg, text, 0.08);
  const well = mix(panel, '#000000', light ? 0.05 : 0.18);
  const raised = light ? '#ffffff' : mix(panel, text, 0.09);
  const raisedHover = mix(raised, chosen, 0.5);
  const row = [panel, bg, fill, well, raised, fillHover];
  const quietOn = (grounds) => toward(panel, text, quietFloor + 0.05, 0.55, grounds);
  const tokens = {
    scheme: light ? 'light' : 'dark',
    bg,
    panel,
    text,
    quiet: quietOn([panel]),
    quietField: quietOn(row),
    quietChosen: quietOn([...row, raisedHover, chosen, bgHover]),
    edge: toward(panel, text, floors.edge + 0.05, 0.3, [panel, bg, fill]),
    thumb: toward(panel, text, floors.edge + 0.05, 0.3, [panel, bg]),
    fill,
    well,
    stage: light ? STAGE_IN_LIGHT : mix(bg, '#000000', 0.3),
    stageAccent: lifted(accent, light ? STAGE_IN_LIGHT : mix(bg, '#000000', 0.3)),
    fillHover,
    raised,
    raisedHover,
    bgHover,
    chosen,
    accent,
    accentHover: accentUnderPointer(accent, onAccent),
    onAccent,
    ...fixed,
  };
  return { ...tokens, focus: focusLine(tokens) };
}

/** The status colours' pairs, known from the five colours and the fixed ones alone. */
const statusPairs = (t) => [
  ...[['an error', t.error], ['a done state', t.ok], ['the mark', t.mark]].flatMap(([name, c]) => [
    { name, fg: c, bg: t.panel, min: 4.5 },
    { name: `${name} on its wash`, fg: c, bg: mix(t.panel, c, STATUS_WASH), min: 4.5 },
    { name: `${name} on the Background`, fg: c, bg: t.bg, min: 4.5 },
  ]),
  { name: 'text on the mark', fg: t.onMark, bg: t.mark, min: 4.5 },
];

/** The pairs a theme is held to, each with its floor. */
export function tokenPairs(t, { more = false } = {}) {
  const floors = more ? FLOORS.more : FLOORS.normal;
  const quietFloor = t.scheme === 'light' ? floors.quietLight : floors.quietDark;
  return [
    { name: 'text', fg: t.text, bg: t.panel, min: floors.text },
    { name: 'text on bg', fg: t.text, bg: t.bg, min: floors.text },
    { name: 'quiet text', fg: t.quiet, bg: t.panel, min: quietFloor },
    { name: 'edges', fg: t.edge, bg: t.panel, min: floors.edge },
    { name: 'accent', fg: t.accent, bg: t.panel, min: 3 },
    { name: 'text on accent', fg: t.onAccent, bg: t.accent, min: 4.5 },
    { name: 'the focus line', fg: t.focus, bg: t.chosen, min: FOCUS_FLOOR },
    ...['quietField', 'quietChosen'].flatMap((token) => QUIET_GROUNDS[token].map((ground) => ({ name: `quiet text on ${ground}`, fg: t[token], bg: t[ground], min: quietFloor }))),
    { name: 'text on the accent under the pointer', fg: t.onAccent, bg: t.accentHover, min: 4.5 },
    { name: 'text on the removal\'s red', fg: t.onDanger, bg: t.danger, min: 4.5 },
    { name: 'text on the armed removal', fg: t.onDangerArmed, bg: t.dangerArmed, min: 4.5 },
    { name: 'what comes later', fg: t.coming, bg: t.panel, min: 4.5 },
    ...statusPairs(t),
    { name: 'the accent on the dark stage', fg: t.stageAccent, bg: t.stage, min: 3 },
    { name: 'the scrollbar on the panels', fg: t.thumb, bg: t.panel, min: floors.edge },
    { name: 'the scrollbar on the Background', fg: t.thumb, bg: t.bg, min: floors.edge },
    ...EDGE_GROUNDS.filter((ground) => ground !== 'panel').map((ground) => ({ name: `edges on ${ground}`, fg: t.edge, bg: t[ground], min: floors.edge })),
    ...[...FOCUS_GROUNDS.filter((ground) => ground !== 'chosen'), ...(more ? [] : FOCUS_EDGES)].map((ground) => ({ name: `the focus line on ${ground}`, fg: t.focus, bg: t[ground], min: FOCUS_FLOOR })),
  ].map((p) => ({ ...p, ratio: contrast(p.fg, p.bg) }));
}

/** The pair of a few that stands furthest under its floor, or nearest to it. */
const weakest = (pairs) => pairs.reduce((weak, p) => (p.ratio / p.min < weak.ratio / weak.min ? p : weak));

/**
 * «Custom»'s rows, each its weakest pair, with its `row` and whether it is `hard` to see; one that holds on the panels is named after the ground it fails on.
 */
export function customRows(t, { more = false } = {}) {
  const pairs = tokenPairs(t, { more });
  const of = (...names) => pairs.filter((p) => names.includes(p.name));
  const from = (start) => pairs.filter((p) => p.name.startsWith(start));
  const hard = (p) => Boolean(p && p.ratio < p.min);
  const onBg = (row, family) => {
    const bg = family.find((p) => p.name.endsWith(' on bg'));
    return hard(bg) && !family.some((p) => p.bg === t.panel && hard(p)) ? { ...bg, row: `${row}OnBg` } : { ...weakest(family), row };
  };
  const [overEdge] = of('the focus line on edge');
  const line = onBg('focus', from('the focus line').filter((p) => p !== overEdge));
  return [
    onBg('text', of('text', 'text on bg')),
    onBg('quiet', from('quiet text')),
    onBg('edge', from('edges')),
    { ...of('accent')[0], row: 'accent' },
    { ...of('text on accent')[0], row: 'onAccent' },
    !hard(line) && hard(overEdge) ? { ...overEdge, row: 'focusOnEdge' } : line,
    { ...weakest(of(...statusPairs(t).map((p) => p.name))), row: 'status' },
  ].map((p) => ({ ...p, hard: hard(p) }));
}

/** Whether the five colours' own pairs and the status colours are easy to see, known without deriving a theme from them. */
function fiveHold(five, more) {
  const [, panel, , accent, onAccent] = five;
  const { bg, text } = drawnPair(five, more);
  const floor = (more ? FLOORS.more : FLOORS.normal).text;
  return [panel, bg].every((ground) => contrast(text, ground) >= floor) && contrast(accent, panel) >= 3 && contrast(onAccent, accent) >= 4.5
    && statusPairs({ ...FIXED[isLight(five) ? 'light' : 'dark'], panel, bg }).every((p) => contrast(p.fg, p.bg) >= p.min);
}

/** How far apart two colours are, channel by channel. */
const apart = (a, b) => Math.hypot(...rgbOf(a).map((v, i) => v - rgbOf(b)[i]));

/**
 * The smallest change of one colour, toward black, white or the Background's Panels, that makes every row easy to see, or null where none does.
 * @returns {{index: number, hex: string}|null}
 */
export function easierColour(five, { more = false } = {}) {
  let best = null;
  const rowsIn = (colours) => customRows(deriveTokens(colours, { more }), { more });
  // The accent and its text mend only their own two rows.
  const mendable = rowsIn(five).every((p) => !p.hard || p.row === 'accent' || p.row === 'onAccent') ? [0, 1, 2, 3, 4] : [0, 1, 2];
  for (const index of mendable) for (const end of [...(index === 0 ? [five[1]] : []), '#000000', '#ffffff']) for (let step = 1; step <= 50; step++) {
    const hex = mix(five[index], end, step / 50);
    const far = apart(five[index], hex);
    if (best && far >= best.far) break;
    const tried = five.map((colour, i) => (i === index ? hex : colour));
    if (!fiveHold(tried, more) || rowsIn(tried).some((p) => p.hard)) continue;
    best = { index, hex, far };
    break;
  }
  return best && { index: best.index, hex: best.hex };
}

/**
 * The five colours the admin is drawn with: the chosen theme's version for the scheme, or Custom's own whatever the computer is set to.
 * @param {{theme: string, scheme: 'system'|'light'|'dark', custom?: string[]|null, systemDark: boolean}} pick
 */
export function fiveFor({ theme, scheme, custom, systemDark }) {
  if (CUSTOM_OFFERED && theme === 'custom' && Array.isArray(custom) && custom.length === 5 && custom.every(rgbOf)) return custom;
  const t = THEMES[theme] ?? THEMES[DEFAULT_THEME];
  const dark = scheme === 'dark' || (scheme === 'system' && (systemDark || !SYSTEM_SHOWS_LIGHT));
  return dark ? t.dark : t.light;
}

/** The CSS variables the tokens set on the admin's root: the colours, the selection's, the shades and shadows, and Urd's own. */
export function cssVars(t, { selection = 'blue' } = {}) {
  const depth = DEPTH[t.scheme];
  return {
    '--urd-color-bg': t.bg,
    '--urd-color-surface': t.panel,
    '--urd-color-text': t.text,
    '--urd-color-quiet': t.quiet,
    '--urd-color-quiet-field': t.quietField,
    '--urd-color-quiet-chosen': t.quietChosen,
    '--urd-color-edge': t.edge,
    '--urd-color-thumb': t.thumb,
    '--urd-color-fill': t.fill,
    '--urd-color-fill-hover': t.fillHover,
    '--urd-color-raised': t.raised,
    '--urd-color-raised-hover': t.raisedHover,
    '--urd-color-chosen': t.chosen,
    '--urd-color-well': t.well,
    '--urd-color-stage': t.stage,
    '--urd-color-on-stage': ON_STAGE,
    '--urd-color-stage-accent': t.stageAccent,
    '--urd-color-accent': t.accent,
    '--urd-color-accent-hover': t.accentHover,
    '--urd-color-accent-text': t.onAccent,
    '--urd-color-danger': t.danger,
    '--urd-color-on-danger': t.onDanger,
    '--urd-color-danger-hover': t.dangerHover,
    '--urd-color-danger-armed': t.dangerArmed,
    '--urd-color-on-danger-armed': t.onDangerArmed,
    '--urd-color-danger-edge': t.dangerEdge,
    '--urd-color-danger-edge-hover': t.dangerEdgeHover,
    '--urd-color-error': t.error,
    '--urd-color-mark': t.mark,
    '--urd-color-on-mark': t.onMark,
    '--urd-color-ok': t.ok,
    '--urd-color-coming': t.coming,
    '--urd-color-focus': t.focus,
    '--urd-handle-light': HANDLE.light,
    '--urd-handle-dark': HANDLE.dark,
    '--urd-color-select': selection === 'accent' ? t.accent : SELECTION_BLUE,
    ...Object.fromEntries(depth.shade.map((a, i) => [`--urd-shade-${i + 1}`, `rgb(0 0 0 / ${a}%)`])),
    '--urd-scrim': `rgb(0 0 0 / ${depth.scrim}%)`,
    '--urd-shadow-menu': depth.menu,
    '--urd-shadow-window': depth.window,
    '--urd-shadow-raised': depth.raised,
    '--urd-shadow-sunk': depth.sunk,
    '--urd-shadow-track': depth.track,
    ...BRAND,
  };
}

/**
 * The admin's look as the canvas takes it (urd-admin-theme in urd.js), each value a `--urd-admin-*` its bars, menus and handles are drawn in.
 * @param {ReturnType<typeof deriveTokens>} t
 * @param {{selection?: string, corners?: string, more?: boolean}} [look]
 */
export function canvasColours(t, { selection = 'blue', corners = 'medium', more = false } = {}) {
  return {
    bg: t.bg,
    surface: t.panel,
    accent: t.accent,
    text: t.text,
    'accent-text': t.onAccent,
    quiet: t.quiet,
    'quiet-field': t.quietField,
    'quiet-chosen': t.quietChosen,
    chosen: t.chosen,
    coming: t.coming,
    edge: t.edge,
    raised: t.raised,
    thumb: t.thumb,
    select: selection === 'accent' ? t.accent : SELECTION_BLUE,
    danger: t.danger,
    'on-danger': t.onDanger,
    'danger-hover': t.dangerHover,
    'danger-edge': t.dangerEdge,
    'danger-edge-hover': t.dangerEdgeHover,
    focus: t.focus,
    'field-line': more ? '2px' : '1px',
    'field-edge': more ? t.edge : `color-mix(in srgb, ${t.text} 20%, transparent)`,
    'shadow-menu': cssVars(t)['--urd-shadow-menu'],
    'radius-control': CORNERS[corners].control,
    'radius-float': CORNERS[corners].float,
  };
}

/**
 * Draws a look on the admin's root: the tokens as CSS variables, the scheme native controls and scrollbars follow, and the choices app.css reads.
 * @param {HTMLElement} root
 * @param {ReturnType<typeof deriveTokens>} tokens
 * @param {{selection?: string, smallTabs?: string, density?: string, corners?: string, more?: boolean, textSize?: number}} [look] «Text size» in per cent
 */
export function drawLook(root, tokens, { selection = 'blue', smallTabs = 'grey', density = 'comfortable', corners = 'medium', more = false, textSize = 100, touch = false } = {}) {
  for (const [name, value] of Object.entries(cssVars(tokens, { selection }))) root.style.setProperty(name, value);
  root.style.colorScheme = tokens.scheme;
  root.dataset.adminScheme = tokens.scheme;
  root.dataset.adminSmallTabs = smallTabs;
  root.dataset.adminDensity = density;
  root.dataset.adminCorners = corners;
  root.dataset.adminContrast = more ? 'more' : 'normal';
  root.dataset.adminTouch = touch ? 'on' : 'off';
  root.style.setProperty('--urd-text-size', String(textSize / 100));
  // A help card on the body takes «Text size» as its scale where the browser draws the zoom the chrome takes it by.
  root.style.setProperty('--urd-chrome-scale', String(typeof CSS !== 'undefined' && CSS.supports?.('zoom', '2') ? textSize / 100 : 1));
}
