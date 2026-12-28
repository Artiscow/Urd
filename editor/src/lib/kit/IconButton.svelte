<script>
  /* A raised button that is its icon alone, named by `label` to a screen reader and in its tooltip; `tip={false}` leaves the tooltip out. */
  // `quiet` lies flat, `small` is as high as a part of a choice, `armed` is a removal waiting for its second press, and `children` is a picture in the icon's place.
  let { icon = '', label, accent = false, quiet = false, small = false, tip = true, danger = false, armed = false, pressed = undefined, expanded = undefined, class: own = '', el = $bindable(null), children = undefined, ...rest } = $props();
</script>

<button type="button" bind:this={el} class="kit btn-icon {own}" class:accent class:quiet class:small class:danger class:armed data-tip={tip ? label : undefined} aria-label={label} aria-pressed={pressed} aria-expanded={expanded} {...rest}>{#if children}{@render children()}{:else}{@html icon}{/if}</button>

<style>
  .btn-icon {
    --urd-color-quiet: var(--urd-color-quiet-field);
    flex: none;
    display: inline-grid;
    place-content: center;
    width: var(--urd-control);
    height: var(--urd-control);
    box-sizing: border-box;
    padding: 0;
    color: var(--urd-color-text);
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-raised);
    cursor: pointer;
  }

  .btn-icon.small {
    width: var(--urd-part);
    height: var(--urd-part);
  }

  .btn-icon:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  .btn-icon.quiet {
    background: transparent;
    box-shadow: none;
  }

  .btn-icon.quiet:hover {
    background: var(--urd-wash-2);
  }

  .btn-icon.btn-icon:is([aria-pressed='true'], [aria-expanded='true']) {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-chosen);
  }

  .btn-icon.accent {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    color: var(--urd-color-accent-text);
    background: var(--urd-color-accent);
  }

  .btn-icon.btn-icon.accent:is(:hover, [aria-expanded='true']) {
    background: var(--urd-color-accent-hover);
  }

  .btn-icon.danger {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    color: var(--urd-color-on-danger);
    background: var(--urd-color-danger);
  }

  .btn-icon.danger:hover {
    background: var(--urd-color-danger-hover);
  }

  .btn-icon.danger.armed {
    color: var(--urd-color-on-danger-armed);
    background: var(--urd-color-danger-armed);
  }

  .btn-icon.btn-icon:disabled,
  .btn-icon.btn-icon[aria-disabled='true'] {
    --urd-line: var(--urd-color-focus);
    --urd-line-in: -2px;
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    background: var(--urd-wash-1);
    box-shadow: none;
    cursor: default;
  }

  .btn-icon.quiet:disabled,
  .btn-icon.quiet[aria-disabled='true'] {
    background: transparent;
  }

  @media (pointer: coarse) {
    .btn-icon {
      --urd-icon: 20px;
      --urd-icon-line: 1.2;
    }
  }
</style>
