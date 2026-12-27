<script>
  /* One piece of the kit: its name, the file that draws it (`from`, under editor/src/), and its states side by side. */
  import { getContext, onMount } from 'svelte';
  let { name, from, children } = $props();
  const level = getContext('kit-level');
  const id = $derived(`${level}-${name.toLowerCase().replaceAll(' ', '-')}`);
  const contents = getContext('kit-contents');
  onMount(() => contents.list(level, { id, name }));
</script>

<section class="piece" {id} data-piece={name} aria-labelledby="{id}-name">
  <header>
    <h3 id="{id}-name">{name}</h3>
    <code>{from}</code>
  </header>
  <div class="piece-states">{@render children()}</div>
</section>

<style>
  .piece {
    padding: 20px 0 4px;
    scroll-margin-top: var(--kit-head);
  }

  header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 12px;
    margin-bottom: 10px;
  }

  h3 {
    margin: 0;
    font-size: var(--urd-text-title);
  }

  code {
    font: var(--urd-text-small) var(--urd-font-mono);
    color: var(--urd-color-quiet-field);
  }

  .piece-states {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
    gap: 16px;
    align-items: start;
  }
</style>
