<script>
  /* The search in the top bar: one box that holds the field and grows to hold its list, its tabs, what it finds by kind, and the keys that walk it. */
  import { getContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { rankLabel } from '$engine/palette-search.js';
  import { rankAny } from '$engine/search-langs.js';
  import { ICONS } from '../lib/icons.js';
  import { rowMotion } from '../lib/motion.svelte.js';
  import { searchLangs } from '../lib/search-langs.svelte.js';
  import { canPin } from '../lib/command-palette.js';
  import { SEARCH_TABS, arrangeSearch, matchParts } from '../lib/site-search.js';
  const ed = getContext('urd-editor');

  let boxEl = $state(null);
  let fieldEl = $state(null);
  let marked = $state(0);
  /** Whether the pointer set the mark: its row is lit then, and drawn as the focused one while the keys set it. */
  let byPointer = $state(false);

  const open = $derived(ed.searchOpen);
  const query = $derived(ed.searchQuery);
  const tab = $derived(ed.searchTab);
  // A word of any of the admin's languages finds a name in this one; a typed query loads the other languages once.
  $effect(() => searchLangs.need(query));
  const entries = $derived(open ? ed.buildSearchEntries(ed) : []);
  const suggest = $derived(open && !query.trim() && tab === 'all' ? ed.searchSuggestions() : { title: '', items: [] });
  const pinned = $derived(ed.siteDraft?.shortcuts ?? []);
  const groups = $derived(open ? arrangeSearch(entries, query, tab, {
    rank: searchLangs.ready ? rankAny : rankLabel, recent: ed.searchRecent, pinned, suggestions: suggest.items,
  }) : []);
  /** What the keys walk: each group's rows, and its way to its tab where it shows only some. */
  const rows = $derived(groups.flatMap((g) => [...g.items.map((item) => ({ item })), ...(g.more ? [{ more: g.kind, n: g.more }] : [])]));

  /** A group's heading. */
  const headOf = (g) => (g.id === 'suggest' ? suggest.title : ta(`search.group.${g.id}`));
  /** The way from «All» to a kind's tab, which names no count. */
  const moreWords = () => ta('search.seeAll');

  // A new query or tab starts the walk at the top.
  $effect(() => {
    void query;
    void tab;
    marked = 0;
    byPointer = false;
  });

  // Ctrl+K and Ctrl+Shift+P give the field the focus and open its list.
  let asked = ed.searchAsked;
  $effect(() => {
    if (ed.searchAsked === asked) return;
    asked = ed.searchAsked;
    ed.searchOpen = true;
    tick().then(() => fieldEl?.focus());
  });

  // A press outside the box closes its list.
  $effect(() => {
    if (!open) return;
    const onDown = (e) => { if (!boxEl?.contains(e.target)) ed.searchOpen = false; };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  });

  /** Opens a row: an entry, or a kind's tab. */
  function pick(row) {
    if (!row) return;
    if (row.more) {
      ed.searchTab = row.more;
      fieldEl?.focus();
      return;
    }
    fieldEl?.blur();
    ed.openSearchEntry(row.item);
  }

  /** The pointer moving over a row marks it; a row scrolled under a still pointer by the keys does not take the mark. */
  function pointAt(event, i) {
    if (!event.movementX && !event.movementY) return;
    if (marked !== i) marked = i;
    byPointer = true;
  }

  /** Moves the mark and keeps its row in sight. */
  function mark(i) {
    marked = i;
    byPointer = false;
    tick().then(() => boxEl?.querySelector(`[data-index="${i}"]`)?.scrollIntoView({ block: 'nearest' }));
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      if (!open) return;
      e.preventDefault();
      e.stopPropagation();
      ed.searchOpen = false;
      return;
    }
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      ed.searchOpen = true;
      return;
    }
    if (!open) return;
    if (e.key === 'Tab') {
      // Tab and Shift+Tab switch the tabs while the list is open; with it closed, Tab leaves the field.
      e.preventDefault();
      const at = SEARCH_TABS.indexOf(tab);
      ed.searchTab = SEARCH_TABS[(at + (e.shiftKey ? SEARCH_TABS.length - 1 : 1)) % SEARCH_TABS.length];
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (rows.length) mark((marked + (e.key === 'ArrowDown' ? 1 : rows.length - 1)) % rows.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      pick(rows[marked]);
    }
  }
</script>

<!-- The slot in the bar holds one box: the field, and the list it grows to hold while open, one edge around both -->
<div class="ss" bind:this={boxEl} class:left={ed.searchPlace === 'left'}>
  <div class="field-frame ss-box" class:open>
    <div class="ss-field">
      <span class="ss-glass" aria-hidden="true">{@html ICONS.search}</span>
      <input type="text" bind:this={fieldEl} value={query} placeholder={ta('search.field')} aria-label={ta('search.field')} role="combobox" aria-autocomplete="list"
        aria-expanded={open} aria-controls="ss-results" aria-activedescendant={open && rows[marked] ? `ss-row-${marked}` : undefined} autocomplete="off" spellcheck="false"
        oninput={(e) => { ed.searchQuery = e.currentTarget.value; ed.searchOpen = true; }}
        onclick={() => (ed.searchOpen = true)} onkeydown={onKey} />
      {#if query}
        <button type="button" class="ss-clear" aria-label={ta('search.clear')}
          onclick={() => { ed.searchQuery = ''; fieldEl?.focus(); }}>{@html ICONS.cross}</button>
      {:else}
        <kbd class="ss-key" aria-hidden="true">{ta('search.key')}</kbd>
      {/if}
    </div>
    {#if open}
      <div class="ss-list" id="ss-list" transition:rowMotion>
        <div class="ss-tabs" role="group" aria-label={ta('search.tabs')}>
          {#each SEARCH_TABS as id (id)}
            <button type="button" class="ss-tab" class:on={tab === id} aria-pressed={tab === id} tabindex="-1"
              onclick={() => { ed.searchTab = id; fieldEl?.focus(); }}>{ta(`search.tab.${id}`)}</button>
          {/each}
        </div>
        <div class="ss-rows">
          <!-- The field reads the marked option through aria-activedescendant; each group is named by its heading -->
          <div class="ss-results" id="ss-results" role="listbox" aria-label={ta('search.field')}>
          {#each groups as g (g.id)}
            <div class="ss-group" role="group" aria-labelledby={`ss-head-${g.id}`}>
            <p class="ss-head" id={`ss-head-${g.id}`} aria-hidden="true">{headOf(g)}</p>
            {#each g.items as item (item.id)}
              {@const i = rows.findIndex((r) => r.item === item)}
              {@const parts = matchParts(item.label, query)}
              {@const isPinned = pinned.includes(item.id)}
              <div class="ss-line" class:marked={i === marked && byPointer} class:key-marked={i === marked && !byPointer}>
                <button type="button" class="ss-row" role="option" aria-selected={i === marked} id={`ss-row-${i}`} data-index={i} tabindex="-1" onpointermove={(e) => pointAt(e, i)} onclick={() => pick(rows[i])}>
                  <span class="ss-name">
                    <span class="ss-label">{parts[0]}<b>{parts[1]}</b>{parts[2]}{#if item.via}<span class="ss-via"> ({item.via})</span>{/if}</span>
                    {#if item.place}<small class="ss-place">{item.place}</small>{/if}
                  </span>
                  <span class="ss-value">{query.trim() ? (item.value ?? '') : ta(`search.kind.${item.kind}`)}</span>
                </button>
                <!-- A pin writes the entry into the site's shared shortcuts, shown first for everyone who edits the site; it is the pointer's alone -->
                {#if item.pin && ed.siteDraft && (isPinned || canPin(item.id))}
                  <button type="button" class="ss-pin" class:on={isPinned} tabindex="-1" aria-hidden="true"
                    aria-label={ta(isPinned ? 'search.unpin' : 'search.pin')} data-tip={ta(isPinned ? 'search.unpin' : 'search.pin')}
                    onpointerdown={(e) => e.preventDefault()} onclick={() => ed.toggleShortcut(item.id)}>{@html ICONS.pin}</button>
                {/if}
              </div>
            {/each}
            {#if g.more}
              {@const i = rows.findIndex((r) => r.more === g.kind)}
              <div class="ss-line" class:marked={i === marked && byPointer} class:key-marked={i === marked && !byPointer}>
                <button type="button" class="ss-row ss-more" role="option" aria-selected={i === marked} id={`ss-row-${i}`} data-index={i} tabindex="-1" onpointermove={(e) => pointAt(e, i)} onclick={() => pick(rows[i])}>
                  {moreWords()}</button>
              </div>
            {/if}
            </div>
          {/each}
          </div>
          <!-- One status line stands while the list is open, so a screen reader reads its words as they come -->
          <p class="ss-none" role="status">{groups.length ? '' : query.trim() ? ta('search.none') : ta('search.empty')}</p>
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  /* The bar's slot: as wide as the field, in the middle 340 px where the bar has room and down to 160 px where it has not; the box stands over the page from it */
  .ss {
    position: relative;
    flex: none;
    width: 100%;
    max-width: 340px;
    height: 32px;
  }

  .ss.left {
    width: 320px;
  }

  .ss.left .ss-box.open {
    left: 0;
  }

  .ss-box {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100003;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    border: 1px solid var(--urd-color-edge);
    border-radius: var(--urd-radius-control);
    background: var(--urd-color-surface);
    overflow: hidden;
    white-space: normal;
  }

  /* Open, the box is at least as wide as the drawn field: centred over a narrowed one in the middle, from its left edge on the left */
  .ss-box.open {
    left: calc((100% - max(100%, 340px)) / 2);
    right: auto;
    width: max(100%, 340px);
    border: 1px solid var(--urd-color-quiet);
    border-end-start-radius: var(--urd-radius-float);
    border-end-end-radius: var(--urd-radius-float);
    box-shadow: var(--urd-shadow-menu);
  }

  /* Where the words are typed: darker than the list, as a field stands in the admin */
  .ss-field {
    position: relative;
    flex: none;
    display: flex;
    align-items: center;
    height: 30px;
    background: var(--urd-color-bg);
    --urd-color-quiet: var(--urd-color-quiet-field);
  }

  .ss-box.open .ss-field {
    border-bottom: 1px solid var(--urd-wash-3);
  }

  .ss-glass {
    flex: none;
    display: grid;
    padding-left: 10px;
    color: var(--urd-color-quiet);
    pointer-events: none;
  }

  .ss-field input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0 58px 0 8px;
    border: 0;
    background: transparent;
    color: var(--urd-color-text);
    font: inherit;
  }

  .ss-key {
    position: absolute;
    right: 8px;
    font-family: var(--urd-font-mono);
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
    pointer-events: none;
  }

  .ss-clear {
    position: absolute;
    right: 2px;
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    padding: 0;
    border: 0;
    border-radius: var(--urd-radius-control);
    background: transparent;
    color: var(--urd-color-quiet);
    cursor: pointer;
  }

  .ss-clear:hover {
    background: var(--urd-wash-2);
    color: var(--urd-color-text);
  }

  /* The list: the tabs in a framed strip, then the rows in groups, scrolling under the tabs */
  .ss-list {
    display: flex;
    flex-direction: column;
    max-height: min(560px, calc(calc(100vh / var(--urd-zoom-here)) - 80px));
  }

  .ss-tabs {
    flex: none;
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    margin: 8px 8px 6px;
    padding: 3px;
    border: 1px solid var(--urd-wash-3);
    border-radius: var(--urd-radius-float);
    background: var(--urd-wash-1);
    --urd-color-quiet: var(--urd-color-quiet-field);
  }

  .ss-tab {
    flex: 1 1 auto;
    height: 30px;
    padding: 0 6px;
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    background: transparent;
    color: var(--urd-color-quiet);
    font: inherit;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
  }

  .ss-tab:not(.on):hover:not(:disabled) {
    background: var(--urd-wash-2);
    color: var(--urd-color-text);
  }

  .ss-tab.on {
    border-color: var(--urd-wash-4);
    background: var(--urd-color-chosen);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    color: var(--urd-color-text);
  }

  /* «Small tabs» on the accent: the open tab with them (lib/kit/Tabs.svelte) */
  :global(:root[data-admin-small-tabs='accent']) .ss-tab.on {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    border-color: transparent;
    background: var(--urd-color-accent);
    color: var(--urd-color-accent-text);
    box-shadow: var(--urd-shadow-raised);
  }

  .ss-rows {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 0 8px 12px;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .ss-results,
  .ss-group {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .ss-head {
    margin: 0;
    padding: 10px 8px 4px;
    color: var(--urd-color-quiet);
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .ss-line {
    display: flex;
    align-items: center;
    border-radius: var(--urd-radius-control);
  }

  /* The row the pointer marks; one the keys mark is framed as the focused one (.key-marked in app.css). A row draws no hover fill of its own. */
  .ss-line.marked {
    background: var(--urd-color-chosen);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
  }

  .ss-row:hover:not(:disabled) {
    background: transparent;
  }

  .ss-row {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-width: 0;
    min-height: 44px;
    padding: 6px 8px;
    border: 0;
    border-radius: var(--urd-radius-control);
    background: transparent;
    color: var(--urd-color-text);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }

  .ss-name {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }

  .ss-label {
    overflow-wrap: anywhere;
  }

  .ss-label b {
    font-weight: 700;
  }

  .ss-via,
  .ss-place,
  .ss-value {
    color: var(--urd-color-quiet);
  }

  .ss-place,
  .ss-value {
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .ss-value {
    flex: none;
    max-width: 45%;
    text-align: end;
    overflow-wrap: anywhere;
  }

  .ss-more {
    min-height: 36px;
    color: var(--urd-color-quiet);
  }

  .ss-pin {
    flex: none;
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    margin-right: 4px;
    padding: 0;
    border: 0;
    border-radius: var(--urd-radius-control);
    background: transparent;
    color: var(--urd-color-quiet);
    opacity: 0;
    cursor: pointer;
  }

  /* The pin shows on the marked row and on what is pinned; the pointer at rest chooses nothing */
  .ss-line:is(.marked, .key-marked) .ss-pin,
  .ss-pin.on {
    opacity: 1;
  }

  .ss-pin.on {
    color: var(--urd-color-accent);
  }

  .ss-none {
    margin: 10px 8px 0;
    color: var(--urd-color-quiet);
  }

  .ss-none:empty {
    margin: 0;
  }

</style>
