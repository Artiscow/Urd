<script>
  /* The Pages panel: the site's pages with their names and slugs, each page's settings behind its row's gear, and a new page from a template. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { pageThumb } from '$engine/preset-thumb.js';
  import { PAGE_PRESETS, buildPagePreset } from '$engine/page-presets.js';
  import ChosenTick from '../lib/kit/ChosenTick.svelte';
  import { thumbThemeStyle as themeStyleOf } from '../lib/thumb-theme.js';
  import { ICONS } from '../lib/icons.js';
  import { pageFills } from '../lib/fill-in.js';
  import PageSettingsStep from './pages/PageSettingsStep.svelte';
  import IconButton from '../lib/kit/IconButton.svelte';
  import TextField from '../lib/kit/TextField.svelte';
  const ed = getContext('urd-editor');
  const pageId = $derived(ed.pageId);
  const siteDraft = $derived(ed.siteDraft);
  const templateIds = $derived(ed.templateIds);
  const { addPage, handleDeleteTemplate, selectPage, templateStores } = ed;

  /** The new page's name turned down: the field keeps it in the error colour with the reason as its tooltip, until the next keystroke. */
  let newPageError = $state(null);

  async function createPage() {
    newPageError = await addPage();
  }

  // The panel closed: a name or an address left turned down refills with what stands.
  $effect(() => () => ed.dropTypedPageFields());

  /* The parts of a template each page still has to fill in: the open page's after every change, the others' read from their drafts. */
  const openHere = $derived.by(() => {
    void ed.edits;
    void pageId;
    return pageFills(ed.store?.data);
  });
  let openElsewhere = $state({});
  $effect(() => {
    const others = siteDraft.pages.filter((p) => p.id !== pageId && !p.hidden).map((p) => $state.snapshot(p));
    let live = true;
    Promise.all(others.map((entry) => ed.readPageDraft(entry).then(pageFills).catch(() => null)))
      .then((counts) => { if (live) openElsewhere = Object.fromEntries(others.map((entry, i) => [entry.id, counts[i]])); });
    return () => { live = false; };
  });
  const openOn = (p) => {
    if (p.hidden) return 0;
    const open = p.id === pageId ? openHere : openElsewhere[p.id];
    return open ? open.own + open.contact : 0;
  };

  /* The starter-pack thumbnails, built once. */
  const builtinPageThumbs = Object.fromEntries(PAGE_PRESETS.map((p) => [
    p.id, pageThumb(buildPagePreset(p.id, { pageId: 'preview', title: '' })),
  ]));

  /** The site's colour tokens as inline vars on the template thumbnails, so they show the site's palette; invalid values are dropped. */
  const thumbThemeStyle = $derived(themeStyleOf(siteDraft));
</script>

<div class="panel-body">
  {#if ed.pageSettingsPref === 'step' && ed.pageSettingsFor}
  <PageSettingsStep />
  {:else}
  {#each siteDraft.pages as p (p.id)}
    <div class="page-row" class:current={p.id === pageId} class:page-hidden={p.hidden}>
      <input class="page-title" value={ed.pageFieldValue(p, 'title')} data-tip={ed.pageFieldError(p.id, 'title') ?? ta('tip.pages.title')} aria-label={ed.pageFieldError(p.id, 'title') ?? ta('tip.pages.title')} aria-invalid={ed.pageFieldError(p.id, 'title') ? 'true' : undefined}
        oninput={(e) => ed.typePageField(p.id, 'title', e.target.value)} onchange={(e) => ed.commitPageField(p, 'title', e.target.value)} />
      {#if p.path === '/'}
        <span class="page-path" data-tip={ta('tip.pages.homeLocked')}>/</span>
      {:else}
        <input class="page-slug" value={ed.pageFieldValue(p, 'slug')} data-tip={ed.pageFieldError(p.id, 'slug') ?? ta('tip.pages.slug')} aria-label={ed.pageFieldError(p.id, 'slug') ?? ta('tip.pages.slug')} aria-invalid={ed.pageFieldError(p.id, 'slug') ? 'true' : undefined}
          oninput={(e) => ed.typePageField(p.id, 'slug', e.target.value)} onchange={(e) => ed.commitPageField(p, 'slug', e.target.value)} />
      {/if}
      <span class="row-tools">
        <!-- The parts of a template still to fill in on the page, marked on the page itself -->
        {#if openOn(p)}<span class="page-fills" data-tip={ta('tip.pages.fills', { count: openOn(p) })}>{openOn(p)}</span>{/if}
        <!-- Shown or hidden from visitors: hiding a published page asks where its visitors go -->
        <IconButton icon={p.hidden ? ICONS.eyeOff : ICONS.eye} class={p.hidden ? 'row-hidden' : ''} disabled={p.path === '/'} pressed={p.hidden === true}
          label={p.path === '/' ? ta('tip.pages.frontNoHide') : p.hidden ? ta('tip.pages.hiddenShow') : ta('tip.pages.hide')}
          onclick={() => ed.setPageHidden(p, !p.hidden)} />
        <IconButton icon={ICONS.right} label={ta('tip.pages.open')} disabled={p.id === pageId} onclick={() => selectPage(p.id)} />
        <IconButton icon={ICONS.gear} label={ta('tip.pages.settings')} onclick={() => ed.openPageSettings(p.id)} />
      </span>
    </div>
  {/each}
  <!-- Old addresses sent on: the Redirects dialog -->
  <button type="button" class="ghost action redirects-open" data-tip={ta('tip.redirects.open')} onclick={() => ed.openRedirects()}>
    {@html ICONS.redirect}<span>{ta('ui.redirects')}</span>
    {#if ed.redirectRules.length}<span class="redirects-count">{ed.redirectRules.length}</span>{/if}
  </button>
  {/if}
  <hr class="gridmenu-divider" />
  <TextField data-new-page placeholder={ta('ph.newPageName')} value={ed.newPageTitle} oninput={(e) => { ed.newPageTitle = e.target.value; newPageError = null; }}
    data-tip={newPageError ?? ''} aria-label={newPageError ?? ta('ph.newPageName')} invalid={Boolean(newPageError)}
    onkeydown={(e) => e.key === 'Enter' && createPage()} />
  <button class="ghost action" data-tip={ta('hint.pages.autoMenu')}
    onclick={createPage} disabled={!ed.newPageTitle.trim()}>{ta('ui.createPage')}</button>
  <span class="mini-label">{ta('canvas.tabPresets')}</span>
  <div class="page-template-grid">
    <div class="page-template-card" class:picked={ed.newPageTemplate === null}>
      <button class="page-template-pick" aria-pressed={ed.newPageTemplate === null} data-tip={ta('tip.pages.blankPick')}
        onclick={() => (ed.newPageTemplate = null)}>
        <span class="page-template-thumb pic"><span class="page-template-art" style={thumbThemeStyle}>{@html pageThumb({ sections: [] })}</span>{#if ed.newPageTemplate === null}<ChosenTick />{/if}</span>
        <span class="page-template-name">{ta('ui.blankPage')}</span>
      </button>
    </div>
    {#each PAGE_PRESETS as p (p.id)}
      <div class="page-template-card" class:picked={ed.newPageTemplate === `preset:${p.id}`}>
        <button class="page-template-pick" aria-pressed={ed.newPageTemplate === `preset:${p.id}`} data-tip={ta('tip.pages.templatePick', { name: ta(p.labelKey) })}
          onclick={() => (ed.newPageTemplate = ed.newPageTemplate === `preset:${p.id}` ? null : `preset:${p.id}`)}>
          <span class="page-template-thumb pic"><span class="page-template-art" style={thumbThemeStyle}>{@html builtinPageThumbs[p.id]}</span>{#if ed.newPageTemplate === `preset:${p.id}`}<ChosenTick />{/if}</span>
          <span class="page-template-name">{ta(p.labelKey)}</span>
        </button>
      </div>
    {/each}
  </div>
  {#if templateIds.some((id) => templateStores[id]?.data?.mal?.kind === 'page')}
    <span class="mini-label">{ta('canvas.tabMyTemplates')}</span>
    <div class="page-template-grid">
      {#each templateIds.filter((id) => templateStores[id]?.data?.mal?.kind === 'page') as id (id)}
        <div class="page-template-card" class:picked={ed.newPageTemplate === id}>
          <button class="page-template-pick" aria-pressed={ed.newPageTemplate === id} data-tip={ta('tip.pages.templatePick', { name: templateStores[id].data.mal.name })}
            onclick={() => (ed.newPageTemplate = ed.newPageTemplate === id ? null : id)}>
            <span class="page-template-thumb pic"><span class="page-template-art" style={thumbThemeStyle}>{@html pageThumb(templateStores[id].data.page)}</span>{#if ed.newPageTemplate === id}<ChosenTick />{/if}</span>
            <span class="page-template-name">{templateStores[id].data.mal.name}</span>
          </button>
          <button class="page-template-del danger" data-tip={ta('canvas.deleteTemplate')} aria-label={ta('canvas.deleteTemplate')}
            onclick={() => handleDeleteTemplate({ id })}>{@html ICONS.bin}</button>
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  /* A hidden page's row, dimmed, its eye in amber */
  .page-row.page-hidden:not(.current) :global(.page-title) {
    color: var(--urd-color-quiet);
  }

  .page-row :global(.row-hidden) {
    color: var(--urd-color-mark);
  }

  /* The count of parts still to fill in, in the same amber as a hidden page's eye */
  .page-fills {
    align-self: center;
    min-width: 1.2rem;
    padding: 0 0.3rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--urd-color-mark) 14%, transparent);
    color: var(--urd-color-mark);
    font-family: var(--urd-font-mono);
    font-size: var(--urd-text-small);
    line-height: 1.2rem;
    text-align: center;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .redirects-open {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.3rem;
  }

  .redirects-count {
    margin-left: auto;
    font-family: var(--urd-font-mono);
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }
</style>
