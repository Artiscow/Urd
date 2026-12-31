<script>
  /* The search in the top bar: one box that holds the field and grows to hold its list, its tabs, what it finds by kind, and the keys that walk it. */
  // `sheet` is the phone layout's form, down from the window's top. `trigger` draws the tablet layout's button, with a pop-up at most `max` px high under it.
  import { getContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { rankLabel } from '$engine/palette-search.js';
  import { rankAny } from '$engine/search-langs.js';
  import { inChrome } from '../lib/chrome-zoom.js';
  import { ICONS } from '../lib/icons.js';
  import Button from '../lib/kit/Button.svelte';
  import IconButton from '../lib/kit/IconButton.svelte';
  import PopUp from '../lib/kit/PopUp.svelte';
  import SearchField from '../lib/kit/SearchField.svelte';
  import Sheet from '../lib/kit/Sheet.svelte';
  import Tabs from '../lib/kit/Tabs.svelte';
  import { rowMotion } from '../lib/motion.svelte.js';
  import { searchLangs } from '../lib/search-langs.svelte.js';
  import { canPin } from '../lib/command-palette.js';
  import { SEARCH_TABS, arrangeSearch, matchParts } from '../lib/site-search.js';
  const ed = getContext('urd-editor');
  let { sheet = false, trigger = undefined, max = 0 } = $props();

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
  /** What a pop-up shows, kept while it fades out; the other forms go at once. */
  let last = { query: '', tab: 'all', groups: [], title: '' };
  const drawn = $derived(!open && trigger ? last : (last = { query, tab, groups, title: suggest.title }));
  /** What the keys walk: each group's rows, and its way to its tab where it shows only some. */
  const rows = $derived(drawn.groups.flatMap((g) => [...g.items.map((item) => ({ item })), ...(g.more ? [{ more: g.kind, n: g.more }] : [])]));

  /** A group's heading. */
  const headOf = (g) => (g.id === 'suggest' ? drawn.title : ta(`search.group.${g.id}`));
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

  // A press outside the box closes its list; a pop-up answers one itself.
  $effect(() => {
    if (!open || trigger) return;
    const onDown = (e) => { if (!boxEl?.contains(e.target)) ed.searchOpen = false; };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  });

  /** How far up a finger holds the sheet, in px; null while none does. */
  let pushed = $state(null);
  const held = $derived(open && pushed !== null);
  /** The sheet closes, and the focus goes back to the bar's button for it. */
  function closeSheet() {
    ed.searchOpen = false;
    document.querySelector('[data-opens-sheet="search"]')?.focus({ preventScroll: true });
  }
  function endPush(by) {
    if (!by || by < -40) closeSheet();
    else pushed = null;
  }
  $effect.pre(() => { if (open) pushed = null; });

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
      // The words stay while the list closes: the browser's own Escape empties a search field.
      e.preventDefault();
      if (!open) return;
      e.stopPropagation();
      if (sheet) closeSheet();
      else ed.searchOpen = false;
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

{#snippet field()}
  <SearchField label={ta('search.field')} hint={sheet || trigger ? undefined : ta('search.key')} autofocus={Boolean(trigger)} bind:el={fieldEl} bind:value={() => drawn.query, (v) => { ed.searchQuery = v; ed.searchOpen = true; }}
    role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls="ss-results" aria-activedescendant={open && rows[marked] ? `ss-row-${marked}` : undefined}
    autocomplete="off" spellcheck="false" onclick={() => (ed.searchOpen = true)} onkeydown={onKey} />
{/snippet}

{#snippet list()}
  <Tabs small class="ss-tabs" tabs={SEARCH_TABS.map((id) => [id, ta(`search.tab.${id}`)])} value={drawn.tab} label={ta('search.tabs')} onpick={(id) => { ed.searchTab = id; fieldEl?.focus(); }} />
  <div class="ss-rows">
    <!-- The field reads the marked option through aria-activedescendant; each group is named by its heading -->
    <div class="ss-results" id="ss-results" role="listbox" aria-label={ta('search.field')}>
    {#each drawn.groups as g (g.id)}
      <div class="ss-group" role="group" aria-labelledby={`ss-head-${g.id}`}>
      <p class="ss-head" id={`ss-head-${g.id}`} aria-hidden="true">{headOf(g)}</p>
      {#each g.items as item (item.id)}
        {@const i = rows.findIndex((r) => r.item === item)}
        {@const parts = matchParts(item.label, drawn.query)}
        {@const isPinned = pinned.includes(item.id)}
        <div class="ss-line" class:marked={i === marked && byPointer} class:key-marked={i === marked && !byPointer}>
          <button type="button" class="ss-row" role="option" aria-selected={i === marked} id={`ss-row-${i}`} data-index={i} tabindex="-1" onpointermove={(e) => pointAt(e, i)} onclick={() => pick(rows[i])}>
            <span class="ss-name">
              <span class="ss-label">{parts[0]}<b>{parts[1]}</b>{parts[2]}{#if item.via}<span class="ss-via"> ({item.via})</span>{/if}</span>
              {#if item.place}<small class="ss-place">{item.place}</small>{/if}
            </span>
            <span class="ss-value">{drawn.query.trim() ? (item.value ?? '') : ta(`search.kind.${item.kind}`)}</span>
          </button>
          <!-- A pin writes the entry into the site's shared shortcuts, shown first for everyone who edits the site; it is the pointer's alone -->
          {#if item.pin && ed.siteDraft && (isPinned || canPin(item.id))}
            <span class="ss-pin" class:on={isPinned}><IconButton quiet tabindex="-1" aria-hidden="true" icon={isPinned ? ICONS.pinOn : ICONS.pin} label={ta(isPinned ? 'search.unpin' : 'search.pin')}
              onpointerdown={(e) => e.preventDefault()} onclick={() => ed.toggleShortcut(item.id)} /></span>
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
    <p class="ss-none" role="status">{drawn.groups.length ? '' : drawn.query.trim() ? ta('search.none') : ta('search.empty')}</p>
  </div>
{/snippet}

{#if sheet}
  {#if open}
    <Sheet from="top" as="div" tip={ta('search.tip')} down={Math.min(0, pushed ?? 0)} {held} onpull={(by) => (pushed = inChrome(by))} onend={endPush} bind:el={boxEl}>
      <div class="ss-sheet">
        {@render field()}
        {@render list()}
      </div>
    </Sheet>
  {/if}
{:else if trigger}
  <PopUp {trigger} width={440} {max} fades bar caret aria-label={ta('search.field')} stepBack={() => { ed.searchOpen = false; return true; }}
    bind:open={() => open, (on) => (ed.searchOpen = on)}>
    <div class="ss-sheet" bind:this={boxEl}>
      <div class="ss-top">{@render field()}<Button kind="outlined" onclick={() => (ed.searchOpen = false)}>{ta('ui.close')}</Button></div>
      {@render list()}
    </div>
  </PopUp>
{:else}
  <!-- The slot in the bar holds one box: the field, and the list it grows to hold while open -->
  <div class="ss" bind:this={boxEl} class:left={ed.searchPlace === 'left'}>
    <div class="ss-box" class:open>
      {@render field()}
      {#if open}
        <div class="ss-list" id="ss-list" transition:rowMotion>{@render list()}</div>
      {/if}
    </div>
  </div>
{/if}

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
    white-space: normal;
  }

  /* Open, the box is at least as wide as the drawn field: centred over a narrowed one in the middle, from its left edge on the left */
  .ss-box.open {
    left: calc((100% - max(100%, 340px)) / 2);
    right: auto;
    width: max(100%, 340px);
    border-radius: var(--urd-radius-control) var(--urd-radius-control) var(--urd-radius-float) var(--urd-radius-float);
    background: var(--urd-color-surface);
    box-shadow: var(--urd-shadow-menu);
  }

  /* The list hangs from the field: the tabs, then the rows in groups, scrolling under the tabs */
  .ss-list {
    display: flex;
    flex-direction: column;
    max-height: min(560px, calc(calc(100vh / var(--urd-zoom-here)) - 80px));
    border: solid var(--urd-color-edge);
    border-width: 0 1px 1px;
    border-radius: 0 0 var(--urd-radius-float) var(--urd-radius-float);
  }

  .ss-list > :global(.ss-tabs),
  .ss-sheet > :global(.ss-tabs) {
    flex: none;
    margin: 8px 8px 6px;
  }

  /* The words share the row by their length, with the same room between them */
  :is(.ss-list, .ss-sheet) > :global(.ss-tabs button) {
    flex-basis: auto;
  }

  /* In the phone layout the search comes down from the window's top, its rows scrolling over the tip at the sheet's foot */
  .ss-sheet {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-height: 0;
    padding-top: 6px;
  }

  .ss-sheet > :global(:first-child) {
    margin: 0 8px;
  }

  /* The tablet layout's field with «Close» after it */
  .ss-top {
    display: flex;
    gap: 8px;
    padding-top: 2px;
  }

  .ss-top > :global(.search-field) {
    flex: 1;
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
    margin-right: 2px;
    opacity: 0;
  }

  /* The pin shows on the marked row and on what is pinned; the pointer at rest chooses nothing */
  .ss-line:is(.marked, .key-marked) .ss-pin,
  .ss-pin.on {
    opacity: 1;
  }

  .ss-none {
    margin: 10px 8px 0;
    color: var(--urd-color-quiet);
  }

  .ss-none:empty {
    margin: 0;
  }

</style>
