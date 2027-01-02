<script>
  /* The removal last in a menu, on its red. Where `sure` names what goes, the first press turns it bright with those words, a `warning` over it. */
  import { getContext } from 'svelte';
  import { ICONS } from '../icons.js';
  import MenuRow from './MenuRow.svelte';
  let { label, sure = label, warning = undefined, keys = '', onremove } = $props();
  const menu = getContext('kit-menu');
  let armed = $state(false);

  function press() {
    if ((warning || sure !== label) && !armed) {
      armed = true;
      return;
    }
    onremove();
    menu?.close();
  }
</script>

{#if armed && warning}<p class="kit remove-warning" role="alert">{@html ICONS.warn}<span>{#if typeof warning === 'function'}{@render warning()}{:else}{warning}{/if}</span></p>{/if}
<MenuRow danger stays {armed} {keys} icon={ICONS.bin} onclick={press}>{armed ? sure : label}</MenuRow>

<style>
  .remove-warning {
    display: flex;
    gap: 8px;
    margin: 0;
    padding: 6px 8px 8px;
    font-size: var(--urd-text-body);
    line-height: 1.4;
    color: var(--urd-color-text);
  }

  .remove-warning > :global(svg) {
    margin-top: 2px;
    color: var(--urd-color-error);
  }
</style>
