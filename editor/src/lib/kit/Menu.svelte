<script>
  /* A menu under the control `trigger` draws: MenuRow, SubMenu, RemoveRow, MenuDivider and Coming under each other, the first row with the focus. */
  // A press on a row closes it. `end` sets the right edges level, as a ⋮ at a row's end asks, and `overPage` is for one that lies over the page.
  import { setContext, tick } from 'svelte';
  import { rowsOf, walkMenu } from '../menu-walk.js';
  import PopUp from './PopUp.svelte';
  let { label, trigger, children, width = 220, end = false, overPage = false, onopen = undefined, onclose = undefined } = $props();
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

<PopUp {trigger} {width} {end} {overPage} {onclose} onopen={opened} bind:this={pop}>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div data-menu role="group" aria-label={label} bind:this={list} onkeydown={walkMenu}>{@render children()}</div>
</PopUp>
