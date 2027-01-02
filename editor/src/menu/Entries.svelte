<script>
  /* The entries of the selected block's list, one line each (menu/entries.js): a press, or adding one, gives the entry the whole settings column (Entry.svelte). */
  import { getContext, tick } from 'svelte';
  import OpenList from '../lib/kit/OpenList.svelte';
  import { historyState } from '../state/history.svelte.js';
  import { entriesOf, settingsOf } from './entries.js';
  import { openEntry } from './state.svelte.js';
  const ed = getContext('urd-editor');
  const onlyPanel = getContext('menu-only');
  /** `onadd` adds one last, which opens, and `files` picks files to add; `onmove(from, to)` gets an entry's place among the rows before and after a move. */
  let { label, onmove, onadd = undefined, ...rest } = $props();
  const block = $derived(ed.selectedBlock);
  const rows = $derived(entriesOf(block));

  /** Opens an entry where the full settings stand: from a bar tool's small window they are opened first. */
  function open(id, fresh = false) {
    if (onlyPanel?.only) ed.openEntrySettings(id, { fresh });
    else openEntry(block, id, { focus: true, fresh });
  }
  async function add() {
    historyState.asOwnStep(onadd);
    await tick();
    const last = rows.at(-1);
    if (last) open(last.id, true);
  }
</script>

<OpenList {rows} {label} words={settingsOf(block)} {onmove} onopen={(id) => open(id)} onadd={onadd && add} {...rest} />
