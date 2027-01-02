<script>
  /* The shape of a section's top or bottom edge, beside the settings: the five shapes and none, and the chosen one's height, colour and two turns. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { DIVIDER_SHAPES, DIVIDER_HEIGHT } from '$engine/divider-model.js';
  import BesidePicker from '../lib/kit/BesidePicker.svelte';
  import ColourRow from '../lib/kit/ColourRow.svelte';
  import Coming from '../lib/kit/Coming.svelte';
  import LookChoice from '../lib/kit/LookChoice.svelte';
  import SliderRow from '../lib/kit/SliderRow.svelte';
  import SwitchRow from '../lib/kit/SwitchRow.svelte';
  import { edgePicture, sameColour } from './section-pictures.js';
  const ed = getContext('urd-editor');
  /** `own` is the edge as the section has it, `section` the colour it is seen in, and `step` the undo step every choice here joins. */
  let { edge, own = undefined, section, step, opener = null, oncancel, ondone } = $props();

  const name = $derived(ta(edge === 'top' ? 'lbl.dividerTop' : 'lbl.dividerBottom'));
  /** The colours the pictures are drawn in; a shape in the section's own colour is shown by a darker section. */
  const colours = $derived.by(() => {
    const palette = ed.previewPalette;
    const meets = ed.themeHex(own?.color ?? 'bg', palette);
    return { meets, section: sameColour(meets, section) ? `color-mix(in srgb, ${palette.text ?? 'black'} 22%, ${section})` : section };
  });
  const shapes = () => ['', ...DIVIDER_SHAPES].map((id) => ({ id, name: id ? ta(`opt.divider.${id}`) : ta('common.none'), drawing: edgePicture(id, edge, colours) }));

  /** One field of the edge. A shape of '' takes the edge away, and an emptied object the field. */
  function set(key, value) {
    step.run(() => ed.mutateSection(`section-divider-${edge}-${key}`, (s) => {
      const divider = { ...(s.divider ?? {}) };
      if (key === 'shape' && !value) {
        delete divider[edge];
      } else {
        const next = { ...(divider[edge] ?? { shape: 'wave' }) };
        if (value === undefined || value === false || value === '') delete next[key];
        else next[key] = value;
        divider[edge] = next;
      }
      if (Object.keys(divider).length) s.divider = divider;
      else delete s.divider;
    }));
  }
</script>

<BesidePicker {name} {opener} {oncancel} {ondone}>
  <LookChoice inPlace heading={false} across={3} label={name} current={own?.shape ?? ''} designs={shapes} onpick={(id) => set('shape', id)} />
  {#if own?.shape}
    <SliderRow label={ta('lbl.height')} value={own.height ?? DIVIDER_HEIGHT.dflt} min={DIVIDER_HEIGHT.min} max={DIVIDER_HEIGHT.max} step={4}
      unit="px" oninput={(v) => set('height', v)} />
    <ColourRow label={ta('lbl.color')} title={ta('tip.divider.color')} value={own.color ?? 'bg'} tokens={ed.themeSwatches()} onchange={(hex) => set('color', hex)} />
    <SwitchRow label={ta('lbl.dividerFlip')} title={ta('tip.divider.flip')} checked={own.flip === true} onchange={(on) => set('flip', on)} />
    <SwitchRow label={ta('lbl.patternInvert')} title={ta('tip.divider.invert')} checked={own.invert === true} onchange={(on) => set('invert', on)} />
  {/if}
  <Coming strong name={ta('coming.edgeMore')} version="v0.8" />
</BesidePicker>
