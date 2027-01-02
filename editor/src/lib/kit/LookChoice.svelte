<script>
  /* How a look is chosen: a row that opens the design picker, or the designs' pictures in place, the one in use framed with a tick. */
  // `across` is how many pictures stand side by side; they stand in place with `inPlace`, and where the menu's `designsPref` says so.
  /* A design has a `picture` by its address or, as markup, a `drawing`. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { menu } from '../../menu/state.svelte.js';
  import { LOOKS_FEW, looksInPlace } from '../look-choice.js';
  import ChosenTick from './ChosenTick.svelte';
  import GroupHead from './GroupHead.svelte';
  import PictureRow from './PictureRow.svelte';
  import { zoomOf } from '../chrome-zoom.js';

  let { label, value, picture = '', title = undefined, current = null, designs = null, onpick = null, onopen, heading = true, across = 2, inPlace = false } = $props();
  const menuOnly = getContext('menu-only');
  /** Whether this is the design's own small panel, which shows the pictures in either mode. */
  const ownPanel = $derived(menuOnly?.only === 'look:design');
  /** Where the run of a larger choice starts, kept so a press on one of its pictures leaves the run where it stands. */
  let runStart = null;
  const shown = $derived.by(() => {
    if ((menu.designsPref !== 'inline' && !ownPanel && !inPlace) || !designs || !onpick) return null;
    const all = designs();
    const run = looksInPlace(all, current, runStart);
    runStart = run.start;
    return { all, more: run.more, inRun: new Set(run.items.map((d) => d.id)) };
  });

  /** Where the pictures scroll in a box of their own, the design in use is brought to its middle once laid out, when out of view; the box alone scrolls. */
  const intoView = (inUse) => (node) => {
    const frame = requestAnimationFrame(() => {
      const chosen = inUse !== null && node.scrollHeight > node.clientHeight ? node.querySelector('.look.on') : null;
      if (!chosen) return;
      const box = node.getBoundingClientRect();
      const at = chosen.getBoundingClientRect();
      // The boxes are on screen, the scroll in the grid's own px.
      const z = zoomOf(node);
      if (at.top < box.top || at.bottom > box.bottom) node.scrollTop += (at.top - box.top) / z - (node.clientHeight - at.height / z) / 2;
    });
    return () => cancelAnimationFrame(frame);
  };
</script>

{#if shown}
  <div class="kit look-choice" class:in-place={inPlace} role="group" aria-label={label} data-tip={heading ? undefined : title}>
    {#if heading}<GroupHead name={label} {title} wayBack />{/if}
    <div class="grid" style:--across={across} {@attach intoView(current)}>
      {#each shown.all as d (d.id)}
        <button type="button" class="look" class:on={d.id === current} class:beyond={shown.more && !shown.inRun.has(d.id)} aria-pressed={d.id === current} data-tip={d.about || undefined}
          onclick={() => { if (d.id !== current) onpick(d.id); }}>
          <span class="look-picture pic">{#if d.drawing}{@html d.drawing}{:else if d.picture}<img src={d.picture} alt="" onerror={(e) => (e.currentTarget.hidden = true)} />{/if}{#if d.id === current}<ChosenTick />{/if}</span>
          <span class="name">{d.name}</span>
        </button>
      {/each}
      {#if onopen && (shown.all.length > LOOKS_FEW || ownPanel)}<button type="button" class="all" onclick={onopen}>{ta(shown.more && !ownPanel ? 'lookChoice.all' : 'lookChoice.full')}</button>{/if}
    </div>
  </div>
{:else}
  <PictureRow {label} {value} {picture} {title} onclick={onopen} />
{/if}

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(var(--across), minmax(0, 1fr));
    gap: 12px;
    padding: 6px 10px 8px;
    font-size: var(--urd-text-small);
    line-height: 1.25;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  /* In place under a row's own name, in line with it */
  .in-place > .grid {
    gap: 10px 7px;
    padding: 3px 0 2px;
  }

  /* A name takes the room between the pictures, so a long word stands whole */
  .in-place .name {
    margin-inline: -3px;
  }

  .look {
    display: grid;
    align-content: start;
    gap: 7px;
    min-width: 0;
    margin: 0;
    padding: 0;
    font: inherit;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    text-align: center;
    color: var(--urd-color-quiet);
    background: transparent;
    border: 0;
    cursor: pointer;
  }

  .look:hover,
  .look.on {
    color: var(--urd-color-text);
  }

  .look.on {
    font-weight: 600;
  }

  /* A design beyond the run stands only in the design's own small panel, which shows them all */
  .look.beyond {
    display: none;
  }

  :global(.emenu-only[data-only-kind='look']) .look.beyond {
    display: grid;
  }

  .name {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .look-picture,
  .all {
    display: grid;
    place-items: center;
    width: 100%;
    height: 58px;
    box-sizing: border-box;
    border-radius: min(var(--urd-radius-control), 8px);
  }

  .look-picture {
    --pic-edge: 0px;
    background: var(--urd-color-fill);
  }

  .look-picture:not(:has(> :global(.chosen-tick)))::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--urd-color-text) 26%, transparent);
  }

  .look-picture img {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    object-fit: contain;
  }

  .look-picture > :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    color: var(--urd-color-text);
  }

  .look-picture :global(img[hidden]) {
    display: none;
  }

  .all {
    --urd-color-quiet: var(--urd-color-quiet-field);
    margin: 0;
    padding: 4px;
    font: inherit;
    font-size: var(--urd-text-body);
    font-weight: 600;
    letter-spacing: normal;
    color: var(--urd-color-text);
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    box-shadow: var(--urd-shadow-raised);
    cursor: pointer;
  }

  .all:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  /* In the design's own small panel the pictures scroll in a box about three lines high, in Pinned one line high with the next showing */
  :global(.emenu-pinned) .grid,
  :global(.emenu-only[data-only-kind='look']) .grid {
    grid-auto-rows: max-content;
    align-content: start;
    max-height: 21.5rem;
    scroll-padding: 6px;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }

  :global(.emenu-pinned) .grid {
    max-height: 8.6rem;
  }
</style>
