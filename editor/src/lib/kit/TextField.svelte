<script>
  /* A sunk field to type words in, of several lines with `lines`; `missing` marks one to fill in, and `mono` is for addresses. The rest goes to the field. */
  // The words typed stand until another `value` is given; `oninput` and `onchange` give them out.
  let { value = '', lines = 1, invalid = false, missing = false, mono = false, type = 'text', class: own = '', el = $bindable(null), ...rest } = $props();
</script>

{#if lines > 1}
  <textarea bind:this={el} {value} rows={lines} style:--lines={lines} class="kit text-field several {own}" class:missing class:mono aria-invalid={invalid || undefined} {...rest}></textarea>
{:else}
  <input {type} bind:this={el} {value} class="kit text-field {own}" class:missing class:mono aria-invalid={invalid || undefined} {...rest} />
{/if}

<style>
  .text-field {
    --urd-color-quiet: var(--urd-color-quiet-field);
    width: 100%;
    min-width: 0;
    height: var(--urd-control);
    box-sizing: border-box;
    padding: 0 10px;
    font: inherit;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    color: var(--urd-color-text);
    background: var(--urd-color-well);
    border: 1px solid var(--urd-color-edge);
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-sunk);
  }

  .text-field.mono {
    font-family: var(--urd-font-mono);
  }

  .text-field.several {
    height: auto;
    min-height: calc(var(--lines) * 1.4em + 14px);
    padding-block: 6px;
    line-height: 1.4;
    /* It grows downwards with its words */
    field-sizing: content;
    border-radius: min(var(--urd-radius-control), 12px);
    resize: vertical;
  }

  .text-field.missing {
    border-color: var(--urd-color-mark);
  }

  .text-field[aria-invalid='true'] {
    border-color: var(--urd-color-error);
    background: color-mix(in srgb, var(--urd-color-error) 14%, var(--urd-color-well));
  }

  .text-field:disabled {
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    background: var(--urd-wash-1);
    border-color: var(--urd-wash-3);
    box-shadow: none;
    resize: none;
    cursor: default;
  }
</style>
