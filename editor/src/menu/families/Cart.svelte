<script>
  /* The cart block in the element menu: its Content and Design areas, and the settings it writes through the editor handle. */
  import { getContext } from 'svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import Setting from '../../lib/kit/Setting.svelte';
  import { ta } from '$engine/i18n.js';
  import { makeGroupHelpers } from '../groups.js';
  import { toHiddenPage } from '$engine/nav-model.js';
  import CheckoutPageField from '../../lib/CheckoutPageField.svelte';
  import { linkOf, linkText } from '../../lib/link-edit.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const siteDraft = $derived(ed.siteDraft);
  const { setBlockProp, setBlockProps, setBlockLink } = ed;
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  let { area } = $props();
  /** The title of the page the basket leads to by itself. */
  let found = $state('');
  /** A checkout link in words, empty where its page is hidden from visitors. */
  const shownText = (from) => (toHiddenPage(from, siteDraft.pages) ? '' : linkText(linkOf(from), { pages: siteDraft.pages, here: ed.pageId }));
  /** The checkout the drawer links to, in words: the block's own page, else the menu basket's, else the one found, else none. */
  const checkoutText = () => shownText(selectedBlock.props) || shownText(siteDraft.nav?.cart ?? {}) || found || ta('common.none');
</script>

{#if area === 'content'}
  {#snippet cartCheckout()}
    <CheckoutPageField label={ta('lbl.checkoutPage')} from={selectedBlock.props} onchange={setBlockLink} found={(title) => { found = title; }} />
    <Setting key="currency">
      <TextRow label={ta('lbl.currency')} title={ta('tip.product.currency')} value={selectedBlock.props.currency ?? 'kr'}
        onchange={(e) => setBlockProp('currency', e.target.value)} />
    </Setting>
  {/snippet}
  <Fold id="cart-checkout" defaultOpen title={ta('group.checkout')} value={checkoutText()} group={groupOf('cart-checkout', { currency: 'kr' })}>{@render cartCheckout()}</Fold>
{/if}
