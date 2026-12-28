<script>
  /* The way to Updates from Urd settings, with the yellow mark while a new Urd or new security headers wait. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import Button from '../lib/kit/Button.svelte';
  const ed = getContext('urd-editor');

  /** The settings close and the Updates panel opens. */
  function open() {
    ed.settingsOpen = false;
    ed.openPanel('update');
  }
</script>

<Button start class="st-updates" icon={ICONS.panel_update} onclick={open}>{ta('panel.update')}
  {#if ed.updateNotice}<span class="st-mark" aria-hidden="true"></span><span class="sr-only">{ta(ed.updateAvailable ? 'shell.updateReady' : 'tip.headersOut')}</span>{/if}
</Button>

<style>
  .st-mark {
    display: inline-block;
    margin-left: 4px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--urd-color-mark);
  }
</style>
