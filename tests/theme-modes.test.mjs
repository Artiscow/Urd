/**
 * The theme's colours in light and in dark as the Theme panel sets them (editor/src/lib/theme-modes.js), and the presets and accents it offers (theme-presets.js).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';
import { engineImport } from './_engine.mjs';

const { PRESETS, ACCENTS, presetPair } = await import('../editor/src/lib/theme-presets.js');
const {
  COLOUR_KEYS, accentTextAuto, applyPreset, coloursIn, derivedFrom, followsLight, invertLightness, modeOf, modesOf, presetOf, setAccent,
  pairOf, setAccentTextAuto, setColours, setFirst, setFollows, setMode,
} = await import('../editor/src/lib/theme-modes.js');
const { contrastRatio } = await engineImport('theme.js');

const LIGHT = { bg: '#fafafa', surface: '#ffffff', text: '#222222', accent: '#123a8c', 'accent-text': '#ffffff' };
const DARK = { bg: '#101010', surface: '#202020', text: '#eeeeee', accent: '#99bbff', 'accent-text': '#000000' };
const tokens = (color) => ({ color: { ...color }, font: { heading: 'serif' }, radius: { md: '8px' } });
const light = () => ({ tokens: tokens(LIGHT) });
const both = (extra = {}) => ({ tokens: tokens(LIGHT), alt: { tokens: { color: { ...DARK } } }, ...extra });
/** The same look kept the other way round: the dark colours as the main ones. */
const darkMain = () => ({ scheme: 'dark', tokens: tokens(DARK), alt: { tokens: { color: { ...LIGHT } } } });
const preset = (id) => PRESETS.find((p) => p.id === id);

test('the modes a site has are read whichever colours are the main ones', () => {
  assert.deepEqual([light(), { scheme: 'dark', tokens: tokens(DARK) }, both(), darkMain()].map(modeOf), ['light', 'dark', 'both', 'both']);
  assert.deepEqual(modesOf(darkMain()), ['light', 'dark']);
  assert.deepEqual(coloursIn(darkMain(), 'light'), LIGHT);
  assert.deepEqual(coloursIn(darkMain(), 'dark'), DARK);
});

test('a colour set in a mode lands in that mode, whichever colours are the main ones, and the other mode keeps its own', () => {
  for (const make of [both, darkMain]) {
    for (const [mode, other, kept] of [['light', 'dark', DARK], ['dark', 'light', LIGHT]]) {
      const theme = make();
      setColours(theme, mode, { bg: '#abcdef' });
      assert.equal(coloursIn(theme, mode).bg, '#abcdef', mode);
      assert.deepEqual(coloursIn(theme, other), kept, `${other} beside ${mode}`);
      assert.equal(theme.tokens.font.heading, 'serif');
    }
  }
});

test('dark colours that follow are worked out again at each change of a light one, until one of them is set', () => {
  const theme = light();
  setMode(theme, 'both');
  assert.ok(followsLight(theme));
  setColours(theme, 'light', { bg: '#f0e0d0' });
  assert.equal(coloursIn(theme, 'dark').bg, invertLightness('#f0e0d0'));
  setColours(theme, 'dark', { text: '#cccccc' });
  assert.ok(!followsLight(theme));
  const dark = coloursIn(theme, 'dark');
  setColours(theme, 'light', { bg: '#ffffff' });
  assert.deepEqual(coloursIn(theme, 'dark'), dark, 'the owner\'s own stand');
  setFollows(theme, true);
  assert.deepEqual(coloursIn(theme, 'dark'), derivedFrom(coloursIn(theme, 'light')));
});

test('colours worked out keep their hue, and the text on the accent can be read on it', () => {
  assert.equal(invertLightness('#ffffff'), '#000000');
  assert.equal(invertLightness('#FF0000'), '#ff0000');
  assert.equal(invertLightness('#123a8c'), '#739bed');
  assert.equal(invertLightness('accent'), 'accent');
  for (const accent of ['#123a8c', '#15b39a', '#808080', '#e4572e', '#ffe14d']) {
    const out = derivedFrom({ ...LIGHT, accent });
    assert.ok(contrastRatio(out.accent, out['accent-text']) >= 4.5, accent);
  }
  assert.ok(!('accent-text' in derivedFrom({ bg: '#ffffff', accent: '#123a8c' })), 'left to the browser where the light ones leave it');
});

test('a site goes to one mode with the colours it has there, and back to both without losing them', () => {
  const dark = darkMain();
  setFirst(dark, 'light');
  setMode(dark, 'light');
  assert.deepEqual(dark, { tokens: tokens(LIGHT) });
  const other = both();
  setMode(other, 'dark');
  assert.deepEqual(other, { scheme: 'dark', tokens: tokens(DARK) });
  setMode(other, 'both');
  assert.equal(modeOf(other), 'both');
  assert.deepEqual(coloursIn(other, 'dark'), DARK);
  assert.ok(!followsLight(other), 'dark colours that stood first are the owner\'s');
});

test('a mode tried alone loses nothing: the other comes back as it was while the colours left are the same', () => {
  for (const make of [() => both({ first: 'dark' }), darkMain, () => { const t = light(); setMode(t, 'both'); return t; }]) {
    const theme = make();
    const pair = pairOf(theme);
    for (const mode of ['light', 'dark', 'both']) {
      setMode(theme, mode, pair);
      for (const m of modesOf(theme)) assert.deepEqual(coloursIn(theme, m), pair[m], `${m} in ${mode}`);
    }
    assert.deepEqual(pairOf(theme), pair);
  }
  const trying = both();
  const own = pairOf(trying);
  setFollows(trying, true);
  assert.notDeepEqual(coloursIn(trying, 'dark'), DARK);
  setFollows(trying, false, own);
  assert.deepEqual(coloursIn(trying, 'dark'), DARK, '«Own» after «Follow light»');
  const changed = both();
  const pair = pairOf(changed);
  setMode(changed, 'light', pair);
  setColours(changed, 'light', { bg: '#ffeecc' });
  setMode(changed, 'both', pairOf(changed, pair));
  assert.deepEqual([coloursIn(changed, 'light').bg, coloursIn(changed, 'dark')], ['#ffeecc', DARK], 'a light colour changed alone: the owner\'s dark ones come back');
});

test('a colour changed while its mode stands alone keeps both modes: dark ones that followed follow it, and dark ones set alone are the owner\'s', () => {
  const start = () => { const t = light(); setMode(t, 'both'); return [t, pairOf(t)]; };
  const [one, before] = start();
  setMode(one, 'light', before);
  setColours(one, 'light', { bg: '#ffeecc' });
  setMode(one, 'both', pairOf(one, before));
  assert.ok(followsLight(one));
  assert.deepEqual(coloursIn(one, 'dark'), derivedFrom(coloursIn(one, 'light')));
  const [two, kept] = start();
  setMode(two, 'dark', kept);
  setColours(two, 'dark', { bg: '#000033' });
  const now = pairOf(two, kept);
  setMode(two, 'light', now);
  assert.deepEqual(coloursIn(two, 'light'), LIGHT);
  setMode(two, 'both', pairOf(two, now));
  assert.ok(!followsLight(two));
  assert.deepEqual([coloursIn(two, 'light'), coloursIn(two, 'dark').bg], [LIGHT, '#000033']);
  assert.equal(pairOf(light()), null);
});

test('light colours made the main ones leave the dark as they were, also where only the light have a text on the accent', () => {
  const { 'accent-text': _, ...bare } = DARK;
  const theme = { scheme: 'dark', tokens: tokens(bare), alt: { tokens: { color: { ...LIGHT } } } };
  setColours(theme, 'light', { bg: '#ffeecc' });
  assert.deepEqual(coloursIn(theme, 'dark'), { ...bare, 'accent-text': '#000000' });
});

test('the mode a site lacks is the preset\'s own where its colours are a preset\'s', () => {
  const theme = light();
  applyPreset(theme, preset('plum'));
  setMode(theme, 'light');
  assert.equal(presetOf(theme)?.id, 'plum');
  setMode(theme, 'dark');
  assert.deepEqual(coloursIn(theme, 'dark'), preset('plum').dark);
  setMode(theme, 'both');
  assert.equal(presetOf(theme)?.id, 'plum');
  const single = light();
  setMode(single, 'dark');
  assert.deepEqual(coloursIn(single, 'dark'), derivedFrom(LIGHT));
});

test('a preset sets light and dark, keeps the rest of the theme, and takes its first mode with it when another follows', () => {
  for (const make of [light, both, darkMain]) {
    const theme = make();
    for (const p of PRESETS) {
      applyPreset(theme, p);
      assert.equal(presetOf(theme)?.id, p.id);
      assert.deepEqual([coloursIn(theme, 'light'), coloursIn(theme, 'dark')], [p.light, p.dark]);
      assert.equal(theme.first, p.first);
      assert.equal(theme.tokens.font.heading, 'serif');
    }
  }
  const chosen = both({ first: 'light' });
  applyPreset(chosen, preset('well'));
  assert.equal(chosen.first, 'light', 'the owner\'s own choice stands');
  const tweaked = light();
  applyPreset(tweaked, preset('night'));
  setAccent(tweaked, 'dark', '#ffcc00');
  applyPreset(tweaked, preset('well'));
  assert.ok(!('first' in tweaked), 'the mode Night set goes with it, a colour changed or not');
  const owners = both({ first: 'dark' });
  applyPreset(owners, preset('well'));
  assert.equal(owners.first, 'dark');
  // A site built before has Night with its dark colours as the main ones.
  const night = preset('night');
  assert.equal(presetOf({ scheme: 'dark', tokens: tokens(night.dark), alt: { tokens: { color: night.light } } })?.id, 'night');
});

test('the first mode is stored only where it is not the device\'s', () => {
  const theme = both();
  setFirst(theme, 'dark');
  assert.equal(theme.first, 'dark');
  setFirst(theme, 'device');
  assert.ok(!('first' in theme));
});

test('an accent takes a text that can be read on it with it, and none where the browser chooses', () => {
  const theme = both();
  setAccent(theme, 'light', '#ffe14d');
  assert.equal(coloursIn(theme, 'light')['accent-text'], '#000000');
  assert.equal(coloursIn(theme, 'dark').accent, DARK.accent);
  setAccent(theme, 'light', '#102040');
  assert.equal(coloursIn(theme, 'light')['accent-text'], '#ffffff');
  for (const accent of ['#ffffaa', '#102040']) setAccent(theme, 'light', accent, null, '#fffbe6');
  assert.equal(coloursIn(theme, 'light')['accent-text'], '#fffbe6', 'the owner\'s text comes back after a colour it cannot be read on');
  setAccentTextAuto(theme, true);
  assert.ok(accentTextAuto(theme));
  setAccent(theme, 'dark', '#ffe14d', '#111111');
  assert.ok(accentTextAuto(theme));
  setAccentTextAuto(theme, false);
  for (const mode of ['light', 'dark']) assert.ok(contrastRatio(coloursIn(theme, mode).accent, coloursIn(theme, mode)['accent-text']) >= 4.5, mode);
  const following = light();
  setMode(following, 'both');
  setAccentTextAuto(following, true);
  assert.ok(accentTextAuto(following) && followsLight(following));
  setAccentTextAuto(following, false);
  assert.ok(followsLight(following) && coloursIn(following, 'dark')['accent-text']);
});

test('a preset\'s accent set back makes the site that preset again', () => {
  const theme = light();
  applyPreset(theme, preset('well'));
  const accent = (id) => ACCENTS.find((a) => a.id === id).light;
  setAccent(theme, 'light', accent('ocean').accent, accent('ocean').text);
  assert.equal(presetOf(theme), null);
  setAccent(theme, 'light', accent('well').accent, accent('well').text);
  assert.equal(presetOf(theme)?.id, 'well');
});

test('every preset and accent has text that can be read: 4.5 to 1 in both modes', () => {
  for (const p of PRESETS) for (const mode of ['light', 'dark']) {
    assert.deepEqual(Object.keys(p[mode]), COLOUR_KEYS);
    for (const ground of ['bg', 'surface']) assert.ok(contrastRatio(p[mode].text, p[mode][ground]) >= 4.5, `${p.id} ${mode} on ${ground}`);
  }
  for (const a of ACCENTS) for (const mode of ['light', 'dark']) assert.ok(contrastRatio(a[mode].accent, a[mode].text) >= 4.5, `${a.id} ${mode}: ${contrastRatio(a[mode].accent, a[mode].text)}`);
});

test('two presets stand in the panel, the one in use among them, and a press on either moves none', () => {
  const ids = (pair) => pair.map((p) => p.id);
  assert.deepEqual(ids(presetPair(null)), ['well', 'stone']);
  assert.deepEqual(ids(presetPair('rose')), ['rose', 'ocean']);
  assert.deepEqual(ids(presetPair('ocean', ['rose', 'ocean'])), ['rose', 'ocean']);
  assert.deepEqual(ids(presetPair(null, ['rose', 'ocean'])), ['rose', 'ocean'], 'a colour changed by hand leaves them');
  assert.deepEqual(ids(presetPair('night', ['rose', 'ocean'])), ['night', 'well']);
});
