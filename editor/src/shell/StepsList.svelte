<script>
  /* The latest changes, newest first, each row a jump to it, the last publish a line and the saved points rows among them, and what stands over and under them. */
  import { getContext, onDestroy, tick } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { pressThenHome } from '../lib/focus-home.js';
  import { focusOpened, walkChanges } from '../lib/menu-walk.js';
  import { whenDone } from '../lib/time-ago.js';
  import { stepWords } from '../lib/step-words.js';
  import { rowsOnPage, stepRows } from '../lib/history-model.js';
  import { rowsWithPoints, POINT_LIMIT } from '../lib/saved-points.js';
  import Button from '../lib/kit/Button.svelte';
  import MenuDivider from '../lib/kit/MenuDivider.svelte';
  import MenuRow from '../lib/kit/MenuRow.svelte';
  import ScrollArea from '../lib/kit/ScrollArea.svelte';
  import SwitchRow from '../lib/kit/SwitchRow.svelte';
  import PointName from './PointName.svelte';
  import PointRow from './PointRow.svelte';

  const ed = getContext('urd-editor');
  const steps = $derived(ed.steps);
  const changes = $derived(stepRows(steps));
  const all = $derived(rowsWithPoints(changes, ed.savedPoints, [...[...steps.undo].reverse(), ...steps.redo].map((step) => step.made)));
  const rows = $derived(ed.pageChangesOnly ? rowsOnPage(all, ed.pageId) : all);
  /** The changes elsewhere, counted: «2 hidden changes». */
  const hiddenWords = ({ hidden, undone }) => ta(`history.hidden${undone ? 'Undone' : ''}${hidden === 1 ? '.one' : ''}`, { n: String(hidden) });
  // Another tab may have kept or deleted some.
  void ed.loadPoints();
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
    void [steps, ed.pageChangesOnly, ed.pageId];
    keepInSight();
  });
  /** The focus goes to that row where the one it stood on leaves the list. */
  let focused = false;
  $effect.pre(() => {
    void rows;
    focused = Boolean(list?.contains(document.activeElement));
  });
  $effect(() => {
    void rows;
    if (focused && document.activeElement === document.body) nowRow()?.focus();
  });
  const keepInSight = () => nowRow()?.scrollIntoView({ block: 'nearest' });

  /** The one row Tab stops at: the one the focus was last on, else the one the site stands on, which it is again once the rows change. */
  let last = $derived(rows.find((row) => row.now)?.id);
  const stop = $derived((rows.find((row) => row.id === last) ?? rows.find((row) => row.now) ?? rows[0])?.id);
  /** What a row needs to be walked to: its tooltip is the pointer's, and is read aloud where the keys come to it. */
  const walked = (row, tip) => ({ 'data-step': '', tabindex: row.id === stop ? 0 : -1, onfocus: () => (last = row.id), 'data-tip': tip, 'data-tip-rest': '', 'aria-description': tip });

  /** The focus into the list as a press opens it: on the change the site stands on, or on the first button under an empty list. */
  export const enter = () => focusOpened(list?.querySelector('[data-step][tabindex="0"]') ?? foot?.querySelector('button:enabled'));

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

  /** The name a new point is offered, while its field stands in the place of its button. */
  let naming = $state(null);
  let foot = $state(null);
  const keepButton = () => foot?.querySelector('[data-keep]:enabled');
  /** `away` leaves the focus where a press elsewhere put it. */
  async function keepPoint(name, away = false) {
    const id = await ed.keepPoint(name);
    // The name was given in another tab meanwhile: the field stands and says so.
    if (!id && !ed.pointsFull && !away) return;
    naming = null;
    if (away) return;
    await tick();
    (id ? list?.querySelector(`[data-point="${id}"] button`) : keepButton())?.focus();
  }
  async function leaveName(away = false) {
    naming = null;
    if (away) return;
    await tick();
    keepButton()?.focus();
  }
  async function deletePoint({ id }) {
    await ed.deletePoint(id);
    await tick();
    (nowRow() ?? keepButton())?.focus();
  }
</script>

{#if !changes.length}<p class="steps-none">{ta(ed.dirty ? 'history.noneKept' : 'history.none')}</p>{/if}
{#if changes.length}<SwitchRow label={ta('history.thisPage')} checked={ed.pageChangesOnly} onchange={ed.setPageChangesOnly} />{/if}
{#if rows.length}
  <div class="steps-rows"><ScrollArea bind:el={list}><!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="steps-list" onkeydown={walkChanges}>
    {#each rows as row (row.id)}
      {@const said = row.step && stepWords(row.step, ed.siteDraft?.pages)}
      {#if row.published}<MenuDivider>{ta('save.publishedAt', { time: whenDone(row.published, adminLang()) })}</MenuDivider>{/if}
      {#if row.point}
        <div data-point={row.id}><PointRow point={row.point} end={when(row.point.at)} walked={walked(row, ta('tip.pointBack'))} ondelete={deletePoint} /></div>
      {:else if row.hidden}
        <div class="steps-hidden" class:now={row.now} aria-current={row.now ? 'step' : undefined} {...walked(row)}>{hiddenWords(row)}</div>
      {:else}
        <MenuRow icon={said ? said.icon : ICONS.restore} end={row.undone ? ta('history.undone') : row.step ? when(row.step.at) : ''} current={row.now ? 'step' : undefined} undone={row.undone}
          {...walked(row, row.now ? undefined : ta(row.step ? TIPS[row.way] : 'tip.stepStart'))} onclick={() => press(row)}
          onpointerenter={(e) => light(e, row.step)} onpointerleave={(e) => light(e, null)}>
          <span class="step-words">{said ? said.text : ta('history.before')}{#if said?.page && !ed.pageChangesOnly}<span class="step-page">{` · ${said.page}`}</span>{/if}</span>
        </MenuRow>
      {/if}
    {/each}
  </div></ScrollArea></div>
{/if}
<MenuDivider />
<div class="steps-foot" bind:this={foot}>
  {#if redoCount || discardOnTop}
    <Button icon={ICONS.redo} data-tip={ta('tip.redoAll')} onclick={redoAll}>{ta('ui.redoAll')}</Button>
  {/if}
  {#if naming !== null}
    <PointName value={naming} where={ta('points.where')} onkeep={keepPoint} onclose={leaveName} />
  {:else}
    <Button data-keep icon={ICONS.bookmark} disabled={ed.pointsFull} aria-describedby={ed.pointsFull ? 'points-full' : undefined} onclick={() => (naming = ed.pointName())}>{ta('points.keep')}</Button>
    {#if ed.pointsFull}<p class="steps-none" id="points-full">{ta('points.full', { n: String(POINT_LIMIT) })}</p>{/if}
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

  /* The changes elsewhere stand quietly in line with the words of the others, and on the chosen fill where the site stands on one of them */
  .steps-hidden {
    padding: 5px 8px 5px 32px;
    font-size: var(--urd-text-small);
    line-height: 1.3;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
    border-radius: var(--urd-radius-control);
  }

  .steps-hidden.now {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    font-weight: 700;
    background: var(--urd-color-chosen);
  }

  .steps-none {
    margin: 0;
    padding: 4px 8px;
    white-space: normal;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .steps-foot {
    display: grid;
    flex: none;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
  }
</style>
