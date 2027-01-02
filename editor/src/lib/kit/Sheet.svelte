<script>
  /* What the phone and the tablet layout open: a sheet over the page's lower half or down from the window's top, or a column at its left or right, as `from` says. */
  // Its tip is named by `tip`, and `down` is how far a finger holds it (`held`) from its place. A column `over` the page lies on it, `fill` over all of it.
  import { sheetMotion } from '../motion.svelte.js';
  import SheetTip from './SheetTip.svelte';
  let { from = 'bottom', over = false, fill = false, as = 'aside', tip = '', tall = undefined, height = undefined, down = 0, held = false, hidden = false, onpull = undefined, onend = undefined, class: own = '', el = $bindable(null), children, ...rest } = $props();
  const wide = $derived(from === 'left' || from === 'right');
</script>

<svelte:element this={as} bind:this={el} class="sheet from-{from} {own}" class:over class:fill class:held class:hidden {...rest} transition:sheetMotion={{ from, held }}
  style:height={!wide && height ? `${height}px` : undefined} style:translate={!wide && down ? `0 ${down}px` : undefined}>
  {#if from === 'bottom'}<SheetTip label={tip} expanded={tall} {onpull} {onend} />{/if}
  {@render children()}
  {#if from === 'top'}<SheetTip foot label={tip} {onpull} {onend} />{/if}
</svelte:element>

<style>
  .sheet {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    font-size: var(--urd-text-body);
    white-space: normal;
    color: var(--urd-color-text);
    background: var(--urd-color-surface);
    border: 0 solid var(--urd-color-edge);
  }

  .sheet.hidden {
    display: none;
  }

  .from-bottom {
    position: absolute;
    inset: auto 0 0;
    z-index: 305;
    width: auto;
    border-width: 1px 0 0;
    border-radius: var(--urd-radius-float) var(--urd-radius-float) 0 0;
    box-shadow: var(--urd-shadow-window);
  }

  .from-top {
    position: fixed;
    inset: 0 0 auto;
    z-index: 306;
    height: min(712px, calc(calc(100vh / var(--urd-zoom-here)) - 132px));
    min-height: min(240px, calc(100vh / var(--urd-zoom-here)));
    border: solid var(--urd-color-edge);
    border-width: 0 0 1px;
    border-radius: 0 0 var(--urd-radius-float) var(--urd-radius-float);
    box-shadow: var(--urd-shadow-window);
  }

  :is(.from-bottom, .from-top):not(.held) {
    transition: height var(--urd-motion-open) ease-out, translate var(--urd-motion-open) ease-out;
  }

  .from-left,
  .from-right {
    flex: none;
    overflow: hidden;
    width: 320px;
    border-width: 0 1px 0 0;
    border-color: var(--urd-wash-2);
  }

  .from-left.over {
    position: absolute;
    inset: 0 auto 0 0;
    z-index: 30;
    border: solid var(--urd-color-edge);
    border-width: 0 1px 0 0;
    box-shadow: var(--urd-shadow-window);
  }

  .from-left.fill {
    right: 0;
    z-index: 299;
    width: auto;
    border-width: 0;
    box-shadow: none;
  }

  .from-right {
    position: relative;
    z-index: 305;
    order: 2;
    width: min(390px, calc(60vw / var(--urd-zoom-here)));
    border-width: 0 0 0 1px;
  }

  /* A panel's head, tabs and content in it: every head is as high as one with buttons in it, and the content scrolls under it */
  .sheet > :global(.column-head) {
    margin: 0;
    padding: 4px 4px 4px 16px;
  }

  .from-bottom > :global(.column-head) {
    padding: 0 14px 0 16px;
  }

  .sheet > :global(.column-head > .line:only-child) {
    align-items: center;
    min-height: 44px;
  }

  .sheet > :global(.dest-tabs) {
    flex: none;
    margin: 4px 14px 8px;
  }

  /* The room under the head, which a picker that covers a panel fills */
  .sheet > :global(.sheet-room) {
    position: relative;
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-height: 0;
  }

  .sheet :global(.sheet-body) {
    flex: 1 1 auto;
    padding: 4px 8px 20px;
  }

  .sheet :global(.sheet-body:has(> .panel-body)) {
    padding-inline: 14px;
  }

  @media (prefers-reduced-motion: reduce) {
    :is(.from-bottom, .from-top):not(.held) {
      transition: none;
    }
  }
</style>
