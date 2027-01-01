<script>
  /* One Urd setting's control under its name, from pictures to Custom's colours; `c` is the context it writes through. */
  import { ta } from '$engine/i18n.js';
  import Dropdown from '../lib/kit/Dropdown.svelte';
  import LookChoice from '../lib/kit/LookChoice.svelte';
  import Segments from '../lib/kit/Segments.svelte';
  import { settingPicture } from '../lib/settings-pictures.js';
  import SliderRow from '../lib/kit/SliderRow.svelte';
  import TextField from '../lib/kit/TextField.svelte';
  import CustomTheme from './CustomTheme.svelte';

  let { setting, c, nameId } = $props();
  const label = $derived(ta(setting.labelKey));
  const options = $derived(setting.options ? setting.options(c) : []);
  const value = $derived(setting.get(c));
  /** The largest number a range takes here. */
  const most = $derived(setting.most?.(c) ?? setting.max);
  /** The options as the pictures' choice takes them. */
  const looks = () => options.map(([id, name, about]) => ({ id, name, about, drawing: settingPicture(setting.look, id, setting.pictureState?.(c)) }));
  const set = (v) => setting.set(c, v);
</script>

{#if setting.kind === 'look'}
  <LookChoice inPlace heading={false} across={3} {label} current={value} designs={looks} onpick={set} />
{:else if setting.kind === 'choice'}
  <Dropdown {value} {options} labelledby={nameId} onchange={set} />
{:else if setting.kind === 'seg'}
  <Segments fill wrap {label} {value} {options} onchange={set} />
{:else if setting.kind === 'range'}
  <SliderRow compact {label} {value} min={setting.min} max={setting.max} reach={most} step={setting.step ?? 1} unit={setting.unit} disabled={most <= setting.min}
    oninput={setting.onRelease ? undefined : set} onchange={setting.onRelease ? set : undefined} />
{:else if setting.kind === 'custom'}
  <CustomTheme five={value} tokens={c.ed.adminTokens} more={c.ed.adminMore} {nameId} onchange={(index, hex) => set([index, hex])} onadjust={c.ed.adjustCustomColour} />
{:else if setting.kind === 'text'}
  <TextField spellcheck="false" placeholder={setting.placeholderKey ? ta(setting.placeholderKey) : ''} aria-labelledby={nameId} {value} onchange={(e) => set(e.target.value)} />
{/if}
