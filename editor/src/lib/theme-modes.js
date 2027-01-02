/**
 * The theme's colours as the owner sets them, in light and in dark, whichever of the two are its main tokens. What sets something changes the theme given.
 */
import { activeTokens, contrastRatio, sameData } from '$engine/theme.js';
import { PRESETS } from './theme-presets.js';

/** The theme's five colours, in the order they are shown. */
export const COLOUR_KEYS = ['bg', 'surface', 'text', 'accent', 'accent-text'];

/** The contrast text needs against what it stands on (WCAG AA). */
const READABLE = 4.5;

/** The mode of the theme's main tokens. */
const mainMode = (theme) => (theme.scheme === 'dark' ? 'dark' : 'light');

/** What the site has: `light`, `dark` or `both`. */
export const modeOf = (theme) => (theme.alt?.tokens ? 'both' : mainMode(theme));

/** The modes the site has, light first. */
export const modesOf = (theme) => (theme.alt?.tokens ? ['light', 'dark'] : [mainMode(theme)]);

/** Whether the dark colours are worked out from the light ones. */
export const followsLight = (theme) => Boolean(theme.alt?.tokens) && theme.alt.auto === true && mainMode(theme) === 'light';

/** A mode's colours, by name. */
export const coloursIn = (theme, mode) => ({ ...activeTokens(theme, mode).color });

/** Black or white, whichever stands out most from a colour; white where the colour is no hex code. */
export const readableOn = (colour) => ((contrastRatio(colour, '#ffffff') ?? 22) >= (contrastRatio(colour, '#000000') ?? 0) ? '#ffffff' : '#000000');

/** A colour with its lightness turned around (HSL, L becomes 1 - L); anything but #rrggbb passes as it is. */
export function invertLightness(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex ?? '');
  if (!m) return hex;
  const rgb = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  // The hue and the chroma stay, so each channel moves by the same amount.
  const shift = 255 - Math.max(...rgb) - Math.min(...rgb);
  return `#${rgb.map((v) => (v + shift).toString(16).padStart(2, '0')).join('')}`;
}

/** The other mode's colours worked out from one mode's: the lightness turned around, and black or white on the accent. */
export function derivedFrom(colours) {
  const out = Object.fromEntries(Object.entries(colours).map(([name, value]) => [name, invertLightness(value)]));
  if (colours['accent-text']) out['accent-text'] = readableOn(out.accent);
  return out;
}

/** Whether a mode's colours are a preset's in that mode. */
const isPreset = (preset, colours, mode) => COLOUR_KEYS.every((key) => `${colours[key]}`.toLowerCase() === preset[mode][key]);

/** The preset the site's colours are, in every mode it has, or null. */
export const presetOf = (theme) => PRESETS.find((preset) => modesOf(theme).every((mode) => isPreset(preset, coloursIn(theme, mode), mode))) ?? null;

/** The preset most of the site's colours are, so one with a colour or two changed is still known, or null. */
const nearestPreset = (theme) => PRESETS.find((preset) => {
  const same = modesOf(theme).map((mode) => COLOUR_KEYS.filter((key) => `${coloursIn(theme, mode)[key]}`.toLowerCase() === preset[mode][key]).length);
  return same.reduce((sum, n) => sum + n, 0) * 2 > same.length * COLOUR_KEYS.length;
}) ?? null;

/** Takes the theme's tokens as they are in one mode alone. */
function keepOnly(theme, mode) {
  const tokens = Object.fromEntries(Object.entries(activeTokens(theme, mode)).map(([group, values]) => [group, { ...values }]));
  theme.tokens = tokens;
  delete theme.alt;
  delete theme.first;
  if (mode === 'dark') theme.scheme = 'dark';
  else delete theme.scheme;
}

/** Makes the light tokens the main ones of a theme with both modes, each mode's tokens unchanged. */
function lightAsMain(theme) {
  if (!theme.alt?.tokens || mainMode(theme) === 'light') return;
  const dark = activeTokens(theme, 'dark');
  const light = activeTokens(theme, 'light');
  // A text on the accent that the light colours alone have would hold in the dark too.
  const unset = light.color?.['accent-text'] && !dark.color?.['accent-text'];
  const alt = Object.fromEntries(Object.keys(theme.alt.tokens).map((group) => [group, { ...dark[group] }]));
  theme.tokens = Object.fromEntries(Object.entries(light).map(([group, values]) => [group, { ...values }]));
  theme.alt = { tokens: alt };
  if (unset) alt.color = { ...alt.color, 'accent-text': readableOn(dark.color.accent) };
  delete theme.scheme;
}

/** Both modes' colours, kept so a mode taken away comes back; a site with one mode brings `before` up to date with its own. */
export function pairOf(theme, before = null) {
  if (theme.alt?.tokens) return { light: coloursIn(theme, 'light'), dark: coloursIn(theme, 'dark'), follows: followsLight(theme), first: theme.first ?? 'device' };
  const mode = mainMode(theme);
  const colours = coloursIn(theme, mode);
  if (!before || sameData(before[mode], colours)) return before;
  const now = { ...before, [mode]: colours };
  // Dark colours that follow are worked out from the new light ones; dark ones set while alone are the owner's.
  if (before.follows && mode === 'light') now.dark = derivedFrom(colours);
  else now.follows = false;
  return now;
}

/** Gives the site `light`, `dark` or `both`; a mode it lacks gets the colours it had (`pair`, from pairOf), a preset's own, or colours worked out. */
export function setMode(theme, mode, pair = null) {
  const had = modesOf(theme);
  if (mode !== 'both' && had.includes(mode)) {
    keepOnly(theme, mode);
    return;
  }
  if (had.length === 2) return;
  const [from] = had;
  const colours = coloursIn(theme, from);
  const to = from === 'light' ? 'dark' : 'light';
  const kept = pair && sameData(pair[from], colours) ? pair : null;
  const ready = kept ?? PRESETS.find((p) => isPreset(p, colours, from));
  const other = ready ? { ...ready[to] } : derivedFrom(colours);
  if (mode !== 'both') {
    theme.tokens.color = other;
    if (mode === 'dark') theme.scheme = 'dark';
    else delete theme.scheme;
    return;
  }
  theme.tokens.color = from === 'light' ? colours : other;
  theme.alt = { tokens: { color: from === 'light' ? other : colours } };
  delete theme.scheme;
  if (kept ? kept.follows : !ready && from === 'light') theme.alt.auto = true;
  if (kept) setFirst(theme, kept.first);
}

/** Sets which mode a new visitor sees: `light`, `dark`, or `device`, which stores nothing. */
export function setFirst(theme, first) {
  if (first === 'device') delete theme.first;
  else theme.first = first;
}

/** Lets the dark colours follow the light ones, or leaves them to the owner: those the owner had (`pair`) while the light are the same, else as they stand. */
export function setFollows(theme, follows, pair = null) {
  lightAsMain(theme);
  if (follows) {
    theme.alt.auto = true;
    theme.alt.tokens.color = derivedFrom(theme.tokens.color);
    return;
  }
  delete theme.alt.auto;
  if (pair && !pair.follows && sameData(pair.light, coloursIn(theme, 'light'))) theme.alt.tokens.color = { ...pair.dark };
}

/** Sets colours of one mode by name, null taking one away; dark colours that follow are worked out again, and setting one of them makes them the owner's. */
export function setColours(theme, mode, colours) {
  lightAsMain(theme);
  const follows = followsLight(theme);
  const inAlt = Boolean(theme.alt?.tokens) && mode === 'dark';
  if (inAlt) {
    theme.alt.tokens.color ??= {};
    delete theme.alt.auto;
  }
  const into = inAlt ? theme.alt.tokens.color : theme.tokens.color;
  for (const [name, value] of Object.entries(colours)) {
    if (value === null) delete into[name];
    else into[name] = value;
  }
  if (follows && !inAlt) theme.alt.tokens.color = derivedFrom(theme.tokens.color);
}

/** Sets a mode's accent and, where the theme has one, the text on it: `text`, else the owner's (`own`) while it reads, else black or white. */
export function setAccent(theme, mode, accent, text = null, own = null) {
  const held = coloursIn(theme, mode)['accent-text'];
  const kept = [own, held].find((colour) => colour && (contrastRatio(colour, accent) ?? READABLE) >= READABLE) ?? readableOn(accent);
  setColours(theme, mode, held ? { accent, 'accent-text': text ?? kept } : { accent });
}

/** Whether the browser chooses the text on the accent, black or white, in every mode. */
export const accentTextAuto = (theme) => modesOf(theme).every((mode) => !coloursIn(theme, mode)['accent-text']);

/** Leaves the text on the accent to the browser, or gives each mode the black or white that reads on its accent. */
export function setAccentTextAuto(theme, auto) {
  // Dark colours that follow the light ones take their text from them.
  for (const mode of followsLight(theme) ? ['light'] : modesOf(theme)) setColours(theme, mode, { 'accent-text': auto ? null : readableOn(coloursIn(theme, mode).accent) });
}

/** Sets a preset's colours in light and dark, and the mode it shows first; that mode goes with the preset when another takes its place. */
export function applyPreset(theme, preset) {
  const before = nearestPreset(theme);
  lightAsMain(theme);
  theme.tokens.color = { ...theme.tokens.color, ...preset.light };
  delete theme.scheme;
  theme.alt = { tokens: { ...theme.alt?.tokens, color: { ...preset.dark } } };
  if (preset.first) theme.first = preset.first;
  else if (before?.first && theme.first === before.first) delete theme.first;
}
