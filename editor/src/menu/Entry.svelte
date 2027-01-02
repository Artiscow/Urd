<script>
  /* An entry of a block's list with the whole settings column to itself: its settings, drawn by its family, and «Remove» last (menu/entries.js). */
  import { getContext, tick, untrack } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { controlOf, focusSetting } from '../lib/setting-row.js';
  import { historyState } from '../state/history.svelte.js';
  import Button from '../lib/kit/Button.svelte';
  import { entriesOf } from './entries.js';
  import { menu, partOpen, showTabs } from './state.svelte.js';
  const ed = getContext('urd-editor');
  let { onremove, children } = $props();
  const block = $derived(ed.selectedBlock);
  const entry = $derived(partOpen(block));
  let bodyEl = $state(null);
  // Opened from the admin, the entry takes the focus to its first field, a new one's words marked to be written over; opened from the page, the focus stays there.
  $effect(() => {
    const { focus, fresh } = untrack(() => menu.partFor) ?? {};
    if (!bodyEl || !focus) return;
    const first = (fresh && bodyEl.querySelector('input:not([type="file"]), textarea')) || controlOf(bodyEl);
    focusSetting(bodyEl, { touch: untrack(() => ed.touchLayout), first });
    if (fresh && document.activeElement === first) first?.select?.();
    untrack(() => Object.assign(menu.partFor, { focus: false, fresh: false }));
  });

  /** Takes the entry out, one undo step: the list comes back, the focus on the row that stands in its place, or on the button that adds. */
  async function remove() {
    const home = bodyEl?.closest('.emenu-root') ?? document;
    const at = entriesOf(block).findIndex((one) => one.id === entry.id);
    const { index } = entry;
    showTabs();
    historyState.asOwnStep(() => onremove(index));
    await tick();
    const list = home.querySelector('.open-list');
    const rows = list?.querySelectorAll('.press') ?? [];
    const next = rows[Math.min(at, rows.length - 1)] ?? list?.querySelector('.add :is(button, input)');
    (next?.closest('details:not([open])')?.querySelector('summary') ?? next)?.focus({ preventScroll: true });
  }
</script>

<div class="part" role="group" aria-label={entry?.name} bind:this={bodyEl}>
  {@render children()}
  <div class="foot"><Button kind="danger" icon={ICONS.bin} onclick={remove}>{ta('ui.remove')}</Button></div>
</div>

<style>
  .part {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }

  .foot {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 8px 8px 0;
  }
</style>
