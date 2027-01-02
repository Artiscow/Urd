<script>
  /* A look: the setting's name at the left, and at the right the design in use by its name and its picture. The row opens its designs. */
  // `strong` is for a design of its own, and `aside` stands right after the name, as in Row.
  import Row from './Row.svelte';
  // With `opened` the row says that its designs stand open, or that a press opens them.
  let { label, value, strong = false, picture = '', title = undefined, aside = undefined, onclick, opened = undefined } = $props();
</script>

<Row {label} {title} {value} {strong} {aside} onpress={onclick ?? (() => {})} expanded={opened} press={opened === undefined ? undefined : { 'aria-haspopup': 'dialog' }} arrow>
  {#snippet end()}{#if picture}{#key picture}<img class="row-picture" src={picture} alt="" onerror={(e) => (e.currentTarget.hidden = true)} />{/key}{/if}{/snippet}
</Row>

<style>
  .row-picture {
    flex: none;
    width: 44px;
    height: 30px;
    object-fit: cover;
    background: var(--urd-color-fill);
    border-radius: min(var(--urd-radius-control), 5px);
  }
</style>
