<script>
  /* The Urd settings as a panel in the panel column: the search, every section open, and the shortcut sheet and the version at the foot. */
  import { getContext } from 'svelte';
  import UpdatesLink from '../settings/UpdatesLink.svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import SettingsBody from '../settings/SettingsBody.svelte';
  import { keepPlace } from '../settings/keep-place.js';

  const ed = getContext('urd-editor');
  let query = $state('');
  let searchEl = $state(null);

  // The search takes the focus as the panel opens, from the gear or from the dialog it takes over from, as the dialog's search does.
  $effect(() => {
    searchEl?.focus({ preventScroll: true });
  });
</script>

<div class="panel-body st-panel" {@attach keepPlace('panel', query, (el) => el.closest('.panel'))}>
  <input type="text" class="st-search" placeholder={ta('settings.find')} aria-label={ta('settings.find')} bind:value={query} bind:this={searchEl} />
  <SettingsBody place="panel" {query} />
  <button type="button" class="ghost st-keys" data-tip={ta('tip.shortcuts.open')} onclick={ed.openShortcuts}>{@html ICONS.keyboard}<span>{ta('shortcuts.title')}</span><kbd>?</kbd></button>
  <UpdatesLink />
  <p class="st-version">{ta('settings.version', { version: ed.pluginEngine })}</p>
</div>

<style>
  .st-panel {
    display: grid;
    gap: 0.7rem;
  }

  .st-search {
    height: 2.1rem;
  }

  .st-keys {
    justify-content: flex-start;
    gap: 0.5rem;
  }

  .st-keys span {
    flex: 1;
    text-align: left;
  }

  .st-keys kbd {
    padding: 0 0.4rem;
    font: 600 var(--urd-text-small)/1.5 var(--urd-font-mono);
    border: 1px solid var(--urd-color-edge);
    border-bottom-width: 2px;
    border-radius: 5px;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    font-variant-numeric: tabular-nums;
  }

  .st-version {
    margin: 0;
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }
</style>
