<script>
  /* A button with words, raised where it is plain, on the accent or on the removal's red, and flat where it is outlined or quiet (`kind`). */
  // An icon stands before the words or after them, `start` puts them at the left, and `armed` is a removal that waits for its second press.
  let { kind = 'plain', icon = '', iconAfter = '', start = false, armed = false, pressed = undefined, expanded = undefined, class: own = '', el = $bindable(null), children, ...rest } = $props();
</script>

<button type="button" bind:this={el} class="kit btn btn-{kind} {own}" class:start class:armed aria-pressed={pressed} aria-expanded={expanded} {...rest}>{@html icon}<span class="words">{@render children?.()}</span>{@html iconAfter}</button>

<style>
  .btn {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-width: 0;
    min-height: var(--urd-control);
    box-sizing: border-box;
    padding: 4px 11px;
    font: inherit;
    font-size: var(--urd-text-body);
    font-weight: 600;
    line-height: 1.3;
    text-align: center;
    color: var(--urd-color-text);
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-raised);
    cursor: pointer;
  }

  .words {
    min-width: 0;
  }

  .btn.start {
    justify-content: flex-start;
    text-align: start;
  }

  .btn:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  .btn:is(.btn-outlined, .btn-quiet) {
    background: transparent;
    box-shadow: none;
  }

  .btn-outlined {
    border-color: var(--urd-color-edge);
  }

  .btn:is(.btn-outlined, .btn-quiet):hover {
    background: var(--urd-wash-2);
  }

  .btn.btn:is([aria-pressed='true'], [aria-expanded='true']) {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-chosen);
  }

  .btn-accent {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    color: var(--urd-color-accent-text);
    background: var(--urd-color-accent);
  }

  .btn.btn-accent:is(:hover, [aria-expanded='true']) {
    background: var(--urd-color-accent-hover);
  }

  .btn-danger {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    color: var(--urd-color-on-danger);
    background: var(--urd-color-danger);
  }

  .btn-danger:hover {
    background: var(--urd-color-danger-hover);
  }

  .btn-danger.armed {
    color: var(--urd-color-on-danger-armed);
    background: var(--urd-color-danger-armed);
  }

  /* One that cannot be used lies flat on a faint ground, whatever its kind, its words and icons faint */
  .btn.btn:disabled,
  .btn.btn[aria-disabled='true'] {
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    background: var(--urd-wash-1);
    border-color: transparent;
    box-shadow: none;
    cursor: default;
  }
</style>
