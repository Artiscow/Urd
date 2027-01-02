<script>
  /* How a look is chosen: always from pictures, in the form its number of designs gives it (lib/look-choice.js); «See all» opens the rest. */
  // `inPlace` stands under a row's own name, `across` side by side; it, and a choice without `onopen`, has every picture.
  /* Without `designs` it is a row with the one in use, as in Pinned's tiles. `hard` holds the ids of the designs that are hard to read where the block stands. */
  // `help` is the «?» after the name, and `note` a quiet line under the one in use where it stands alone.
  import { ta } from '$engine/i18n.js';
  import { lookForm, looksShown } from '../look-choice.js';
  import { ICONS } from '../icons.js';
  import { zoomOf } from '../chrome-zoom.js';
  import GroupHead from './GroupHead.svelte';
  import LookTile from './LookTile.svelte';
  import PictureRow from './PictureRow.svelte';

  let { label, value = '', picture = '', title = undefined, current = null, designs = null, onpick = null, onopen = undefined, opened = false, heading = true, across = 2, inPlace = false, hard = [], help = undefined, note = '' } = $props();
  /** The pictures drawn before, kept so a press on one of them moves none. */
  let kept = null;
  const shown = $derived.by(() => {
    if (!designs || !onpick) return null;
    const all = designs();
    const form = inPlace || !onopen ? 'all' : lookForm(all.length);
    const items = form === 'all' ? all : looksShown(all, current, kept);
    kept = items.map((d) => d.id);
    return { form, items, hard: all.filter((d) => hard.includes(d.id)) };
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

{#if !shown}
  <PictureRow {label} {value} {picture} {title} onclick={onopen} />
{:else if shown.form !== 'none'}
  <div class="kit look-choice" class:in-place={inPlace} role="group" aria-label={label} data-tip={heading ? undefined : title}>
    {#if heading}<GroupHead name={label} {title} {help} wayBack />{/if}
    <div class="grid {shown.form}" style:--across={across} data-looks {@attach intoView(current)}>
      {#each shown.items as d (d.id)}<LookTile look={d} on={d.id === current} hard={hard.includes(d.id)} {onpick} />{/each}
      {#if note && shown.form === 'gallery'}<p class="note">{note}</p>{/if}
      {#if onopen && shown.form === 'some'}<button type="button" class="see-all" aria-haspopup="dialog" aria-expanded={opened} onclick={onopen}>{ta('lookChoice.all')}</button>
      {:else if onopen && shown.form === 'gallery'}<button type="button" class="see-all row" aria-haspopup="dialog" aria-expanded={opened} onclick={onopen}><span>{ta('lookChoice.all')}</span>{@html ICONS.chevronRight}</button>{/if}
    </div>
    {#each shown.hard as d (d.id)}<p class="hard-note">{@html ICONS.warn}<span>{ta('lookChoice.hard', { name: d.name })}</span></p>{/each}
  </div>
{/if}

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(var(--across), minmax(0, 1fr));
    gap: 12px;
    padding: 6px 10px 8px;
  }

  .grid.all {
    --look-h: 84px;
  }

  /* The one in use alone, over the whole width */
  .grid.gallery {
    --look-h: 92px;
    grid-template-columns: minmax(0, 1fr);
  }

  /* In place under a row's own name, in line with it */
  .in-place > .grid {
    --look-h: 58px;
    gap: 10px 7px;
    padding: 3px 0 2px;
  }

  /* A name takes the room between the pictures, so a long word stands whole */
  .in-place :global(.name) {
    margin-inline: -3px;
  }

  .note {
    margin: -6px 0 0;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    text-align: center;
    color: var(--urd-color-quiet);
  }

  .see-all {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: grid;
    place-items: center;
    width: 100%;
    height: 58px;
    box-sizing: border-box;
    margin: 0;
    padding: 4px;
    font: inherit;
    font-size: var(--urd-text-body);
    font-weight: 600;
    color: var(--urd-color-text);
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    border-radius: min(var(--urd-radius-control), 8px);
    box-shadow: var(--urd-shadow-raised);
    cursor: pointer;
  }

  .see-all.row {
    grid-template-columns: minmax(0, 1fr) auto;
    justify-items: start;
    height: auto;
    min-height: var(--urd-control);
    padding: 4px 11px;
    text-align: start;
    border-radius: var(--urd-radius-control);
  }

  .see-all:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  .hard-note {
    display: flex;
    gap: 6px;
    margin: 0;
    padding: 2px 8px 8px;
    font-size: var(--urd-text-small);
    line-height: 1.35;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-mark);
  }

  .hard-note > :global(svg) {
    flex: none;
  }

  /* In Pinned the pictures scroll in a box one line high with the next showing */
  :global(.emenu-pinned) .grid:not(.gallery) {
    grid-auto-rows: max-content;
    align-content: start;
    max-height: 8.6rem;
    scroll-padding: 6px;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }
</style>
