<script>
  /* A window over the canvas: it opens by the tab it came from or where it was dragged, kept inside the editor's window, and its head drags it. */
  import { clampPlace, placeByTab } from './menu-place.js';
  import { menuMotion } from './motion.svelte.js';
  import { chromeZoomState } from './zoom-state.svelte.js';
  let { label, place = null, anchor = null, width = 380, onmove, onenter = undefined, onleave = undefined, head, children, class: own = '', el = $bindable(null) } = $props();

  /** The window's own size, and the chrome's zoom it is drawn at (.float-window): its place is on screen and set in its own px. */
  let size = $state({ w: width, h: 320 });
  const zoom = chromeZoomState();
  let view = $state({ w: typeof innerWidth === 'number' ? innerWidth : 1280, h: typeof innerHeight === 'number' ? innerHeight : 800 });
  let dragging = $state(false);
  const seen = $derived({ w: size.w * zoom.value, h: size.h * zoom.value });
  const pos = $derived(place ? clampPlace(place, seen, view) : placeByTab(anchor, seen, view, { beside: anchor?.beside === true }));

  $effect(() => {
    if (!el) return;
    const observer = new ResizeObserver(() => { size = { w: el.offsetWidth, h: el.offsetHeight }; });
    observer.observe(el);
    return () => observer.disconnect();
  });

  function dragHead(event) {
    if (event.button !== 0 || event.target.closest('button, input, label')) return;
    event.preventDefault();
    const grip = event.currentTarget;
    const start = { x: event.clientX, y: event.clientY, left: pos.left, top: pos.top };
    grip.setPointerCapture(event.pointerId);
    dragging = true;
    const move = (e) => onmove(clampPlace({ left: start.left + (e.clientX - start.x), top: start.top + (e.clientY - start.y) }, seen, view));
    const end = () => {
      grip.removeEventListener('pointermove', move);
      grip.removeEventListener('pointerup', end);
      grip.removeEventListener('pointercancel', end);
      dragging = false;
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', end);
    grip.addEventListener('pointercancel', end);
  }
</script>

<svelte:window onresize={() => { view = { w: innerWidth, h: innerHeight }; }} />

<div class="float-window {own}" class:dragging role="dialog" aria-label={label} bind:this={el} onpointerenter={onenter} onpointerleave={onleave}
  style="left: {pos.left / zoom.value}px; top: {pos.top / zoom.value}px; width: {Math.min(width, (view.w - 16) / zoom.value)}px" transition:menuMotion>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="float-head" onpointerdown={dragHead}>{@render head()}</div>
  {@render children()}
</div>

<style>
  .float-window {
    position: fixed;
    z-index: 310;
    display: flex;
    flex-direction: column;
    max-height: calc(calc(100vh / var(--urd-zoom-here)) - 16px);
    border: 1px solid var(--urd-wash-3);
    border-radius: 11px;
    background: var(--urd-color-surface);
    box-shadow: var(--urd-shadow-window);
    color: var(--urd-color-text);
    font-family: var(--urd-font-body, system-ui, -apple-system, "Segoe UI", sans-serif);
  }

  .float-head {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.5rem 0.5rem 0.4rem 0.7rem;
    cursor: grab;
    touch-action: none;
    user-select: none;
  }

  .dragging .float-head {
    cursor: grabbing;
  }
</style>
