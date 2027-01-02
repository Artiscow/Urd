<script>
  /* The line over the page's top as words every screen shares are pressed in the phone view: it says that they change everywhere, and leaves by itself. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { floatMotion } from '../lib/motion.svelte.js';
  import { textBarState } from '../state/text-bar.svelte.js';
  import { chromeZoomState } from '../lib/zoom-state.svelte.js';
  import { sharedWordsState } from '../state/shared-words.svelte.js';
  const ed = getContext('urd-editor');
  const zoom = chromeZoomState();
  /** What the text strip covers of the page's top, once the page has slid down from under it. */
  const strip = $derived(textBarState.blockId && ed.textStrip && !textBarState.folded ? textBarState.height : 0);
  const covered = $derived(Math.max(0, strip - textBarState.slide / zoom.value));
  const shown = $derived(sharedWordsState.blockId !== null && sharedWordsState.blockId === ed.selectedBlock?.blockId && ed.viewMode === 'mobile' && ed.chromeVisible && !ed.looking);
</script>

<!-- The region stands before its words do, so a screen reader hears them come -->
<div class="words-room" role="status">
  {#if shown}
    <p class="words-line" style:--covered="{covered}px" transition:floatMotion>{ta('words.changes')} <b>{ta('words.everywhere')}</b></p>
  {/if}
</div>

<style>
  /* Over the page and never in the way of a press on it; the line stays at the top where the stage pans, clear of the text strip */
  .words-room {
    position: absolute;
    inset: calc(var(--phone-status, 0px) * var(--stage-scale, 1)) 0 0;
    z-index: 3;
    pointer-events: none;
  }

  .words-line {
    position: sticky;
    top: calc(10px + var(--covered, 0px));
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 0.35em;
    min-height: 40px;
    margin: 10px 12px 0;
    padding: 4px 12px;
    border: 1px solid var(--urd-color-edge);
    border-radius: var(--urd-radius-float);
    background: var(--urd-color-raised, var(--urd-color-surface));
    box-shadow: var(--urd-shadow-menu);
    color: var(--urd-color-text);
    font-size: var(--urd-text-body);
  }
</style>
