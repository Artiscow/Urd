<script>
  /* The head of a column at the window's edge: its name, a quiet line and a `note` under it, its `help` and `tools`, and «Fold», or «Keep open» (`onkeep`). */
  // `back` is the way back over the name, as { name, go, tip? }, and `picker` a choice in the name's place, the name kept for a screen reader.
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import Button from './Button.svelte';
  import HelpMark from './HelpMark.svelte';
  import IconButton from './IconButton.svelte';
  import Link from './Link.svelte';
  let { name, detail = '', note = '', side = 'left', help = undefined, back = undefined, picker = undefined, tools = undefined, onkeep = undefined, onfold = undefined,
    /* Closes it: a cross on what stands beside the page in the phone layout, or the word on what lies over it in the tablet's (`inWords`). */
    onclose = undefined, inWords = false,
    /* As high as the top bar beside it, with a line under it. */
    bar = false,
    /* The name for a screen reader alone, where the content shows whose it is. */
    unseen = false,
  } = $props();
</script>

<header class="kit column-head" class:bar>
  {#if back}<Link plain class="column-back" data-tip={back.tip} onclick={back.go}>{@html adminIcon('chevronLeft')}{back.name}</Link>{/if}
  <div class="line">
    <div class="names">
      <h2 class:unseen={picker || unseen}>{name}{#if help}<HelpMark {...help} />{/if}</h2>
      {@render picker?.()}
      {#if detail}<p>{detail}</p>{/if}
      {#if note}<p>{note}</p>{/if}
    </div>
    {@render tools?.()}
    {#if onkeep}<Button kind="outlined" class="column-fold" onclick={onkeep}>{ta('shell.keepOpen')}</Button>{/if}
    {#if onfold}<Button kind="outlined" class="column-fold" iconAfter={side === 'left' ? ICONS.awayLeft : ICONS.awayRight} onclick={onfold}>{ta('ui.fold')}</Button>{/if}
    {#if onclose && inWords}<Button kind="outlined" class="column-fold" onclick={onclose}>{ta('ui.close')}</Button>
    {:else if onclose}<IconButton quiet icon={ICONS.cross} label={ta('ui.close')} onclick={onclose} />{/if}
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

  /* On a touch screen its height reaches over the tip of the sheet it stands in */
  :global([data-admin-touch='on']) .column-head > :global(.column-back) {
    position: relative;
    min-height: 44px;
    margin-block: -8px 0;
  }

  .column-head.bar {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-start;
    min-height: 56px;
    box-sizing: border-box;
    padding: 0 8px 0 16px;
    border-bottom: 1px solid var(--urd-wash-2);
  }

  .bar > .line {
    width: 100%;
  }

  .bar:has(> :global(.column-back)) {
    padding-bottom: 10px;
  }

  .bar > :global(.column-back.column-back) {
    margin-block: 0 -8px;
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

  .unseen {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* A choice in the name's place is written as the name */
  .names > :global(.dd .dd-btn) {
    margin-left: -8px;
    padding: 2px 8px;
    font-size: var(--urd-text-title);
    font-weight: 600;
    letter-spacing: 0;
    word-spacing: 0;
    color: var(--urd-color-text);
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
