<script>
  /* The «Phone» row at the foot of a block's settings: what the phone has of its own, or the `value` given, and the way into its settings. */
  import { getContext } from 'svelte';
  import Row from '../lib/kit/Row.svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { phoneOwn } from './phone-own.js';
  import { phoneDesignIn } from './phone-design.js';
  import { phoneSays } from './shared-rows.js';
  let { onopen, value = undefined } = $props();
  const ed = getContext('urd-editor');
  /** Read again after every change and every undo, since a place in the phone's order is the section's to hold. */
  const says = $derived.by(() => {
    if (value !== undefined) return { text: value };
    void ed.edits;
    void ed.restores;
    return phoneSays(ed.selectedBlock, phoneOwn(ed.selectedBlock, ed), phoneDesignIn(ed.selectedBlock, ed.pluginBlocks));
  });
</script>

<div class="phone-row">
  <Row bold arrow label={ta('settings.phone.word')} value={says.text ?? ta(says.key, says.params)} onpress={onopen}>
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
