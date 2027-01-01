<script>
  /* The areas of the settings as tabs, [id, words] each, one in view at a time; an area with nothing in it for this selection has no tab. */
  import { ta } from '$engine/i18n.js';
  import Tabs from '../lib/kit/Tabs.svelte';
  import { menu } from './state.svelte.js';
  /** `of` names what the settings are of, whose areas are read anew when it changes or `reread` does. */
  let { tabs, of, reread = null, children } = $props();

  let empty = $state.raw(new Set());
  const full = $derived(tabs.filter(([area]) => !empty.has(area)));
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
</script>

{#if full.length > 1}
  <Tabs class="emenu-tabs" label={ta('menu.areas')} tabs={full} value={open} onpick={(v) => (menu.tab = v)} idOf={(area) => `emenu-tab-${area}`} controls="emenu-tab-body" />
{/if}
<div class="emenu-cols emenu-stack emenu-tabbed" id="emenu-tab-body" role={full.length > 1 ? 'tabpanel' : undefined} aria-labelledby={full.length > 1 ? `emenu-tab-${open}` : undefined} data-tab={open} {@attach readAreas}>
  {@render children()}
</div>
