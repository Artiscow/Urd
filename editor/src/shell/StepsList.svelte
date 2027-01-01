<script>
  /* The latest changes, newest first, each row a jump to it, the last publish of everything a line among them; «Redo everything» and «Discard drafts» at the foot. */
  import { getContext, onDestroy, tick } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { pressThenHome } from '../lib/focus-home.js';
  import { whenDone } from '../lib/time-ago.js';
  import { stepWords } from '../lib/step-words.js';
  import { stepRows } from '../lib/history-model.js';
  import Button from '../lib/kit/Button.svelte';
  import MenuDivider from '../lib/kit/MenuDivider.svelte';
  import MenuRow from '../lib/kit/MenuRow.svelte';
  import ScrollArea from '../lib/kit/ScrollArea.svelte';

  const ed = getContext('urd-editor');
  const steps = $derived(ed.steps);
  const rows = $derived(stepRows(steps));
  const TIPS = { back: 'tip.stepBack', forward: 'tip.stepForward' };

  /** When a change was made: «just now» under a minute, then its clock, and its day before today. */
  const when = (at) => (Date.now() - at < 60_000 ? ta('history.now') : whenDone(at, adminLang()));

  /** The undone steps «Redo everything» brings back: the nearest ones up to a discard, which it never redoes, since that would take the drafts again. */
  const redoCount = $derived.by(() => {
    const at = steps.redo.findIndex((step) => step.key === 'discard');
    return at === -1 ? steps.redo.length : at;
  });
  /** Right after a discard, with nothing to redo before one: «Redo everything» undoes the discard. */
  const discardOnTop = $derived(!redoCount && steps.undo[0]?.key === 'discard');
  async function redoAll() {
    if (redoCount) await ed.goSteps('forward', redoCount);
    else if (discardOnTop) await ed.undo();
    // No row stands under the pointer that would put the light out, and the button may be gone.
    pressThenHome(() => ed.lightStep(null), nowRow);
  }

  /** The row the site stands on is kept in sight, as the list opens and after an undo or a redo. */
  let list = $state(null);
  const nowRow = () => list?.querySelector('[aria-current]');
  $effect(() => {
    void steps;
    keepInSight();
  });
  const keepInSight = () => nowRow()?.scrollIntoView({ block: 'nearest' });

  /** What a change was made to stands lit on the page while the mouse is on its row. */
  const light = (event, step) => { if (event.pointerType === 'mouse') ed.lightStep(step); };
  onDestroy(() => ed.lightStep(null));

  /** A press goes to its change, or shows the one the site stands on; its row is in sight again once the phone layout's sheet has dropped. */
  async function press(row) {
    if (row.now && row.step) ed.showStep(row.step);
    else if (!row.now) await ed.goSteps(row.way, row.count);
    await tick();
    await Promise.allSettled(list?.closest('.sheet')?.getAnimations().map((motion) => motion.finished) ?? []);
    keepInSight();
  }
</script>

{#if rows.length}
  <div class="steps-rows"><ScrollArea bind:el={list}><div class="steps-list">
    {#each rows as row (row.id)}
      {@const said = row.step && stepWords(row.step, ed.siteDraft?.pages)}
      {#if row.published}<MenuDivider>{ta('save.publishedAt', { time: whenDone(row.published, adminLang()) })}</MenuDivider>{/if}
      <MenuRow icon={said ? said.icon : ICONS.restore} end={row.undone ? ta('history.undone') : row.step ? when(row.step.at) : ''} current={row.now ? 'step' : undefined} undone={row.undone}
        data-tip={row.now ? undefined : ta(row.step ? TIPS[row.way] : 'tip.stepStart')} onclick={() => press(row)}
        onpointerenter={(e) => light(e, row.step)} onpointerleave={(e) => light(e, null)}>
        <span class="step-words">{said ? said.text : ta('history.before')}{#if said?.page}<span class="step-page">{` · ${said.page}`}</span>{/if}</span>
      </MenuRow>
    {/each}
  </div></ScrollArea></div>
{:else}
  <p class="steps-none">{ta(ed.dirty ? 'history.noneKept' : 'history.none')}</p>
{/if}
<MenuDivider />
<div class="steps-foot">
  {#if redoCount || discardOnTop}
    <Button icon={ICONS.redo} data-tip={ta('tip.redoAll')} onclick={redoAll}>{ta('ui.redoAll')}</Button>
  {/if}
  <Button kind="danger" icon={ICONS.restore} disabled={!ed.dirty} onclick={() => ed.askDiscard()}>{ta('ui.discard')}</Button>
</div>

<style>
  /* About eleven rows, or 60 % of a low window; then they scroll, and what stands over and under them stands still */
  .steps-rows {
    display: flex;
    flex: 0 1 auto;
    flex-direction: column;
    min-height: 4rem;
    max-height: min(24rem, calc(60vh / var(--urd-zoom-here)));
  }

  .steps-list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
  }

  /* A row brought into sight stops clear of the fade at the foot, and with the line of the last publish in sight over it */
  .steps-list > :global(*) {
    scroll-margin-block-end: 48px;
    scroll-margin-block-start: 40px;
  }

  /* In the phone layout's sheet and the tablet layout's pop-up they have the room there is */
  :global(.sheet-steps) > .steps-rows {
    max-height: none;
  }

  /* A long name takes a second line */
  .step-words {
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .step-page {
    font-weight: 400;
    color: var(--urd-color-quiet);
  }

  .steps-none {
    margin: 0;
    padding: 4px 8px;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .steps-foot {
    display: grid;
    flex: none;
    gap: 6px;
  }
</style>
