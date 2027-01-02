<script>
  /* The search among a choice's designs, and «Show», which draws one of their groups alone. */
  import { ta } from '$engine/i18n.js';
  import SearchField from '../lib/kit/SearchField.svelte';
  import Dropdown from '../lib/kit/Dropdown.svelte';
  import { searchLangs } from '../lib/search-langs.svelte.js';
  /** With `part` only the one of the two is drawn, where they stand apart. */
  let { source, query = $bindable(''), show = $bindable(''), part = '', ondown = undefined } = $props();
  const id = $props.id();
  const shows = $derived([['', ta('lookChoice.title')], ...source.families().map((f) => [f.family, f.label])]);
  // A design is found by its words in any language, loaded at the first word typed.
  $effect(() => searchLangs.need(query));
  const keys = (e) => {
    if (e.key === 'Escape' && query) {
      e.preventDefault();
      e.stopPropagation();
      query = '';
    } else if (e.key === 'ArrowDown' && ondown) {
      e.preventDefault();
      ondown();
    }
  };
</script>

{#if part !== 'show'}<SearchField class="designs-search" bind:value={query} label={ta('picker.search')} onkeydown={keys} />{/if}
{#if part !== 'search'}<div class="show"><span id="{id}-show">{ta('lookChoice.show')}</span><Dropdown value={show} options={shows} labelledby="{id}-show" onchange={(v) => (show = v)} /></div>{/if}

<style>
  .show {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    font-size: var(--urd-text-body);
  }
</style>
