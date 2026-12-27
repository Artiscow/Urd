<script>
  /* The way to Updates from Urd settings, with the yellow mark while a new Urd or new security headers wait. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  const ed = getContext('urd-editor');

  /** The settings close and the Updates panel opens. */
  function open() {
    ed.settingsOpen = false;
    ed.openPanel('update');
  }
</script>

<button type="button" class="ghost st-updates" onclick={open}>
  {@html ICONS.panel_update}<span>{ta('panel.update')}</span>
  {#if ed.updateNotice}<span class="st-mark" aria-hidden="true"></span><span class="sr-only">{ta(ed.updateAvailable ? 'shell.updateReady' : 'tip.headersOut')}</span>{/if}
</button>

<style>
  .st-updates {
    justify-content: flex-start;
    gap: 8px;
    min-height: var(--urd-row);
    padding-inline: 0.6rem;
    font-size: var(--urd-text-body);
  }

  .st-mark {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--urd-color-mark);
  }
</style>
