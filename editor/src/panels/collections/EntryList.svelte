<script>
  /* A collection's entries as rows in the page's order, moved by the kit's drag or Alt and the arrows; `onticks` gives each row a tick box. */
  import { getContext, tick } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  import { sortEntries } from '$engine/collections.js';
  import { reorderRows } from '../../lib/row-drag.js';
  import { RowDrag, slotOut } from '../../lib/kit/row-drag.svelte.js';
  import { movable, entryMatches } from '../../lib/collection-layout.js';
  import { tickRun, withTicks } from '../../lib/collection-bulk.js';
  import { ICONS } from '../../lib/icons.js';
  import EmptyState from '../../lib/kit/EmptyState.svelte';
  import TickBox from '../../lib/kit/TickBox.svelte';
  import { collectionActions } from './actions.js';
  import { adminIcon } from '$engine/admin-icons.js';

  const ed = getContext('urd-editor');
  let { id, view, query = '', selected = null, onselect, chevron = true, ticks = [], onticks = null } = $props();
  const act = collectionActions(ed);

  const GRIP_ICON = adminIcon('grip');
  const NEXT_ICON = adminIcon('chevronRight');

  /** The entries in the order the page shows them: products as stored; other kinds with the dated ones newest first and the undated after them in their stored order. */
  const shown = $derived(view.kind === 'products' ? view.entries : sortEntries(view.entries, true));
  const searching = $derived(Boolean(query.trim()));
  const rows = $derived(searching ? shown.filter((en) => entryMatches(en, query, ed.plainTitle)) : shown);
  const movables = $derived(shown.filter((en) => movable(view.kind, en)));

  let listEl = $state(null);
  /** The drag, one undo step: the entry lands before or after the target; its card shows its picture, its title and what the row says under it. */
  const drag = new RowDrag((from, to) => {
    ed.mutateCollection(id, `collection:${id}:move-entry`, (data) => {
      data.entries = reorderRows(data.entries, (en) => en.id, from, to);
    }, true, [from]);
  }, (entryId) => {
    const en = view.entries.find((x) => x.id === entryId);
    return en ? { name: ed.plainTitle(en.title), detail: meta(en), src: en.image ?? '', icon: en.image ? '' : ICONS.image } : null;
  });
  /** The row ticked last, where a run with Shift starts. */
  let anchor = null;
  const ticking = $derived(ticks.length > 0);

  /** A tick pressed: the row alone, or with Shift the run from the last one ticked, all set the way the pressed row turns. */
  function tickRow(entryId, event) {
    if (!onticks) return;
    const on = !ticks.includes(entryId);
    const run = event?.shiftKey && anchor ? tickRun(rows.map((r) => r.id), anchor, entryId) : [entryId];
    onticks(withTicks(ticks, run, on));
    anchor = entryId;
  }

  /** The list's own keys: Ctrl+A ticks every row shown, Escape clears the ticks. */
  function onListKey(e) {
    if (!onticks) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'a' && !e.target.matches?.('input:not([type="checkbox"])')) {
      e.preventDefault();
      onticks(withTicks(ticks, rows.map((r) => r.id), true));
    } else if (e.key === 'Escape' && ticking) {
      e.stopPropagation();
      onticks([]);
    }
  }

  /** An entry stepped one place among those that move, its row keeping the focus. */
  async function step(entryId, dir, at) {
    if (at + dir < 0 || at + dir >= movables.length) return;
    act.moveEntry(id, entryId, dir);
    await tick();
    listEl?.querySelector(`[data-entry-id="${CSS.escape(entryId)}"] .cl-head`)?.focus();
    drag.landed(entryId);
  }

  /** What a row says under its title: the date in the admin's language, or a product's price and sizes. */
  function meta(entry) {
    if (view.kind === 'products') return [entry.price != null ? String(entry.price) : '', (entry.sizes ?? []).join(', ')].filter(Boolean).join(' · ');
    if (!entry.date) return '';
    try {
      return new Intl.DateTimeFormat(adminLang(), { dateStyle: 'medium' }).format(new Date(`${entry.date}T00:00:00`));
    } catch {
      return entry.date;
    }
  }
</script>

{#snippet thumb(entry)}
  <span class="cl-thumb" class:empty={!entry.image} aria-hidden="true">{#if entry.image}<img src={entry.image} alt="" />{:else}{@html ICONS.image}{/if}</span>
{/snippet}

{#snippet slot()}<div class="row-drag-slot" {@attach drag.slot} out:slotOut></div>{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div class="cl-list" class:cl-ticking={ticking} role="list" bind:this={listEl} {@attach drag.list} onkeydown={onListKey}>
  {#each rows as entry (entry.id)}
    {@const canMove = !searching && movable(view.kind, entry)}
    {@const at = movables.indexOf(entry)}
    {#if drag.at(entry.id, 'before')}{@render slot()}{/if}
    {@const ticked = ticks.includes(entry.id)}
    <div class="cl-row" class:selected={selected === entry.id} class:ticked
      data-entry-id={entry.id} data-drag-id={canMove ? entry.id : undefined} role="listitem">
      <!-- The line is the drag handle; the head opens the entry and the tick stands beside it, so no control sits inside another. -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div class="cl-line" {@attach drag.handle(entry.id, canMove)}>
      <span class="cl-slot">
        <span class="cl-grip" class:stays={!canMove}>{@html GRIP_ICON}</span>
        {#if onticks}
          <TickBox class="cl-tick" checked={ticked} aria-label={ta('tip.collections.tickEntry', { name: ed.plainTitle(entry.title) })} data-tip={ta('tip.collections.tickEntry', { name: ed.plainTitle(entry.title) })} onclick={(e) => tickRow(entry.id, e)} />
        {/if}
      </span>
      <div class="kit cl-head" role="button" tabindex="0" aria-keyshortcuts={canMove ? 'Alt+ArrowUp Alt+ArrowDown' : undefined}
        data-tip={ticking && onticks ? ta('tip.collections.tickRow') : canMove ? ta('tip.collections.dragEntry') : searching ? ta('tip.collections.openEntry') : ta('tip.collections.datedOrder')} aria-current={selected === entry.id ? 'true' : undefined}
        onclick={(e) => (ticking && onticks ? tickRow(entry.id, e) : onselect?.(entry.id))}
        onkeydown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); if (canMove) step(entry.id, e.key === 'ArrowUp' ? -1 : 1, at); }
          else if (e.key === 'Enter' || (e.key === ' ' && !onticks)) { e.preventDefault(); onselect?.(entry.id); }
          else if (e.key === ' ') { e.preventDefault(); tickRow(entry.id, e); }
        }}>
        {@render thumb(entry)}
        <span class="cl-words">
          <span class="cl-name">{ed.plainTitle(entry.title)}</span>
          {#if meta(entry)}<span class="cl-meta">{meta(entry)}</span>{/if}
        </span>
        {#if chevron}<span class="cl-next" aria-hidden="true">{@html NEXT_ICON}</span>{/if}
      </div>
      </div>
    </div>
    {#if drag.at(entry.id, 'after')}{@render slot()}{/if}
  {/each}
</div>
{#if !view.entries.length}
  <EmptyState text={ta('hint.collections.empty')} />
{:else if !rows.length}
  <EmptyState text={ta('collections.noMatch')} />
{/if}

<style>
  .cl-list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
  }

  /* An entry looks as a closed card of a list does (ListCard.svelte) */
  .cl-row {
    --urd-color-quiet: var(--urd-color-quiet-field);
    min-width: 0;
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    border-radius: min(var(--urd-radius-control), 12px);
    box-shadow: var(--urd-shadow-raised);
  }

  .cl-row:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  .cl-line {
    display: flex;
    align-items: center;
    padding-inline-start: 4px;
  }

  .cl-head {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: 8px;
    min-width: 0;
    min-height: calc(var(--urd-row) - 2px);
    box-sizing: border-box;
    padding: calc(var(--urd-row-pad) - 1px) 8px calc(var(--urd-row-pad) - 1px) 2px;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    border-radius: inherit;
    cursor: pointer;
  }

  .cl-name {
    overflow: hidden;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .cl-grip {
    display: grid;
    color: var(--urd-color-quiet);
    cursor: grab;
  }

  /* An entry that keeps its place keeps the grip's room, so the names line up */
  .cl-grip.stays {
    visibility: hidden;
  }

  /* The slot before the picture: the drag grip at rest, the tick box in its place under the pointer, with the focus, and on every row once one is ticked */
  .cl-slot {
    display: grid;
    flex: none;
    place-items: center;
    width: 1.4rem;
    align-self: stretch;
  }

  .cl-slot > :global(*) {
    grid-area: 1 / 1;
  }

  .cl-slot > :global(.cl-tick) {
    opacity: 0;
  }

  .cl-row:focus-within :global(.cl-tick),
  .cl-ticking :global(.cl-tick),
  .cl-slot > :global(.cl-tick:checked) {
    opacity: 1;
  }

  .cl-row:focus-within .cl-grip,
  .cl-ticking .cl-grip {
    opacity: 0;
  }

  @media (hover: hover) {
    .cl-row:hover :global(.cl-tick) { opacity: 1; }
    .cl-row:hover .cl-grip { opacity: 0; }
  }

  /* The entry's picture, small and square, or the image mark where it has none */
  .cl-thumb {
    --urd-color-quiet: var(--urd-color-quiet-field);
    flex: none;
    display: grid;
    place-items: center;
    width: var(--urd-control);
    height: var(--urd-control);
    overflow: hidden;
    border-radius: min(var(--urd-radius-control), 6px);
    background: var(--urd-color-fill);
  }

  .cl-thumb.empty {
    border: 1px dashed color-mix(in srgb, currentColor 25%, transparent);
    opacity: 0.6;
  }

  .cl-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cl-words {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
  }

  .cl-meta {
    overflow: hidden;
    font-size: var(--urd-text-small);
    white-space: nowrap;
    text-overflow: ellipsis;
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .cl-next {
    display: inline-flex;
    flex: none;
    opacity: 0.6;
  }

  /* The chosen entry and the ticked ones: the accent's ground, no frame */
  .cl-row.selected,
  .cl-row.ticked {
    background: var(--urd-color-chosen);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
  }

  .cl-row.selected .cl-name {
    font-weight: 700;
  }
</style>
