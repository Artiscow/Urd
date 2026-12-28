<script>
  /* The panel's head in two columns while a collection is open: the way back to the collections, the collection picked by its name, and its ⋮. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { sortEntries } from '$engine/collections.js';
  import { entryMatches } from '../../lib/collection-layout.js';
  import { liveTicks } from '../../lib/collection-bulk.js';
  import Dropdown from '../../lib/kit/Dropdown.svelte';
  import PanelHead from '../../lib/kit/PanelHead.svelte';
  import CollectionMenu from './CollectionMenu.svelte';

  let { tools: panelTools = undefined, ...end } = $props();
  const ed = getContext('urd-editor');
  const view = $derived(ed.collectionsView[ed.panelCollection]);
  const options = $derived(ed.collectionIds.map((id) => [id, ed.collectionsView[id]?.name ?? id]));
  /** The ticked entries that still exist, and the ones the panel's search shows, which «Select all» takes. */
  const ticks = $derived(view ? liveTicks(ed.panelTicks, view.entries) : []);
  const shownIds = $derived(view ? (view.kind === 'products' ? view.entries : sortEntries(view.entries, true)).filter((en) => entryMatches(en, ed.panelQuery, ed.plainTitle)).map((en) => en.id) : []);

  function back() {
    const left = ed.panelCollection;
    ed.panelCollection = null;
    ed.panelEntry = null;
    queueMicrotask(() => document.querySelector(`.cl-collection[data-collection-id="${CSS.escape(left)}"] .press`)?.focus());
  }

  function choose(id) {
    if (id === ed.panelCollection) return;
    ed.panelEntry = null;
    ed.panelCollection = id;
  }
</script>

<PanelHead name={view?.name ?? ed.panelCollection} back={{ name: ta('panel.collections'), go: back, tip: ta('tip.collections.back') }} {tools} {...end}>
  {#snippet picker()}<Dropdown compact fit value={ed.panelCollection} {options} title={ta('tip.collections.chooseCollection')} onchange={choose} />{/snippet}
</PanelHead>

{#snippet tools()}
  <CollectionMenu id={ed.panelCollection} {ticks} {shownIds} onticks={(next) => (ed.panelTicks = next)} />
  {@render panelTools?.()}
{/snippet}
