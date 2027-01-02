<script>
  /* What stands beside a block or a section: the card with its settings, or a small window with one group from a tool of the bar (`pos.only`). */
  import { menuMotion } from '../lib/motion.svelte.js';
  import { getContext, setContext, onMount } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { BAR_ICONS } from '$engine/bar-tools.js';
  import { ICONS } from '../lib/icons.js';
  import { historyState } from '../state/history.svelte.js';
  import { settingsHead } from './settings-head.js';
  import { menu, partOpen } from './state.svelte.js';
  import { chromeZoom } from '../lib/chrome-zoom.js';
  import ElementMenu from './ElementMenu.svelte';
  import CapabilityAdd from './CapabilityAdd.svelte';
  import SectionMenu from '../section/SectionMenu.svelte';
  import PropertiesPanel from '../panels/PropertiesPanel.svelte';
  import PanelHead from '../lib/kit/PanelHead.svelte';
  import IconButton from '../lib/kit/IconButton.svelte';
  import { chromeZoomState } from '../lib/zoom-state.svelte.js';
  import { adminIcon } from '$engine/admin-icons.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  /** Where the menu stands, on screen; a press outside it or Escape closes it (state/shell.svelte.js). */
  /* `under` puts it out of sight while the gallery opened from it stands over the page. */
  let { pos, under = false } = $props();
  /** The chrome's zoom: the menu's place is kept on screen and set in its own px. */
  const zoom = chromeZoomState();
  const { moveBlockMenu, menuBackToBlock } = ed;
  const only = $derived(pos?.only ?? null);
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
  let rootEl;
  /* The card opens with the focus in its search, where 1, 2 and 3 still choose the areas, or on several blocks' first button, unless it is `held` for a field. */
  onMount(() => { if (!pos.held) (rootEl?.querySelector('.menu-search input') ?? (ed.selectedSet && rootEl?.querySelector('.settings-groups button:not(:disabled)')))?.focus({ preventScroll: true }); });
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
</script>

{#snippet wayBack()}
  {#if menu.place}<IconButton icon={BACK_ICON} label={ta(pos.section ? 'menu.backToSection' : 'menu.backToBlock')} onclick={menuBackToBlock} />{/if}
{/snippet}

{#snippet tools()}
  <span class="head-tools">
    {#if !pos.section && !ed.selectedSet && !menu.query.trim() && !partOpen(ed.selectedBlock)}<CapabilityAdd />{/if}
    {@render wayBack()}
  </span>
{/snippet}

<div class="block-menu" transition:menuMotion|global bind:this={rootEl} class:small={Boolean(only)} class:dragging style:visibility={under ? 'hidden' : undefined} role={only ? undefined : 'region'} aria-label={only ? undefined : ta('panel.properties')} style="--menu-left: {pos.left / zoom.value}px; --menu-top: {pos.top / zoom.value}px; --menu-min: {menu.min / zoom.value}px{only && pos.h ? `; --menu-h: ${pos.h}px` : ''}{only && pos.w ? `; --menu-fit-w: ${pos.w}px` : ''}">
  {#if only}
    <header class="block-menu-head" data-tip={ta('tip.menu.dragHead')} data-tip-whole onpointerdown={dragHead}>
      {#if onlyIcon}<span class="block-menu-icon" aria-hidden="true">{@html onlyIcon}</span>{/if}
      <span class="block-menu-title">{onlyTitle}</span>
      <!-- The small window's way back for its group, and its way to the full settings at the same group -->
      {#if headReset}<IconButton class="menu-head-reset" icon={ICONS.reset} label={ta('menu.reset')} onclick={() => historyState.asOwnStep(headReset)} />{/if}
      <IconButton class="menu-full" icon={ICONS.expand} label={ta('menu.openFull')} onclick={ed.openFullMenu} />
      {@render wayBack()}
    </header>
    <div class="panel-body block-menu-body">
      {#if pos.section}<SectionMenu {only} />{:else}<ElementMenu {only} />{/if}
    </div>
  {:else}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="card-handle" data-tip={ta('tip.menu.dragHead')} data-tip-whole onpointerdown={dragHead}>
      <PanelHead {...settingsHead(ed)} {tools} onclose={ed.closeBlockMenu} inWords />
    </div>
    <PropertiesPanel />
  {/if}
</div>
