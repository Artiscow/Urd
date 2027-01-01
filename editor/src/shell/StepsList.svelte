<script>
  /* The session's steps, newest first, each row a jump to it, with «Discard drafts» and «Redo everything» at the foot. */
  import { getContext } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { timeAgo } from '../lib/time-ago.js';
  import { stepWords } from '../lib/step-words.js';
  import Button from '../lib/kit/Button.svelte';

  const ed = getContext('urd-editor');
  const steps = $derived(ed.steps);
  /** The redo steps above «now», the farthest first. */
  const ahead = $derived([...steps.redo].reverse());

  /** How long ago a step was made, in the admin's language (lib/time-ago.js): «now» under a minute. */
  const ago = (at) => timeAgo(at, adminLang()) || ta('history.now');

  /** The undone steps «Redo everything» brings back: the nearest ones up to a discard, which it never redoes, since that would take the drafts again. */
  const redoCount = $derived.by(() => {
    const at = steps.redo.findIndex((step) => step.key === 'discard');
    return at === -1 ? steps.redo.length : at;
  });
  /** Right after a discard, with nothing to redo before one: «Redo everything» undoes the discard. */
  const discardOnTop = $derived(!redoCount && steps.undo[0]?.key === 'discard');
  function redoAll() {
    if (redoCount) ed.goSteps('forward', redoCount);
    else if (discardOnTop) ed.undo();
  }
</script>

<span class="steps-head"><b>{ta('history.title')}</b><small>{ta('history.kept')}</small></span>
<div class="steps-list">
  {#each ahead as step, i (`r${i}`)}
    {@const l = stepWords(step, ed.siteDraft?.pages)}
    <!-- An undone step: forward to it, as many redos as it stands from «now» -->
    <button type="button" class="ghost step-row step-ahead" data-tip={ta('tip.stepForward')} onclick={() => ed.goSteps('forward', ahead.length - i)}>
      <span class="step-ico">{@html l.icon}</span><span class="step-words">{l.text}{#if l.page}<span class="step-page">{` · ${l.page}`}</span>{/if}</span><small>{ta('history.undone')}</small>
    </button>
  {/each}
  {#each steps.undo as step, i (`u${i}`)}
    {@const l = stepWords(step, ed.siteDraft?.pages)}
    <button type="button" class="ghost step-row" class:step-now={i === 0} data-tip={i === 0 ? ta('tip.stepNow') : ta('tip.stepBack')} aria-current={i === 0 ? 'step' : undefined}
      onclick={() => { if (i) ed.goSteps('back', i); }}>
      <span class="step-ico">{@html l.icon}</span><span class="step-words">{l.text}{#if l.page}<span class="step-page">{` · ${l.page}`}</span>{/if}</span><small>{ago(step.at)}</small>
    </button>
  {/each}
</div>
<span class="steps-sep" aria-hidden="true"></span>
<!-- The two ends: every draft discarded, and every undone step (or the discard) brought back -->
<span class="steps-foot">
  <Button kind="danger" icon={ICONS.restore} disabled={!ed.dirty} onclick={() => ed.askDiscard()}>{ta('ui.discard')}</Button>
  {#if redoCount || discardOnTop}
    <Button icon={ICONS.redo} data-tip={ta('tip.redoAll')} onclick={redoAll}>{ta('ui.redoAll')}</Button>
  {/if}
</span>

<style>
  .steps-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.6rem;
    padding: 0.3rem 0.55rem 0.4rem;
  }

  .steps-head small {
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  /* One column the rows can never widen past the menu: the words give way, never the time */
  .steps-list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
    max-height: min(24rem, calc(60vh / var(--urd-zoom-here)));
    overflow-x: hidden;
    overflow-y: auto;
    scrollbar-width: thin;
  }

  /* In the phone layout's sheet the rows scroll with it */
  :global(.sheet-steps) > .steps-list {
    max-height: none;
    overflow: visible;
  }

  .step-row {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 0.5rem;
    padding: 0.4rem 0.55rem;
    text-align: left;
    background: transparent;
    border-color: transparent;
  }

  :global([data-admin-touch='on']) .step-row {
    min-height: 44px;
  }

  /* A row's hover is a faint surface, without the shell's button border */
  .step-row:hover:not(:disabled) {
    background: var(--urd-wash-2);
    --urd-color-quiet: var(--urd-color-quiet-field);
    border-color: transparent;
  }

  /* The time at the row's right edge */
  .step-row small {
    flex: none;
    margin-left: auto;
    padding-left: 0.6rem;
    font-size: var(--urd-text-small);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .step-ico {
    display: grid;
    flex: none;
    place-items: center;
    width: 1.1rem;
    opacity: 0.75;
  }

  /* A long name takes a second line */
  .step-words {
    flex: 1 1 0;
    min-width: 0;
    line-height: 1.3;
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .step-page {
    color: var(--urd-color-quiet);
  }

  /* The steps undone stand greyed above «now» */
  .step-ahead {
    color: var(--urd-color-quiet);
  }

  .step-ahead:hover {
    color: var(--urd-color-text);
  }

  /* «now»: the step the draft stands on, bold on a faint accent surface */
  .step-row.step-now,
  .step-row.step-now:hover:not(:disabled) {
    background: color-mix(in srgb, var(--urd-color-accent) 16%, transparent);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
  }

  .step-row.step-now .step-words {
    font-weight: 700;
  }

  /* The foot: «Discard drafts» takes the row, «Redo everything» stands at its right while there is something to bring back */
  .steps-foot {
    display: flex;
    gap: 6px;
  }

  .steps-foot > :global(:first-child) {
    flex: 1 1 auto;
  }

  .steps-sep {
    height: 1px;
    margin: 0.25rem 0.2rem;
    background: var(--urd-wash-3);
  }
</style>
