<script>
  /* The link editor for every link the editor stores, as a modal dialog. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { fadingDialog, dialogOut } from './motion.svelte.js';
  import { matchWords } from '$engine/palette-search.js';
  import { pageSpots } from '$engine/anchor-model.js';
  import { LINK_RELS } from '$engine/nav-model.js';
  import Button from './kit/Button.svelte';
  import TextRow from './kit/TextRow.svelte';
  import SwitchRow from './kit/SwitchRow.svelte';
  import { PDF_MAX_BYTES, PDF_WARN_BYTES } from '$engine/imageTools.js';
  import { LINK_KINDS, readLink, writeLink, linkReady, webHref, hasLink } from './link-edit.js';
  import { siteFiles, heldPdf, heldName, fileLabel } from './file-links.js';
  import { ICONS } from './icons.js';
  import SearchField from './kit/SearchField.svelte';
  const ed = getContext('urd-editor');
  /** request: the value, `shape`, `pagesOnly`, `here` and `apply`; onclose: leaves. */
  let { request, onclose } = $props();

  // The editor is drawn anew for every request (App.svelte keys it), so the request is read once.
  // svelte-ignore state_referenced_locally
  const shape = request.shape ?? 'link';
  // svelte-ignore state_referenced_locally
  const here = request.here ?? null;
  // svelte-ignore state_referenced_locally
  const offerNewTab = shape === 'link' && !request.pagesOnly;
  // svelte-ignore state_referenced_locally
  const offerUpload = request.upload !== false;
  // svelte-ignore state_referenced_locally
  const removable = request.removable !== false && hasLink(request.value);
  const pages = $derived(ed.siteDraft?.pages ?? []);
  // svelte-ignore state_referenced_locally
  let link = $state(readLink(request.value, { pages: ed.siteDraft?.pages ?? [], here }));
  // svelte-ignore state_referenced_locally
  if (request.pagesOnly) link.kind = 'page';
  let query = $state('');
  /** The chosen page's spots, null while they are read. */
  let spots = $state(null);
  let fileQuery = $state('');
  /** The files the site's content uses, null while the pages are read. */
  let files = $state(null);
  /** What the editor says about the PDF just taken: a refusal, or a warning that it is large. */
  let fileNote = $state(null);
  let dialogEl = $state(null);
  let downOnBackdrop = false;
  const uid = Math.random().toString(36).slice(2, 8);

  const KIND_KEYS = { page: 'link.kind.page', web: 'link.kind.web', email: 'link.kind.email', phone: 'link.kind.phone', file: 'link.kind.file' };
  const REL_KEYS = { nofollow: ['link.nofollow', 'tip.link.nofollow'], sponsored: ['link.sponsored', 'tip.link.sponsored'] };
  const shownPages = $derived(pages.filter((p) => matchWords(`${p.title} ${p.path}`, query)));
  const leavesForWeb = $derived(link.kind === 'web' && /^https?:\/\//i.test(webHref(link.url)));
  const shownFiles = $derived((files ?? []).filter((path) => matchWords(fileLabel(path), fileQuery)));
  const chosenPage = $derived(pages.find((p) => p.id === link.page) ?? null);

  /** The words a spot is listed by: a section's number and first words, a block's words or its name. */
  const spotText = (spot) => (spot.kind === 'section'
    ? `${ta('link.section', { n: spot.n })}${spot.words ? ` · ${spot.words}` : ''}`
    : spot.words || spot.name);

  $effect(() => {
    if (!dialogEl || dialogEl.open) return;
    dialogEl.showModal();
    // The first field rather than a button: the search, or the address.
    dialogEl.querySelector('.ld-body input')?.focus();
  });

  /** Closes through the dialog itself, so the browser gives focus back to the field that opened it. */
  function leave() {
    if (dialogEl?.open) dialogEl.close();
    else onclose();
  }

  // The chosen page's spots: the page being edited from the editor's own data, another page from its draft or published file.
  $effect(() => {
    const id = link.page;
    spots = null;
    if (!id) return;
    let live = true;
    const entry = pages.find((p) => p.id === id);
    const read = id === ed.pageId ? Promise.resolve($state.snapshot(ed.store?.data)) : entry ? ed.readPageDraft(entry) : Promise.resolve(null);
    read.then((page) => {
      if (!live) return;
      spots = pageSpots(page);
      // A spot written by its name (a typed /kaker#priser) is matched to the spot's id, which is what a link stores.
      const named = spots.find((spot) => spot.name && spot.name === link.target);
      if (named) link.target = named.id;
    }).catch(() => {
      if (live) spots = [];
    });
    return () => {
      live = false;
    };
  });

  // The site's files, read once the File kind is chosen: from the site, every page, the collections and the templates.
  $effect(() => {
    if (link.kind !== 'file' || files !== null) return;
    let live = true;
    const others = pages.filter((p) => p.id !== ed.pageId).map((entry) => ed.readPageDraft(entry).catch(() => null));
    Promise.all(others).then((read) => {
      if (live) files = siteFiles($state.snapshot(ed.siteDraft), $state.snapshot(ed.store?.data), read, $state.snapshot(ed.collectionsView), Object.values(ed.templateStores ?? {}).map((st) => $state.snapshot(st.data)));
    });
    return () => {
      live = false;
    };
  });

  /** A PDF from the computer, read into the draft with its name; one too large or not a PDF is refused with the reason in the dialog. */
  function takePdf(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    fileNote = null;
    if (!file) return;
    const mb = (bytes) => (bytes / 1_000_000).toFixed(1);
    if (file.size > PDF_MAX_BYTES) {
      fileNote = { error: true, text: ta('status.pdfTooLarge', { name: file.name, mb: mb(file.size), max: mb(PDF_MAX_BYTES) }) };
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const held = heldPdf(String(reader.result ?? ''), file.name);
      // The publishing guard takes a file in media/ named .pdf only when it starts as a PDF does (%PDF-).
      if (!held.split(',', 2)[1]?.startsWith('JVBERi0')) {
        fileNote = { error: true, text: ta('status.notPdf', { name: file.name }) };
        return;
      }
      link.file = held;
      if (file.size > PDF_WARN_BYTES) fileNote = { error: false, text: ta('status.pdfLarge', { name: file.name, mb: mb(file.size) }) };
    };
    reader.onerror = () => {
      fileNote = { error: true, text: ta('status.fileReadError', { name: file.name }) };
    };
    reader.readAsDataURL(file);
  }

  function choosePage(id) {
    if (id !== link.page) link.target = '';
    link.page = id;
  }

  function toggleRel(word, on) {
    link.rel = LINK_RELS.filter((w) => (w === word ? on : link.rel.includes(w)));
  }

  function use() {
    if (!linkReady(link)) return;
    request.apply(writeLink($state.snapshot(link), { shape, pages: $state.snapshot(pages), here }));
    leave();
  }

  function remove() {
    request.apply(null);
    leave();
  }
</script>

{#snippet newTab()}
  <!-- An email or phone link opens the visitor's own app, so the choice stands greyed there, with the reason as its tooltip -->
  {#if offerNewTab}
    {@const noTab = !['page', 'web', 'file'].includes(link.kind)}
    <SwitchRow label={ta('link.newTab')} title={noTab ? ta('tip.link.newTabNone') : ta('tip.link.newTab')} checked={link.newTab} disabled={noTab}
      onchange={(on) => (link.newTab = on)} />
  {/if}
{/snippet}

{#snippet otherKinds()}
  {#if link.kind === 'web'}
    <TextRow label={ta('link.url')} title={ta('tip.link.web')} class="ld-address" value={link.url} oninput={(e) => (link.url = e.target.value)} placeholder="https://" spellcheck="false" autocomplete="off" />
  {:else if link.kind === 'email'}
    <TextRow label={ta('link.email')} title={ta('tip.link.email')} class="ld-address" type="email" value={link.email} oninput={(e) => (link.email = e.target.value)} spellcheck="false" autocomplete="off" />
    <TextRow label={ta('link.subject')} title={ta('tip.link.subject')} value={link.subject} oninput={(e) => (link.subject = e.target.value)} />
  {:else if link.kind === 'phone'}
    <TextRow label={ta('link.phone')} title={ta('tip.link.phone')} type="tel" value={link.phone} oninput={(e) => (link.phone = e.target.value)} spellcheck="false" autocomplete="off" />
  {:else if link.kind === 'file'}
    <SearchField bind:value={fileQuery} label={ta('link.searchFiles')} />
    <div class="ld-list" role="group" aria-label={ta('link.kind.file')}>
      <!-- A PDF taken from the computer stands first until it is published -->
      {#if heldName(link.file)}
        <button type="button" class="ld-row on" aria-pressed="true">
          <span class="ld-text">{fileLabel(link.file)}</span><span class="ld-aside">{ta('link.fileHeld')}</span>
        </button>
      {/if}
      {#each shownFiles as path (path)}
        <button type="button" class="ld-row" class:on={link.file === path} aria-pressed={link.file === path} onclick={() => (link.file = path)}>
          <span class="ld-text">{fileLabel(path)}</span>
        </button>
      {:else}
        {#if !heldName(link.file)}
          <p class="ld-none">{files === null ? ta('link.filesLoading') : ta('link.noFiles')}</p>
        {/if}
      {/each}
    </div>
    {#if offerUpload}
      <Button files={{ accept: 'application/pdf,.pdf', onchange: takePdf }} data-tip={ta('tip.link.upload')}>{ta('link.upload')}</Button>
      {#if fileNote}
        <p class="ld-note" class:error={fileNote.error} role={fileNote.error ? 'alert' : 'status'}>{fileNote.text}</p>
      {/if}
    {/if}
    {#if shape === 'link'}
      <SwitchRow label={ta('link.download')} title={ta('tip.link.download')} checked={link.download} onchange={(on) => (link.download = on)} />
    {/if}
  {/if}
  <!-- The rel words only for a link to the web: a search engine reads them there and nowhere else -->
  {#if shape === 'link' && leavesForWeb}
    {#each LINK_RELS as word (word)}
      <SwitchRow label={ta(REL_KEYS[word][0])} title={ta(REL_KEYS[word][1])} checked={link.rel.includes(word)} onchange={(on) => toggleRel(word, on)} />
    {/each}
  {/if}
{/snippet}

<!-- A press that starts and ends on the backdrop cancels; Escape is the keyboard's way, and the Cancel button the focusable one -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog class="ld-overlay dx" bind:this={dialogEl} use:fadingDialog out:dialogOut|global aria-labelledby="ld-title" onclose={() => onclose()}
  onpointerdown={(e) => (downOnBackdrop = e.target === e.currentTarget)}
  onclick={(e) => downOnBackdrop && e.target === e.currentTarget && leave()}>
  <form class="ld-card" class:ld-railed={!request.pagesOnly} onsubmit={(e) => { e.preventDefault(); use(); }}>
    <!-- The kinds as a radio list on the left: one choice in sight, the picked row on the fill of what is chosen -->
    {#if !request.pagesOnly}
      <div class="ld-rail" role="radiogroup" aria-label={ta('lbl.goesTo')}>
        <span class="ld-rail-head">{ta('lbl.goesTo')}</span>
        {#each LINK_KINDS as kind (kind)}
          <label data-tip={ta(`tip.link.kind.${kind}`)} class="ld-kind" class:on={link.kind === kind}>
            <input type="radio" name="ld-kind-{uid}" value={kind} checked={link.kind === kind} onchange={() => (link.kind = kind)} />
            {ta(KIND_KEYS[kind])}
          </label>
        {/each}
      </div>
    {/if}
    <div class="ld-main">
    <!-- The header carries the new tab choice and the actions, so the box ends where its fields end -->
    <div class="ld-head">
      <h2 id="ld-title">{ta('link.title')}</h2>
      <span class="ld-gap"></span>
      {@render newTab()}
      <div class="ld-acts">
        {#if removable}<Button kind="danger" icon={ICONS.bin} onclick={remove}>{ta('link.remove')}</Button>{/if}
        <Button onclick={leave}>{ta('confirm.cancel')}</Button>
        <Button kind="accent" type="submit" disabled={!linkReady(link)}>{ta('link.use')}</Button>
      </div>
    </div>
    <div class="ld-body panel-body">
      {#if link.kind === 'page'}
        <!-- The pages on the left, the chosen page's spots on the right -->
        <div class="ld-cols">
          <div class="ld-col">
            <SearchField bind:value={query} label={ta('link.searchPages')} />
            <div class="ld-list ld-tall" role="group" aria-label={ta('link.kind.page')}>
              {#each shownPages as page (page.id)}
                <button type="button" class="ld-row" class:on={page.id === link.page} aria-pressed={page.id === link.page} onclick={() => choosePage(page.id)}>
                  <span class="ld-text">{page.title}</span><span class="ld-aside">{page.path}</span>
                </button>
              {:else}
                <p class="ld-none">{ta('link.noPages')}</p>
              {/each}
            </div>
          </div>
          <div class="ld-col">
            {#if chosenPage}
              <p class="ld-label" data-tip={ta('tip.link.spot')}>{ta('link.spotOn', { page: chosenPage.title })}</p>
              <div class="ld-list ld-tall" role="group" aria-label={ta('link.spot')}>
                <button type="button" class="ld-row" class:on={!link.target} aria-pressed={!link.target} onclick={() => (link.target = '')}>
                  <span class="ld-text">{ta('link.spotTop')}</span>
                </button>
                {#if spots === null}
                  <p class="ld-none">{ta('link.spotsLoading')}</p>
                {:else}
                  {#each spots as spot (spot.id)}
                    <button type="button" class="ld-row" class:ld-sub={spot.kind === 'block'} class:on={link.target === spot.id} aria-pressed={link.target === spot.id}
                      onclick={() => (link.target = spot.id)}>
                      <span class="ld-text">{spotText(spot)}</span>{#if spot.name}<span class="ld-aside">#{spot.name}</span>{/if}
                    </button>
                  {/each}
                {/if}
              </div>
            {:else}
              <p class="ld-label" data-tip={ta('tip.link.spot')}>{ta('link.spot')}</p>
              <p class="ld-none">{ta('link.choosePage')}</p>
            {/if}
          </div>
        </div>
      {:else}
        {@render otherKinds()}
      {/if}
    </div>
    </div>
  </form>
</dialog>

<style>
  .ld-overlay {
    position: fixed;
    inset: 0;
    box-sizing: border-box;
    width: calc(100vw / var(--urd-zoom-here));
    max-width: none;
    height: calc(100vh / var(--urd-zoom-here));
    max-height: none;
    margin: 0;
    padding: 1rem;
    color: var(--urd-color-text);
    background: transparent;
    border: 0;
    container: ld-window / inline-size;
  }

  .ld-overlay[open] {
    display: grid;
    place-items: center;
  }

  .ld-overlay::backdrop {
    background: var(--urd-scrim);
  }

  .ld-card {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    width: min(42rem, 100%);
    max-height: min(34rem, 100%);
    padding: 0.8rem 1rem 1rem;
    overflow: hidden;
    font-size: 0.9rem;
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-wash-4);
    border-radius: 12px;
    box-shadow: var(--urd-shadow-window);
  }

  /* The dialog with the rail: the kinds at the left on a darker ground, the picked one on the chosen fill.
     The box is as tall as the picked kind's fields. */
  .ld-railed {
    display: grid;
    grid-template-columns: 9.5rem minmax(0, 1fr);
    gap: 0;
    padding: 0;
  }

  .ld-rail {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 0.8rem 0.6rem;
    background: var(--urd-color-well);
    --urd-color-quiet: var(--urd-color-quiet-field);
  }

  .ld-rail-head {
    padding: 0.1rem 0.7rem 0.4rem;
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    color: var(--urd-color-quiet);
    word-spacing: var(--urd-small-word);
  }

  .ld-kind {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.45rem 0.7rem;
    font-size: 0.85rem;
    cursor: pointer;
    border-radius: var(--urd-radius-control);
  }

  .ld-kind input {
    margin: 0;
    width: 0.95rem;
    height: 0.95rem;
    accent-color: var(--urd-admin-accent);
  }

  .ld-kind.on {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    font-weight: 600;
    background: var(--urd-color-chosen);
  }

  /* «Small tabs» on the accent: the chosen kind with them (lib/kit/Tabs.svelte) */
  :global(:root[data-admin-small-tabs='accent']) .ld-kind.on {
    --urd-line: currentColor;
    color: var(--urd-color-accent-text);
    background: var(--urd-color-accent);
    box-shadow: var(--urd-shadow-raised);
  }

  :global(:root[data-admin-small-tabs='accent']) .ld-kind.on input {
    --urd-line-in: 2px;
    color: inherit;
    accent-color: currentColor;
  }

  .ld-main {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    min-width: 0;
    min-height: 0;
  }

  .ld-railed .ld-main {
    padding: 0.8rem 1rem 1rem;
  }

  /* The buttons stand together, under the name and the switch where one line has no room for them all */
  .ld-head,
  .ld-acts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .ld-acts {
    justify-content: flex-end;
    margin-left: auto;
  }

  .ld-head h2 {
    margin: 0;
    font-size: 1.05rem;
  }

  .ld-body {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    min-height: 0;
    overflow: auto;
  }

  /* The two columns of the dialog's page kind */
  .ld-cols {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.8rem;
    min-height: 0;
  }

  .ld-col {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    min-width: 0;
    min-height: 0;
  }

  .ld-list {
    display: flex;
    flex-direction: column;
    gap: 1px;
    max-height: 11rem;
    overflow: auto;
  }

  .ld-tall {
    max-height: 17rem;
  }

  .ld-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.7rem;
    padding: 0.3rem 0.55rem;
    font: inherit;
    color: inherit;
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 7px;
  }

  .ld-row:hover {
    background: var(--urd-wash-1);
    --urd-color-quiet: var(--urd-color-quiet-field);
  }

  .ld-row.on {
    border-color: var(--urd-color-accent);
    background: color-mix(in srgb, var(--urd-color-accent) 18%, transparent);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
  }

  .ld-sub {
    padding-left: 1.4rem;
  }

  /* A name and an address wrap, so both are read whole */
  .ld-text,
  .ld-aside {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .ld-aside {
    max-width: 50%;
    text-align: right;
    font-size: 0.78rem;
    color: var(--urd-color-quiet);
  }

  .ld-label {
    margin: 0;
    padding: 0.4rem 0 0;
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--urd-color-quiet);
  }

  .ld-note {
    margin: 0;
    font-size: 0.85rem;
  }

  .ld-note.error {
    color: var(--urd-color-error);
  }

  .ld-none {
    margin: 0;
    padding: 0.35rem 0.55rem;
    font-size: 0.82rem;
    color: var(--urd-color-quiet);
  }

  .ld-gap {
    flex: 1;
  }

  /* In a phone's width the kinds stand in lines over the fields, and a page's spots under the pages */
  @container ld-window (max-width: 34rem) {
    .ld-railed,
    .ld-cols {
      grid-template-columns: minmax(0, 1fr);
    }

    .ld-railed {
      grid-template-rows: auto minmax(0, 1fr);
    }

    .ld-rail {
      flex-flow: row wrap;
    }

    .ld-rail-head {
      box-sizing: border-box;
      flex: 1 0 100%;
    }

    .ld-tall {
      max-height: 11rem;
    }
  }

  /* A web or email address stands in the fixed-width font */
  .ld-body :global(.ld-address) {
    font-family: var(--urd-font-mono);
  }
</style>
