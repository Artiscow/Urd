<script>
  /* A list of cards (ListCard.svelte), each opened in place, and the button that adds one under them. */
  // With `onmove` a card has a grip, and moves by a drag of its head, or by Alt and the arrow keys on it.
  import { setContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import { pressThenHome } from '../focus-home.js';
  import Button from './Button.svelte';
  import ListCard from './ListCard.svelte';
  import { reorderRows } from '../row-drag.js';
  import { RowDrag, slotOut } from './row-drag.svelte.js';
  let { items, card, body, label, key = (item, i) => item?.id ?? i, isOpen, ontoggle, onmove = undefined, onremove = undefined, removeLabel = '', removeTip = undefined, onswitch = undefined, onadd = undefined, addLabel = '' } = $props();

  let listEl = $state();
  /** The drag: the cards go by their index, so the landed card's id is its new index. */
  const drag = new RowDrag((from, at) => {
    const order = reorderRows(items.map((_, i) => String(i)), (id) => id, from, at);
    const to = order.indexOf(from);
    if (to !== Number(from)) onmove(Number(from), to);
    return String(to);
  }, (id) => card(items[Number(id)], Number(id)));

  /** Alt and an arrow move the card, the focus going with it. */
  async function moveKeys(e, i) {
    if (!onmove || !e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const to = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (to < 0 || to >= items.length) return;
    onmove(i, to);
    await tick();
    listEl?.querySelectorAll(':scope > [data-drag-id]')[to]?.querySelector('.head')?.focus();
    drag.landed(String(to));
  }

  /** The card goes, and the focus to the head of the card in its place, to the button that adds, or to the empty list. */
  const remove = (i) => pressThenHome(() => onremove(i), () => {
    const heads = listEl?.querySelectorAll(':scope > .card > .top > .head') ?? [];
    return heads[Math.min(i, heads.length - 1)] ?? listEl?.querySelector('button') ?? listEl;
  });
  // A setting that holds the list keeps its way back beside it, out of the cards' own rows.
  setContext('setting-row', null);
</script>

{#snippet slot()}<div class="row-drag-slot" {@attach drag.slot} out:slotOut></div>{/snippet}

<div class="cards" role="list" aria-label={label} bind:this={listEl} {@attach drag.list}>
  {#each items as item, i (key(item, i))}
    {@const k = key(item, i)}
    {#if drag.at(i, 'before')}{@render slot()}{/if}
    <ListCard card={card(item, i)} open={isOpen(i)} ontoggle={() => ontoggle(i)} onswitch={onswitch && ((on) => onswitch(i, on))}
      onremove={onremove && (() => remove(i))} {removeLabel} {removeTip} data-drag-id={i} data-part={typeof k === 'string' ? k : undefined}
      handle={onmove ? drag.handle(i) : null} title={onmove ? ta('tip.list.card') : undefined} onkeydown={(e) => moveKeys(e, i)}>
      {@render body(item, i)}
    </ListCard>
    {#if drag.at(i, 'after')}{@render slot()}{/if}
  {/each}
  {#if onadd}<div><Button icon={ICONS.plus} onclick={onadd}>{addLabel.replace(/^\+\s*/, '')}</Button></div>{/if}
</div>

<style>
  .cards {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
  }
</style>
