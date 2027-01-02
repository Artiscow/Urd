<script>
  /* The ready-made colours as cards: the preset in use, one more, and «See all» with every one; a press sets the colours in light and in dark. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { PRESETS, presetPair } from '../../lib/theme-presets.js';
  import { applyPreset, presetOf } from '../../lib/theme-modes.js';
  import Button from '../../lib/kit/Button.svelte';
  import LookChoice from '../../lib/kit/LookChoice.svelte';
  import PopUp from '../../lib/kit/PopUp.svelte';
  const ed = getContext('urd-editor');
  const current = $derived(presetOf(ed.siteDraft.theme)?.id ?? null);
  /** The two cards drawn before, kept so a press on one of them moves neither. */
  let kept = null;
  const pair = $derived.by(() => {
    const two = presetPair(current, kept);
    kept = two.map((preset) => preset.id);
    return two;
  });

  /** A preset as a card: a word in its text colour, its accent, and its colours in a strip, in the mode it shows first. */
  function card({ id, first = 'light', [first]: colours }) {
    const strip = ['bg', 'surface', 'text', 'accent'].map((key) => `<i style="flex:1;background:${colours[key]}"></i>`).join('');
    const drawing = `<span style="display:grid;align-content:space-between;width:100%;height:100%;box-sizing:border-box;padding:7px 8px;border-radius:inherit;background:${colours.bg};forced-color-adjust:none">`
      + `<span style="display:flex;align-items:center;justify-content:space-between"><b style="font:700 17px/1 system-ui,sans-serif;color:${colours.text}">Aa</b><i style="width:22px;height:10px;border-radius:5px;background:${colours.accent}"></i></span>`
      + `<span style="display:flex;height:8px;overflow:hidden;border-radius:3px">${strip}</span></span>`;
    return { id, name: ta(`themePreset.${id}.name`), about: ta(`themePreset.${id}.note`), drawing };
  }
  const pick = (id) => ed.siteMutate('theme', () => applyPreset(ed.siteDraft.theme, PRESETS.find((preset) => preset.id === id)));
  let open = $state(false);
</script>

<div class="theme-presets">
  <LookChoice inPlace heading={false} label={ta('lbl.themePresets')} {current} designs={() => pair.map(card)} onpick={pick} />
  <div class="all"><PopUp width={288} end bind:open aria-label={ta('lbl.themePresets')}>
    {#snippet trigger(press)}<Button kind="outlined" {...press}>{ta('lookChoice.all')}</Button>{/snippet}
    <div class="every"><LookChoice inPlace heading={false} across={3} label={ta('lbl.themePresets')} {current} designs={() => PRESETS.map(card)} onpick={(id) => { pick(id); open = false; }} /></div>
  </PopUp></div>
</div>

<style>
  .theme-presets {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    gap: 12px;
    align-items: start;
    padding: 0 8px;
  }

  /* As high as a card, and level with it */
  .all {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    height: 58px;
    margin-top: 3px;
  }

  .every {
    padding: 6px;
  }
</style>
