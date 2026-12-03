<script>
  /* The site's redirects (ADR-0015) in a modal dialog: each rule an old address, its target and its kind, a faulty one marked with why. */
  import { rowMotion, fadingDialog, dialogOut } from '../lib/motion.svelte.js';
  import { getContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { HOST_LIMITS, REDIRECT_KINDS, normalizeFrom, normalizeTo, redirectIssues, hostLines, kindOf, parseList, rulesFromCsv, rulesToCsv, mergeRules } from '../lib/redirects-model.js';
  import { pageSpots } from '$engine/anchor-model.js';
  import PlaceField from './PlaceField.svelte';
  import IconButton from '../lib/rows/IconButton.svelte';
  import Choice from '../lib/Choice.svelte';

  const ed = getContext('urd-editor');
  let dialogEl = $state(null);
  let closeEl = $state(null);
  let newFromEl = $state(null);
  let downOnBackdrop = false;

  /** Text typed into a rule's field that cannot be an address, by `<index>:<field>`: it stays in its field in the error colour. */
  let typed = $state({});
  /** The new rule at the foot, written once both its addresses are sound. */
  let fresh = $state({ from: '', to: '', status: 301, error: null });
  /** The pasted list, while its box is open. */
  let pasting = $state(false);
  let pasted = $state('');

  /** Every page's named spots, read once the dialog opens: the targets a link can reach inside a page. */
  let spotsByPage = $state(null);

  const rules = $derived(ed.redirectRules);
  const pagePlaces = $derived((ed.siteDraft?.pages ?? []).map((p) => ({ group: ta('redirects.places.pages'), label: p.title || p.id, path: p.path })));
  /** The old address's list: the addresses the published site has that no page has now (a page renamed or deleted since), then the pages. */
  const fromPlaces = $derived.by(() => {
    const now = new Set((ed.siteDraft?.pages ?? []).map((p) => p.path));
    const former = (ed.site?.pages ?? []).filter((p) => p.path !== '/' && !now.has(p.path)).map((p) => ({ group: ta('redirects.places.former'), label: p.title || p.id, path: p.path }));
    return [...former, ...pagePlaces];
  });
  /** The target's list: the pages, then the named spots on them. */
  const toPlaces = $derived.by(() => {
    const spots = [];
    for (const page of ed.siteDraft?.pages ?? []) {
      for (const spot of spotsByPage?.[page.id] ?? []) {
        if (spot.name) spots.push({ group: ta('redirects.places.spots'), label: `${page.title || page.id} · ${spot.words || spot.name}`, path: `${page.path}#${spot.name}` });
      }
    }
    return [...pagePlaces, ...spots];
  });
  const issues = $derived(redirectIssues(rules, ed.siteDraft?.pages ?? []));
  const counts = $derived.by(() => {
    const lines = hostLines(rules);
    return { static: lines.static.length, dynamic: lines.dynamic.length };
  });

  $effect(() => {
    if (ed.redirectsOpen && dialogEl && !dialogEl.open) {
      dialogEl.showModal();
      closeEl?.focus();
    }
  });

  // The pages' spots, each page from its draft or its published file, the open one from the editor's own data.
  $effect(() => {
    if (!ed.redirectsOpen || spotsByPage !== null) return;
    let live = true;
    const pages = ed.siteDraft?.pages ?? [];
    const reads = pages.map((entry) => (entry.id === ed.pageId ? Promise.resolve($state.snapshot(ed.store?.data)) : ed.readPageDraft(entry).catch(() => null)));
    Promise.all(reads).then((read) => {
      if (live) spotsByPage = Object.fromEntries(pages.map((entry, i) => [entry.id, read[i] ? pageSpots(read[i]) : []]));
    });
    return () => {
      live = false;
    };
  });

  function onClosed() {
    typed = {};
    pasting = false;
    spotsByPage = null;
    ed.closeRedirects();
  }

  /** The words for what is wrong with a rule's field, or its own tooltip. */
  function issueText(issue) {
    return ta(`redirect.issue.${issue.key}`, { page: issue.page ?? '' });
  }

  /** A field of a rule written: the old address or the target as it normalises, kept in red where it cannot be one. */
  function setField(i, field, raw) {
    const value = field === 'from' ? normalizeFrom(raw) : normalizeTo(raw);
    const key = `${i}:${field}`;
    if (!value) {
      typed[key] = raw;
      return;
    }
    delete typed[key];
    if (value === rules[i]?.[field]) return;
    ed.mutateRedirects((list) => list.map((r, j) => (j === i ? { ...r, [field]: value } : r)));
  }

  /** The two kinds of redirect as the segment offers them, each with its tooltip. */
  const kindOptions = () => REDIRECT_KINDS.map((kind) => [kind, ta(`redirects.kind.${kind}`), ta(`tip.redirects.kind.${kind}`)]);

  function setKind(i, status) {
    if (kindOf(rules[i]?.status) === status) return;
    ed.mutateRedirects((list) => list.map((r, j) => (j === i ? { ...r, status } : r)));
  }

  function removeRule(i) {
    typed = {};
    ed.mutateRedirects((list) => list.filter((_, j) => j !== i));
  }

  /** The row at the foot: written once both addresses are sound, then emptied for the next. */
  async function addFresh() {
    const from = normalizeFrom(fresh.from);
    const to = normalizeTo(fresh.to);
    if (!fresh.from.trim() && !fresh.to.trim()) return;
    if (!from || !to) {
      fresh.error = !from ? 'from' : 'to';
      return;
    }
    ed.mutateRedirects((list) => mergeRules(list, [{ from, to, status: fresh.status }]).rules);
    fresh = { from: '', to: '', status: 301, error: null };
    await tick();
    newFromEl?.focus();
  }

  function onFreshKey(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addFresh();
    }
  }

  /** Rules from a list or a file joined to the list in one undo step, with what came of it said in the status line. */
  function addMany({ rules: incoming, skipped }) {
    if (incoming.length) {
      const merged = mergeRules(rules, incoming);
      ed.mutateRedirects(() => merged.rules);
      ed.setStatus(ta('status.redirectsAdded', { added: merged.added, replaced: merged.replaced }) + (skipped ? ` ${ta('status.redirectsSkipped', { count: skipped })}` : ''));
    } else {
      ed.setStatus(ta('status.redirectsNone'), 'error');
    }
  }

  function addPasted() {
    addMany(parseList(pasted));
    pasted = '';
    pasting = false;
  }

  async function importCsv(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    addMany(rulesFromCsv(await file.text()));
  }

  /** The list as a CSV file, saved by the browser. */
  function exportCsv() {
    const url = URL.createObjectURL(new Blob([rulesToCsv(rules)], { type: 'text/csv;charset=utf-8' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: 'redirects.csv' });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
</script>

{#if ed.redirectsOpen}
  <dialog class="rd-overlay dx dx-large" bind:this={dialogEl} use:fadingDialog out:dialogOut|global aria-labelledby="rd-title" onclose={onClosed}
    onpointerdown={(e) => (downOnBackdrop = e.target === e.currentTarget)}
    onclick={(e) => downOnBackdrop && e.target === e.currentTarget && dialogEl.close()}>
    <div class="rd-card">
      <div class="rd-head">
        <span class="rd-ico" aria-hidden="true">{@html ICONS.redirect}</span>
        <h2 id="rd-title">{ta('ui.redirects')}</h2>
        <IconButton icon={ICONS.cross} label={ta('tip.redirects.close')} bind:el={closeEl} onclick={() => dialogEl.close()} />
      </div>
      <div class="rd-tools">
        <button type="button" class="ghost rd-tool" class:on={pasting} aria-expanded={pasting} data-tip={ta('tip.redirects.paste')} onclick={() => (pasting = !pasting)}>{@html ICONS.paste}<span>{ta('redirects.paste')}</span></button>
        <label class="ghost rd-tool filepick" data-tip={ta('tip.redirects.importCsv')}>
          {@html ICONS.upload}<span>{ta('redirects.importCsv')}</span>
          <input type="file" accept=".csv,text/csv" onchange={importCsv} />
        </label>
        <button type="button" class="ghost rd-tool" disabled={!rules.length} data-tip={ta('tip.redirects.exportCsv')} onclick={exportCsv}>{@html ICONS.download}<span>{ta('redirects.exportCsv')}</span></button>
        <span class="rd-count" class:over={counts.static > HOST_LIMITS.static || counts.dynamic > HOST_LIMITS.dynamic} data-tip={ta('tip.redirects.count')}>
          {ta('redirects.count', { static: counts.static, staticMax: HOST_LIMITS.static.toLocaleString(), dynamic: counts.dynamic, dynamicMax: HOST_LIMITS.dynamic })}
        </span>
      </div>
      {#if pasting}
        <div class="rd-paste" transition:rowMotion>
          <textarea rows="4" bind:value={pasted} placeholder={ta('ph.redirects.paste')} aria-label={ta('redirects.paste')} data-tip={ta('tip.redirects.paste')}></textarea>
          <span class="rd-paste-acts">
            <button type="button" class="ghost" data-tip={ta('tip.redirects.closePaste')} onclick={() => { pasted = ''; pasting = false; }}>{ta('confirm.cancel')}</button>
            <button type="button" class="primary" disabled={!pasted.trim()} data-tip={ta('tip.redirects.addPasted')} onclick={addPasted}>{ta('redirects.addPasted')}</button>
          </span>
        </div>
      {/if}
      <div class="rd-body panel-body">
        <div class="rd-grid" role="table" aria-label={ta('ui.redirects')}>
          <div class="rd-row rd-th" role="row">
            <span role="columnheader">{ta('redirects.col.from')}</span>
            <span aria-hidden="true"></span>
            <span role="columnheader">{ta('redirects.col.to')}</span>
            <span role="columnheader">{ta('redirects.col.kind')}</span>
            <span aria-hidden="true"></span>
          </div>
          {#each rules as rule, i (`${i}:${rule.from}`)}
            {@const issue = issues[i]}
            {@const fromBad = typed[`${i}:from`] !== undefined || (issue && issue.field === 'from' && issue.level === 'error')}
            {@const toBad = typed[`${i}:to`] !== undefined || (issue && issue.field === 'to' && issue.level === 'error')}
            <div class="rd-row" role="row">
              <PlaceField value={typed[`${i}:from`] ?? rule.from} places={fromPlaces} label={ta('redirects.col.from')}
                invalid={fromBad} warn={issue?.level === 'warn' && issue.field === 'from'}
                title={typed[`${i}:from`] !== undefined ? ta('redirect.issue.badFrom') : issue?.field === 'from' ? issueText(issue) : ta('tip.redirects.from')}
                onchange={(text) => setField(i, 'from', text)} onpick={(path) => setField(i, 'from', path)} />
              <span class="rd-arrow" aria-hidden="true">{@html ICONS.right}</span>
              <PlaceField value={typed[`${i}:to`] ?? rule.to} places={toPlaces} label={ta('redirects.col.to')}
                invalid={toBad} warn={issue?.level === 'warn' && issue.field === 'to'}
                title={typed[`${i}:to`] !== undefined ? ta('redirect.issue.badTo') : issue?.field === 'to' ? issueText(issue) : ta('tip.redirects.to')}
                onchange={(text) => setField(i, 'to', text)} onpick={(path) => setField(i, 'to', path)} />
              <Choice fill label={ta('redirects.col.kind')} value={kindOf(rule.status)} options={kindOptions()} onchange={(kind) => setKind(i, kind)} />
              <IconButton icon={ICONS.bin} danger label={ta('tip.redirects.remove')} onclick={() => removeRule(i)} />
            </div>
          {/each}
          {#if !rules.length}
            <span class="rd-none">{ta('redirects.none')}</span>
          {/if}
          <!-- A new rule: written once both its addresses are sound (Enter, or leaving the row) -->
          <div class="rd-row rd-fresh" role="row">
            <PlaceField bind:inputEl={newFromEl} value={fresh.from} places={fromPlaces} placeholder={ta('ph.redirects.from')} label={ta('redirects.col.from')}
              invalid={fresh.error === 'from'} title={fresh.error === 'from' ? ta('redirect.issue.badFrom') : ta('tip.redirects.from')}
              oninput={(text) => { fresh.from = text; fresh.error = null; }} onkeydown={onFreshKey} onpick={(path) => { fresh.from = path; fresh.error = null; }} />
            <span class="rd-arrow" aria-hidden="true">{@html ICONS.right}</span>
            <PlaceField value={fresh.to} places={toPlaces} placeholder={ta('ph.redirects.to')} label={ta('redirects.col.to')}
              invalid={fresh.error === 'to'} title={fresh.error === 'to' ? ta('redirect.issue.badTo') : ta('tip.redirects.to')}
              oninput={(text) => { fresh.to = text; fresh.error = null; }} onkeydown={onFreshKey} onchange={addFresh}
              onpick={(path) => { fresh.to = path; fresh.error = null; addFresh(); }} />
            <Choice fill label={ta('redirects.col.kind')} value={fresh.status} options={kindOptions()} onchange={(kind) => (fresh.status = kind)} />
            <IconButton icon={ICONS.plus} label={ta('tip.redirects.add')} onclick={addFresh} />
          </div>
        </div>
      </div>
    </div>
  </dialog>
{/if}

<style>
  .rd-overlay {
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
    font-family: var(--urd-font-ui);
    background: transparent;
    border: 0;
  }

  .rd-overlay[open] {
    display: grid;
    place-items: center;
  }

  .rd-overlay::backdrop {
    background: var(--urd-scrim);
  }

  .rd-card {
    display: flex;
    flex-direction: column;
    width: min(860px, 100%);
    max-height: min(680px, 100%);
    overflow: hidden;
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-wash-4);
    border-radius: 14px;
    box-shadow: var(--urd-shadow-window);
  }

  .rd-head {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 1rem 1.1rem 0.8rem;
    border-bottom: 1px solid var(--urd-wash-2);
  }

  .rd-head h2 {
    flex: 1;
    margin: 0;
    font-size: 1rem;
  }

  .rd-ico {
    display: inline-flex;
    opacity: 0.75;
  }

  .rd-tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    padding: 0.75rem 1.1rem 0.25rem;
  }

  .rd-tool {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.84rem;
  }

  .rd-tool.on {
    border-color: color-mix(in srgb, var(--urd-color-accent) 60%, transparent);
  }

  /* The host's limits, counted in the lines publishing writes; amber past them */
  .rd-count {
    margin-left: auto;
    font-family: var(--urd-font-mono);
    font-size: var(--urd-text-small);
    font-variant-numeric: tabular-nums;
    opacity: 0.6;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .rd-count.over {
    color: var(--urd-color-mark);
    opacity: 1;
  }

  /* The pasted list on a faint surface of its own, its two buttons at its right */
  .rd-paste {
    display: grid;
    gap: 0.5rem;
    margin: 0.45rem 1.1rem 0;
    padding: 0.6rem;
    background: var(--urd-wash-1);
    border: 1px solid var(--urd-wash-3);
    border-radius: 9px;
  }

  .rd-paste textarea {
    box-sizing: border-box;
    width: 100%;
    min-height: 5.5rem;
    padding: 0.5rem 0.6rem;
    font-family: var(--urd-font-mono);
    font-size: 0.82rem;
    line-height: 1.5;
    color: inherit;
    resize: vertical;
    background: var(--urd-shade-1);
    border: 1px solid var(--urd-wash-4);
    border-radius: 6px;
    outline: none;
  }

  .rd-paste textarea:focus {
    border-color: color-mix(in srgb, var(--urd-color-accent) 70%, transparent);
  }

  .rd-paste textarea::placeholder {
    opacity: 0.55;
  }

  .rd-paste-acts {
    display: flex;
    justify-content: flex-end;
    gap: 0.4rem;
  }

  .rd-body {
    min-height: 0;
    padding: 0.75rem 1.1rem 1.1rem;
    overflow-y: auto;
    scrollbar-width: thin;
  }

  .rd-grid {
    display: grid;
    gap: 0.35rem;
  }

  .rd-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 1rem minmax(0, 1.3fr) auto 2.2rem;
    gap: 0.4rem;
    align-items: center;
  }

  .rd-th {
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    opacity: 0.6;
    word-spacing: var(--urd-small-word);
  }

  .rd-arrow {
    display: grid;
    place-items: center;
    opacity: 0.5;
  }

  .rd-none {
    padding: 0.6rem 0.2rem;
    font-size: 0.85rem;
    opacity: 0.6;
  }

  .rd-fresh {
    padding-top: 0.45rem;
    margin-top: 0.2rem;
    border-top: 1px solid var(--urd-wash-2);
  }
</style>
