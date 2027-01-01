<script module>
  /** The last search for the shop's other page: what it was for, and its answer. */
  let last = { key: '', found: null };
</script>

<script>
  /* The rows of the shop's blocks that lead to what is kept elsewhere: the currency, the catalogue and the shop's other page. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { placeWords } from '../lib/destinations.js';
  import PanelLinkRow from '../lib/kit/PanelLinkRow.svelte';
  const ed = getContext('urd-editor');
  /** `from` is the block the rows stand in: 'product' or 'checkout'. */
  let { from } = $props();
  const productsId = $derived(ed.collectionIds.find((id) => ed.collectionsView[id]?.kind === 'products') ?? null);
  /** The block the shop's other page holds. */
  const other = $derived(from === 'checkout' ? 'product' : 'checkout');
  /** The title of the shop's other page, '' until it is found or where there is none. */
  let page = $state('');
  $effect(() => {
    const here = ed.sections.some((s) => (s.blocks ?? []).some((b) => b.type === other));
    const key = [other, ed.pageId, here, ...(ed.siteDraft?.pages ?? []).map((p) => p.id)].join(' ');
    if (last.key !== key) last = { key, found: ed.pageWith?.(other) };
    let live = true;
    last.found?.then((found) => { if (live) page = found?.entry.title ?? ''; }, () => {});
    return () => { live = false; };
  });
</script>

<PanelLinkRow label={ta('settings.currency')} to={placeWords('site', ta)} onclick={() => ed.openPanel('site', { shop: true })} />
{#if from === 'checkout' && productsId}
  <PanelLinkRow label={ta('lbl.productCatalog')} to={placeWords('collections', ta, ed.collectionsView[productsId]?.name ?? productsId)} onclick={() => ed.openCollection(productsId)} />
{/if}
<PanelLinkRow label={ta(other === 'checkout' ? 'lbl.checkoutPage' : 'lbl.shopPage')} to={page || ta('shell.pages')} onclick={() => ed.openPageWith(other)} />
