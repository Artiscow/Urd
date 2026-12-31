<script>
  /* The search in the top bar: its field, which opens the list of what it finds by kind, and with nothing typed the recent and the ways into what is selected. */
  // `sheet` is the phone layout's form, down from the window's top. `trigger` draws the tablet layout's button, with a pop-up at most `max` px high under it.
  import { getContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { rankLabel } from '$engine/palette-search.js';
  import { rankAny } from '$engine/search-langs.js';
  import { inChrome } from '../lib/chrome-zoom.js';
  import Button from '../lib/kit/Button.svelte';
  import PopUp from '../lib/kit/PopUp.svelte';
  import SearchList from '../lib/kit/SearchList.svelte';
  import Sheet from '../lib/kit/Sheet.svelte';
  import { searchLangs } from '../lib/search-langs.svelte.js';
  import { canPin } from '../lib/command-palette.js';
  import { SEARCH_TABS, arrangeSearch } from '../lib/site-search.js';
  const ed = getContext('urd-editor');
  let { sheet = false, trigger = undefined, max = 0 } = $props();

  let boxEl = $state(null);
  let fieldEl = $state(null);

  const open = $derived(ed.searchOpen);
  const query = $derived(ed.searchQuery);
  const tab = $derived(ed.searchTab);
  const typed = $derived(Boolean(query.trim()));
  // A word of any of the admin's languages finds a name in this one; a typed query loads the other languages once.
  $effect(() => searchLangs.need(query));
  const entries = $derived(open ? ed.buildSearchEntries(ed) : []);
  const pinned = $derived(ed.siteDraft?.shortcuts ?? []);
  const found = $derived(open ? arrangeSearch(entries, query, tab, {
    rank: searchLangs.ready ? rankAny : rankLabel, recent: ed.searchRecent, pinned, suggestions: typed || tab !== 'all' ? [] : ed.searchSuggestions(entries),
  }) : []);
  /** The groups with a heading of their own; the kinds found stand without one. */
  const HEADED = ['shortcuts', 'recent', 'close'];

  /** What stands at a row's right: a setting's place, its destination alone among the recent and the shared shortcuts, else its kind, as for what is suggested. */
  function kindOf(item, group) {
    const place = group.name ? '' : ['shortcuts', 'recent'].includes(group.id) ? item.dest : item.place;
    return place || ta(`search.kind.${item.kind}`);
  }

  /** A row's pin, which writes the entry into the site's shared shortcuts, shown first for everyone who edits the site; undefined for one that has none. */
  const pinOf = (item) => (item.pin && ed.siteDraft && (pinned.includes(item.id) || canPin(item.id)) ? pinned.includes(item.id) : undefined);

  /** The groups as the list draws them; of rows that read the same, each says under its name what tells it apart. */
  const groups = $derived(found.map((group) => {
    const rows = group.items.map((item) => ({ id: item.id, name: item.label, via: item.via, kind: kindOf(item, group), pinned: pinOf(item), detail: item.detail }));
    const read = (row) => `${row.name}\n${row.kind}`;
    for (const row of rows) if (rows.some((other) => other !== row && read(other) === read(row))) row.note = row.detail;
    if (group.more) rows.push({ id: `more:${group.kind}`, name: ta('search.seeAll'), quiet: true });
    const word = group.name ?? ta(`search.group.${group.id}`);
    return { id: group.id, name: group.name || HEADED.includes(group.id) ? word : undefined, label: word, rows };
  }));

  /** What the list shows, kept while it closes. */
  let last = { query: '', tab: 'all', groups: [] };
  const drawn = $derived(open ? (last = { query, tab, groups }) : last);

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

  function type(words) {
    ed.searchQuery = words;
    ed.searchOpen = true;
  }

  /** Opens a row: a kind's tab, or the entry. */
  function pick(id) {
    if (id.startsWith('more:')) {
      ed.searchTab = id.slice(5);
      fieldEl?.focus();
      return;
    }
    fieldEl?.blur();
    ed.openSearchEntry(found.flatMap((group) => group.items).find((item) => item.id === id));
  }
</script>

{#snippet close()}<Button kind="outlined" onclick={() => (ed.searchOpen = false)}>{ta('ui.close')}</Button>{/snippet}

{#snippet list(form)}
  <SearchList label={ta('search.field')} value={open || trigger ? drawn.query : ''} tabs={SEARCH_TABS.map((id) => [id, ta(`search.tab.${id}`)])} tab={drawn.tab} groups={drawn.groups}
    empty={ta(drawn.query.trim() ? 'search.none' : 'search.empty')} coming={drawn.tab === 'page' && drawn.query.trim() ? { name: ta('search.pageWords'), version: 'v0.7.49' } : undefined}
    bind:el={fieldEl} oninput={type} ontab={(id) => (ed.searchTab = id)} onpick={pick} onpin={(id) => ed.toggleShortcut(id)} {...form} />
{/snippet}

{#if sheet}
  {#if open}
    <Sheet from="top" as="div" tip={ta('search.tip')} down={Math.min(0, pushed ?? 0)} {held} onpull={(by) => (pushed = inChrome(by))} onend={endPush} bind:el={boxEl}>
      {@render list({ within: true, marks: false, onclose: closeSheet })}
    </Sheet>
  {/if}
{:else if trigger}
  <PopUp {trigger} width={440} {max} fades bar caret aria-label={ta('search.field')} stepBack={() => { ed.searchOpen = false; return true; }}
    bind:open={() => open, (on) => (ed.searchOpen = on)}>
    {@render list({ within: true, autofocus: true, after: close, onclose: () => (ed.searchOpen = false) })}
  </PopUp>
{:else}
  <!-- The slot in the bar holds the field, and the list it opens lies over the page from it -->
  <div class="search-slot" bind:this={boxEl} class:left={ed.searchPlace === 'left'}>
    {@render list({ open, hint: ta('search.key'), onopen: () => (ed.searchOpen = true), onclose: () => (ed.searchOpen = false) })}
  </div>
{/if}

<style>
  /* In the bar's middle 340 px where the bar has room and down to 160 px where it has not; the open list is centred over it, or from its left edge on the left */
  .search-slot {
    position: relative;
    display: flex;
    justify-content: center;
    flex: none;
    width: 100%;
    max-width: 340px;
    height: 32px;
    white-space: normal;
  }

  .search-slot.left {
    justify-content: flex-start;
    width: 320px;
  }

  .search-slot > :global(.search-list) {
    position: absolute;
    top: 0;
    width: 100%;
  }

  .search-slot > :global(.search-list.open) {
    top: -2px;
    z-index: 100003;
    min-width: max(100%, 340px);
    max-width: none;
  }
</style>
