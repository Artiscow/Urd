<script>
  /* The Urd settings as a panel in the panel column: the search, every section open, and the shortcut sheet and the version at the foot. */
  import { getContext } from 'svelte';
  import UpdatesLink from '../settings/UpdatesLink.svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import Button from '../lib/kit/Button.svelte';
  import SearchField from '../lib/kit/SearchField.svelte';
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

<div class="panel-body st-panel" {@attach keepPlace('panel', query, (el) => el.closest('.panel, .sheet-body'))}>
  <SearchField label={ta('settings.find')} bind:value={query} bind:el={searchEl} />
  <SettingsBody place="panel" {query} />
  <Button start class="st-keys" icon={ICONS.keyboard} iconAfter="<kbd>?</kbd>" data-tip={ta('tip.shortcuts.open')} onclick={ed.openShortcuts}>{ta('shortcuts.title')}</Button>
  <UpdatesLink />
  <p class="st-version">{ta('settings.version', { version: ed.pluginEngine })}</p>
</div>

<style>
  .st-panel {
    display: grid;
    gap: 0.7rem;
  }

  .st-version {
    margin: 0;
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }
</style>
