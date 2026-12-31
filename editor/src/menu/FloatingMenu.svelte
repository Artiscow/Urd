<script>
  /* The floating menu: a block's or a section's settings beside it, as the Settings panel draws them.
     A tool of the bar opens it small, with one group (`pos.only`). */
  import { menuMotion } from '../lib/motion.svelte.js';
  import { getContext, setContext, onMount } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { BAR_ICONS } from '$engine/bar-tools.js';
  import { ICONS } from '../lib/icons.js';
  import { historyState } from '../state/history.svelte.js';
  import { menu, menuLayout, roomForWide } from './state.svelte.js';
  import { chromeZoom } from '../lib/chrome-zoom.js';
  import ElementMenu from './ElementMenu.svelte';
  import CapabilityAdd from './CapabilityAdd.svelte';
  import BlockActions from './BlockActions.svelte';
  import SectionMenu from '../section/SectionMenu.svelte';
  import MenuSearch from './MenuSearch.svelte';
  import IconButton from '../lib/kit/IconButton.svelte';
  import { keepScroll } from '../lib/scroll-place.js';
  import { chromeZoomState } from '../lib/zoom-state.svelte.js';
  import { adminIcon } from '$engine/admin-icons.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  /** Where the menu stands, on screen; a press outside it or Escape closes it (state/shell.svelte.js). */
  let { pos } = $props();
  /** The chrome's zoom: the menu's place is kept on screen and set in its own px. */
  const zoom = chromeZoomState();
  const { moveBlockMenu, menuBackToBlock } = ed;
  const layout = $derived(menuLayout());
  const only = $derived(pos?.only ?? null);
  /** Where the floating menu was left, for its block or section, as a string (lib/scroll-place.js); a small panel keeps none. */
  const menuPlace = $derived(only || !pos ? null : pos.section ? (ed.activeSectionId ? `menu:float:section:${ed.activeSectionId}` : null) : selectedBlock ? `menu:float:${selectedBlock.blockId}` : null);
  const searchFirst = $derived(!only && menu.shortcutsPref === 'search');
  /** The block's actions step down to a line of their own under the head where the search field stands in a narrow head with them. */
  const actionsBelow = $derived(!only && !searchFirst && layout !== 'wide');
  /** The small panel's name and drawing: the tool's own, as the bar sent them (the drawing by its name in the bar's own list). */
  const onlyTitle = $derived(pos.title ?? '');
  const onlyIcon = $derived(only && pos.icon ? (BAR_ICONS[pos.icon] ?? '') : '');
  /** The way back of the small window's group while it holds a value of its own, kept with the group that offered it. */
  let headOffer = $state.raw(null);
  const headReset = $derived(headOffer?.fn ?? null);
  setContext('menu-head', {
    get only() { return only; },
    offer: (owner, fn) => {
      if (fn) headOffer = { owner, fn };
      else if (headOffer?.owner === owner) headOffer = null;
    },
    withdraw: (owner) => {
      if (headOffer?.owner === owner) headOffer = null;
    },
  });

  /* The head is the handle: a press held on it and moved moves the menu for the session; a press on a control in the head is never a drag. */
  let dragging = $state(false);
  /** The menu opens ready to type in: the focus goes to the search field, where 1, 2 and 3 still choose the areas. */
  let rootEl;
  onMount(() => rootEl?.querySelector('.menu-search input')?.focus());
  /* A small panel is placed by its own size, measured as it opens (`opened`) and as it grows or shrinks (fitSmallMenu in state/page.svelte.js). */
  const opened = $derived(pos?.opened);
  $effect(() => {
    if (!only || !rootEl) return;
    void opened;
    let first = true;
    const observer = new ResizeObserver(() => {
      ed.fitSmallMenu({ w: rootEl.offsetWidth, h: rootEl.offsetHeight }, first);
      first = false;
    });
    observer.observe(rootEl);
    return () => observer.disconnect();
  });
  function dragHead(event) {
    if (event.button !== 0 || event.target.closest('button, input, label, .cap-pop')) return;
    event.preventDefault();
    const head = event.currentTarget;
    const box = head.closest('.block-menu');
    const z = chromeZoom();
    const size = { w: box.offsetWidth * z, h: box.offsetHeight * z };
    const start = { x: event.clientX, y: event.clientY, left: pos.left, top: pos.top };
    head.setPointerCapture(event.pointerId);
    dragging = true;
    const move = (e) => moveBlockMenu({ left: start.left + (e.clientX - start.x), top: start.top + (e.clientY - start.y) }, size);
    const end = () => {
      head.removeEventListener('pointermove', move);
      head.removeEventListener('pointerup', end);
      head.removeEventListener('pointercancel', end);
      dragging = false;
    };
    head.addEventListener('pointermove', move);
    head.addEventListener('pointerup', end);
    head.addEventListener('pointercancel', end);
  }
  const BACK_ICON = adminIcon('link');
  const MENU_WIDE_ICON = adminIcon('widen');
  const MENU_NARROW_ICON = adminIcon('narrow');
</script>

<div class="block-menu" transition:menuMotion|global bind:this={rootEl} class:wide={!only && layout === 'wide'} class:small={Boolean(only)} class:dragging style="--menu-left: {pos.left / zoom.value}px; --menu-top: {pos.top / zoom.value}px; --menu-min: {menu.min / zoom.value}px{only && pos.h ? `; --menu-h: ${pos.h}px` : ''}{only && pos.w ? `; --menu-fit-w: ${pos.w}px` : ''}">
  <header class="block-menu-head" data-tip={ta('tip.menu.dragHead')} data-tip-whole onpointerdown={dragHead}>
    {#if onlyIcon}<span class="block-menu-icon" aria-hidden="true">{@html onlyIcon}</span>{/if}
    <span class="block-menu-title">{only ? onlyTitle : pos.section ? ta('lbl.section') : ta('blocks.suffix', { label: ed.blockLabel(selectedBlock.type) })}</span>
    <!-- The small window's way back for its group, and its way to the full menu at the same group -->
    {#if only && headReset}<IconButton class="menu-head-reset" icon={ICONS.reset} label={ta('menu.reset')} onclick={() => historyState.asOwnStep(headReset)} />{/if}
    {#if only}<IconButton class="menu-full" icon={ICONS.expand} label={ta('menu.openFull')} onclick={ed.openFullMenu} />{/if}
    {#if !only && !searchFirst}<MenuSearch get={() => menu.menuQuery} set={(v) => (menu.menuQuery = v)} />{/if}
    <!-- The block's actions at the right, where the head has room for them beside the search field (BlockActions.svelte) -->
    {#if !only && !pos.section && !actionsBelow}<BlockActions />{/if}
    <!-- What the block can take that it has not (ADR-0031), before the buttons: not in a small panel, a section's menu or a search, which draws every capability -->
    {#if !only && !pos.section && !menu.menuQuery.trim()}<CapabilityAdd />{/if}
    {#if menu.place}
      <IconButton icon={BACK_ICON} label={ta(pos.section ? 'menu.backToSection' : 'menu.backToBlock')} onclick={menuBackToBlock} />
    {/if}
    <!-- The head button switches between wide and the chosen form, drawn only where the window has room for the wide form -->
    {#if !only && roomForWide()}<IconButton class="menu-width" icon={layout === 'wide' ? MENU_NARROW_ICON : MENU_WIDE_ICON} label={layout === 'wide' ? ta(menu.formPref === 'tabs' ? 'menu.toTabs' : 'menu.toNarrow') : ta('menu.toWide')}
      onclick={() => { if (layout === 'wide') menu.wide = false; else if (menu.cramped) menu.cramped = false; else menu.wide = true; ed.placeMenuAgain(); }} />{/if}
  </header>
  {#if !only && !pos.section && actionsBelow}<div class="block-menu-actions"><BlockActions /></div>{/if}
  <!-- The menu opens where it was left for its block or section; a small panel opens at its top (lib/scroll-place.js) -->
  <div class="panel-body block-menu-body" {@attach keepScroll(menuPlace)}>
    {#if searchFirst}<div class="menu-search-first"><MenuSearch get={() => menu.menuQuery} set={(v) => (menu.menuQuery = v)} /></div>{/if}
    {#if pos.section}
      <SectionMenu wide={!only && layout === 'wide'} query={only ? '' : menu.menuQuery} {only} />
    {:else}
      <ElementMenu layout={only ? 'narrow' : layout} query={only ? '' : menu.menuQuery} {only} />
    {/if}
  </div>
</div>
