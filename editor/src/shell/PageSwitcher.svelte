<script>
  /* The page switcher at the top bar's left end: the open page's name, and a menu of the site's pages to search and switch to, with their settings. */
  import { menuMotion } from '../lib/motion.svelte.js';
  import { getContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import Button from '../lib/kit/Button.svelte';
  import IconButton from '../lib/kit/IconButton.svelte';
  import SearchField from '../lib/kit/SearchField.svelte';

  const ed = getContext('urd-editor');
  /** `cut`: the bar has no room for the whole name, which then stands at the menu's top. */
  let { cut = false } = $props();
  let query = $state('');
  let marked = $state(0);
  /** Whether the pointer set the mark: its row is lit then, and drawn as the focused one while the keys set it. */
  let byPointer = $state(false);
  let buttonEl = $state(null);
  let searchEl = $state(null);
  let listEl = $state(null);

  const open = $derived(ed.toolMenu === 'page');
  const pages = $derived(ed.siteDraft?.pages ?? []);
  const current = $derived(pages.find((p) => p.id === ed.pageId) ?? null);
  /** The pages the search finds, by name or address. */
  const shown = $derived.by(() => {
    const words = query.trim().toLowerCase();
    if (!words) return pages;
    return pages.filter((p) => (p.title ?? '').toLowerCase().includes(words) || (p.path ?? '').toLowerCase().includes(words));
  });
  /** The pages with unpublished changes, as the list of what waits to be published has them (the open page's change still waiting to be written included). */
  const drafted = $derived(new Set(ed.unpublished.filter((part) => part.kind === 'page').map((part) => part.id)));

  /** The menu opens with its search empty and the open page marked; a press focuses the search, a mouse rest leaves the focus where it is. */
  async function openMenu(focus) {
    query = '';
    marked = Math.max(0, pages.findIndex((p) => p.id === ed.pageId));
    byPointer = !focus;
    ed.toolMenu = 'page';
    if (!focus) return;
    await tick();
    searchEl?.focus();
  }

  /** Whether a rest opened the menu: the press that often follows keeps it open and takes the focus to its search. */
  let restOpened = false;

  async function toggle() {
    clearTimeout(restTimer);
    if (open && restOpened) {
      restOpened = false;
      await tick();
      searchEl?.focus();
      return;
    }
    restOpened = false;
    if (open) {
      ed.toolMenu = null;
      return;
    }
    await openMenu(true);
  }

  /** The menu opens on a mouse rest and closes soon after it leaves; one the focus has gone into stays until a press outside or Escape. */
  let wrapEl = $state(null);
  let restTimer = 0;
  function rest(on, event) {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(restTimer);
    restTimer = setTimeout(() => {
      if (on && !open) {
        restOpened = true;
        openMenu(false);
      }
      else if (!on && open && !wrapEl?.contains(document.activeElement)) ed.toolMenu = null;
    }, on ? 180 : 280);
  }
  $effect(() => () => clearTimeout(restTimer));

  function close() {
    ed.toolMenu = null;
    buttonEl?.focus();
  }

  function openPage(page) {
    ed.toolMenu = null;
    if (page.id !== ed.goingTo) ed.selectPage(page.id);
  }

  function settings(id) {
    ed.toolMenu = null;
    ed.openPageSettings(id);
  }

  /** A new page: the Pages panel opens with its name field ready. */
  async function newPage() {
    ed.toolMenu = null;
    ed.activePanel = 'pages';
    await tick();
    document.querySelector('input[data-new-page]')?.focus();
  }

  function onSearchKey(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!shown.length) return;
      marked = (marked + (e.key === 'ArrowDown' ? 1 : shown.length - 1)) % shown.length;
      byPointer = false;
      listEl?.querySelector(`[data-index="${marked}"]`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const page = shown[Math.min(marked, shown.length - 1)];
      if (page) openPage(page);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<span class="toolmenu page-switch" bind:this={wrapEl} onpointerenter={(e) => rest(true, e)} onpointerleave={(e) => rest(false, e)}>
  <Button class="page-btn" bind:el={buttonEl} iconAfter={ICONS.chevronDown} aria-haspopup="true" expanded={open} onclick={toggle}>{current?.title ?? ''}</Button>
  {#if open}
    <div class="tool-pop page-pop" transition:menuMotion role="dialog" aria-label={ta('tip.switchPage')}>
      {#if cut}<p class="page-whole">{current?.title ?? ''}</p>{/if}
      <SearchField class="page-find" label={ta('ph.findPage')} bind:el={searchEl} bind:value={() => query, (v) => { query = v; marked = 0; byPointer = false; }} onkeydown={onSearchKey} />
      <div class="page-list" bind:this={listEl}>
        {#each shown as p, i (p.id)}
          <!-- One row is marked: lit where the pointer moves over it, framed as the focused one where the arrow keys moved the mark -->
          <div class="page-row-sw" class:current={p.id === ed.pageId} class:marked={i === marked && byPointer} class:key-marked={i === marked && !byPointer} data-index={i} onpointermove={() => { if (marked !== i || !byPointer) { marked = i; byPointer = true; } }}>
            <button type="button" class="ghost page-open" data-tip={ta('tip.openPage', { page: p.title || p.id })} onclick={() => openPage(p)}>
              <span class="page-name">{p.title || p.id}</span>
              {#if p.path === '/'}<span class="page-mark" data-tip={ta('tip.pages.isFront')}>{@html ICONS.home}</span>{/if}
              {#if p.hidden}<span class="page-mark page-hidden" data-tip={ta('tip.pages.hiddenMark')}>{@html ICONS.eyeOff}</span>{/if}
              {#if p.noindex}<span class="page-mark" data-tip={ta('lbl.hideFromSearch')}>{@html ICONS.searchOff}</span>{/if}
              {#if drafted.has(p.id)}<span class="page-dot" data-tip={ta('tip.pageDraft')}></span>{/if}
              <span class="page-path">{p.path}</span>
            </button>
            <IconButton quiet icon={ICONS.gear} label={ta('tip.pageSettingsOf', { page: p.title || p.id })} onclick={() => settings(p.id)} />
          </div>
        {:else}
          <span class="page-none">{ta('page.noneFound')}</span>
        {/each}
      </div>
      <span class="page-sep" aria-hidden="true"></span>
      <button type="button" class="ghost page-act" data-tip={ta('tip.pageSettingsOf', { page: current?.title ?? '' })} onclick={() => settings(ed.pageId)}>{@html ICONS.gear}<span>{ta('ui.pageSettingsFor', { page: current?.title ?? '' })}</span></button>
      <button type="button" class="ghost page-act" data-tip={ta('tip.newPage')} onclick={newPage}>{@html ICONS.plus}<span>{ta('ui.newPage')}</span></button>
    </div>
  {/if}
</span>

<style>
  .page-switch {
    min-width: 0;
    flex: 0 1 auto;
  }

  /* The name is the part that shrinks */
  .page-switch > :global(.page-btn) {
    max-width: var(--bar-name, 224px);
  }

  .page-switch > :global(.page-btn > .words) {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .page-pop {
    width: 21rem;
    max-width: calc(calc(100vw / var(--urd-zoom-here)) - 2rem);
  }

  .page-whole {
    margin: 0;
    padding: 4px 8px 6px;
    font-size: var(--urd-text-body);
    font-weight: 600;
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .page-pop :global(.page-find) {
    margin: 0.1rem 0.1rem 0.3rem;
  }

  .page-list {
    display: grid;
    gap: 2px;
    max-height: min(22rem, calc(60vh / var(--urd-zoom-here)));
    overflow-y: auto;
    scrollbar-width: thin;
  }

  .page-row-sw {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    /* The gear as far in from the right as the name is from the left */
    padding-right: 0.45rem;
    border-radius: 6px;
  }

  .page-row-sw.marked {
    background: var(--urd-wash-1);
    --urd-color-quiet: var(--urd-color-quiet-field);
  }

  /* The open page: its name on a faint accent surface, never a line at the edge */
  .page-row-sw.current {
    background: color-mix(in srgb, var(--urd-color-accent) 16%, transparent);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
  }

  .page-row-sw.current.marked {
    background: color-mix(in srgb, var(--urd-color-accent) 26%, transparent);
    --urd-color-quiet: currentColor;
  }

  .page-open {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    min-width: 0;
    padding: 0.4rem 0.55rem;
    text-align: left;
    border-color: transparent;
    background: transparent;
  }

  /* The page's button keeps none of the shell's button hover: the row's mark is the one highlight */
  .page-open:hover {
    background: transparent;
    --urd-color-quiet: inherit;
    border-color: transparent;
  }

  .page-row-sw.current .page-name {
    font-weight: 700;
  }

  .page-name {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .page-mark {
    display: inline-flex;
    opacity: 0.6;
  }

  /* A page hidden from visitors: its crossed eye in amber */
  .page-mark.page-hidden {
    color: var(--urd-color-mark);
    opacity: 1;
  }


  .page-dot {
    width: 6px;
    height: 6px;
    flex: none;
    border-radius: 50%;
    background: var(--urd-color-mark);
  }

  .page-path {
    margin-left: auto;
    padding-left: 0.6rem;
    font-family: var(--urd-font-mono);
    font-size: var(--urd-text-small);
    white-space: nowrap;
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .page-row-sw > :global(.btn-icon:not(:hover)) {
    opacity: 0.7;
  }

  .page-none {
    padding: 0.5rem 0.6rem;
    font-size: var(--urd-text-body);
    color: var(--urd-color-quiet);
  }

  .page-sep {
    height: 1px;
    margin: 0.25rem 0.2rem;
    background: var(--urd-wash-3);
  }

  .page-act {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: transparent;
  }

  .page-act:hover {
    background: var(--urd-wash-2);
    border-color: transparent;
  }

  .page-act :global(svg) {
    opacity: 0.7;
  }
</style>
