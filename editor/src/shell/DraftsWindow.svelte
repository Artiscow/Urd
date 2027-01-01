<script>
  /* The Drafts window (ADR-0032): a floating window over the canvas whose tabs show the changes in this browser, the saved drafts and the last publishes. */
  import { getContext, tick } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  import { pageThumb } from '$engine/preset-thumb.js';
  import { ICONS } from '../lib/icons.js';
  import { PART_KINDS } from '../lib/part-kinds.js';
  import { stepsForPart } from '../lib/unpublished.js';
  import { timeAgo } from '../lib/time-ago.js';
  import { thumbThemeStyle } from '../lib/thumb-theme.js';
  import { menuMotion, rowMotion } from '../lib/motion.svelte.js';
  import Button from '../lib/kit/Button.svelte';
  import Window from '../lib/kit/Window.svelte';
  import SavedRows from '../lib/SavedRows.svelte';
  import IconButton from '../lib/kit/IconButton.svelte';
  import SwitchRow from '../lib/kit/SwitchRow.svelte';
  import EmptyState from '../lib/kit/EmptyState.svelte';
  import Link from '../lib/kit/Link.svelte';
  import TextField from '../lib/kit/TextField.svelte';
  import Tabs from '../lib/kit/Tabs.svelte';
  import TickBox from '../lib/kit/TickBox.svelte';
  const ed = getContext('urd-editor');

  /** The three tabs, by where a change stands. */
  const TABS = [['browser', ta('drafts.tab.browser')], ['saved', ta('saved.band.saved')], ['live', ta('drafts.tab.live')]];

  let windowEl = $state(null);
  /** The parts that stand in this browser alone. */
  const here = $derived(ed.savedRows.filter((r) => r.band === 'browser'));
  const thumbStyle = $derived(thumbThemeStyle(ed.siteDraft));
  const ago = (at) => timeAgo(at, adminLang()) || ta('history.now');
  const nameOf = (part) => part.name ?? ta(PART_KINDS[part.kind]?.name ?? 'unpublished.site');
  const ticked = (part) => !ed.draftsLater.includes(part.part);

  /** The pages' drafts here, for their pictures: the open page's as it stands, another's as it is stored, read again only when its stored text has changed. */
  const parsed = new Map();
  function storedDoc(id) {
    const text = localStorage.getItem(`urd-draft-${id}`);
    const kept = parsed.get(id);
    if (kept?.text === text) return kept.doc;
    let doc = null;
    try {
      doc = JSON.parse(text ?? 'null');
    } catch { /* a draft that cannot be read is drawn by its sign */ }
    if (!doc?.sections) doc = null;
    parsed.set(id, { text, doc });
    return doc;
  }
  const hereDocs = $derived.by(() => {
    void ed.edits;
    const docs = {};
    for (const r of here) {
      if (r.kind !== 'page') continue;
      const doc = r.id === ed.pageId && ed.store ? ed.store.data : storedDoc(r.id);
      if (doc) docs[r.part] = doc;
    }
    return docs;
  });

  /** A part's line: when it was last changed, and that it is kept for later where unticked. */
  function lineOf(part) {
    const steps = stepsForPart(part, ed.steps.undo, ed.publishedAtOf(part.part));
    const kind = PART_KINDS[part.kind]?.word;
    const words = [steps.length ? ta('drafts.changed', { when: ago(steps[0].at) }) : kind ? ta(kind) : ''];
    if (!ticked(part)) words.push(ta('drafts.later'));
    // Unticked, a part that goes with another names the part it goes out with on «Publish ticked».
    const by = ed.publishForced.get(part.part);
    const with_ = by && ed.savedRows.find((r) => r.part === by);
    if (by) words.push(by === 'moves' ? ta('publish.forced.moves') : ta('publish.forced', { name: with_ ? nameOf(with_) : by }));
    return words.filter(Boolean).join(' · ');
  }

  /** «Save ticked…» opens the note's field in its place; as it closes, the focus returns to the button, or to the window's tab when nothing is left. */
  let noteOpen = $state(false);
  let note = $state('');
  let noteEl = $state(null);
  async function openNote() {
    noteOpen = true;
    await tick();
    noteEl?.focus();
  }
  async function closeNote() {
    noteOpen = false;
    await tick();
    (windowEl?.querySelector('.dw-save:not(:disabled)') ?? windowEl?.querySelector('[role="tab"][aria-selected="true"]'))?.focus();
  }
  async function saveWithNote() {
    const saved = await ed.saveTicked(note.trim());
    if (saved) {
      note = '';
      await closeNote();
    }
  }
  /** The note's keys: Enter saves (the form), Escape closes the field, and Ctrl+S saves with the note as written. */
  function noteKeys(event) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      void closeNote();
    } else if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      event.stopPropagation();
      void saveWithNote();
    }
  }
  const saveLabel = $derived(ed.draftsTicked.length === 1
    ? ta('drafts.saveOne', { name: nameOf(here.find((r) => r.part === ed.draftsTicked[0]) ?? { kind: 'site' }) })
    : ta('drafts.saveN', { n: ed.draftsTicked.length }));
  const allTicked = $derived(here.length > 0 && here.every(ticked));

  /** The «⋯» menu, with the browser's name edited in place: opened by a mouse rest, closed soon after the mouse leaves unless a press or the focus keeps it. */
  let moreOpen = $state(false);
  let moreByRest = false;
  let moreTimer = 0;
  const moreHover = { button: false, menu: false };
  /** The «⋯» menu closed, the mouse's place on it forgotten, since a menu taken away under the mouse is never left. */
  function closeMore() {
    clearTimeout(moreTimer);
    moreOpen = false;
    moreByRest = false;
    moreHover.menu = false;
  }
  function moreRest(part, on, event) {
    if (event.pointerType !== 'mouse') return;
    moreHover[part] = on;
    clearTimeout(moreTimer);
    if (on && part === 'button' && !moreOpen) {
      moreTimer = setTimeout(() => {
        moreOpen = true;
        moreByRest = true;
      }, 180);
    } else if (!on && moreOpen && moreByRest) {
      moreTimer = setTimeout(() => {
        if (moreByRest && !moreHover.button && !moreHover.menu && !document.activeElement?.closest?.('.dw-more')) closeMore();
      }, 280);
    }
  }
  function pressMore() {
    clearTimeout(moreTimer);
    if (moreOpen && moreByRest) moreByRest = false;
    else if (moreOpen) closeMore();
    else moreOpen = true;
  }
  $effect(() => () => clearTimeout(moreTimer));
  /** This browser's name, a field always shown in the menu: Enter or leaving the field keeps what was typed, Escape puts back the name it had. */
  let nameText = $state('');
  let nameEl = $state(null);
  $effect(() => {
    if (moreOpen) nameText = ed.browserName;
  });
  function keepName() {
    ed.setBrowserName(nameText);
    nameText = ed.browserName;
  }

  /** A line of what changed in words: the block or section by its own words, else by its kind or place. */
  function lineText(line) {
    const name = line.words || (line.type ? ed.blockLabel(line.type) : ta('diff.section', { n: (line.index ?? 0) + 1 }));
    return ta(`diff.${line.kind}`, { name });
  }

  /** What is shown in the canvas: the window goes first where it fills the screen. */
  function toCanvas(show) {
    if (ed.phoneLayout) ed.closeDrafts();
    return show();
  }

  /** A changed line: the saved version shown in the canvas, scrolled to the change once drawn; a removed part has no place, so the view stays. */
  async function lookAtLine(row, line) {
    if (ed.looking?.part !== row.part) await toCanvas(() => ed.lookAt(row.part, {}));
    if (ed.looking?.part !== row.part || line.kind.endsWith('Removed')) return;
    setTimeout(() => ed.bridge?.sendScrollSection(line.sectionId), 120);
  }

  /** «Open here» and «Use …'s»: a look at the saved version ends first, so the canvas follows the opening. */
  function openRow(row) {
    if (ed.looking) ed.endLook();
    void ed.openSaved(row.part);
  }

  function openHistory() {
    if (!ed.draftsPinned) ed.closeDrafts();
    ed.openPanel('history');
  }

  /** Escape closes the window, an open «⋯» menu first; unpinned, a press outside it or its questions does too. */
  $effect(() => {
    if (!ed.draftsOpen) return;
    const onDown = (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (moreOpen && !target?.closest('.dw-more, .dw-more-btn')) closeMore();
      if (target?.closest('.dw-more')) moreByRest = false;
      if (ed.draftsPinned || !target || target.closest('.drafts-window, dialog, .confirm-dialog')) return;
      ed.closeDrafts();
    };
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented || ed.confirmBox || ed.looking || document.querySelector('dialog:modal') || (e.target instanceof Element && e.target.closest('dialog'))) return;
      const inside = e.target instanceof Element && e.target.closest('.drafts-window');
      // A pinned window leaves the key to what is worked on over the page.
      if (!inside && ed.draftsPinned && e.target instanceof Element && e.target.closest('.stage-area')) return;
      if (!inside && (ed.toolMenu || ed.blockMenu || (e.target instanceof Element && e.target.closest('.panel, .settings-place')))) return;
      e.preventDefault();
      if (moreOpen) closeMore();
      else ed.closeDrafts();
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey);
    };
  });
  /** Closed, the window forgets its «⋯» menu and a note half written; opened by a press or a key, it takes the focus on its open tab. */
  $effect(() => {
    if (!ed.draftsOpen) {
      closeMore();
      noteOpen = false;
      note = '';
    }
  });
  let focusShown = 0;
  $effect(() => {
    const asked = ed.draftsFocusAsked;
    if (!ed.draftsOpen || !windowEl || asked === focusShown) return;
    focusShown = asked;
    windowEl.querySelector('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true });
  });
</script>

{#snippet standing(id)}
  <!-- How many changes stand there, and the mark while a saved draft is new -->
  {@const n = id === 'browser' ? ed.draftsWaiting : id === 'saved' ? ed.draftsSaved : 0}
  {#if n}<span class="dw-n">{n}</span>{/if}{#if id === 'saved' && ed.draftsFresh}<span class="update-dot legal-dot update-dot-inline" aria-hidden="true"></span>{/if}
{/snippet}

{#if ed.draftsOpen}
  <Window name={ta('panel.drafts')} place={ed.draftsPlace} anchor={ed.draftsAnchor} onmove={ed.moveDrafts} onclose={() => ed.closeDrafts()} bare full={ed.phoneLayout} class="drafts-window" bind:el={windowEl}>
    {#snippet aside()}<span class="wip-tag" data-tip={ta('drafts.wipTip')}>{ta('drafts.wip')}</span>{/snippet}
    {#snippet tools()}
      {#if ed.draftsPlace}
        <IconButton icon={ICONS.reset} quiet label={ta('drafts.backToTab')} onclick={() => ed.resetDraftsPlace()} />
      {/if}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <span class="dw-more-wrap" onpointerenter={(e) => moreRest('button', true, e)} onpointerleave={(e) => moreRest('button', false, e)}>
        <IconButton icon={ICONS.kebab} quiet tip={false} class="dw-more-btn" label={ta('drafts.more')} expanded={moreOpen} onclick={pressMore} />
      </span>
      {#if !ed.phoneLayout}
        <IconButton icon={ICONS.foldPill} quiet label={ta('drafts.pill')} onclick={() => ed.foldDraftsToPill()} />
        <IconButton icon={ed.draftsPinned ? ICONS.pinOn : ICONS.pin} quiet label={ta('drafts.pin')} pressed={ed.draftsPinned} onclick={() => ed.setDraftsPinned(!ed.draftsPinned)} />
      {/if}
    {/snippet}

    {#if moreOpen}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div class="dw-more" role="group" aria-label={ta('drafts.more')} transition:menuMotion onpointerenter={(e) => moreRest('menu', true, e)} onpointerleave={(e) => moreRest('menu', false, e)}>
        <form class="dw-name" onsubmit={(e) => { e.preventDefault(); keepName(); nameEl?.blur(); }}>
          <div class="dw-name-row">
            <span class="dw-name-sign" aria-hidden="true">{@html ICONS.device_laptop}</span>
            <span class="dw-name-word" aria-hidden="true">{ta('drafts.thisBrowser')}</span>
            <TextField class="dw-name-field" bind:el={nameEl} value={nameText} oninput={(e) => (nameText = e.currentTarget.value)} maxlength="40" placeholder={ta('drafts.namePlaceholder')} aria-label={ta('drafts.thisBrowser')} onblur={keepName} onkeydown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); nameText = ed.browserName; nameEl?.blur(); } }} />
          </div>
        </form>
        <div class="dw-switch"><SwitchRow label={ta('drafts.autoSave')} title={ta('tip.drafts.autoSave')} checked={ed.autoSave} onchange={(v) => ed.setAutoSave(v)} /></div>
      </div>
    {/if}

    <Tabs small class="dw-tabs" tabs={TABS} value={ed.draftsTab} label={ta('drafts.tabs')} controls="drafts-tab-body" mark={standing} onpick={(id) => ed.showDraftsTab(id)} />

    <div class="dw-body" id="drafts-tab-body" role="tabpanel">
      {#if ed.savedAvailable === false && ed.draftsTab !== 'live'}
        <EmptyState text={ta('tip.save.unavailable')} />
      {:else if ed.draftsTab === 'browser'}
        {#if here.length}
          <div class="dw-label"><span class="dw-band tone-browser"><i aria-hidden="true"></i>{ta('saved.band.browser')}</span>
            <Link onclick={() => ed.tickAll(here.map((r) => r.part))}>{ta(allTicked ? 'drafts.untickAll' : 'drafts.tickAll')}</Link></div>
          <div class="dw-rows" role="list">
            {#each here as part (part.part)}
              {@const on = ticked(part)}
              {@const doc = hereDocs[part.part]}
              <div class="dw-item" class:later={!on} role="listitem">
                <div class="dw-row">
                  <TickBox checked={on} aria-label={nameOf(part)} data-tip={ta('tip.drafts.tick')} onchange={() => ed.toggleLater(part.part)} />
                  <button type="button" class="dw-go" data-tip={ta('tip.unpublished.go', { name: nameOf(part) })} onclick={() => toCanvas(() => ed.goToUnpublished(part))}>
                    <span class="saved-pic dw-pic" class:drawn={Boolean(doc)} style={doc ? thumbStyle : undefined} aria-hidden="true">{@html doc ? pageThumb(doc, { w: 34, h: 42, max: 4 }) : (PART_KINDS[part.kind]?.icon ?? '')}</span>
                    <span class="dw-words"><b>{nameOf(part)}</b><small>{lineOf(part)}</small></span>
                  </button>
                </div>
                {#if part.elsewhere}
                  <div class="dw-elsewhere">
                    <span>{ta('saved.elsewhere', { when: ed.whenSaved(part.elsewhere.savedAt), who: part.elsewhere.saver ?? '' })}</span>
                    <Button data-tip={ta('tip.saved.use')} onclick={() => ed.useSaved(part.part)}>{ta('saved.use')}</Button>
                  </div>
                {/if}
              </div>
            {/each}
          </div>
        {:else}
          <EmptyState text={ta('tip.save.nothing')} />
        {/if}
      {:else if ed.draftsTab === 'saved'}
        {#if ed.savedList.length}
          <SavedRows rows={ed.savedList} docOf={ed.savedDoc} whenOf={ed.whenSaved} themeStyle={thumbStyle}
            onopen={openRow} onremove={(row) => ed.removeSaved(row.part)}
            onlook={(row, opts) => toCanvas(() => ed.lookAt(row.part, opts))} ontab={(row) => ed.openSavedInTab(row.part)} onkeep={(row) => ed.keepBoth(row.part)}
            changesOf={ed.changesOf} {lineText} online={lookAtLine} />
        {:else}
          <EmptyState text={ta('drafts.savedEmpty')} />
        {/if}
      {:else}
        {#if ed.historyList === null}
          <EmptyState text={ta('hint.history.loading')} />
        {:else if ed.historyList.length}
          <div class="dw-rows" role="list">
            {#each ed.historyList.slice(0, 5) as c (c.sha)}
              <div class="dw-live" role="listitem"><span>{c.message}</span><small>{[c.author, c.date ? ago(new Date(c.date).getTime()) : ''].filter(Boolean).join(' · ')}</small></div>
            {/each}
          </div>
        {:else}
          <EmptyState text={ed.historyError || ta('drafts.liveEmpty')} />
        {/if}
      {/if}
    </div>

    {#if ed.draftsTab === 'browser' && here.length && ed.savedAvailable !== false}
      <div class="dw-foot">
        {#if noteOpen}
          <form class="dw-note" transition:rowMotion onsubmit={(e) => { e.preventDefault(); void saveWithNote(); }}>
            <TextField bind:el={noteEl} value={note} oninput={(e) => (note = e.currentTarget.value)} maxlength="200" placeholder={ta('drafts.notePlaceholder')} data-tip={ta('tip.drafts.note')} aria-label={ta('drafts.notePlaceholder')} onkeydown={noteKeys} />
            <div class="dw-acts">
              <Button onclick={() => void closeNote()}>{ta('confirm.cancel')}</Button>
              <Button kind="accent" type="submit" disabled={!ed.draftsTicked.length || ed.savedBusy || !ed.savedAvailable}>{saveLabel}</Button>
            </div>
          </form>
        {:else}
          <div class="dw-acts">
            <Button icon={ICONS.save} class="dw-save" data-tip={ta('tip.save')} disabled={!ed.draftsTicked.length || ed.savedBusy || !ed.savedAvailable} onclick={openNote}>{ta('drafts.saveTicked')}</Button>
            <Button icon={ICONS.upload} disabled={!ed.publishGoing.size || !ed.auth?.allowed} data-tip={ed.auth?.allowed ? undefined : ta('tip.history.needsAccess')} onclick={() => ed.publishTicked()}>{ta('drafts.publishTicked')}</Button>
          </div>
        {/if}
      </div>
    {:else if ed.draftsTab === 'live'}
      <div class="dw-foot">
        <Button icon={ICONS.panel_history} onclick={openHistory}>{ta('drafts.openHistory')}</Button>
      </div>
    {/if}
  </Window>
{:else if ed.draftsPill}
  <!-- Folded: the counts and the dot in the canvas's corner; a press opens the window where it stood -->
  <span class="drafts-pill" transition:menuMotion>
    <Button round iconAfter={ICONS.chevronUp} data-tip={ta('drafts.pillOpen')} aria-label={[ta('drafts.pillOpen'), ed.draftsWaiting ? ta(ed.draftsWaiting === 1 ? 'save.waiting.one' : 'save.waiting', { n: ed.draftsWaiting }) : '', ed.draftsFresh ? ta(ed.draftsFresh === 1 ? 'saved.news.one' : 'saved.news', { n: ed.draftsFresh }) : ''].filter(Boolean).join(', ')} onclick={() => ed.openDrafts()}>
      <span class="dp-count tone-browser" aria-hidden="true"><i></i>{ed.draftsWaiting}</span>
      <span class="dp-count tone-saved" aria-hidden="true"><i></i>{ed.draftsSaved}</span>
      {#if ed.draftsFresh}<span class="update-dot legal-dot update-dot-inline" aria-hidden="true"></span>{/if}
    </Button>
  </span>
{/if}

<style>
  /* The colours of where a change stands: this browser's amber and the saved accent */
  .tone-browser { --tone: var(--urd-color-mark); }
  .tone-saved { --tone: var(--urd-color-accent); }

  /* While Drafts is being finished: a striped tag after its name */
  .wip-tag {
    display: inline-flex;
    align-items: center;
    padding: 0.12rem 0.5rem;
    border-radius: 999px;
    background: repeating-linear-gradient(-45deg, var(--urd-color-mark) 0 6px, color-mix(in srgb, var(--urd-color-mark) 82%, var(--urd-color-text)) 6px 12px);
    color: var(--urd-color-on-mark);
    font-size: var(--urd-text-small);
    font-weight: 700;
    letter-spacing: var(--urd-small-track);
    line-height: 1.3;
    cursor: help;
    word-spacing: var(--urd-small-word);
  }

  .dw-more-wrap {
    display: inline-flex;
  }

  /* The «⋯» menu, under the head at its right */
  .dw-more {
    position: absolute;
    top: 2.6rem;
    right: 0.5rem;
    z-index: 2;
    display: grid;
    gap: 2px;
    width: min(18rem, calc(100% - 1rem));
    padding: 6px;
    border: 1px solid var(--urd-wash-3);
    border-radius: 9px;
    background: var(--urd-color-surface);
    box-shadow: var(--urd-shadow-menu);
  }

  .dw-switch {
    display: flex;
    align-items: center;
    min-height: 2rem;
    padding: 0 0.5rem;
    font-size: 0.82rem;
  }

  /* The switch at the row's right edge, as the panels draw one */
  .dw-switch :global(.row-switch) {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: 0.5rem;
  }

  /* This browser's name: its word and a field that fills the rest of the row */
  .dw-name-row {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    min-width: 0;
    padding: 0.15rem 0.5rem;
    font-size: 0.82rem;
  }

  .dw-name-sign {
    display: inline-flex;
    flex: none;
    opacity: 0.7;
  }

  .dw-name-word {
    flex: none;
    white-space: nowrap;
  }

  .dw-name-row > :global(.dw-name-field) {
    flex: 1 1 0;
    width: 0;
  }

  /* The tabs keep their height and the room of the window's rows */
  :global(.drafts-window .dw-tabs) {
    flex: none;
    margin: 0 0.6rem 0.5rem;
  }

  /* Where the window fills the screen its head has a line under it, and the tabs stand clear of it */
  :global(.drafts-window.full .dw-tabs) {
    margin-top: 0.5rem;
  }

  .dw-band i,
  .dp-count i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--tone);
  }

  .dw-n {
    margin-inline-start: 6px;
    font-variant-numeric: tabular-nums;
    color: var(--urd-color-quiet);
  }

  .dw-body {
    display: grid;
    gap: 0.35rem;
    min-height: 6rem;
    padding: 0.5rem;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  /* Where the window fills the screen its foot stands at the bottom */
  :global(.float-window.full) > .dw-body {
    flex: 1;
    align-content: start;
  }

  .dw-label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 0.3rem;
  }

  .dw-band {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    color: var(--urd-color-quiet);
    font-weight: 600;
    word-spacing: var(--urd-small-word);
  }

  .dw-rows {
    display: grid;
    gap: 2px;
  }

  .dw-row {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    padding-left: 0.3rem;
    border-radius: 8px;
  }

  /* One fill at a time: the row's own, or the button's while the pointer is on it */
  .dw-row:hover:not(:has(> .dw-go:hover)) {
    background: var(--urd-wash-1);
    --urd-color-quiet: var(--urd-color-quiet-field);
  }

  .dw-go:not(:where(.dd *, .cp *, .gp *, .mp *, .step-field *, .kit, .kit *)) {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: flex-start;
    gap: 0.55rem;
    min-width: 0;
    min-height: 2.8rem;
    padding: 0.3rem 0.4rem 0.3rem 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .later .dw-go {
    color: var(--urd-color-quiet);
  }

  .later .dw-pic.drawn {
    opacity: 0.6;
  }

  .dw-pic {
    display: inline-grid;
    place-items: center;
    flex: none;
    width: 34px;
    height: 42px;
    border-radius: 5px;
    background: var(--urd-wash-1);
    border: 1px solid var(--urd-wash-3);
    overflow: hidden;
  }

  .dw-pic.drawn {
    background: var(--urd-color-bg);
  }

  .dw-pic :global(svg) {
    display: block;
    max-width: 100%;
    max-height: 100%;
  }

  .dw-words {
    display: grid;
    min-width: 0;
  }

  .dw-words b {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.85rem;
  }

  .dw-words small,
  .dw-live small {
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  /* A part saved on another device since: the line under its row, with the way to take the saved one */
  .dw-elsewhere {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    padding: 0 0.4rem 0.35rem 2rem;
    color: var(--urd-color-mark);
    font-size: 0.76rem;
  }

  .dw-elsewhere span {
    flex: 1 1 10rem;
    min-width: 0;
  }

  .dw-live {
    display: grid;
    padding: 0.35rem 0.45rem;
    font-size: 0.82rem;
  }

  .dw-foot {
    padding: 0.5rem;
    border-top: 1px solid var(--urd-wash-3);
  }

  .dw-acts {
    display: flex;
    justify-content: flex-end;
    gap: 0.4rem;
  }

  /* The note in place of «Save ticked…»: the owner's words for this save, then the save */
  .dw-note {
    display: grid;
    gap: 0.4rem;
    padding: 0.5rem;
    border: 1px solid var(--urd-color-accent);
    border-radius: 9px;
  }

  /* Folded: a pill in the canvas's corner */
  .drafts-pill {
    position: fixed;
    right: 16px;
    bottom: 16px;
    z-index: 310;
    display: inline-flex;
    border: 1px solid var(--urd-wash-3);
    border-radius: 999px;
    box-shadow: var(--urd-shadow-menu);
  }

  .dp-count {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    font-variant-numeric: tabular-nums;
  }
</style>
