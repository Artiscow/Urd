<script>
  /* One area of the element menu (Content, Design or Placement): its heading, its groups, the cards added to it, its closing controls and its add list. */
  import { getContext, setContext } from 'svelte';
  import { SvelteMap } from 'svelte/reactivity';
  import { ta } from '$engine/i18n.js';
  import CapabilityAdd from './CapabilityAdd.svelte';
  import AddedGroup from '../lib/kit/AddedGroup.svelte';
  import { rowMotion } from '../lib/motion.svelte.js';
  import { menu } from './state.svelte.js';
  import { sharedOnPhone } from './shared-rows.js';
  const ed = getContext('urd-editor');
  /** `area` names the area ('content', 'style' or 'placement') for its tab and the keys that reach it. */
  let { area, title, adds = false, children } = $props();
  /** The cards added from the add list, by the capability's id: its place among them, its group and its settings, as the family writes them. */
  const placed = new SvelteMap();
  /** The area's own closing controls, each a snippet. */
  const feet = new SvelteMap();
  /** The name this area's folds share while they open one at a time, its own to each copy of the menu. */
  const uid = Math.random().toString(36).slice(2, 8);
  setContext('menu-area', {
    get area() { return area; },
    get group() { return `menu-${area}-${uid}`; },
    /** What a setting says on a phone where the phone cannot have its own, and a group whose every setting is so. */
    get shared() { return ed?.phoneLayout === true ? ta('phone.shared') : ''; },
    note: (id) => (ed?.phoneLayout === true && sharedOnPhone(id) ? ta('phone.shared') : ''),
    place: (id, card) => placed.set(id, card),
    unplace: (id) => placed.delete(id),
    foot: (key, snippet) => feet.set(key, snippet),
    unfoot: (key) => feet.delete(key),
  });
  const placedCards = $derived([...placed].sort(([, a], [, b]) => a.at - b.at));
  /** Whether the column of names at the foot draws the added cards. */
  const inColumn = $derived(adds && menu.capAddPref === 'folded');
</script>

<section class="emenu-col emenu-area" data-area={area}>
  <header class="emenu-head">
    <span class="emenu-head-title"><span class="emenu-head-name">{title}</span></span>
    {#if adds}<CapabilityAdd form="icons" {area} />{/if}
  </header>
  {@render children()}
  {#if !inColumn}
    {#each placedCards as [id, card] (id)}
      <!-- The card slides in as it is added and out as it is taken away -->
      <div class="cap-placed" transition:rowMotion><AddedGroup {id} group={card.group} children={card.children} atFoot /></div>
    {/each}
  {/if}
  {#each [...feet.values()] as foot}{@render foot()}{/each}
  {#if adds}
    <CapabilityAdd form="chips" {area} />
    <CapabilityAdd form="button" {area} />
    <CapabilityAdd form="folded" {area} cards={placed} />
  {/if}
</section>
