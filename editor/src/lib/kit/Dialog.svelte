<script>
  /* A window that takes the whole admin while it is open: its name, its `tools` and its cross over its content, and its buttons at the `foot`. */
  // The cross, Escape and a press outside it close it, and `onclose` hears it once it has faded out. Its content asks the container `urd-window` for its width.
  import { ta } from '$engine/i18n.js';
  import { fadingDialog, dialogOut } from '../motion.svelte.js';
  import { FOCUSABLE } from '../focus-home.js';
  import { ICONS } from '../icons.js';
  import IconButton from './IconButton.svelte';
  let { name, label = name, width = 560, height = 0, large = false, tools = undefined, foot = undefined, onclose = undefined, children, class: own = '', el = $bindable(null) } = $props();

  /** A press that both starts and ends outside the card closes the window; a drag out of the card does not. */
  let downOutside = false;

  // The focus starts in the content, or at the buttons under it, before the head's own controls.
  $effect(() => {
    if (!el || el.open) return;
    el.showModal();
    for (const node of el.querySelectorAll(FOCUSABLE)) {
      if (!node.closest('.card > header')) node.focus();
      if (node === document.activeElement && !node.closest('.card > header')) return;
    }
  });
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog class="dx modal {own}" class:dx-large={large} bind:this={el} use:fadingDialog out:dialogOut|global aria-label={label} {onclose}
  onpointerdown={(event) => (downOutside = event.target === event.currentTarget)}
  onclick={(event) => downOutside && event.target === event.currentTarget && el.close()}>
  <div class="card" style:width="min({width}px, 100%)" style:height={height ? `min(${height}px, 100%)` : undefined}>
    <header class="kit"><h2>{name}</h2>{#if tools}{@render tools()}{:else}<span class="space"></span>{/if}<IconButton icon={ICONS.cross} quiet label={ta('ui.close')} onclick={() => el.close()} /></header>
    {@render children()}
    {#if foot}<footer class="kit">{@render foot()}</footer>{/if}
  </div>
</dialog>

<style>
  .modal {
    container: urd-window / inline-size;
    position: fixed;
    inset: 0;
    box-sizing: border-box;
    width: calc(100vw / var(--urd-zoom-here));
    max-width: none;
    height: calc(100vh / var(--urd-zoom-here));
    max-height: none;
    margin: 0;
    padding: 16px;
    color: var(--urd-color-text);
    background: transparent;
    border: 0;
  }

  .modal[open] {
    display: grid;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    place-items: center;
  }

  .modal::backdrop {
    background: var(--urd-scrim);
  }

  .card {
    display: flex;
    flex-direction: column;
    gap: 12px;
    max-height: 100%;
    min-height: 0;
    box-sizing: border-box;
    padding: 12px 18px 18px;
    overflow: hidden;
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-wash-3);
    border-radius: var(--urd-radius-float);
    box-shadow: var(--urd-shadow-window);
  }

  header {
    flex: none;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-right: -6px;
  }

  h2 {
    margin: 0;
    font-size: var(--urd-text-title);
    font-weight: 600;
  }

  .space {
    flex: 1;
  }

  footer {
    flex: none;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
  }
</style>
