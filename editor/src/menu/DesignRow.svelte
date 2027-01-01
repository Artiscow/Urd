<script>
  /* The selected block's design: a row opening the design picker, or the pictures in place; `phone` gives the phone design's row. */
  import { getContext } from 'svelte';
  import PictureRow from '../lib/kit/PictureRow.svelte';
  import LookChoice from '../lib/kit/LookChoice.svelte';
  import { ta } from '$engine/i18n.js';
  import { phoneDesignIn } from './phone-design.js';
  import { blockDesigns, phoneDesignOf, pictureList, SAME_DESIGN } from '../lib/design-sources.js';
  const ed = getContext('urd-editor');
  let { phone = false, aside = undefined } = $props();
  const block = $derived(ed.selectedBlock);
  const designs = $derived(blockDesigns(block.type, ed.pluginBlocks));
  /** The phone design's name, '' while the phone keeps the block's own design. */
  const own = $derived(phone && designs ? phoneDesignIn(block, ed.pluginBlocks) : '');
  const value = $derived(!designs ? '' : phone ? own || ta('settings.phone.same') : designs.name(designs.read(block.props)));
  /** The chosen design's picture, and none where the phone keeps the block's own design. */
  const picture = $derived.by(() => {
    if (!designs) return '';
    const id = designs.read(block.props);
    if (!phone) return designs.picture?.(id) ?? '';
    const phoneId = phoneDesignOf(designs, block.props);
    return (phoneId === SAME_DESIGN ? '' : designs.phonePicture?.(phoneId)) ?? '';
  });
</script>

{#if phone}
  <PictureRow label={ta('lbl.phoneDesign')} {value} strong={Boolean(own)} {picture} {aside} onclick={ed.openBlockPhonePicker} />
{:else}
  <LookChoice label={ta('lbl.design')} {value} {picture} title={ta('tip.picker.design')} current={designs?.read(block.props) ?? null}
    designs={designs ? () => pictureList(designs) : null} onpick={(id) => ed.setBlockProp(designs.prop, id)} onopen={ed.openBlockDesignPicker} />
{/if}
