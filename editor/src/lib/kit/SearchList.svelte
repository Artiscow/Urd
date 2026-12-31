<script>
  /* The search: its field, and open the tabs and the rows found under it, in groups [{ id, name?, label?, rows }], the marked row framed as the focused one. */
  import { tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import { rowMotion } from '../motion.svelte.js';
  import { markAt, tabStep } from '../pop-rules.js';
  import Coming from './Coming.svelte';
  import IconButton from './IconButton.svelte';
  import ScrollArea from './ScrollArea.svelte';
  import SearchField from './SearchField.svelte';
  import Tabs from './Tabs.svelte';
  let {
    /* A row is { id, name, via?, kind?, note?, pinned?, quiet? }: `via` the other name that found it, `kind` at the right, `note` under it, a pin with `pinned` set. */
    value = '', label, tabs, tab, groups, empty = '',
    /* What comes later, in an outline last. */
    coming = undefined,
    /* `hint` is the key that reaches it closed. */
    open = true, hint = '',
    /* `within` a sheet or a pop-up it has no frame of its own, `after` stands beside its field, and with `marks` false only the keys mark a row. */
    within = false, marks = true, autofocus = false, after = undefined,
    oninput, ontab, onpick, onpin = undefined, onclose, onopen = undefined, el = $bindable(null),
  } = $props();
  const id = $props.id();
  let listEl = $state(null);
  /** The frame stays round the rows while they close. */
  let closing = $state(false);
  const rows = $derived(groups.flatMap((group) => group.rows));
  const places = $derived(groups.flatMap((group) => group.rows.map((row) => [group.id, row.id])));
  /** The place the keys or the pointer marked, let go when the words or the tab change, and the row that stands there now. */
  let mark = $derived((void value, void tab, null));
  const first = $derived(markAt(places, mark));
  const marked = $derived(marks || mark ? first : -1);

  /** The mouse moving over a row marks it; a finger marks none, nor does a row the keys scroll under a still pointer. */
  function pointAt(event, i) {
    if (marks && event.pointerType !== 'touch' && (event.movementX || event.movementY)) mark = places[i];
  }

  async function goTo(i) {
    mark = places[i];
    await tick();
    listEl?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }

  /** The tabs are walked by Tab and the left and right arrows from the field, which keeps the focus. */
  function onKey(event) {
    if (!open) {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      onopen?.();
      return;
    }
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? rows.length - 1 : 0;
    const across = tabStep(event);
    if (across) {
      const at = tabs.findIndex(([name]) => name === tab);
      ontab(tabs[(at + across + tabs.length) % tabs.length][0]);
    } else if (step && rows.length) goTo(marked < 0 ? (step === 1 ? 0 : rows.length - 1) : (marked + step) % rows.length);
    else if (event.key === 'Enter' && rows[first]) onpick(rows[first].id);
    else if (event.key === 'Escape') {
      event.stopPropagation();
      onclose();
    } else return;
    event.preventDefault();
  }
</script>

<div class="kit search-list" class:open={open || closing} class:within>
  <div class="field">
    <SearchField {label} {autofocus} hint={within ? '' : open ? 'Esc' : hint} fixed={open && !within} bind:el bind:value={() => value, oninput} role="combobox" aria-autocomplete="list" aria-expanded={open}
      aria-controls={open ? `${id}-rows` : undefined} aria-activedescendant={open && rows[marked] ? `${id}-${marked}` : undefined} autocomplete="off" spellcheck="false" onclick={() => onopen?.()} onkeydown={onKey} />
    {@render after?.()}
  </div>
  {#if open}
    <div class="found" transition:rowMotion onoutrostart={() => (closing = true)} onoutroend={() => (closing = false)} onintrostart={() => (closing = false)}>
      <div class="drawn">
        <Tabs small {tabs} value={tab} label={ta('search.tabs')} onpick={(name) => { ontab(name); el?.focus(); }} />
        <ScrollArea class="search-rows" bind:el={listEl}>
          <div role="listbox" id="{id}-rows" aria-label={label}>
            {#each groups as group (group.id)}
              <div role="group" aria-labelledby={group.name ? `${id}-${group.id}` : undefined} aria-label={group.name ? undefined : group.label ?? tabs.find(([name]) => name === tab)?.[1]}>
                {#if group.name}<p class="head" id="{id}-{group.id}" aria-hidden="true">{group.name}</p>{/if}
                {#each group.rows as row (row.id)}
                  {@const i = places.findIndex(([g, r]) => g === group.id && r === row.id)}
                  <div class="line" class:key-marked={i === marked}>
                    <button type="button" class="found-row" class:quiet={row.quiet} role="option" aria-selected={i === marked} id="{id}-{i}" tabindex="-1" onpointermove={(event) => pointAt(event, i)} onclick={() => onpick(row.id)}>
                      <span class="names">{row.name}{#if row.via}<span class="via">{` (${row.via})`}</span>{/if}{#if row.note}<small>{row.note}</small>{/if}</span>
                      <span class="kind">{row.kind ?? ''}</span>
                    </button>
                    {#if (row.pinned !== undefined && i === marked) || (row.pinned && within)}
                      <!-- The pin is the pointer's alone, so the field keeps the focus -->
                      <span class="pin" class:on={row.pinned}><IconButton quiet tabindex="-1" aria-hidden="true" icon={row.pinned ? ICONS.pinOn : ICONS.pin} label={ta(row.pinned ? 'search.unpin' : 'search.pin')}
                        onpointerdown={(event) => event.preventDefault()} onclick={() => onpin?.(row.id)} /></span>
                    {/if}
                  </div>
                {/each}
              </div>
            {/each}
          </div>
          <p class="none" role="status">{rows.length ? '' : empty}</p>
          {#if coming}<Coming strong {...coming} />{/if}
        </ScrollArea>
      </div>
    </div>
  {/if}
</div>

<style>
  /* Open, as wide as its tabs ask on one line, and 340 px at the least; the field and the rows ask for no width of their own */
  .search-list {
    display: flex;
    flex-direction: column;
    max-width: 100%;
    box-sizing: border-box;
    color: var(--urd-color-text);
  }

  .search-list.open:not(.within) {
    width: fit-content;
    min-width: min(340px, 100%);
    overflow: hidden;
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-sunk-edge);
    border-radius: var(--urd-radius-float);
    box-shadow: var(--urd-shadow-menu);
  }

  /* In forced colours the open list is framed in the system's highlight, as a focused field is */
  @media (forced-colors: active) {
    .search-list.open:not(.within) { border-color: Highlight; }
  }

  .search-list.within {
    flex: 1 1 auto;
    min-height: 0;
    padding-top: 8px;
  }

  .field {
    flex: none;
    contain: inline-size;
    display: flex;
    gap: 8px;
  }

  .within > .field {
    padding: 0 8px;
  }

  .field > :global(.search-field) {
    flex: 1;
  }

  /* The open list and the caret show the focus; the list has a menu's edge */
  .open:not(.within) > .field > :global(.search-field) {
    --frame-line: 0px;
    height: 34px;
    border: 0;
    border-radius: 0;
    box-shadow: none;
  }

  .open:not(.within) > .field {
    border-bottom: 1px solid var(--urd-wash-3);
  }

  .found,
  .drawn {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }

  .drawn {
    gap: 2px;
    padding: 8px 6px 0;
  }

  /* As high as it will stand from the first moment, uncovered as the list opens */
  .open:not(.within) .drawn {
    flex: none;
    box-sizing: border-box;
    max-height: min(523px, calc(100vh / var(--urd-zoom-here) - 117px));
  }

  .drawn > :global(.tabs) {
    flex: none;
  }

  /* Five words share the row by their length, with the same room between them */
  .drawn > :global(.tabs button) {
    flex-basis: auto;
  }

  .drawn > :global(.search-rows) {
    contain: inline-size;
    padding-bottom: 6px;
  }

  .head {
    margin: 0;
    padding: 8px 8px 2px;
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .line {
    display: flex;
    align-items: center;
    margin-bottom: 2px;
    border-radius: var(--urd-radius-control);
  }

  .found-row {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-content: center;
    align-items: baseline;
    gap: 10px;
    min-width: 0;
    min-height: max(36px, var(--urd-part));
    padding: 4px 10px;
    font: inherit;
    font-size: var(--urd-text-body);
    text-align: start;
    color: inherit;
    background: transparent;
    border: 0;
    cursor: pointer;
  }

  .within .found-row {
    min-height: 46px;
  }

  .names {
    overflow-wrap: anywhere;
  }

  .found-row.quiet,
  .via {
    color: var(--urd-color-quiet);
  }

  .names small {
    display: block;
  }

  .names small,
  .kind {
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .pin {
    flex: none;
    display: grid;
    margin: -4px 2px -4px -6px;
  }

  .pin > :global(button:not(:hover)) {
    color: var(--urd-color-quiet);
  }

  .pin.on > :global(button) {
    color: var(--urd-color-accent);
  }

  .found :global(.coming) {
    margin-top: 4px;
  }

  .none {
    margin: 0;
    padding: 10px 8px;
    color: var(--urd-color-quiet);
  }

  .none:empty {
    display: none;
  }
</style>
