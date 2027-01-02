<script>
  /* The text tools in a box of two rows over the text: where the owner chose it in Urd settings, and in the phone layout. Else the strip (TextStrip.svelte). */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import TextTools from './TextTools.svelte';
  import { boxWords } from './text-strip.js';
  import { placeClearOf } from './menu-place.js';
  import { textBarState as bar } from '../state/text-bar.svelte.js';
  import { canvasBarState } from '../state/canvas-bar.svelte.js';
  import { menuMotion } from './motion.svelte.js';
  import { chromeZoomState } from './zoom-state.svelte.js';

  const ed = getContext('urd-editor');

  let w = $state(0);
  let h = $state(0);
  /** Counted up when the window or the stage changes size, or the stage is panned, so the bar's place is reckoned again. */
  let resized = $state(0);
  /** The chrome's zoom: the bar is placed on screen and set in its own px. */
  const zoom = chromeZoomState();

  const writing = $derived(Boolean(bar.blockId && bar.rect && bar.selection && ed.chromeVisible && !ed.looking));
  const open = $derived(writing && !ed.textStrip);

  /** The stage's box on screen, short of a panel that lies over its left side in the tablet layout. */
  function stageOf(wrap) {
    const { left, top, right, bottom } = wrap.getBoundingClientRect();
    const over = ed.tabletLayout && ed.activePanel && ed.activePanel !== 'properties' ? (ed.panelEl?.getBoundingClientRect().width ?? 0) : 0;
    return { left: left + over, top, right, bottom, width: right - left - over };
  }

  /** The bar's place in the window: the block's box from the canvas's px through the canvas's place and zoom, beside the canvas or above the block. */
  const place = $derived.by(() => {
    void resized;
    const frame = ed.iframeEl;
    const wrap = ed.frameWrapEl;
    if (!open || !frame || !wrap) return null;
    const ir = frame.getBoundingClientRect();
    const stage = stageOf(wrap);
    const s = ed.scale || 1;
    const z = zoom.value;
    const r = bar.rect;
    const block = { left: ir.left + s * r.left, top: ir.top + s * r.top, right: ir.left + s * r.right, bottom: ir.top + s * r.bottom };
    const canvas = { left: Math.max(ir.left, stage.left), right: Math.min(ir.right, stage.right) };
    // In the phone view the block's and the section's bars stand by the canvas too (CanvasBar.svelte): the text bar stands clear of them.
    const at = placeClearOf(block, { w: (w || 440) * z, h: (h || 120) * z }, canvas, stage, [canvasBarState.placed, canvasBarState.sectionPlaced, canvasBarState.navPlaced]);
    // Placed on screen, set in the bar's own zoomed px.
    return { left: at.left / z, top: at.top / z };
  });

  /** The least room beside the phone the bar stands in. */
  const BESIDE_MIN = 300;
  /** The widest the bar may stand, in its own px: the room beside the canvas when it stands beside the phone, else the stage's width. */
  const roomFor = $derived.by(() => {
    void resized;
    const frame = ed.iframeEl;
    const wrap = ed.frameWrapEl;
    if (!open || !frame || !wrap) return BESIDE_MIN;
    const ir = frame.getBoundingClientRect();
    const stage = stageOf(wrap);
    const z = zoom.value;
    // The room placeTextBar asks of a bar beside the canvas: its box, the gap to the canvas and the margin to the stage's edge, a pixel to spare.
    const beside = Math.floor(Math.max(Math.max(ir.left, stage.left) - stage.left, stage.right - Math.min(ir.right, stage.right)) - 22);
    return beside >= BESIDE_MIN * z ? beside / z : Math.floor(stage.width - 16) / z;
  });

  $effect(() => {
    const wrap = ed.frameWrapEl;
    const onMove = () => { resized += 1; };
    window.addEventListener('resize', onMove);
    wrap?.addEventListener('scroll', onMove, { passive: true });
    const ro = wrap ? new ResizeObserver(onMove) : null;
    ro?.observe(wrap);
    return () => {
      window.removeEventListener('resize', onMove);
      wrap?.removeEventListener('scroll', onMove);
      ro?.disconnect();
    };
  });

  // A press in the editor outside the tools and what they open ends the writing, as a press elsewhere on the canvas does.
  $effect(() => {
    if (!writing) return;
    const press = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target || target.closest('.text-bar, .text-strip, .pop, dialog')) return;
      bar.end();
    };
    document.addEventListener('pointerdown', press, true);
    return () => document.removeEventListener('pointerdown', press, true);
  });

  /** A press on the bar keeps the focus where it is, so the text keeps its caret; its fields take it. */
  function keepFocus(event) {
    if (event.target instanceof Element && event.target.closest('input, textarea')) return;
    event.preventDefault();
  }
</script>

{#if open && place}
  <!-- The bar holds the mouse's press so the text keeps its focus; its tools are buttons and fields of their own -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div class="text-bar" role="toolbar" aria-label={ta('tt.toolbar')} tabindex="-1" bind:offsetWidth={w} bind:offsetHeight={h}
    style="left: {place.left}px; top: {place.top}px; max-width: min({roomFor}px, calc(100vw / var(--urd-zoom-here) - 16px))" onmousedown={keepFocus} transition:menuMotion>
    <TextTools words={boxWords(roomFor)} mark />
  </div>
{/if}

<style>
  .text-bar {
    position: fixed;
    z-index: 315;
    box-sizing: border-box;
    width: max-content;
    padding: 4px;
    color: var(--urd-color-text);
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-float-edge);
    border-radius: 8px;
    box-shadow: var(--urd-shadow-menu);
  }
</style>
