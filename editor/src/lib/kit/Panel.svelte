<script>
  /* The frame of a column at the window's edge: its head (PanelHead), its `tabs`, the rows that scroll under them, and a `foot` that stays. */
  import PanelHead from './PanelHead.svelte';
  import ScrollArea from './ScrollArea.svelte';
  let { name, side = 'left', tabs = undefined, foot = undefined, children, class: own = '', el = $bindable(null), detail = '', help = undefined, back = undefined, tools = undefined, onfold = undefined, ...rest } = $props();
</script>

<aside class="column {side} {own}" aria-label={name} bind:this={el} {...rest}>
  <PanelHead {name} {side} {detail} {help} {back} {tools} {onfold} />
  {#if tabs}<div class="column-tabs">{@render tabs()}</div>{/if}
  <ScrollArea class="column-rows"><div class="panel-body">{@render children()}</div></ScrollArea>
  {#if foot}<footer>{@render foot()}</footer>{/if}
</aside>

<style>
  .column {
    display: flex;
    flex-direction: column;
    width: 320px;
    min-height: 0;
    box-sizing: border-box;
    color: var(--urd-color-text);
    background: var(--urd-color-surface);
    border: 0 solid var(--urd-wash-2);
  }

  .column.left {
    border-right-width: 1px;
  }

  .column.right {
    border-left-width: 1px;
  }

  .column-tabs {
    flex: none;
    padding: 4px 12px 8px;
  }

  .column > :global(.column-rows) {
    flex: 1 1 auto;
    padding: 0 12px 12px;
  }

  footer {
    flex: none;
    padding: 2px 12px;
    border-top: 1px solid var(--urd-wash-2);
  }
</style>
