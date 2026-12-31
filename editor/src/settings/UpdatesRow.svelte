<script>
  /* The way to Updates at the foot of the Urd settings: the version that is out, or the one in use, and the yellow mark while something waits. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import Row from '../lib/kit/Row.svelte';
  const ed = getContext('urd-editor');
  let { onopen = undefined, current = false } = $props();

  /** The settings close and the Updates panel opens; with `onopen` Updates opens as the groups' pages do. */
  function open() {
    if (onopen) {
      onopen('update');
      return;
    }
    ed.settingsOpen = false;
    ed.openPanel('update');
  }
</script>

<div class="st-updates">
  <Row bold label={ta('panel.update')} aside={ed.updateNotice ? mark : undefined} value={ed.updateWord || ta('settings.version', { version: ed.pluginEngine })} press={{ 'aria-current': current ? 'true' : undefined }} onpress={open} arrow data-st-page="update">
    {#snippet lead()}{@html ICONS.panel_update}{/snippet}
  </Row>
</div>

{#snippet mark()}<span class="st-mark" aria-hidden="true"></span>{/snippet}

<style>
  .st-updates {
    flex: none;
    padding: 4px;
    border-top: 1px solid var(--urd-wash-2);
  }

  .st-mark {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--urd-color-mark);
  }
</style>
