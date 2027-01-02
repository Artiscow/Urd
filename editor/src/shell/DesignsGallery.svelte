<script>
  /* A choice of more than thirty designs, over the page: a search, «Show» for its groups, and a pane that draws the one chosen on the owner's own content. */
  // Each design is applied as it is chosen, in one undo step that «Cancel» takes back; a calendar to add is added with the button in place of «Done».
  import { getContext, onMount, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import Button from '../lib/kit/Button.svelte';
  import LookGroups from '../lib/kit/LookGroups.svelte';
  import ScrollArea from '../lib/kit/ScrollArea.svelte';
  import { looksFound } from '../lib/design-sources.js';
  import { searchLangs } from '../lib/search-langs.svelte.js';
  import { historyState } from '../state/history.svelte.js';
  import DesignsFilter from '../menu/DesignsFilter.svelte';
  import DesignPreview from './DesignPreview.svelte';
  let { choice } = $props();
  const ed = getContext('urd-editor');
  const step = historyState.pickStep();
  const adds = $derived(choice.of === 'add');
  /** The design to add, chosen here alone until the button adds it. */
  let toAdd = $state('plain');
  const current = $derived(adds ? toAdd : choice.current);
  let query = $state('');
  let show = $state('');
  let el = $state(null);
  const families = $derived.by(() => {
    void searchLangs.ready;
    return looksFound(choice.source, { query, show });
  });
  /** The design the pane draws and names, by its tile, whatever the search leaves. */
  const look = $derived(looksFound(choice.source, {}).flatMap((f) => f.designs).find((d) => d.id === current));

  const opener = ed.designPicker?.opener ?? (typeof document === 'undefined' || document.activeElement === document.body ? null : document.activeElement);
  const toTiles = () => (el?.querySelector('[data-look][aria-pressed="true"]') ?? el?.querySelector('[data-look]'))?.focus();
  onMount(() => {
    tick().then(toTiles);
    // The focus goes back to the control it was opened by, unless it has gone on by itself.
    return () => {
      const now = document.activeElement;
      if (now === document.body || now === null || el?.contains(now)) tick().then(() => { if (opener?.isConnected) opener.focus({ preventScroll: true }); });
    };
  });

  const close = () => (ed.designPicker = null);
  function pick(id) {
    if (adds) toAdd = id;
    else step.run(() => choice.pick(id));
  }
  function done() {
    const add = adds ? choice.pick : null;
    close();
    add?.(toAdd);
  }
  function cancel() {
    step.cancel();
    close();
  }

  // What is open in it, and a dialog over it, answers Escape before it does.
  $effect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return;
      if (document.querySelector('dialog:modal, :popover-open') || (query && e.target instanceof HTMLInputElement && el?.contains(e.target))) return;
      e.preventDefault();
      e.stopPropagation();
      cancel();
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  });
</script>

<div class="gallery-room">
  <section class="gallery" role="dialog" aria-label={choice.name} bind:this={el}>
    <header>
      <h2>{choice.name}</h2>
      <DesignsFilter part="search" source={choice.source} bind:query ondown={toTiles} />
      <span class="space"></span>
      <Button kind="outlined" onclick={cancel}>{ta('confirm.cancel')}</Button>
      <Button kind="accent" onclick={done}>{adds ? ta('calendar.picker.add') : ta('pic.done')}</Button>
    </header>
    <div class="shows"><DesignsFilter part="show" source={choice.source} {query} bind:show /></div>
    <ScrollArea>
      <div class="all">
        {#if families.length}<LookGroups fill {families} named={!show} {current} onpick={pick} />
        {:else}<p class="none">{ta('picker.none')}</p>{/if}
      </div>
    </ScrollArea>
    {#if look && choice.source.preview}
      <aside>
        <p class="quiet">{choice.source.preview.head}</p>
        <DesignPreview preview={choice.source.preview} id={look.id} />
        <h3>{look.name || look.words?.join(' · ')}</h3>
        {#if look.about}<p class="quiet">{look.about}</p>{/if}
      </aside>
    {/if}
  </section>
</div>

<style>
  /* Over the page and the phone beside it, on the stage's own ground */
  .gallery-room {
    position: absolute;
    inset: 0;
    z-index: 5;
    padding: 12px;
    background: var(--urd-color-stage);
    container: designs / inline-size;
  }

  .gallery {
    display: grid;
    grid-template: auto auto minmax(0, 1fr) / minmax(0, 1fr) min(36%, 420px);
    height: 100%;
    box-sizing: border-box;
    overflow: hidden;
    font-size: var(--urd-text-body);
    color: var(--urd-color-text);
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-color-edge);
    border-radius: var(--urd-radius-float);
  }

  header {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px 10px 16px;
    border-bottom: 1px solid var(--urd-wash-2);
  }

  h2,
  h3 {
    margin: 0;
    font-size: inherit;
    font-weight: 600;
  }

  h2 {
    font-size: var(--urd-text-title);
  }

  header > :global(.designs-search) {
    flex: 0 1 280px;
    margin-inline-start: 10px;
  }

  .space {
    flex: 1;
  }

  .shows {
    grid-column: 1 / -1;
    display: flex;
    padding: 8px 16px 4px;
  }

  .shows > :global(.show) {
    flex: 0 1 290px;
  }

  .all {
    padding: 8px 10px 16px;
  }

  aside {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-height: 0;
    padding: 10px 14px 14px;
    overflow-y: auto;
    border-inline-start: 1px solid var(--urd-wash-2);
  }

  aside p {
    margin: 0;
  }

  .quiet,
  .none {
    font-size: var(--urd-text-small);
    line-height: 1.45;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .none {
    margin: 8px;
  }

  @container designs (width < 680px) {
    .gallery {
      grid-template-columns: minmax(0, 1fr);
    }

    aside {
      display: none;
    }

    header {
      flex-wrap: wrap;
    }

    header > :global(.designs-search) {
      order: 1;
      flex: 1 0 100%;
      margin: 0;
    }
  }
</style>
