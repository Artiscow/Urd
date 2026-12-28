<script>
  /* What an empty list or panel shows: quiet words, and with an `action` a sunk box where the list will stand, the button that adds the first at its right. */
  // `children` are the starting points under the words, as raised rows with their names bold.
  import Button from './Button.svelte';
  let { text, title = undefined, action = undefined, icon = '', onaction = undefined, children = undefined } = $props();
  const boxed = $derived(Boolean(action && onaction));
</script>

<div class="kit empty" class:boxed class:starts={children} data-tip={title}>
  <span>{text}</span>
  {#if boxed}<Button {icon} onclick={onaction}>{action}</Button>{/if}
  {@render children?.()}
</div>

<style>
  .empty {
    display: grid;
    padding: 14px;
    font-size: var(--urd-text-body);
    line-height: 1.4;
    text-align: center;
    color: var(--urd-color-quiet);
  }

  .empty.boxed {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 12px 12px 12px 14px;
    text-align: start;
    background: var(--urd-color-well);
    border: 1px solid var(--urd-color-edge);
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-sunk);
  }

  .empty.boxed > span {
    flex: 1 1 8rem;
  }

  .empty.starts {
    gap: 6px;
    padding: 0;
    text-align: start;
  }

  .empty.starts > span {
    padding: 4px 0;
  }

  .empty.starts > :global(.row) {
    align-items: flex-start;
    padding-block: 9px;
  }

  .empty.starts > :global(.row .row-label) {
    font-weight: 600;
  }

  .empty.starts > :global(.coming) {
    margin-top: 2px;
  }
</style>
