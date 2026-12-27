<script>
  /* A list whose rows are fields: each has its grip before it and its bin after it, and is moved by a drag, or by Alt and the arrow keys in it. */
  // `key` keeps a row's focus while it moves.
  import { setContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import { FOCUSABLE, pressThenHome } from '../focus-home.js';
  import Button from './Button.svelte';
  import IconButton from './IconButton.svelte';
  import { reorderRows } from '../row-drag.js';
  import { RowDrag, slotOut } from './row-drag.svelte.js';
  import { adminIcon } from '$engine/admin-icons.js';
  let { items, row, label, key = (item, i) => item?.id ?? i, card = null, onmove, onremove = undefined, removeLabel = '', onadd = undefined, addLabel = '' } = $props();

  let listEl = $state();
  /** The drag (row-drag.svelte.js): the rows go by their index, so the landed row's id is its new index. */
  const drag = new RowDrag((from, at) => {
    const order = reorderRows(items.map((_, i) => String(i)), (id) => id, from, at);
    const to = order.indexOf(from);
    if (to !== Number(from)) onmove(Number(from), to);
    return String(to);
  }, (id) => (card ? card(items[Number(id)], Number(id)) : null));

  /** Alt and an arrow move the row the focus is in; the focus follows it, to the same field in the row's new place. */
  async function moveKeys(e, i) {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    const to = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (to < 0 || to >= items.length) return;
    e.preventDefault();
    const at = [...e.currentTarget.querySelectorAll(FOCUSABLE)].indexOf(document.activeElement);
    onmove(i, to);
    await tick();
    const row = listEl?.querySelectorAll(':scope > [data-drag-id]')[to];
    const fields = [...(row?.querySelectorAll(FOCUSABLE) ?? [])];
    (fields[at] ?? fields[0])?.focus();
    drag.landed(String(to));
  }

  /** A bin says which row it takes where the list can name its rows. */
  function binName(item, i) {
    const name = card?.(item, i)?.name;
    const act = removeLabel || ta('ui.remove');
    return name ? `${act}: ${name}` : act;
  }
  /** The row goes, and the focus to the bin that stands in its place, to the button that adds, or to the empty list. */
  const remove = (i) => pressThenHome(() => onremove(i), () => {
    const left = listEl?.querySelectorAll(':scope > [data-drag-id]') ?? [];
    return left[Math.min(i, left.length - 1)]?.querySelector(':scope > button') ?? listEl?.querySelector('button') ?? listEl;
  });
  // A setting that holds the list keeps its way back beside it, out of the list's own rows.
  setContext('setting-row', null);

  const GRIP = adminIcon('grip');
</script>

{#snippet slot()}<div class="row-drag-slot" {@attach drag.slot} out:slotOut></div>{/snippet}

<div class="list" role="list" aria-label={label} bind:this={listEl} {@attach drag.list}>
  {#each items as item, i (key(item, i))}
    {#if drag.at(i, 'before')}{@render slot()}{/if}
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <div class="item" data-drag-id={i} role="listitem" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown" {@attach drag.handle(i)} onkeydown={(e) => moveKeys(e, i)}>
      <span class="grip" data-tip={ta('tip.list.move')} aria-hidden="true">{@html GRIP}</span>
      <div class="body">{@render row(item, i)}</div>
      {#if onremove}<IconButton icon={ICONS.bin} danger label={binName(item, i)} onclick={() => remove(i)} />{/if}
    </div>
    {#if drag.at(i, 'after')}{@render slot()}{/if}
  {/each}
  {#if onadd}<Button icon={ICONS.plus} onclick={onadd}>{addLabel.replace(/^\+\s*/, '')}</Button>{/if}
</div>

<style>
  .list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    padding: 4px 8px;
  }

  /* A row's grip and bin stand beside its first line, so they stay by a row that grows open under it (a background's layer) */
  .item {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    min-width: 0;
    border-radius: min(var(--urd-radius-control), 12px);
  }

  .grip {
    flex: none;
    display: grid;
    place-items: center;
    width: 16px;
    height: var(--urd-control);
    color: var(--urd-color-quiet);
    cursor: grab;
  }

  .grip:hover {
    color: var(--urd-color-text);
  }

  .body {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    min-width: 0;
  }

  /* The list holds the space at the sides, so every row in it stands at the fields' own edges */
  .body > :global(.row),
  .body > :global(.cp:not(.cp-pop *) > .row) {
    padding-inline: 0;
  }
</style>
