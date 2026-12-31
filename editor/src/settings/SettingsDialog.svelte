<script>
  /** Urd's own settings on a phone: over the whole screen, the computer's panel under a head with «Close». */
  import SettingsPanel from '../panels/SettingsPanel.svelte';
  import { ta } from '$engine/i18n.js';
  import PanelHead from '../lib/kit/PanelHead.svelte';
  import { fadingDialog, dialogOut } from '../lib/motion.svelte.js';

  let { onclose } = $props();
  let dialogEl = $state(null);

  const opener = document.activeElement;
  const close = () => dialogEl?.close();

  /** Every way of closing ends here: the focus goes back to what had it, or to «More» when that is gone. */
  function onClosed() {
    const back = opener instanceof HTMLElement && opener.isConnected && opener !== document.body ? opener : document.querySelector('[data-opens-sheet="more"]');
    back?.focus({ preventScroll: true });
    onclose?.();
  }

  $effect(() => {
    if (dialogEl && !dialogEl.open) dialogEl.showModal();
  });
</script>

<dialog class="st-overlay dx dx-large" bind:this={dialogEl} use:fadingDialog out:dialogOut|global aria-label={ta('settings.title')} onclose={onClosed}>
  <div class="st-card">
    <PanelHead bar name={ta('settings.title')} onclose={close} inWords />
    <SettingsPanel />
  </div>
</dialog>

<style>
  .st-overlay {
    position: fixed;
    inset: 0;
    box-sizing: border-box;
    width: calc(100vw / var(--urd-zoom-here));
    max-width: none;
    height: calc(100vh / var(--urd-zoom-here));
    max-height: none;
    margin: 0;
    padding: 0;
    color: var(--urd-color-text);
    background: transparent;
    border: 0;
    font-family: var(--urd-font-ui);
  }

  .st-overlay[open] {
    display: grid;
  }

  .st-overlay::backdrop {
    background: var(--urd-scrim);
  }

  .st-card {
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
    background: var(--urd-color-surface);
  }

  .st-card > :global(.st-panel) {
    padding-top: 12px;
  }
</style>
