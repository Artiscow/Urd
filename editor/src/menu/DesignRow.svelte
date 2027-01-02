<script>
  /* The selected block's design by its pictures, or with `phone` the one it has on phones: a row, or for the calendar the one in use with «See all». */
  import { getContext } from 'svelte';
  import HelpMark from '../lib/kit/HelpMark.svelte';
  import PictureRow from '../lib/kit/PictureRow.svelte';
  import LookChoice from '../lib/kit/LookChoice.svelte';
  import { ta } from '$engine/i18n.js';
  import { lookForm } from '../lib/look-choice.js';
  import { phoneDesignIn } from './phone-design.js';
  import { ownPhoneDesign, phoneChoice } from './design-choice.js';
  import { blockDesigns, pictureList } from '../lib/design-sources.js';
  import { hardLooksState } from '../state/hard-looks.svelte.js';
  const ed = getContext('urd-editor');
  let { phone = false } = $props();
  const block = $derived(ed.selectedBlock);
  const designs = $derived(phone ? null : blockDesigns(block.type, ed.pluginBlocks));
  const choice = $derived(phone ? phoneChoice(ed, block) : null);
  const own = $derived(phone && ownPhoneDesign(block));
  const looks = $derived(choice ? pictureList(choice.source) : []);
  const help = $derived({ title: ta('lbl.phoneDesign'), lines: [ta('hint.phoneDesign')] });
  const opened = $derived(ed.designPicker?.of === (phone ? 'phone' : 'design'));
  // The page is asked which of the designs can be read where the block stands, as it opens and as what it stands on changes.
  $effect(() => {
    void ed.viewMode;
    void ed.edits;
    void ed.restores;
    return phone ? undefined : hardLooksState.ask(block.blockId);
  });
</script>

{#snippet helpMark()}<HelpMark {...help} />{/snippet}

{#if choice}
  <div class="phone-design">
    {#if lookForm(looks.length) === 'gallery'}
      <LookChoice label={ta('lbl.phoneDesign')} {help} current={choice.current} designs={() => looks} onpick={choice.pick} onopen={ed.openPhonePicker} {opened} note={own ? ta('lookChoice.phoneOnly') : ''} />
    {:else}
      <PictureRow label={ta('lbl.phoneDesign')} value={phoneDesignIn(block, ed.pluginBlocks) || ta('settings.phone.same')} strong={own} aside={helpMark}
        picture={own ? looks.find((d) => d.id === choice.current)?.picture ?? '' : ''} onclick={ed.openPhonePicker} {opened} />
    {/if}
  </div>
{:else if designs}
  {#key block.blockId}<LookChoice label={ta('lbl.design')} title={ta('tip.picker.design')} current={designs.read(block.props)} hard={hardLooksState.of(block.blockId)}
    designs={() => pictureList(designs)} onpick={(id) => ed.setBlockProp(designs.prop, id)} onopen={ed.openBlockDesignPicker} {opened} />{/key}
{/if}
