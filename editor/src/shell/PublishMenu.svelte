<script>
  /* The Publish menu: «Publish now», what waits, Drafts, the latest publishes and «Every publish»; under the bar's button, or in the phone layout's sheet. */
  import { getContext } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import UnpublishedRows from '../lib/UnpublishedRows.svelte';
  import { dayAndTime } from '../lib/time-ago.js';
  import DraftsMarks from './DraftsMarks.svelte';
  const ed = getContext('urd-editor');
  /** `onclose` closes the menu before what a row of it opens. */
  let { onclose } = $props();

  /** The latest publishes, when and by whom, read from the history the menu loads as it opens. */
  const publishes = $derived((ed.historyList ?? []).filter((p) => p?.date).slice(0, 2)
    .map((p) => ({ sha: p.sha, when: dayAndTime(new Date(p.date).getTime(), adminLang()), who: p.author })));
  $effect(() => {
    if (ed.historyList === null) ed.loadHistory();
  });

  /** Under «Publish now», where parts are kept for later: how many. */
  const keptWords = $derived(ta(ed.publishKept.length === 1 ? 'publish.kept.one' : 'publish.kept', { n: ed.publishKept.length }));

  /** «Publish now»: the menu closes and the ticked parts are published. */
  function publishNow() {
    onclose();
    ed.publishTicked();
  }

  /** A row of the list: the menu closes and the owner is taken to the change. */
  function goTo(part) {
    onclose();
    ed.goToUnpublished(part);
  }
</script>

<button type="button" class="ghost publish-act publish-main" disabled={!ed.publishGoing.size || !ed.auth?.allowed}
  data-tip={ed.auth?.allowed ? undefined : ta('tip.history.needsAccess')} onclick={publishNow}>{@html ICONS.upload}<span>{ta('publish.now')}</span>{#if ed.publishKept.length}<small class="publish-kept">{keptWords}</small>{/if}</button>
{#if ed.savedRows.length}
  <!-- With the bands each band counts its own rows; without them the head counts what waits -->
  <span class="mini-label publish-head">{ta('publish.waitingHead')}{#if !ed.savedAvailable}{` · ${ed.savedRows.length}`}{/if}</span>
  <!-- What waits scrolls in its own box, so the rows above and under it stay in sight -->
  <div class="publish-rows"><UnpublishedRows parts={ed.savedRows} steps={ed.steps.undo} publishedAt={ed.publishedAtOf} onpick={goTo}
    bands={ed.savedAvailable} onuse={(part) => { onclose(); ed.useSaved(part.part); }} whenSaved={ed.whenSaved}
    later={ed.draftsLater} forced={ed.publishForced} ontick={ed.toggleLater} /></div>
{/if}
<button type="button" class="ghost publish-act" data-drafts-tab onclick={() => { onclose(); ed.openDrafts({ from: document.querySelector('.save-state, [data-opens-sheet="more"]') }); }}>{@html ICONS.panel_drafts}<span>{ta('panel.drafts')}</span><DraftsMarks /></button>
{#if publishes.length}
  <hr class="gridmenu-divider" />
  <span class="mini-label publish-head">{ta('publish.publishedHead')}</span>
  {#each publishes as p (p.sha ?? p.when)}
    <button type="button" class="ghost publish-act publish-was" onclick={() => { onclose(); ed.openPanel('history'); }}>
      <span>{p.when}</span>{#if p.who}<small>{ta('publish.by', { who: p.who })}</small>{/if}</button>
  {/each}
{/if}
<hr class="gridmenu-divider" />
<button type="button" class="ghost publish-act" onclick={() => { onclose(); ed.openPanel('history'); }}>{@html ICONS.panel_history}<span>{ta('publish.every')}</span></button>
<a class="ghost publish-act" href={ed.pageEntry()?.path ?? '/'} target="_blank" rel="noopener" onclick={onclose}>{@html ICONS.external}<span>{ta('publish.viewLive')}</span></a>
