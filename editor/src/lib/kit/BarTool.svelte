<script>
  /* A tool in a bar of tools: flat, drawn as its mark or its words, with a small arrow where it opens a menu, and on the chosen fill while it is on or open. */
  // `words` stand in the mark's place or after it, bold unless `light`, a quiet `name` before them.

  // `cut` lets them end in an ellipsis, down to a button `--bar-name-least` wide.
  import { ICONS } from '../icons.js';
  let { label, icon = '', words = '', name = '', arrow = false, light = false, cut = false, pressed = undefined, expanded = undefined, class: own = '', el = $bindable(null), children = undefined, ...rest } = $props();
  const said = $derived(words && words !== label ? `${label}: ${words}` : label);
</script>

<button type="button" bind:this={el} class="kit bar-tool {own}" class:worded={words} class:light class:cut class:arrowed={arrow} data-tip={words === label ? undefined : label} aria-label={said}
  aria-pressed={pressed} aria-expanded={expanded} {...rest}>{@html icon}{@render children?.()}{#if name}<span class="name">{name}</span>{/if}{#if words}<span class="words">{words}</span>{/if}{#if arrow}<span class="arrow" class:open={rest['aria-expanded'] ?? expanded}>{@html ICONS.chevronDown}</span>{/if}</button>

<style>
  .bar-tool {
    --urd-color-quiet: var(--urd-color-quiet-field);
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 28px;
    height: 30px;
    box-sizing: border-box;
    padding: 0;
    font: inherit;
    font-size: var(--urd-text-body);
    line-height: 1.2;
    white-space: nowrap;
    color: var(--urd-color-text);
    background: transparent;
    border: 0;
    border-radius: min(var(--urd-radius-control), 6px);
    cursor: pointer;
  }

  .bar-tool.arrowed {
    gap: 1px;
    padding: 0 2px 0 6px;
  }

  .bar-tool.worded {
    gap: 6px;
    padding: 0 8px;
    font-weight: 600;
  }

  .bar-tool.worded.arrowed {
    gap: 4px;
    padding-right: 5px;
  }

  .bar-tool.worded.arrowed:not(.cut) {
    padding: 0 4px 0 6px;
  }

  .bar-tool.worded.light {
    gap: 3px;
    font-weight: 500;
  }

  .name {
    font-weight: 400;
    color: var(--urd-color-quiet);
  }

  .bar-tool.cut {
    flex: 0 1 auto;
    min-width: var(--bar-name-least, 28px);
  }

  .bar-tool[hidden] {
    display: none;
  }

  .cut .words {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* The arrow's drawing fills the middle of its box, whose sides are drawn in so it stands close to what it belongs to */
  .arrow {
    display: grid;
    flex: none;
    margin: 0 -2px;
    transition: transform var(--urd-motion-state) ease;
  }

  .arrow.open {
    transform: rotate(180deg);
  }

  .bar-tool:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-wash-2);
  }

  .bar-tool:is([aria-pressed='true'], [aria-expanded='true']) {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-chosen);
  }

  .bar-tool:disabled {
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    background: transparent;
    cursor: default;
  }

  :global([data-admin-touch='on']) .bar-tool {
    --urd-icon: 20px;
    --urd-icon-line: 1.2;
    min-width: 44px;
    height: 44px;
  }

  :global([data-admin-touch='on']) .bar-tool.cut {
    min-width: max(44px, var(--bar-name-least, 44px));
  }

  @media (prefers-reduced-motion: reduce) {
    .arrow { transition: none; }
  }
</style>
