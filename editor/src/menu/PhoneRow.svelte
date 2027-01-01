<script>
  /* The «Phone» row at the foot of a block's settings: whether the phone has anything of its own, and the way into its settings. */
  import { getContext } from 'svelte';
  import Row from '../lib/kit/Row.svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { phoneOwn } from './phone-own.js';
  let { onopen } = $props();
  const ed = getContext('urd-editor');
  /** Read again after every change and every undo, since a place in the phone's order is the section's to hold. */
  const own = $derived.by(() => {
    void ed.edits;
    void ed.restores;
    return phoneOwn(ed.selectedBlock, ed).length > 0;
  });
</script>

<div class="phone-row">
  <Row bold arrow label={ta('settings.phone.word')} value={ta(own ? 'settings.phone.own' : 'settings.phone.same')} strong={own} onpress={onopen}>
    {#snippet lead()}{@html ICONS.phone}{/snippet}
  </Row>
</div>

<style>
  .phone-row {
    flex: none;
    padding: 2px var(--settings-pad, 0px);
    border-top: 1px solid var(--urd-wash-2);
  }
</style>
