<script>
  /* A menu under the control `trigger` draws: MenuRow, SubMenu, RemoveRow, MenuDivider and Coming under each other, the first row with the focus. */
  // A press on a row closes it. `end` sets the right edges level, `overPage` is for one over the page, and `open` opens and closes it from outside.
  import { setContext, tick } from 'svelte';
  import { rowsOf, walkMenu } from '../menu-walk.js';
  import PopUp from './PopUp.svelte';
  let { label, trigger, children, /* 0 for as wide as its rows. */ width = 220, end = false, overPage = false, open = $bindable(false), onopen = undefined, onclose = undefined } = $props();
  let pop = $state(null);
  let list = $state(null);
  setContext('kit-menu', { close: () => pop?.close() });
  export const close = () => pop?.close();

  async function opened() {
    onopen?.();
    await tick();
    rowsOf(list)[0]?.focus({ preventScroll: true });
  }
</script>

<PopUp {trigger} {width} {end} {overPage} {onclose} onopen={opened} bind:open bind:this={pop}>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div data-menu role="group" aria-label={label} bind:this={list} onkeydown={walkMenu}>{@render children()}</div>
</PopUp>
