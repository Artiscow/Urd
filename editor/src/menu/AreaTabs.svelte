<script>
  /* The settings from their tabs down: the areas, [id, words] each, as tabs over the search, and under it the groups, which scroll. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import ScrollArea from '../lib/kit/ScrollArea.svelte';
  import Tabs from '../lib/kit/Tabs.svelte';
  import { keepScroll } from '../lib/scroll-place.js';
  import MenuSearch from './MenuSearch.svelte';
  import { menu } from './state.svelte.js';
  const ed = getContext('urd-editor');
  /** `of` names what the settings are of, whose areas are read anew when it changes or `reread` does; an area with nothing in it has no tab. */
  // `found` is what a `query` finds, `above` stands over the areas, `whole` names settings without tabs, and `bare` ones have no search, but a line with `rule`.
  let { tabs = [], of, reread = null, query = '', whole = '', bare = false, rule = true, found = undefined, above = undefined, children } = $props();

  let empty = $state.raw(new Set());
  const full = $derived(tabs.filter(([area]) => !empty.has(area)));
  const searching = $derived(Boolean(query.trim()));
  /** The open tab, kept from one selection to the next; the first where this one has nothing in it. */
  const open = $derived(full.some(([area]) => area === menu.tab) ? menu.tab : (full[0]?.[0] ?? menu.tab));

  /** Reads from what is drawn which areas hold nothing but their heading, at once and again a frame later. */
  function readAreas(node) {
    void of;
    void reread;
    void menu.tab;
    const read = () => {
      empty = new Set(tabs.map(([area]) => area).filter((area) => {
        const col = node.querySelector(`[data-area="${area}"]`);
        return !col?.querySelector(':scope > :not(.emenu-title, .emenu-none, .emenu-head), :scope > .emenu-head .cap-icons');
      }));
    };
    read();
    const frame = requestAnimationFrame(read);
    return () => cancelAnimationFrame(frame);
  }

  /** Tells how wide the scrollbar's place is, so the groups end in line with the search over them. */
  function gutter(node) {
    node.style.setProperty('--settings-bar', `${node.offsetWidth - node.clientWidth}px`);
  }

  /** What a search finds is read from its top, at every word written. */
  function fromTop(node) {
    void query;
    void whole;
    node.scrollTop = 0;
  }

  /** A tab pressed leaves the search for what it holds. */
  function pick(area) {
    menu.tab = area;
    menu.query = '';
  }
</script>

{#if bare}{#if rule}<div class="emenu-rule"></div>{/if}{:else}<div class="emenu-top">
  {#if !whole && full.length > 1}
    <Tabs class="emenu-tabs" label={ta('menu.areas')} tabs={full} value={searching ? null : open} onpick={pick} idOf={(area) => `emenu-tab-${area}`} controls="emenu-tab-body" />
  {/if}
  <MenuSearch get={() => query} set={(v) => (menu.query = v)} areas={!whole} />
</div>{/if}
<!-- Each tab, and what stands without them, is drawn where it was left, and a search and a part from their top -->
<ScrollArea class="settings-scroll" {@attach searching || bare ? fromTop : keepScroll(ed.settingsOf ? `${ed.settingsOf}:${whole || open}` : null)} {@attach gutter}>
  <div class="settings-groups">
    {#if whole}{@render children()}
    {:else if searching}{@render found()}
    {:else}
      {@render above?.()}
      <div class="emenu-cols emenu-stack emenu-tabbed" id="emenu-tab-body" role={full.length > 1 ? 'tabpanel' : undefined} aria-labelledby={full.length > 1 ? `emenu-tab-${open}` : undefined} data-tab={open} {@attach readAreas}>
        {@render children()}
      </div>
    {/if}
  </div>
</ScrollArea>
