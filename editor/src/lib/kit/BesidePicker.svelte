<script>
  /* What a row of the settings opens to choose from: a frame beside the settings with its `name`, its content and «Cancel» and «Done». */
  import { getContext, onMount, tick, untrack } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { menu } from '../../menu/state.svelte.js';
  import { boxIn, zoomOf } from '../chrome-zoom.js';
  import { placeBesidePane } from '../menu-place.js';
  import { menuMotion } from '../motion.svelte.js';
  import Button from './Button.svelte';
  import ScrollArea from './ScrollArea.svelte';
  /* Where it `covers` the settings, on a phone and in a sheet at the window's foot, it is a child of their box and their head has its name and the way back. */

  // `oncancel` is «Cancel» and Escape; `ondone` is «Done», a press or the focus outside it, and, where it covers, Escape and the way back.
  /* `opener` is the control pressed, `tools` stands still under the name, as a search field, and `foot` at the buttons' left. */
  let { name, oncancel, ondone, opener: pressed = null, tools = undefined, foot = undefined, children, width = 300 } = $props();
  const ed = getContext('urd-editor');

  const PANES = '.block-menu, .settings-place, .sheet, .panel';
  /** The control it was opened by, which the focus goes back to: the one pressed, else what had the focus; and the row that stands open. */
  const opener = untrack(() => pressed) ?? (typeof document === 'undefined' || document.activeElement === document.body ? null : document.activeElement);
  const OPENERS = '[aria-haspopup="dialog"][aria-expanded="true"]';
  let mark = $state(null);
  let el = $state(null);
  let pos = $state({ left: 0, top: 0 });
  /** Set as it starts to fade, when it answers nothing more. */
  let leaving = $state(false);
  const pane = $derived(mark?.closest(PANES) ?? null);
  const covers = $derived(Boolean(ed?.phoneLayout || pane?.matches('.sheet.from-bottom')));

  function place() {
    if (!el || covers) return;
    const zoom = zoomOf(el);
    const box = (rect) => (rect ? boxIn(rect, zoom) : null);
    const view = { w: document.documentElement.clientWidth / zoom, h: document.documentElement.clientHeight / zoom };
    const at = box((opener?.isConnected ? opener : mark.parentElement).getBoundingClientRect());
    pos = placeBesidePane(pane ? box(pane.getBoundingClientRect()) : at, at, { w: el.offsetWidth, h: el.offsetHeight }, view, { cover: box(ed?.selectionOnScreen?.()) });
  }

  /** In the top layer over the page, in place as it and the settings change size and as what is around it scrolls. */
  function stand(node) {
    untrack(() => { if (!covers) node.showPopover?.(); });
    const sizes = new ResizeObserver(place);
    sizes.observe(node);
    if (pane) sizes.observe(pane);
    const onScroll = (event) => { if (!node.contains(event.target)) place(); };
    document.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', place);
    return () => {
      sizes.disconnect();
      document.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', place);
    };
  }

  // The focus goes to what is chosen in it, else to its first control, on touch never a field, which brings up the keyboard; and back once it is gone.
  onMount(() => {
    tick().then(() => (el?.querySelector('[aria-pressed="true"], [aria-checked="true"]') ?? el?.querySelector(covers || ed?.touchLayout ? 'button' : 'input, button') ?? el)?.focus({ preventScroll: true }));
    return () => { if (covers) tick().then(goBack); };
  });

  function goBack() {
    const now = document.activeElement;
    if ((!now || now === document.body) && opener?.isConnected) opener.focus({ preventScroll: true });
  }

  /** The focus goes back to the control it was opened by, unless it has gone on by itself. */
  function leave() {
    leaving = true;
    const now = document.activeElement;
    if ((now === document.body || el?.contains(now)) && opener?.isConnected) opener.focus({ preventScroll: true });
  }

  const done = () => { if (!leaving) ondone(); };
  const cancel = () => { if (!leaving) oncancel(); };

  // While it covers the settings their head has its name and the way back.
  $effect(() => {
    if (!covers || leaving) return;
    const mine = { name, go: done };
    menu.covered = mine;
    return () => { if (untrack(() => menu.covered?.go) === done) menu.covered = null; };
  });

  $effect(() => {
    if (leaving) return;
    // What is open in it, and a dialog over it, answers Escape before it does.
    const onKey = (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
      if (el?.querySelector(':popover-open') || document.querySelector('dialog:modal')) return;
      event.preventDefault();
      event.stopPropagation();
      if (covers) done();
      else cancel();
    };
    // A press on the row it was opened by is that row's own, which closes it. The keyboard's focus gone on is as a press outside.
    const onAway = (event) => {
      if (covers || !(event.target instanceof Element)) return;
      if (el?.contains(event.target) || opener?.contains(event.target) || event.target.closest(`dialog, ${OPENERS}`)) return;
      done();
    };
    // A press in the preview never reaches this document: the focus goes there.
    const onBlur = () => setTimeout(() => { if (!covers && document.activeElement instanceof HTMLIFrameElement) done(); });
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onAway, true);
    document.addEventListener('focusin', onAway, true);
    window.addEventListener('blur', onBlur);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onAway, true);
      document.removeEventListener('focusin', onAway, true);
      window.removeEventListener('blur', onBlur);
    };
  });
</script>

<span hidden bind:this={mark}></span>
{#if mark}
  <div class="beside-picker" class:covers role="dialog" aria-label={name} tabindex="-1" popover={covers ? undefined : 'manual'} data-tip="" bind:this={el}
    style={covers ? undefined : `left: ${pos.left}px; top: ${pos.top}px; width: ${width}px`} transition:menuMotion|global onintrostart={() => (leaving = false)} onoutrostart={leave} {@attach stand}>
    {#if !covers}<h2 class="name">{name}</h2>{/if}
    {#if tools}<div class="tools">{@render tools()}</div>{/if}
    <ScrollArea class="beside-body">{@render children()}</ScrollArea>
    {#if !covers}
      <div class="foot">
        {@render foot?.()}
        <span class="space"></span>
        <Button kind="outlined" onclick={cancel}>{ta('confirm.cancel')}</Button>
        <Button kind="accent" onclick={done}>{ta('pic.done')}</Button>
      </div>
    {/if}
  </div>
{/if}

<style>
  .beside-picker {
    position: fixed;
    inset: auto;
    z-index: 400;
    display: flex;
    flex-direction: column;
    max-width: calc(100vw / var(--urd-zoom-here) - 16px);
    max-height: calc(100vh / var(--urd-zoom-here) - 16px);
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    overflow: hidden;
    font-size: var(--urd-text-body);
    color: var(--urd-color-text);
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-color-edge);
    border-radius: var(--urd-radius-float);
    box-shadow: var(--urd-shadow-menu);
    outline: none;
  }

  /* In the settings' own place, under their head */
  .beside-picker.covers {
    position: absolute;
    inset: 0;
    z-index: 1;
    max-width: none;
    max-height: none;
    border: 0;
    border-radius: 0;
    box-shadow: none;
  }

  /* What it covers is out of sight and out of reach */
  :global(:has(> .beside-picker.covers) > :not(.beside-picker)) {
    visibility: hidden;
  }

  .name {
    flex: none;
    margin: 0;
    padding: 14px 16px 6px;
    font-size: var(--urd-text-body);
    font-weight: 600;
    line-height: 1.3;
  }

  .tools {
    flex: none;
    padding: 4px 12px 8px;
  }

  .beside-picker > :global(.beside-body) {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-auto-rows: max-content;
    align-content: start;
    gap: 6px;
    padding: 4px 8px 12px;
  }

  /* Pictures stand in line with the rows' names */
  .beside-picker > :global(.beside-body > .look-choice) {
    padding-inline: 8px;
  }

  .covers > :global(.beside-body) {
    padding-inline: calc(var(--settings-pad, 12px) - 8px);
  }

  .foot {
    flex: none;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border-top: 1px solid var(--urd-wash-2);
  }

  .space {
    flex: 1;
  }
</style>
