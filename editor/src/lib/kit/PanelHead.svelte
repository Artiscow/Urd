<script>
  /* The head of a column at the window's edge: its name with a quiet line under it, its `help` and `tools`, and «Fold» pointing to the `side` it stands at. */
  // `back` is the way back over the name, as { name, go }.
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import Button from './Button.svelte';
  import HelpMark from './HelpMark.svelte';
  import Link from './Link.svelte';
  let { name, detail = '', side = 'left', help = undefined, back = undefined, tools = undefined, onfold = undefined } = $props();
</script>

<header class="kit column-head">
  {#if back}<Link plain class="column-back" onclick={back.go}>{@html adminIcon('chevronLeft')}{back.name}</Link>{/if}
  <div class="line">
    <div class="names">
      <h2>{name}{#if help}<HelpMark {...help} />{/if}</h2>
      {#if detail}<p>{detail}</p>{/if}
    </div>
    {@render tools?.()}
    {#if onfold}<Button kind="outlined" class="column-fold" iconAfter={side === 'left' ? ICONS.awayLeft : ICONS.awayRight} onclick={onfold}>{ta('ui.fold')}</Button>{/if}
  </div>
</header>

<style>
  .column-head {
    flex: none;
    padding: 12px 12px 8px 16px;
    color: var(--urd-color-text);
  }

  .column-head > :global(.column-back) {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 0 0 4px -4px;
    color: var(--urd-color-quiet);
  }

  .line {
    display: flex;
    align-items: flex-start;
    gap: 8px;
  }

  .names {
    flex: 1;
    min-width: 0;
  }

  /* A name alone stands in the middle of the buttons' height */
  .names:not(:has(p)) {
    align-self: center;
  }

  h2 {
    margin: 0;
    font-size: var(--urd-text-title);
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  p {
    margin: 0;
    font-size: var(--urd-text-small);
    line-height: var(--urd-leading-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .line > :global(.column-fold) {
    flex: none;
  }
</style>
