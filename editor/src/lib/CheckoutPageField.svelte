<script>
  /* «Checkout page» for a basket: the page chosen, else the one the basket leads to by itself in grey, else the yellow mark. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { holdsCheckout } from '$engine/shop.js';
  import { toHiddenPage } from '$engine/nav-model.js';
  import LinkRow from './kit/LinkRow.svelte';
  import { linkOf, linkText } from './link-edit.js';
  import { checkoutChosen } from './basket-check.js';
  const ed = getContext('urd-editor');
  /** `from` holds the basket's own link, `scope` as the link field takes it, and `found(page)` hears of the page a basket with none chosen leads to. */
  let { from, label, scope = 'page', onchange, found = undefined } = $props();
  const pages = $derived(ed.siteDraft?.pages ?? []);
  const menu = $derived(scope === 'site' ? null : ed.siteDraft?.nav?.cart);
  /** The menu basket's page, which a basket on a page follows while visitors can open it. */
  const menuText = $derived(!menu || toHiddenPage(menu, pages) ? '' : linkText(linkOf(menu), { pages, here: ed.pageId }));
  const chosen = $derived(checkoutChosen(from, menu, pages));
  /** What the search below rests on: whether the open page holds a checkout, and the pages with their titles; a word typed changes neither. */
  const here = $derived.by(() => {
    void ed.edits;
    return holdsCheckout(ed.store?.data);
  });
  const register = $derived(JSON.stringify([ed.pageId, pages.map((p) => [p.id, p.title, p.hidden === true])]));
  /** The title of the page the basket finds: null while it is looked for, '' where no page holds a checkout. */
  let own = $state(null);
  $effect(() => {
    if (chosen) return;
    void here;
    void register;
    let live = true;
    ed.checkoutPage().then((page) => {
      if (!live) return;
      own = page?.title ?? '';
      found?.(own);
    }, () => {});
    return () => { live = false; };
  });
</script>

<LinkRow {scope} {label} title={ta('tip.cart.checkout')} pagesOnly value={linkOf(from)}
  placeholder={menuText || own || undefined} lack={!chosen && own === '' ? ta('status.noShownCheckout') : ''} {onchange} />
