<script>
  /* One card of a list: closed, a raised line; open, its settings (`children`) on a ground a step darker than the closed cards beside it. */
  // `card` says what the head shows: `name`, `tag` beside it, `detail` at the right, a sign, `warn`, and `needs` under the name. `onswitch` gives it a switch.
  import { ta } from '$engine/i18n.js';
  import { cardFold } from '../motion.svelte.js';
  import { ICONS } from '../icons.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import Button from './Button.svelte';
  import Switch from './Switch.svelte';
  let {
    card, open = false, ontoggle, onswitch = undefined, onremove = undefined, removeLabel = '', removeTip = undefined,
    /* What drags the card by its head (row-drag.svelte.js), the head's keys, and its tooltip. */
    handle = null, onkeydown = undefined, title = undefined,
    /* Small marks after the name, and what stands at the right of the removal. */
    marks = undefined, foot = undefined, children, class: own = '', ...rest
  } = $props();
  const GRIP = adminIcon('grip');

  /** Enter or Space on the head opens or closes the card. */
  function keys(e) {
    if (e.target !== e.currentTarget) return;
    onkeydown?.(e);
    if (e.defaultPrevented || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    ontoggle();
  }
</script>

<div class="card {own}" class:open class:needing={card.needs} role="listitem" {...rest}>
  <div class="top">
    <div class="kit head" class:moves={handle} role="button" tabindex="0" aria-expanded={open} aria-keyshortcuts={handle ? 'Alt+ArrowUp Alt+ArrowDown' : undefined} data-tip={title}
      {@attach handle} onclick={ontoggle} onkeydown={keys}>
      {#if handle}<span class="grip" aria-hidden="true">{@html GRIP}</span>{/if}
      {#if card.src}
        <img class="sign" src={card.src} alt="" draggable="false" />
      {:else if card.swatch}
        <span class="sign" style:background={card.swatch}></span>
      {:else if card.icon}
        <span class="sign icon" aria-hidden="true">{@html card.icon}</span>
      {/if}
      <span class="names"><span class="name">{card.name}</span>{#if card.tag}{' '}<span class="tag">{card.tag}</span>{/if}{#if card.needs}<span class="needs">{card.needs}</span>{/if}</span>
      <span class="detail">{open ? '' : card.detail ?? ''}</span>
      {@render marks?.()}
      {#if card.warn}<span class="warn" data-tip={card.warn} role="img" aria-label={card.warn}>{@html ICONS.warn}</span>{/if}
      {#if card.needs}<span class="dot" aria-hidden="true"></span>{/if}
      {#if onswitch}<span class="room"></span>{/if}
      <span class="turn" aria-hidden="true">{@html ICONS.chevronRight}</span>
    </div>
    {#if onswitch}<span class="flip"><Switch checked={card.on} disabled={card.off} aria-label={card.name} data-tip={card.switchTip} onchange={(e) => onswitch(e.currentTarget.checked)} /></span>{/if}
  </div>
  {#if open}
    <!-- The fold grows from nothing as the card opens and shrinks back as it closes (cardFold) -->
    <div transition:cardFold>
      <div class="rows">
        {@render children?.()}
        {#if onremove || foot}
          <div class="foot">
            {#if onremove}<Button kind="danger" icon={ICONS.bin} data-tip={removeTip} onclick={onremove}>{removeLabel || ta('ui.remove')}</Button>{/if}
            {@render foot?.()}
          </div>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .card {
    --urd-color-quiet: var(--urd-color-quiet-field);
    min-width: 0;
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    border-radius: min(var(--urd-radius-control), 12px);
    box-shadow: var(--urd-shadow-raised);
    transition: background-color var(--urd-motion-open) ease-out;
  }

  /* An open card's ground is a step darker than the closed ones, so the buttons and the fields in it show */
  .card.open {
    --urd-color-quiet: var(--urd-color-quiet-field);
    background: var(--urd-color-fill);
  }

  .card.needing {
    border-color: var(--urd-color-mark);
  }

  .top {
    position: relative;
  }

  .head {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: calc(var(--urd-row) - 2px);
    box-sizing: border-box;
    padding: calc(var(--urd-row-pad) - 1px) 8px calc(var(--urd-row-pad) - 1px) 12px;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    border-radius: inherit;
    cursor: pointer;
    user-select: none;
  }

  .head.moves {
    padding-inline-start: 6px;
  }

  .head:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  .card.open > .top > .head:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-fill-hover);
  }

  .grip {
    flex: none;
    display: grid;
    margin-inline-end: -2px;
    color: var(--urd-color-quiet);
    cursor: grab;
  }

  .sign {
    flex: none;
    width: 22px;
    height: 22px;
    object-fit: cover;
    border-radius: min(var(--urd-radius-control), 5px);
  }

  .sign.icon {
    display: grid;
    place-items: center;
  }

  /* The name keeps its words before the detail beside it does */
  .names {
    flex: 0 1 auto;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 8px;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .name {
    min-width: 0;
    font-weight: 600;
  }

  .tag,
  .needs {
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .tag {
    color: var(--urd-color-quiet);
  }

  .needs {
    flex-basis: 100%;
    color: var(--urd-color-mark);
  }

  .detail {
    flex: 1 1 0;
    min-width: 0;
    overflow: hidden;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    text-align: end;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--urd-color-quiet);
  }

  .warn {
    flex: none;
    display: grid;
    color: var(--urd-color-mark);
  }

  .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--urd-color-mark);
  }

  /* The switch lies over the head, in the room the head keeps for it before its arrow */
  .room {
    flex: none;
    width: 34px;
  }

  .flip {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 32px;
    display: grid;
    place-items: center;
  }

  .turn {
    flex: none;
    display: grid;
    color: var(--urd-color-quiet);
    transition: transform var(--urd-motion-state) ease;
  }

  .card.open > .top > .head .turn {
    transform: rotate(90deg);
  }

  .rows {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    padding: 2px 2px 12px;
  }

  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding: 4px 8px 0;
  }
</style>
