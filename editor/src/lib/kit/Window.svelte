<script>
  /* A window over the canvas: it opens by the tab it came from or where it was dragged, kept inside the editor's window, and its head drags it. */
  // The head has its name, what stands after the name (`aside`), its `tools` and its cross; `bare` leaves the body's scrolling to its content.
  import { ta } from '$engine/i18n.js';
  import { followPointer } from '../follow-pointer.js';
  import { clampPlace, placeByTab } from '../menu-place.js';
  import { menuMotion } from '../motion.svelte.js';
  import { chromeZoomState } from '../zoom-state.svelte.js';
  import { ICONS } from '../icons.js';
  import IconButton from './IconButton.svelte';
  import ScrollArea from './ScrollArea.svelte';
  let { name, place = null, anchor = null, width = 420, onmove, onclose, aside = undefined, tools = undefined, bare = false,
    /* The phone layout's form, which fills the screen and stands still. */
    full = false,
    children, class: own = '', el = $bindable(null) } = $props();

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
    if (full || event.button !== 0 || event.target.closest('button, input, label')) return;
    event.preventDefault();
    const start = { x: event.clientX, y: event.clientY, left: pos.left, top: pos.top };
    dragging = true;
    followPointer(event, (e) => onmove(clampPlace({ left: start.left + (e.clientX - start.x), top: start.top + (e.clientY - start.y) }, seen, view)), () => { dragging = false; });
  }
</script>

<svelte:window onresize={() => { view = { w: innerWidth, h: innerHeight }; }} />

<!-- A frame is no `.kit` part itself, only its head, so contents the kit has not taken over yet keep their look in it -->
<div class="float-window {own}" class:dragging class:full role="dialog" aria-label={name} bind:this={el}
  style={full ? undefined : `left: ${pos.left / zoom.value}px; top: ${pos.top / zoom.value}px; width: ${Math.min(width, (view.w - 16) / zoom.value)}px`} transition:menuMotion>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="kit float-head" onpointerdown={dragHead}>
    {#if !full}<span class="grip" aria-hidden="true">{@html ICONS.grip}</span>{/if}
    <h2>{name}</h2>
    {@render aside?.()}
    <span class="space"></span>
    {@render tools?.()}
    <IconButton icon={ICONS.cross} quiet label={ta('ui.close')} onclick={onclose} />
  </div>
  {#if bare}{@render children()}{:else}<ScrollArea class="float-body">{@render children()}</ScrollArea>{/if}
</div>

<style>
  .float-window {
    --urd-float-edge: var(--urd-color-edge);
    position: fixed;
    z-index: 310;
    display: flex;
    flex-direction: column;
    max-height: calc(calc(100vh / var(--urd-zoom-here)) - 16px);
    box-sizing: border-box;
    border: 1px solid var(--urd-float-edge);
    border-radius: var(--urd-radius-float);
    background: var(--urd-color-surface);
    box-shadow: var(--urd-shadow-window);
    color: var(--urd-color-text);
    font-family: var(--urd-font-ui);
  }

  .float-window.full {
    inset: 0;
    max-height: none;
    border: 0;
    border-radius: 0;
    box-shadow: none;
  }

  .float-head {
    flex: none;
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    box-sizing: border-box;
    padding: 0 6px 0 8px;
    cursor: grab;
    touch-action: none;
    user-select: none;
  }

  .full > .float-head {
    min-height: 56px;
    padding: 0 4px 0 16px;
    border-bottom: 1px solid var(--urd-wash-2);
    cursor: default;
    touch-action: auto;
  }

  .dragging .float-head {
    cursor: grabbing;
  }

  .grip {
    display: grid;
    color: var(--urd-color-quiet);
  }

  h2 {
    margin: 0;
    font-size: var(--urd-text-title);
    font-weight: 600;
  }

  .space {
    flex: 1;
  }

  .float-window > :global(.float-body) {
    padding: 6px;
  }
</style>
