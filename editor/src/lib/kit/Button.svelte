<script>
  /* A button with words, by its `kind`: raised where it is plain, on the accent or the removal's red, flat where outlined or quiet, sunk as the `field` it opens. */
  // An icon stands before the words or after them, `start` puts them at the left, and `armed` is a removal that waits for its second press.
  let { kind = 'plain', icon = '', iconAfter = '', count = 0, mark = undefined, lead = undefined, start = false, small = false, round = false, armed = false, pressed = undefined, expanded = undefined, href = undefined, files = undefined, class: own = '', el = $bindable(null), children, ...rest } = $props();
</script>

<!-- `lead` draws a mark before the words and `mark` one after them, and `count` is a number there -->
{#snippet inner()}{@render lead?.()}{@html icon}{#if children}<span class="words">{@render children()}</span>{/if}{@render mark?.()}{#if count}<span class="count" aria-hidden="true"><span>{count}</span></span>{/if}{@html iconAfter}{/snippet}

<!-- With `files`, as { accept, multiple, onchange }, it picks a file, the empty title keeping the browser's tooltip away, and with an `href` it is a link -->
{#if files}
  <label bind:this={el} class="kit btn btn-{kind} {own}" class:start class:small class:round class:led={lead} {...rest}>{@render inner()}<input type="file" title="" {...files} /></label>
{:else if href}
  <a {href} bind:this={el} class="kit btn btn-{kind} {own}" class:start class:small class:round class:led={lead} {...rest}>{@render inner()}</a>
{:else}
  <button type="button" bind:this={el} class="kit btn btn-{kind} {own}" class:start class:small class:round class:led={lead} class:armed aria-pressed={pressed} aria-expanded={expanded} {...rest}>{@render inner()}</button>
{/if}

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
    text-decoration: none;
    cursor: pointer;
  }

  .words {
    min-width: 0;
  }

  /* As high as a part of a choice, for a row of short values */
  .btn.small {
    min-height: var(--urd-part);
    padding: 2px 9px;
  }

  .btn.round {
    padding-inline: 10px;
    border-radius: 999px;
  }

  .btn.round.led {
    padding: 2px 8px 2px 3px;
  }

  /* The number stands on a disc in the words' colour */
  .count {
    display: inline-grid;
    place-items: center;
    flex: none;
    min-width: 20px;
    height: 20px;
    box-sizing: border-box;
    padding: 0 5px;
    font-size: var(--urd-text-small);
    line-height: 1;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-raised);
    background: var(--urd-color-text);
    border-radius: 999px;
  }

  .count > span {
    text-box: trim-both cap alphabetic;
  }

  .btn-accent .count {
    color: var(--urd-color-accent);
    background: var(--urd-color-accent-text);
  }

  /* The field that takes the file lies unseen over the whole button, so a file can be dropped on it too */
  label.btn {
    position: relative;
  }

  label.btn > input {
    position: absolute;
    inset: 0;
    width: 100%;
    opacity: 0;
    cursor: pointer;
  }

  label.btn > input::file-selector-button {
    cursor: pointer;
  }

  label.btn:has(> input:focus-visible) {
    outline: 2px solid var(--urd-line, var(--urd-color-focus));
    outline-offset: var(--urd-line-in, -2px);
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

  .btn-field {
    --urd-color-quiet: var(--urd-color-quiet-field);
    justify-content: flex-start;
    font-weight: 400;
    color: var(--urd-color-quiet);
    background: var(--urd-color-well);
    border-color: var(--urd-color-edge);
    box-shadow: var(--urd-shadow-sunk);
    cursor: text;
  }

  .btn.btn-field:hover {
    --urd-color-quiet: var(--urd-color-quiet-field);
    color: var(--urd-color-text);
    background: var(--urd-color-well);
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
