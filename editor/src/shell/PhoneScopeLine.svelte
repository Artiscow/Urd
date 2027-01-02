<script>
  /* The line over the page while a selection's phone settings stand open, and at no other time. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { phoneOpen, sectionPhoneOpen, setPhoneOpen } from '../menu/state.svelte.js';
  const ed = getContext('urd-editor');
  const open = $derived(ed.selectedSet ? setPhoneOpen() : ed.selectedBlock ? phoneOpen(ed.selectedBlock) : sectionPhoneOpen(ed.activeSectionId));
  const shown = $derived(ed.chromeVisible && open);
</script>

<!-- The region stands before its words do, so a screen reader hears them come -->
<div class="phone-scope" class:shown role="status">{#if shown}{ta('scope.overPage')}{/if}</div>

<style>
  .phone-scope.shown {
    flex: none;
    display: flex;
    align-items: center;
    min-height: 32px;
    box-sizing: border-box;
    padding: 4px 12px;
    font-size: var(--urd-text-body);
    color: var(--urd-color-text);
    background: var(--urd-color-raised, var(--urd-color-surface));
    border-bottom: 1px solid var(--urd-wash-2);
  }
</style>
