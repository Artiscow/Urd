<script>
  /* The rows of the views' menus: Desktop, Phone and Both where one button stands for them, with the row that opens the sizes, or a view's `sizes`. */
  // `of` is the view whose sizes are offered, `review` leads to the sections that need a look on the phone, and `heading` stands over a view's own sizes.
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import MenuDivider from '../lib/kit/MenuDivider.svelte';
  import MenuRow from '../lib/kit/MenuRow.svelte';
  import SubHeading from '../lib/kit/SubHeading.svelte';
  import DeviceSizes from './DeviceSizes.svelte';
  import ReviewCount from './ReviewCount.svelte';
  const ed = getContext('urd-editor');
  let { sizes = false, of, review = false, heading = '', onsizes = undefined, onclose } = $props();

  /** A view or a size chosen is seen on the page. */
  function seen() {
    onclose();
    ed.showPage();
  }

  function show(id) {
    seen();
    ed.showView(id);
  }
</script>

{#snippet arrow()}{@html ICONS.chevronRight}{/snippet}
{#snippet count()}<ReviewCount />{/snippet}
<!-- The view shown says the width it was dragged to, and a press on it goes back to its size -->
{#snippet view(id)}
  {@const shown = ed.viewShown === id}
  <MenuRow chosen={shown} end={shown && ed.freeWidth ? ta('lbl.ownWidth', { w: ed.freeWidth }) : id === 'mobile' && ed.reviewWords ? count : ''}
    disabled={id === 'both' && (!ed.fitsBoth || Boolean(ed.looking))} onclick={() => show(id)}>{ed.viewWords(id)}</MenuRow>
{/snippet}

{#if review && ed.reviewWords}
  <MenuRow class="to-review" icon={ICONS.phone} onclick={() => { onclose(); ed.jumpToAttention(); }}>{ed.reviewWords}</MenuRow>
  <MenuDivider />
{/if}
{#if sizes}
  {#if ed.freeWidth && ed.viewShown === of}
    {@render view(of)}
    <MenuDivider />
  {/if}
  {#if heading}<SubHeading text={heading} />{/if}
  <DeviceSizes id={of} onpick={seen} />
{:else}
  {@render view('desktop')}
  {@render view('mobile')}
  {@render view('both')}
  <MenuDivider />
  <div data-inside="sizes"><MenuRow end={arrow} onclick={onsizes}>{ta(of === 'mobile' ? 'lbl.phoneSizes' : 'lbl.screenSizes')}</MenuRow></div>
{/if}

<style>
  :global(.to-review > svg) {
    color: var(--urd-color-mark);
  }
</style>
