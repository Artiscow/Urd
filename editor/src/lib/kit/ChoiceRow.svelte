<script>
  /* A few named values under their name (ADR-0009): the parts share the row, and more than two long ones stand under each other. */
  // `tabs` draws a value that swaps the rows under it as small tabs, and `aside` stands right after the name, as a «?».
  import Row from './Row.svelte';
  import Segments from './Segments.svelte';
  import Tabs from './Tabs.svelte';
  /** @type {{ label: string, title?: string, value: string, options: Array<[string, string, string?]>, onchange: (value: string) => void, vertical?: boolean, tabs?: boolean, disabled?: boolean, idOf?: (value: string) => string, controls?: string, aside?: import('svelte').Snippet }} */
  let { label, title = undefined, value, options, onchange, vertical = false, tabs = false, disabled = false, idOf = undefined, controls = undefined, aside = undefined } = $props();
  const longest = $derived(Math.max(0, ...options.map(([, words]) => `${words}`.length)));
</script>

<Row over {label} {title} {aside} off={disabled}>
  {#if tabs}
    <Tabs small {label} {value} tabs={options} onpick={onchange} {idOf} {controls} />
  {:else}
    <Segments {label} {value} {options} {onchange} {disabled} wrap vertical={vertical || (options.length > 2 && longest > 18)} />
  {/if}
</Row>
