<script>
  /* A few named values under their name (ADR-0009): the parts share the row, and more than two long ones stand under each other. */
  // `bare` keeps the name for a screen reader, and `tabs` draws a value that swaps the rows under it as small tabs.
  import Row from './Row.svelte';
  import Segments from './Segments.svelte';
  import Tabs from './Tabs.svelte';
  /** @type {{ label: string, title?: string, value: string, options: Array<[string, string, string?]>, onchange: (value: string) => void, vertical?: boolean, bare?: boolean, tabs?: boolean, disabled?: boolean, idOf?: (value: string) => string, controls?: string, mark?: import('svelte').Snippet<[string]> }} */
  let { label, title = undefined, value, options, onchange, vertical = false, bare = false, tabs = false, disabled = false, idOf = undefined, controls = undefined, mark = undefined } = $props();
  const longest = $derived(Math.max(0, ...options.map(([, words]) => `${words}`.length)));
</script>

{#snippet parts()}
  {#if tabs}
    <Tabs small {label} {value} tabs={options} onpick={onchange} {idOf} {controls} {mark} />
  {:else}
    <Segments {label} {value} {options} {onchange} {disabled} {mark} wrap vertical={vertical || (options.length > 2 && longest > 18)} />
  {/if}
{/snippet}

{#if bare}<div class="bare" data-tip={title}>{@render parts()}</div>{:else}<Row over {label} {title} off={disabled}>{@render parts()}</Row>{/if}

<style>
  .bare {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    padding: 2px 8px;
  }
</style>
