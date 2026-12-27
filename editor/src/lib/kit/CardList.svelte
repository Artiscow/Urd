<script>
  /* A list of cards: closed, a card is one raised line; open, it holds its settings on a ground a step darker than the closed cards beside it. */
  // With `onmove` a card has a grip, and moves by a drag of its head, or by Alt and the arrow keys on it.
  import { setContext, tick } from 'svelte';
  import { cardFold } from '../motion.svelte.js';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import { pressThenHome } from '../focus-home.js';
  import Button from './Button.svelte';
  import { reorderRows } from '../row-drag.js';
  import { RowDrag, slotOut } from '../rows/row-drag.svelte.js';
  import { adminIcon } from '$engine/admin-icons.js';
  let { items, card, body, label, key = (item, i) => item?.id ?? i, isOpen, ontoggle, onmove = undefined, onremove = undefined, removeLabel = '', onadd = undefined, addLabel = '' } = $props();

  let listEl = $state();
  /** The drag: the cards go by their index, so the landed card's id is its new index. */
  const drag = new RowDrag((from, at) => {
    const order = reorderRows(items.map((_, i) => String(i)), (id) => id, from, at);
    const to = order.indexOf(from);
    if (to !== Number(from)) onmove(Number(from), to);
    return String(to);
  }, (id) => card(items[Number(id)], Number(id)));

  /** Enter or Space on a head opens or closes its card; Alt and an arrow move the card, the focus going with it. */
  async function headKeys(e, i) {
    if (e.target !== e.currentTarget) return;
    if (onmove && e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const to = i + (e.key === 'ArrowUp' ? -1 : 1);
      if (to < 0 || to >= items.length) return;
      onmove(i, to);
      await tick();
      listEl?.querySelectorAll(':scope > [data-drag-id]')[to]?.querySelector('.head')?.focus();
      drag.landed(String(to));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      ontoggle(i);
    }
  }

  /** The card goes, and the focus to the head of the card in its place, to the button that adds, or to the empty list. */
  const remove = (i) => pressThenHome(() => onremove(i), () => {
    const heads = listEl?.querySelectorAll(':scope > .card > .head') ?? [];
    return heads[Math.min(i, heads.length - 1)] ?? listEl?.querySelector('button') ?? listEl;
  });
  // A setting that holds the list keeps its way back beside it, out of the cards' own rows.
  setContext('setting-row', null);

  const GRIP = adminIcon('grip');
</script>

{#snippet slot()}<div class="row-drag-slot" {@attach drag.slot} out:slotOut></div>{/snippet}

<div class="cards" role="list" aria-label={label} bind:this={listEl} {@attach drag.list}>
  {#each items as item, i (key(item, i))}
    {@const c = card(item, i)}
    {@const open = isOpen(i)}
    {@const k = key(item, i)}
    {#if drag.at(i, 'before')}{@render slot()}{/if}
    <div class="card" class:open data-drag-id={i} data-part={typeof k === 'string' ? k : undefined} role="listitem">
      <div class="kit head" class:moves={onmove} role="button" tabindex="0" aria-expanded={open} aria-keyshortcuts={onmove ? 'Alt+ArrowUp Alt+ArrowDown' : undefined} data-tip={onmove ? ta('tip.list.card') : undefined}
        {@attach onmove ? drag.handle(i) : null} onclick={() => ontoggle(i)} onkeydown={(e) => headKeys(e, i)}>
        {#if onmove}<span class="grip" aria-hidden="true">{@html GRIP}</span>{/if}
        {#if c.src}
          <img class="sign" src={c.src} alt="" draggable="false" />
        {:else if c.swatch}
          <span class="sign" style:background={c.swatch}></span>
        {:else if c.icon}
          <span class="sign icon" aria-hidden="true">{@html c.icon}</span>
        {/if}
        <span class="name">{c.name}</span>
        <span class="detail">{open ? '' : c.detail ?? ''}</span>
        {#if c.warn}<span class="warn" data-tip={c.warn} role="img" aria-label={c.warn}>{@html ICONS.warn}</span>{/if}
        <span class="turn" aria-hidden="true">{@html ICONS.chevronRight}</span>
      </div>
      {#if open}
        <!-- The fold grows from nothing as the card opens and shrinks back as it closes (cardFold) -->
        <div transition:cardFold>
          <div class="rows">
            {@render body(item, i)}
            {#if onremove}<div class="foot"><Button kind="danger" icon={ICONS.bin} onclick={() => remove(i)}>{removeLabel || ta('ui.remove')}</Button></div>{/if}
          </div>
        </div>
      {/if}
    </div>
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

  .card {
    --urd-color-quiet: var(--urd-color-quiet-field);
    min-width: 0;
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    border-radius: min(var(--urd-radius-control), 12px);
    box-shadow: var(--urd-shadow-raised);
    transition: background-color var(--urd-motion-open) ease-out;
  }

  /* An open card's ground is a step darker than the closed ones, so the buttons and the fields in it show */
  .card.open {
    --urd-color-quiet: var(--urd-color-quiet-field);
    background: var(--urd-color-fill);
  }

  .head {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: calc(var(--urd-row) - 2px);
    box-sizing: border-box;
    padding: calc(var(--urd-row-pad) - 1px) 8px calc(var(--urd-row-pad) - 1px) 12px;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    border-radius: inherit;
    cursor: pointer;
    user-select: none;
  }

  .head.moves {
    padding-inline-start: 6px;
  }

  .head:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  .card.open > .head:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-fill-hover);
  }

  .grip {
    flex: none;
    display: grid;
    margin-inline-end: -2px;
    color: var(--urd-color-quiet);
    cursor: grab;
  }

  .sign {
    flex: none;
    width: 22px;
    height: 22px;
    object-fit: cover;
    border-radius: min(var(--urd-radius-control), 5px);
  }

  .sign.icon {
    display: grid;
    place-items: center;
  }

  /* The name keeps its words before the detail beside it does */
  .name {
    flex: 0 1 auto;
    min-width: 0;
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .detail {
    flex: 1 1 0;
    min-width: 0;
    overflow: hidden;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    text-align: end;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--urd-color-quiet);
  }

  .warn {
    flex: none;
    display: grid;
    color: var(--urd-color-mark);
  }

  .turn {
    flex: none;
    display: grid;
    color: var(--urd-color-quiet);
    transition: transform var(--urd-motion-state) ease;
  }

  .card.open > .head .turn {
    transform: rotate(90deg);
  }

  .rows {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    padding: 2px 2px 12px;
  }

  .foot {
    padding: 4px 8px 0;
  }
</style>
