<script>
  /* The line between two groups of a menu's rows; given words, they stand in the middle of it. */
  let { children = undefined } = $props();
</script>

{#if children}
  <div class="kit menu-divider said">{@render children()}</div>
{:else}
  <hr class="kit menu-divider" />
{/if}

<style>
  .menu-divider {
    flex: none;
    width: calc(100% - 4px);
    height: 1px;
    margin: 4px 2px;
    border: 0;
    background: var(--urd-wash-3);
  }

  .said {
    display: flex;
    gap: 8px;
    align-items: center;
    box-sizing: border-box;
    width: 100%;
    height: auto;
    margin: 0;
    padding: 6px 9px;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
    background: none;
  }

  .said::before,
  .said::after {
    flex: 1 1 0;
    height: 1px;
    background: var(--urd-wash-3);
    content: '';
  }
</style>
