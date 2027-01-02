/**
 * The ready-made colours of the Theme panel: the presets, each in light and in dark, and the accents it offers.
 */

/** The presets, named by `themePreset.<id>.name`; `first` is the mode a preset shows a new visitor, where it is not the device's own. */
export const PRESETS = [
  { id: 'well',
    light: { bg: '#f6faf8', surface: '#ffffff', text: '#16211d', accent: '#15b39a', 'accent-text': '#04241d' },
    dark: { bg: '#0e1512', surface: '#17211d', text: '#eaf1ed', accent: '#22c3a8', 'accent-text': '#04241d' } },
  { id: 'stone',
    light: { bg: '#f4f2ed', surface: '#ffffff', text: '#262019', accent: '#8a5a41', 'accent-text': '#ffffff' },
    dark: { bg: '#17130e', surface: '#221c15', text: '#efe8dd', accent: '#c0906f', 'accent-text': '#1a1109' } },
  { id: 'plum',
    light: { bg: '#faf5ff', surface: '#ffffff', text: '#2a1546', accent: '#7c3aed', 'accent-text': '#ffffff' },
    dark: { bg: '#140f20', surface: '#1f1733', text: '#ece5f8', accent: '#a97cf6', 'accent-text': '#170a2c' } },
  { id: 'rose',
    light: { bg: '#faf5f6', surface: '#ffffff', text: '#241a1d', accent: '#b04a63', 'accent-text': '#ffffff' },
    dark: { bg: '#171015', surface: '#22181c', text: '#f1e6ea', accent: '#d98098', 'accent-text': '#2a0f18' } },
  { id: 'ocean',
    light: { bg: '#f1f6fb', surface: '#ffffff', text: '#13202b', accent: '#1a6fa8', 'accent-text': '#ffffff' },
    dark: { bg: '#0a1420', surface: '#12202f', text: '#e2edf5', accent: '#47a6df', 'accent-text': '#06131f' } },
  { id: 'night', first: 'dark',
    light: { bg: '#f5f6fb', surface: '#ffffff', text: '#171a2b', accent: '#4f5ed6', 'accent-text': '#ffffff' },
    dark: { bg: '#0d0f1a', surface: '#171b2e', text: '#e7e9f5', accent: '#8091ff', 'accent-text': '#0a0c18' } },
];

/** An accent with the text that reads on it, in light and in dark, as a preset has them. */
const accentOf = (id) => {
  const { light, dark } = PRESETS.find((preset) => preset.id === id);
  const pair = (colours) => ({ accent: colours.accent, text: colours['accent-text'] });
  return { id, nameKey: `themePreset.${id}.name`, light: pair(light), dark: pair(dark) };
};

/** The accents the panel offers: the presets' own and an orange, in the order of the colour wheel from green. */
export const ACCENTS = [
  ...['well', 'ocean', 'plum', 'rose', 'stone'].map(accentOf),
  { id: 'orange', nameKey: 'opt.lineColour.orange', light: { accent: '#e4572e', text: '#240a02' }, dark: { accent: '#f07a55', text: '#240a02' } },
];

/**
 * The two presets that stand in the panel: those drawn before (`kept`) while they hold the one in use, else it and the next, or the first two.
 * @param {string|null} current
 * @param {string[]|null} [kept]
 * @returns {typeof PRESETS}
 */
export function presetPair(current, kept = null) {
  const at = Math.max(0, PRESETS.findIndex((preset) => preset.id === current));
  const ids = kept && (current === null || kept.includes(current)) ? kept : [PRESETS[at].id, PRESETS[(at + 1) % PRESETS.length].id];
  return ids.map((id) => PRESETS.find((preset) => preset.id === id));
}
