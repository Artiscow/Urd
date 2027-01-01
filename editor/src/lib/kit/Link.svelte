<script>
  /* Quiet underlined words: a link where it has an `href`, else a button that does what it says; `plain` underlines them under the pointer only. */
  // With an `icon` before them they stand on a line of their own, as high as a control.
  let { href = undefined, plain = false, icon = '', class: own = '', el = $bindable(null), children, ...rest } = $props();
</script>

{#if href}
  <a {href} bind:this={el} class="kit text-link {own}" class:plain class:lined={icon} {...rest}>{@html icon}{@render children?.()}</a>
{:else}
  <button type="button" bind:this={el} class="kit text-link {own}" class:plain class:lined={icon} {...rest}>{@html icon}{@render children?.()}</button>
{/if}

<style>
  .text-link {
    display: inline;
    margin-inline: -4px;
    padding: 2px 4px;
    font: inherit;
    text-align: start;
    color: var(--urd-color-quiet);
    background: none;
    border: 0;
    border-radius: var(--urd-radius-control);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }

  .text-link.lined {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--urd-control);
  }

  .text-link:hover {
    color: var(--urd-color-text);
  }

  .text-link.plain:not(:hover) {
    text-decoration-line: none;
  }

  .text-link:disabled,
  .text-link[aria-disabled='true'] {
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    text-decoration: none;
    cursor: default;
  }
</style>
