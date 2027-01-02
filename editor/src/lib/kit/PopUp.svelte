<script>
  /* What opens at a control: the frame, the place and the ways to close that a menu, a dropdown's list and a picker share. */
  // `trigger` draws the control and spreads `press` on its button. With a `width` the pop-up keeps inside the pane the control stands in.
  import { flushSync, getContext, setContext, tick, untrack } from 'svelte';
  import { createAttachmentKey } from 'svelte/attachments';
  import { lingering, menuMotion } from '../motion.svelte.js';
  import { nativeAnchoring, anchorName, namePane } from '$engine/anchored.js';
  import { zoomOf, boxIn } from '../chrome-zoom.js';
  import { placePop } from '../menu-place.js';
  import { closesPop, keptFromLabel } from '../pop-rules.js';
  // `end` sets the right edges level, `beside` stands it beside the pop-up its control is in, `grows` moves it up where it does not fit, and `max` is its height.
  let { trigger, children, width = 0, max = 0, end = false, beside = false, grows = false, overPage = false, open = $bindable(false), onopen = undefined, onclose = undefined,
    /* Its content scrolls under a fade, in a ScrollArea of the class `pop-body`, with what stands over it in the same `pop-in`. */
    fades = false,
    /* It hangs under a bar, and with `end` at the window's right edge. */
    bar = false,
    /* It opens with the caret in its field, the one with `autofocus`. */
    caret = false,
    /* Goes from an inner view back to the one it was opened from, true where it did: Escape's step before the pop-up closes. */
    stepBack = undefined,
    class: own = '', ...rest } = $props();

  const native = nativeAnchoring();
  const anchor = anchorName('urd-pop');
  const popId = anchor.slice(2);
  /** The pop-up its control is in, which one `beside` it stands at; each has a name of its own, since a menu can open from a menu beside another. */
  const around = getContext('kit-pop');
  const card = `${anchor}-card`;
  setContext('kit-pop', card);
  const PANES = '.beside-picker, .panel-body, .block-menu-body';
  let at = $state(null);
  let el = $state(null);
  let pos = $state({ left: 0, top: 0, at: 0 });
  /** The contents stay drawn while the closing pop-up fades out. */
  const drawn = lingering(() => open);
  const hold = (node) => {
    at = node;
    return () => { at = null; };
  };
  const press = $derived({
    'aria-expanded': open,
    [HOLD]: hold,
    ...(native ? { popovertarget: popId, style: `anchor-name: ${anchor}` } : { onclick: () => (open ? shut() : begin()) }),
  });

  /** Whether the pop-up has opened and not closed since, which `open` set from outside is measured against. */
  let stands = false;

  function begin() {
    if (stands) return;
    stands = true;
    onopen?.();
    if (width && !beside) namePane(at, true);
    open = true;
    if (caret && !native) tick().then(() => el?.querySelector('[autofocus]')?.focus());
  }

  function shut() {
    if (!stands) return;
    stands = false;
    if (width && !beside) namePane(at, false);
    open = false;
    onclose?.();
  }

  /** Whether the focus stands in it as `open` closes it from outside, read before its content goes; the browser's popover gives the focus back itself. */
  let heldFocus = false;
  $effect.pre(() => {
    if (open || native) return;
    heldFocus = stands && Boolean(el?.contains(document.activeElement));
  });

  // `open` set from outside opens and closes it as a press does.
  $effect(() => {
    const on = open;
    untrack(() => {
      if (on === stands || !at) return;
      if (native && el?.matches(':popover-open') !== on) {
        if (on) el.showPopover({ source: at });
        else el.hidePopover();
      }
      (on ? begin : shut)();
      if (!on && heldFocus) at.focus();
    });
  });

  export function show() {
    if (open) return;
    if (native) el?.showPopover({ source: at });
    begin();
  }

  export function close() {
    if (!open) return;
    if (native) return el?.hidePopover();
    const inside = el?.contains(document.activeElement);
    shut();
    if (inside) at?.focus();
  }

  /** Whether nothing held the focus as it opened: a key alone opened it. */
  let fromNowhere = false;

  /** A field that takes the caret is drawn before the pop-up shows. One opened in another pop-up, or by a key alone, gives the focus to its control as it closes. */
  function beforeToggle(event) {
    if (event.target !== el) return;
    if (event.newState === 'open') fromNowhere = document.activeElement === document.body;
    if (event.newState === 'open' && caret && !open) {
      begin();
      flushSync();
    }
    if (event.newState === 'closed' && (fromNowhere || at?.closest('.pop')) && el.contains(document.activeElement)) at.focus();
  }

  /** The place where the browser sets none: measured on screen, and set in the pop-up's own px, zoomed with the chrome. */
  function place() {
    if (!at || !el) return;
    const zoom = zoomOf(el);
    const box = (node) => (node ? boxIn(node.getBoundingClientRect(), zoom) : null);
    const from = box(at);
    pos = {
      ...placePop(from, { w: el.offsetWidth, h: el.offsetHeight }, { w: document.documentElement.clientWidth / zoom, h: document.documentElement.clientHeight / zoom },
        { end, grows, pane: width ? box(at.closest(PANES)) : null, card: beside ? box(at.closest('.pop')) : null }),
      at: from.right - from.left,
    };
  }

  /** Follows the pop-up's size and any scroll outside it, so it stays at its control and in the window as it grows. */
  function follow(node) {
    const sizes = new ResizeObserver(place);
    sizes.observe(node);
    const onScroll = (event) => { if (!node.contains(event.target)) place(); };
    document.addEventListener('scroll', onScroll, true);
    untrack(place);
    return () => {
      sizes.disconnect();
      document.removeEventListener('scroll', onScroll, true);
    };
  }

  // A press in a frame such as the preview never reaches this document; the focus going there closes the pop-up. A file dialog takes the focus and closes nothing.
  $effect(() => {
    if (!open) return;
    const onBlur = () => setTimeout(() => { if (document.activeElement instanceof HTMLIFrameElement) close(); });
    // Escape closes the innermost pop-up alone, and what stands around it stays open, a dialog too. The browser closes its own.
    const onKey = (event) => {
      if (!closesPop(event, el?.querySelector(native ? '.pop:popover-open' : '.pop'))) return;
      event.stopPropagation();
      if (stepBack?.()) {
        event.preventDefault();
        return;
      }
      if (native) return;
      event.preventDefault();
      close();
    };
    const onDown = (event) => { if (!native && !el?.contains(event.target) && !at?.contains(event.target)) shut(); };
    window.addEventListener('blur', onBlur);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onDown, true);
    return () => {
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onDown, true);
    };
  });

  function keepClick(event) {
    if (keptFromLabel(event.target, el)) event.preventDefault();
  }
  const sizes = $derived(`${width ? `--pop-w: ${width}px; ` : ''}${max ? `--pop-max: ${max}px; ` : ''}`);
</script>

<script module>
  /** The key under which `press` takes hold of the button it is spread on. */
  const HOLD = createAttachmentKey();
</script>

{@render trigger(press)}
{#if native}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="pop anchored {own}" class:fades class:bar class:sized={width} class:end class:beside class:grows class:over-page={overPage} id={popId} popover="auto" data-tip="" bind:this={el}
    style="{sizes}position-anchor: {anchor}; anchor-name: {card}{beside && around ? `; --pop-beside: ${around}` : ''}" onbeforetoggle={beforeToggle} ontoggle={(event) => { if (event.target === el) (event.newState === 'open' ? begin : shut)(); }} onclick={keepClick} {...rest}>
    {#if drawn.shown}{@render children()}{/if}
  </div>
{:else if open}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="pop {own}" class:fades class:bar class:sized={width} class:over-page={overPage} data-tip="" bind:this={el} style="{sizes}left: {pos.left}px; top: {pos.top}px; --pop-at: {pos.at}px" transition:menuMotion onclick={keepClick} {@attach follow} {...rest}>
    {@render children()}
  </div>
{/if}

<style>
  .pop {
    --pop-window: calc(100dvh / var(--urd-zoom-here) - 16px);
    position: fixed;
    z-index: 100050;
    min-width: max(160px, var(--pop-at, 0px));
    max-height: min(var(--pop-max, var(--pop-window)), var(--pop-window));
    box-sizing: border-box;
    padding: 6px;
    overflow-y: auto;
    overscroll-behavior: contain;
    color: var(--urd-color-text);
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-float-edge);
    border-radius: var(--urd-radius-float);
    box-shadow: var(--urd-shadow-menu);
  }

  .pop.sized {
    width: var(--pop-w);
    min-width: 0;
  }

  /* A menu's rows under each other */
  .pop > :global([data-menu]) {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
    white-space: normal;
  }

  /* The room inside its edge is its ScrollArea's */
  .pop.fades {
    display: flex;
    flex-direction: column;
    padding: 0;
    overflow: hidden;
  }

  .pop.fades > :global(.pop-in) {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }

  .pop.fades > :global(.pop-in > .column-head) {
    padding: 8px 8px 4px 16px;
  }

  .pop.fades > :global(.pop-in > .pop-body) {
    padding: 6px;
  }

  /* The words and icons of a menu, whatever size those of the bar's own buttons have */
  .pop.bar {
    --urd-icon: 16px;
    --urd-icon-line: 1.5;
    margin-top: 14px;
    font-size: var(--urd-text-body);
    white-space: normal;
  }

  /* Every pop-up inside this one has its edge too */
  .pop.over-page {
    --urd-float-edge: var(--urd-color-edge);
  }

  @supports (anchor-name: --a) {
    .anchored {
      inset: auto;
      min-width: max(160px, anchor-size(width));
      margin: 4px 0 0;
      position-area: block-end span-inline-end;
      transition: opacity var(--urd-motion-open) ease, transform var(--urd-motion-open) ease, display var(--urd-motion-open) allow-discrete, overlay var(--urd-motion-open) allow-discrete;
    }

    .anchored:not(:popover-open) {
      display: none;
      opacity: 0;
      transform: translateY(-4px);
    }

    @starting-style {
      .anchored:popover-open {
        opacity: 0;
        transform: translateY(-4px);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .anchored { transition: none; }
    }

    .anchored.end {
      position-area: block-end span-inline-start;
    }

    /* Kept inside the pane its control stands in, --urd-pane, which namePane names while the pop-up is open, and always inside the window */
    .anchored.sized {
      --pop-left: calc(anchor(--urd-pane left, 0px) + 8px);
      --pop-right: calc(anchor(--urd-pane right, calc(100vw / var(--urd-zoom-here))) - var(--pop-w) - 8px);
      top: anchor(bottom);
      left: max(8px, min(clamp(var(--pop-left), anchor(left), var(--pop-right)), 100% - var(--pop-w) - 8px));
      min-width: 0;
      position-area: none;
    }

    .anchored.sized.end {
      left: max(8px, min(clamp(var(--pop-left), calc(anchor(right) - var(--pop-w)), var(--pop-right)), 100% - var(--pop-w) - 8px));
    }

    .anchored.sized.bar.end {
      right: 8px;
      left: auto;
    }

    /* Its first row is level with the row that opens it, the frame's edge and padding standing above */
    .anchored.sized.beside {
      top: anchor(top);
      left: anchor(var(--pop-beside, --urd-pop-card) right);
      margin: -7px 0 0 4px;
    }

    @supports (position-try-fallbacks: flip-block) {
      .anchored {
        position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
      }

      .anchored.sized {
        position-try-fallbacks: flip-block, --pop-fit;
      }

      .anchored.sized.grows {
        position-try-fallbacks: --pop-fit, flip-block;
      }

      .anchored.sized.beside {
        position-try-fallbacks: --pop-beside-fit, flip-inline, --pop-beside-fit flip-inline, --pop-over-card, --pop-over-card-fit;
      }
    }
  }
</style>
