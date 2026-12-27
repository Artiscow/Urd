<script>
  /* The name a section or block carries for links: typed or suggested, checked against the page as it is typed, with the links that point at it under it. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ANCHOR_MAX, anchorError, suggestAnchor, spotLinks } from '$engine/anchor-model.js';
  import { slugText } from '$engine/imageTools.js';
  import { ICONS } from './icons.js';
  import IconButton from './kit/IconButton.svelte';
  import Row from './kit/Row.svelte';
  import SubHeading from './kit/SubHeading.svelte';
  import TextField from './kit/TextField.svelte';
  const ed = getContext('urd-editor');
  /** value: the stored name; own: the spot's id; taken: () => the other ids in use on the page; words: the suggestion's source; path: the page's address. */
  let { value = '', own, taken, words = '', path = '/', onchange } = $props();
  const uid = $props.id();
  /** What each reason anchorError gives says to the owner. */
  const ERROR_KEYS = { form: 'error.anchorForm', reserved: 'error.anchorReserved', taken: 'error.anchorTaken' };

  /** What the owner is typing; null while the field shows the stored name. */
  let typed = $state(null);
  const wanted = $derived(typed === null ? value : slugText(typed).slice(0, ANCHOR_MAX).replace(/-+$/, ''));
  const error = $derived.by(() => {
    if (typed === null) return null;
    // Words with no letters or digits give no name: refused, so the name the spot has is never lost to them.
    if (!wanted) return typed.trim() ? 'form' : null;
    return wanted === value ? null : anchorError(wanted, taken());
  });
  const suggestion = $derived(value || typed ? '' : suggestAnchor(words, taken()));

  function commit() {
    if (typed === null || error) return;
    if (wanted !== value) onchange(wanted);
    typed = null;
  }

  function useSuggestion() {
    typed = null;
    onchange(suggestion);
  }

  // The page's own data is not reactive: the count of saved changes makes the list follow every change on the page.
  const uses = $derived.by(() => {
    void ed.edits;
    return spotLinks({ id: own, name: value }, { page: ed.store?.data, pageId: ed.pageId, path, site: ed.siteDraft });
  });

  /** A link's place in words: the block with its type and words, or the menu or footer item after its panel's name. */
  function useText(use) {
    if (use.area === 'page') return use.words ? ta('link.useBlock', { type: ed.blockLabel(use.type), words: use.words }) : ed.blockLabel(use.type);
    const area = ta(use.area === 'menu' ? 'panel.nav' : 'panel.footer');
    return use.words ? `${area} › ${use.words}` : area;
  }

  function goToUse(use) {
    if (use.area === 'page') ed.bridge?.sendSelect(use.blockId);
    else ed.openPanel(use.area === 'menu' ? 'nav' : 'footer');
  }

  function copyLink() {
    const link = `${path}#${value || own}`;
    // Without a clipboard (an address that is not secure) the toast gives the link to copy by hand.
    const fail = () => ed.setStatus(ta('status.linkCopyFailed', { url: link }), 'info');
    if (!navigator.clipboard) {
      fail();
      return;
    }
    navigator.clipboard.writeText(link).then(() => ed.setStatus(ta('status.linkCopied', { url: link }), 'ok'), fail);
  }
</script>

<Row over label={ta('lbl.anchorName')} title={ta('tip.anchorName')} labelId="{uid}-label" noteId="{uid}-note" polite error={error ? ta(ERROR_KEYS[error]) : ''}>
  <span class="line">
    <TextField value={typed ?? value} spellcheck="false" autocomplete="off" placeholder={suggestion}
      invalid={Boolean(error)} aria-labelledby="{uid}-label" aria-describedby={error ? `${uid}-note` : undefined}
      oninput={(e) => (typed = e.target.value)} onchange={commit}
      onkeydown={(e) => {
        if (e.key === 'Escape' && typed !== null) {
          e.stopPropagation();
          typed = null;
        }
      }} />
    <IconButton icon={ICONS.copy} label={ta('tip.copyLink')} onclick={copyLink} />
  </span>
</Row>
{#if suggestion}
  <button type="button" class="linkish anchor-suggest" data-tip={ta('tip.anchorSuggest')} onclick={useSuggestion}>{ta('ui.useName', { name: suggestion })}</button>
{/if}
{#if uses.length}
  <SubHeading text={ta('link.usedBy')} />
  <div class="anchor-uses">
    {#each uses as use, i (i)}
      <button type="button" class="linkish anchor-use" data-tip={ta('tip.link.use')} onclick={() => goToUse(use)}>{useText(use)}</button>
    {/each}
  </div>
{/if}

<style>
  .line {
    display: flex;
    gap: 6px;
  }

  /* The suggestion keeps its own width at the row's start, in a grid or a column alike */
  .anchor-suggest {
    margin-inline-start: 3px;
    justify-self: start;
    align-self: flex-start;
    text-align: left;
  }

  .anchor-uses {
    padding-inline: 8px;
    display: grid;
    justify-items: start;
    gap: 2px;
    min-width: 0;
  }

  .anchor-use {
    max-width: 100%;
    overflow: hidden;
    text-align: left;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
