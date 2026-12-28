<script>
  /* The search open: its field over tabs and the rows found, in groups [{ id, name?, rows }], the marked row framed as the focused one. */
  // A row is { id, name, kind?, note?, pinned? }: `kind` at the right, `note` under the name, a pin with `pinned` true or false. `coming` is an outline last.
  import { tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import { markAt } from '../pop-rules.js';
  import Coming from './Coming.svelte';
  import IconButton from './IconButton.svelte';
  import ScrollArea from './ScrollArea.svelte';
  import Tabs from './Tabs.svelte';
  let { value = '', label, tabs, tab, groups, empty = '', coming = undefined, oninput, ontab, onpick, onpin = undefined, onclose, el = $bindable(null) } = $props();
  const id = $props.id();
  let listEl = $state(null);
  const rows = $derived(groups.flatMap((group) => group.rows));
  const places = $derived(groups.flatMap((group) => group.rows.map((row) => [group.id, row.id])));
  /** The place the keys or the pointer marked, let go when the words or the tab change, and the row that stands there now. */
  let mark = $derived((void value, void tab, null));
  const marked = $derived(markAt(places, mark));

  /** The pointer moving over a row marks it; a row the keys scroll under a still pointer keeps out of it. */
  function pointAt(event, i) {
    if (event.movementX || event.movementY) mark = places[i];
  }

  async function goTo(i) {
    mark = places[i];
    await tick();
    listEl?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }

  /** The tabs are walked by Tab from the field, which keeps the focus. */
  function onKey(event) {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? rows.length - 1 : 0;
    if (event.key === 'Tab') {
      const at = tabs.findIndex(([name]) => name === tab);
      ontab(tabs[(at + (event.shiftKey ? tabs.length - 1 : 1)) % tabs.length][0]);
    } else if (step && rows.length) goTo((marked + step) % rows.length);
    else if (event.key === 'Enter' && rows[marked]) onpick(rows[marked].id);
    else if (event.key === 'Escape') {
      event.stopPropagation();
      onclose();
    } else return;
    event.preventDefault();
  }
</script>

<div class="kit search-list">
  <div class="field">
    <span class="glass" aria-hidden="true">{@html ICONS.search}</span>
    <input type="text" bind:this={el} {value} placeholder={label} aria-label={label} role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="{id}-rows"
      aria-activedescendant={rows[marked] ? `${id}-${marked}` : undefined} autocomplete="off" spellcheck="false" oninput={(event) => oninput(event.currentTarget.value)} onkeydown={onKey} />
    <kbd aria-hidden="true">Esc</kbd>
  </div>
  <div class="found">
    <Tabs small {tabs} value={tab} label={ta('search.tabs')} onpick={(name) => { ontab(name); el?.focus(); }} />
    <ScrollArea class="search-rows" bind:el={listEl}>
      <div role="listbox" id="{id}-rows" aria-label={label}>
        {#each groups as group (group.id)}
          <div role="group" aria-labelledby={group.name ? `${id}-${group.id}` : undefined} aria-label={group.name ? undefined : tabs.find(([name]) => name === tab)?.[1]}>
            {#if group.name}<p class="head" id="{id}-{group.id}" aria-hidden="true">{group.name}</p>{/if}
            {#each group.rows as row (row.id)}
              {@const i = places.findIndex(([g, r]) => g === group.id && r === row.id)}
              <div class="line" class:key-marked={i === marked}>
                <button type="button" class="row" role="option" aria-selected={i === marked} id="{id}-{i}" tabindex="-1" onpointermove={(event) => pointAt(event, i)} onclick={() => onpick(row.id)}>
                  <span class="names">{row.name}{#if row.note}<small>{row.note}</small>{/if}</span>
                  <span class="kind">{row.kind ?? ''}</span>
                </button>
                {#if row.pinned || (row.pinned === false && i === marked)}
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

<style>
  /* As wide as its tabs ask on one line, and 340 px at the least; the field and the rows ask for no width of their own */
  .search-list {
    display: flex;
    flex-direction: column;
    width: fit-content;
    min-width: min(340px, 100%);
    max-width: 100%;
    max-height: min(560px, calc(100vh / var(--urd-zoom-here) - 80px));
    box-sizing: border-box;
    overflow: hidden;
    color: var(--urd-color-text);
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-color-focus);
    border-radius: var(--urd-radius-control) var(--urd-radius-control) var(--urd-radius-float) var(--urd-radius-float);
    box-shadow: var(--urd-shadow-window);
  }

  .field {
    --urd-color-quiet: var(--urd-color-quiet-field);
    flex: none;
    contain: inline-size;
    display: flex;
    align-items: center;
    gap: 8px;
    height: 34px;
    padding: 0 10px;
    background: var(--urd-color-well);
    border-bottom: 1px solid var(--urd-wash-3);
  }

  .glass {
    flex: none;
    display: grid;
  }

  .field input,
  .field kbd {
    align-self: baseline;
  }

  /* The list's own edge is the field's focus line */
  .field input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0;
    font: inherit;
    font-size: var(--urd-text-body);
    color: inherit;
    background: transparent;
    border: 0;
    outline: none !important;
  }

  .field kbd {
    flex: none;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .found {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-height: 0;
    padding: 8px 6px 0;
  }

  .found > :global(.tabs) {
    flex: none;
  }

  /* Five words share the row by their length, with the same room between them */
  .found > :global(.tabs button) {
    flex-basis: auto;
  }

  .found > :global(.search-rows) {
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

  .row {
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

  .names {
    overflow-wrap: anywhere;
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
