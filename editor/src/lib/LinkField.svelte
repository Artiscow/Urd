<script>
  /* A link field: shows where a link goes, or a warning where its target is missing, and opens the link editor to change it. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { pageSpots, takenAnchors } from '$engine/anchor-model.js';
  import { readLink, linkSummary, linkProblem } from './link-edit.js';
  import { ICONS } from './icons.js';
  import { adminIcon } from '$engine/admin-icons.js';
  const ed = getContext('urd-editor');
  /** label: the field's name ('' for none); lack: what an empty field leaves undone, by the yellow mark; onchange(value) gets the link, null on removal. */
  let { value = null, label = '', title = '', placeholder = '', lack = '', shape = 'link', scope = 'page', pagesOnly = false, removable = true, onchange } = $props();
  const uid = Math.random().toString(36).slice(2, 8);

  const pages = $derived(ed.siteDraft?.pages ?? []);
  const here = $derived(scope === 'site' ? null : ed.pageId);
  const link = $derived(readLink(value, { pages, here }));
  /** The words for the chosen spot, and the ids in use on the page it is on (null until that page is read). */
  let spotLabel = $state('');
  let spotsTaken = $state(null);

  $effect(() => {
    const { page, target } = link;
    spotLabel = '';
    spotsTaken = null;
    if (!page || !target) return;
    let live = true;
    const entry = pages.find((p) => p.id === page);
    // The page being edited is read again after every saved change (its data is not reactive), so a spot deleted there is seen at once.
    if (page === ed.pageId) void ed.edits;
    const read = page === ed.pageId ? Promise.resolve($state.snapshot(ed.store?.data)) : entry && ed.readPageDraft ? ed.readPageDraft(entry) : Promise.resolve(null);
    read.then((data) => {
      if (!live) return;
      if (data) spotsTaken = takenAnchors(data);
      const spot = pageSpots(data).find((s) => s.id === target || (s.name && s.name === target));
      if (spot) spotLabel = spot.kind === 'section' ? (spot.name ? `#${spot.name}` : ta('link.section', { n: spot.n })) : `#${spot.name}`;
    }).catch(() => {});
    return () => {
      live = false;
    };
  });

  const summary = $derived(linkSummary(link, { pages, spotLabel }));
  const problem = $derived(linkProblem(link, { pages, taken: spotsTaken, reserved: ed.RESERVED_SLUGS }));
  /** What the field says when its link's page, spot or address is missing. */
  const problemText = $derived(problem === 'page' ? ta('link.missingPage')
    : problem === 'spot' ? ta('link.missingSpot', { page: pages.find((p) => p.id === link.page)?.title ?? link.page })
      : problem === 'address' ? ta('link.missingAddress', { url: link.url }) : '');

  /** The words under the yellow mark: a problem with the link, or what an empty field leaves undone. */
  const marked = $derived(problemText || (summary ? '' : lack));

  /** Opens the link editor; the field itself is the anchor the editor may stand beside (the admin setting). */
  function open(event) {
    ed.openLink({ value: $state.snapshot(value), shape, pagesOnly, removable, here, anchor: event.currentTarget, apply: (next) => onchange(next) });
  }
</script>

{#if label}
  <div class="field-stack link-field-wrap">
    <span class="mini-label" id="link-label-{uid}" data-tip={title}>{label}</span>
    {@render field()}
  </div>
{:else}
  {@render field()}
{/if}

{#snippet field()}
  <button type="button" class="link-field" class:empty={!summary} class:missing={marked} data-tip={problem ? ta('tip.link.missing') : title || ta('tip.link.field')} onclick={open}
    aria-labelledby={label ? `link-label-${uid} link-text-${uid}` : undefined}>
    {#if marked}
      <span class="link-field-icon" aria-hidden="true">{@html ICONS.warn}</span>
    {:else}
      <span class="link-field-icon" aria-hidden="true">{@html adminIcon('link')}</span>
    {/if}
    <span class="link-field-text" id="link-text-{uid}">{marked || summary || placeholder || ta('link.none')}</span>
  </button>
{/snippet}

<style>
  .link-field {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 0.45rem;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    padding: 0.4rem 0.55rem;
    font: inherit;
    font-size: var(--urd-text-body);
    color: inherit;
    text-align: left;
    cursor: pointer;
    background: var(--urd-color-raised);
    --urd-color-quiet: var(--urd-color-quiet-field);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-raised);
  }

  .link-field:hover {
    background: var(--urd-color-raised-hover);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
  }

  .link-field.empty:not(.missing) .link-field-text {
    color: var(--urd-color-quiet);
  }

  .link-field-icon {
    display: flex;
    flex: none;
    opacity: 0.7;
  }

  .link-field.missing {
    color: var(--urd-color-mark);
    border-color: color-mix(in srgb, var(--urd-color-mark) 60%, transparent);
  }

  .link-field.missing .link-field-icon {
    opacity: 1;
  }

  .link-field-text {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
