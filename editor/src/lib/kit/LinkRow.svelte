<script>
  /* Where a link goes: the name over a field for a page's name or an address, and the chain at the field's right, which opens the link editor. */
  // `lack` is what an empty field leaves undone, by the yellow mark; `onchange` gets the link, null on removal; `bare` leaves the name to a screen reader.
  import { getContext, untrack } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { pageSpots, takenAnchors } from '$engine/anchor-model.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import { readLink, linkSummary, linkProblem, typedLink, writeLink } from '../link-edit.js';
  import IconButton from './IconButton.svelte';
  import Row from './Row.svelte';
  import TextField from './TextField.svelte';
  const ed = getContext('urd-editor');
  let { value = null, label, title = undefined, placeholder = undefined, lack = '', shape = 'link', scope = 'page', pagesOnly = false, removable = true, bare = false, onchange } = $props();
  const id = $props.id();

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
  /** What the field says when its link's page, spot or address is missing, or what an empty field leaves undone. */
  const missing = $derived(problem === 'page' ? ta('link.missingPage')
    : problem === 'spot' ? ta('link.missingSpot', { page: pages.find((p) => p.id === link.page)?.title ?? link.page })
      : problem === 'address' ? ta('link.missingAddress', { url: link.url }) : summary ? '' : lack);

  /** The words while they are typed, and whether they were left as something no link can be made of. */
  let typed = $state(null);
  let unread = $state(false);

  // Words not yet a link belong to the link they were typed over, and go with it when another stands in its place.
  const stands = $derived(`${ed.selectedBlock?.blockId ?? ''} ${JSON.stringify(value ?? null)}`);
  $effect.pre(() => {
    void stands;
    untrack(() => {
      typed = null;
      unread = false;
    });
  });

  /** The typed words become the link as the field is left, or at Enter; what the link had beside its address, such as a new tab, is kept. */
  function commit() {
    if (typed === null) return;
    const words = typed.trim();
    if (words === summary || (!words && !removable)) {
      typed = null;
      unread = false;
      return;
    }
    const next = typedLink(words, { pages, here, was: link });
    unread = !next || (pagesOnly && Boolean(words) && !next.page);
    if (unread) return;
    typed = null;
    onchange?.(writeLink({ ...next, newTab: link.newTab, rel: link.rel }, { shape, pages, here }));
  }

  function keys(event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      commit();
    } else if (event.key === 'Escape' && typed !== null) {
      event.stopPropagation();
      typed = null;
      unread = false;
    }
  }

  /** Opens the link editor beside the field. */
  function open(event) {
    typed = null;
    unread = false;
    ed.openLink({ value: $state.snapshot(value), shape, pagesOnly, removable, here, anchor: event.currentTarget.parentElement, apply: (next) => onchange?.(next) });
  }
</script>

<Row over {bare} {label} {title} labelId="{id}-label" missing={unread ? '' : missing} error={unread ? ta(pagesOnly ? 'link.unreadPage' : 'link.unread') : ''} noteId="{id}-note">
  <span class="kit link-line">
    <TextField class="with-link" value={typed ?? summary} oninput={(e) => { typed = e.target.value; unread = false; }} placeholder={placeholder ?? ta(pagesOnly ? 'link.typePage' : 'link.type')}
      missing={Boolean(missing)} invalid={unread} aria-label={bare ? label : undefined} aria-labelledby={bare ? undefined : `${id}-label`} aria-describedby={missing || unread ? `${id}-note` : undefined} autocomplete="off" spellcheck="false" onblur={commit} onkeydown={keys} />
    <IconButton quiet icon={adminIcon('link')} label={ta('link.open')} onclick={open} />
  </span>
</Row>

<style>
  .link-line {
    position: relative;
    display: block;
  }

  .link-line > :global(.with-link) {
    padding-inline-end: calc(var(--urd-control) + 2px);
    text-overflow: ellipsis;
  }

  .link-line > :global(.btn-icon) {
    position: absolute;
    inset: 0 0 auto auto;
    color: var(--urd-color-quiet-field);
  }

  .link-line > :global(.btn-icon:hover) {
    color: var(--urd-color-text);
  }
</style>
