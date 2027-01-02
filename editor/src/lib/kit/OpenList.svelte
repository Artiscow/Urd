<script>
  /* A list with one line for each entry, which a press opens in the whole column: its sign, its first words and an arrow, and the button that adds one. */
  // A row is pressed, held and dragged to its new place, or moved by Alt and the arrow keys. `row` says what it shows, as { id, name, … } (menu/entries.js).
  import { tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import Button from './Button.svelte';
  import Row from './Row.svelte';
  import { reorderRows } from '../row-drag.js';
  import { RowDrag, slotOut } from './row-drag.svelte.js';
  // It has a `name`, grey with `faint`, words `before` it, a sign (`src`, `swatch`, `icon`), a `detail` at the right, and what it `needs`, or `lacks` under it.
  let { rows, label, onopen, onmove, onadd = undefined, files = undefined, addLabel = '', addTip = undefined, words = '' } = $props();

  const uid = $props.id();
  let listEl = $state();
  /** The drag: the rows go by their place, so the landed row's id is its new place. */
  const drag = new RowDrag((from, at) => {
    const order = reorderRows(rows.map((_, i) => String(i)), (id) => id, from, at);
    const to = order.indexOf(from);
    if (to !== Number(from)) onmove(Number(from), to);
    return String(to);
  }, (id) => {
    const { name, before, detail, src, swatch, icon } = rows[Number(id)];
    return { name: before ? `${before} ${name}` : name, detail, src, swatch, icon };
  });

  /** Alt and an arrow move the row, the focus going with it. */
  async function moveKeys(e, i) {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const to = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (to < 0 || to >= rows.length) return;
    onmove(i, to);
    await tick();
    listEl?.querySelectorAll(':scope > [data-drag-id]')[to]?.querySelector('.press')?.focus();
    drag.landed(String(to));
  }
</script>

{#snippet slot()}<div class="row-drag-slot" {@attach drag.slot} out:slotOut></div>{/snippet}

<!-- `words` are the names of an entry's settings, which the menu's search finds the list by (lib/menu-search.js) -->
<div class="open-list" role="list" aria-label={label} data-words={words || undefined} bind:this={listEl} {@attach drag.list}>
  {#each rows as row, i (row.id)}
    {#snippet sign()}
      {#if row.src}<img class="sign photo" src={row.src} alt="" draggable="false" />
      {:else if row.swatch}<span class="sign swatch" style:background={row.swatch}></span>
      {:else}<span class="sign">{@html row.icon}</span>{/if}
    {/snippet}
    {#snippet lacks()}<span class="lacks" id="{uid}-{i}-lacks">{@html ICONS.warn}<span>{row.lacks}</span></span>{/snippet}
    {#if drag.at(i, 'before')}{@render slot()}{/if}
    <div role="listitem" data-drag-id={i} {@attach drag.handle(i)}>
      <Row grab arrow label={row.name} before={row.before} faint={row.faint} lead={row.src || row.swatch || row.icon ? sign : undefined} value={row.detail} hint={row.lacks ? lacks : ''}
        missing={row.needs} noteId={row.needs ? `${uid}-${i}-needs` : undefined} data-part={row.id} title={ta('tip.list.card')} onpress={() => onopen(row.id)}
        press={{ 'aria-keyshortcuts': 'Alt+ArrowUp Alt+ArrowDown', 'aria-describedby': row.lacks ? `${uid}-${i}-lacks` : row.needs ? `${uid}-${i}-needs` : undefined, onkeydowncapture: (e) => moveKeys(e, i) }} />
    </div>
    {#if drag.at(i, 'after')}{@render slot()}{/if}
  {/each}
  {#if onadd || files}<div class="add"><Button icon={ICONS.plus} {files} data-tip={addTip} onclick={onadd}>{addLabel}</Button></div>{/if}
</div>

<style>
  .open-list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  /* A held row is dragged, so its words are not selected under the press */
  .open-list > [role='listitem'] {
    min-width: 0;
    user-select: none;
    -webkit-touch-callout: none;
  }

  .sign {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
  }

  .swatch {
    width: 18px;
    height: 18px;
    border: 1px solid var(--urd-color-edge);
    box-sizing: border-box;
    border-radius: min(var(--urd-radius-control), 5px);
  }

  .photo {
    width: 46px;
    height: 34px;
    object-fit: cover;
    border-radius: min(var(--urd-radius-control), 5px);
  }

  .lacks {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--urd-color-mark);
  }

  .add {
    display: grid;
    padding: 6px 8px 4px;
  }
</style>
