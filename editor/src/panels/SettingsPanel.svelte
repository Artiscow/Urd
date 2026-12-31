<script>
  /* The Urd settings in one column: the search at the top, the groups scrolling under it, and the way to Updates at the foot. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import ScrollArea from '../lib/kit/ScrollArea.svelte';
  import SearchField from '../lib/kit/SearchField.svelte';
  import { keepScroll } from '../lib/scroll-place.js';
  import SettingsBody from '../settings/SettingsBody.svelte';
  import UpdatesRow from '../settings/UpdatesRow.svelte';

  const ed = getContext('urd-editor');
  const query = $derived(ed.settingsQuery);
  let searchEl = $state(null);
  let scrollEl = $state(null);

  // The search takes the focus as the panel opens, but on a phone, where it would bring the keyboard up over the groups.
  $effect(() => {
    if (!ed.phoneLayout) searchEl?.focus({ preventScroll: true });
  });
  // What is found stands from its top, whatever the groups were scrolled to.
  $effect(() => {
    if (query.trim() && scrollEl) scrollEl.scrollTop = 0;
  });
  $effect(() => () => { ed.settingsQuery = ''; });
</script>

<div class="st-panel">
  <div class="st-find"><SearchField label={ta('settings.find')} bind:value={ed.settingsQuery} bind:el={searchEl} /></div>
  <ScrollArea class="st-scroll" bind:el={scrollEl} {@attach keepScroll(query.trim() ? null : 'panel:settings')}><div class="st-list"><SettingsBody {query} /></div></ScrollArea>
  {#if !(ed.phoneLayout && query.trim())}<UpdatesRow />{/if}
</div>

<style>
  .st-panel {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
  }

  .st-find {
    padding: 0 12px 12px;
  }

  .st-panel > :global(.st-scroll) {
    flex: 1;
  }

  .st-list {
    padding: 0 12px 12px;
  }
</style>
