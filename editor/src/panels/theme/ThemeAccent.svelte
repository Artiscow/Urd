<script>
  /* The accent: a row of ready ones and «Custom», for the light colours and the dark ones each where the dark are the owner's own. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ACCENTS } from '../../lib/theme-presets.js';
  import { coloursIn, followsLight, modesOf, setAccent } from '../../lib/theme-modes.js';
  import Row from '../../lib/kit/Row.svelte';
  import Swatches from '../../lib/kit/Swatches.svelte';
  const ed = getContext('urd-editor');
  const theme = $derived(ed.siteDraft.theme);
  const follows = $derived(followsLight(theme));
  const modes = $derived(follows ? ['light'] : modesOf(theme));
  const swatches = (mode) => ACCENTS.map((accent) => ({ colour: accent[mode].accent, name: ta(accent.nameKey) }));
  function accentOf(mode) {
    const colours = coloursIn(theme, mode);
    return ed.themeHex(colours.accent, colours);
  }
  /** Each mode's text on the accent as the owner had it, and as it was last set here: a drag past a colour it cannot be read on brings it back. */
  const own = {};
  const written = {};
  function set(mode, colour) {
    const held = coloursIn(theme, mode)['accent-text'];
    if (held !== written[mode]) own[mode] = held;
    ed.siteMutate(`edit:theme-color-${mode}-accent`, () =>
      setAccent(ed.siteDraft.theme, mode, colour, ACCENTS.find((accent) => accent[mode].accent === colour)?.[mode].text, own[mode]));
    written[mode] = coloursIn(ed.siteDraft.theme, mode)['accent-text'];
  }
</script>

<Row over label={ta('palette.accent')} value={follows ? ta('theme.darkFollows') : undefined}>
  {#each modes as mode (mode)}
    {@const two = modes.length > 1}
    <Swatches label={two ? `${ta('palette.accent')}, ${ta(`lbl.${mode}`)}` : ta('palette.accent')} word={two ? ta(`lbl.${mode}`) : ''} sunk={two && mode === 'dark'}
      value={accentOf(mode)} swatches={swatches(mode)} onchange={(colour) => set(mode, colour)} />
  {/each}
</Row>
