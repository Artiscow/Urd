<script>
  /* The name over a group of rows, flat, with «Reset group» at its right while something in it holds a value of its own, or the bin of a group that was added. */
  import { getContext, untrack } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import { pressThenHome } from '../focus-home.js';
  import { historyState } from '../../state/history.svelte.js';
  import HelpMark from './HelpMark.svelte';
  import IconButton from './IconButton.svelte';
  import Link from './Link.svelte';
  let {
    name, title = undefined,
    /* With `onfold` the name closes and opens the group, an arrow before it, and `value` says what a closed one is set to. */
    onfold = undefined, open = true, value = '',
    /* `locked` keeps the bin from acting, and its tooltip says why. */
    reset = null, onremove = undefined, removeLabel = ta('ui.remove'), locked = false,
    /* What stands at the name's right, before the way back. */
    aside = undefined,
    /* The name holds the way back of the setting it stands in (Setting.svelte). */
    wayBack = false,
    /* The «?» after the name, as HelpMark takes it. */
    help = undefined,
  } = $props();
  const setting = untrack(() => wayBack) ? getContext('setting-row')?.take() : undefined;
  $effect(() => () => setting?.leave());
  let nameEl = $state(null);
</script>

<header class="kit group-head" class:folds={onfold} class:with={aside} data-tip={title}>
  {#if onfold}
    <button type="button" class="fold" aria-expanded={open} onclick={onfold} bind:this={nameEl}>
      <span class="turn" aria-hidden="true">{@html ICONS.chevronRight}</span><span class="name">{name}</span>{#if !open && value}<span class="value">{value}</span>{/if}
    </button>
  {:else}
    <h3 class="name" bind:this={nameEl}>{name}{#if help}<HelpMark {...help} />{/if}</h3>
  {/if}
  {#if setting?.first() && setting.own()}<IconButton quiet class="row-back" icon={ICONS.undo} label={setting.tip()} onclick={() => pressThenHome(setting.back, () => nameEl)} />{/if}
  {#if aside}<span class="aside">{@render aside()}</span>{/if}
  {#if reset}<Link plain class="head-reset" onclick={() => pressThenHome(() => historyState.asOwnStep(reset), () => nameEl)}>{ta('menu.reset')}</Link>{/if}
  {#if onremove}<IconButton danger icon={ICONS.bin} label={removeLabel} aria-disabled={locked ? 'true' : undefined} onclick={() => { if (!locked) onremove(); }} />{/if}
</header>

<style>
  .group-head {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--urd-control);
    box-sizing: content-box;
    padding: 6px 8px 0;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    color: var(--urd-color-text);
  }

  .name {
    flex: 1 1 0;
    min-width: 0;
    margin: 0;
    font-size: inherit;
    font-weight: 600;
    line-height: inherit;
    text-align: start;
    overflow-wrap: break-word;
  }

  .group-head > :global(.row-back) {
    margin-inline: -6px;
    color: var(--urd-color-quiet);
  }

  .group-head > :global(.row-back:hover) {
    color: var(--urd-color-text);
  }

  /* A name keeps its words whole beside what stands at its right, which goes under it where there is no room */
  .with {
    flex-wrap: wrap;
    row-gap: 0;
  }

  .with > .name {
    flex: 1 1 auto;
    min-width: min-content;
  }

  .aside {
    margin-inline-start: auto;
  }

  .aside > :global(.text-link),
  .group-head > :global(.head-reset) {
    flex: none;
    min-height: var(--urd-part);
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .fold {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    min-height: var(--urd-control);
    margin-inline-start: -8px;
    padding: 4px 8px;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    border-radius: min(var(--urd-radius-control), 12px);
    cursor: pointer;
  }

  .fold:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-fill-hover);
  }

  .turn {
    flex: none;
    display: grid;
    color: var(--urd-color-quiet);
    transition: transform var(--urd-motion-state) ease;
  }

  .fold[aria-expanded='true'] .turn {
    transform: rotate(90deg);
  }

  .value {
    min-width: 0;
    overflow: hidden;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--urd-color-quiet);
  }
</style>
