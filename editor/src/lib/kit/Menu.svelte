<script>
  /* A menu under the control `trigger` draws: MenuRow, SubMenu, RemoveRow, MenuDivider and Coming under each other, the focus on the row in use, else the first. */
  // A press on a row closes it. `end` sets the right edges level, `overPage` is for one over the page, and `open` opens and closes it from outside.

  // With `ticks` each row keeps room at its left for the tick of what is in use, as a menu in a bar of tools has it.
  import { setContext, tick } from 'svelte';
  import { enterMenu, walkMenu } from '../menu-walk.js';
  import PopUp from './PopUp.svelte';
  let { label, trigger, children, /* 0 for as wide as its rows. */ width = 220, end = false, overPage = false, ticks = false, open = $bindable(false), onopen = undefined, onclose = undefined } = $props();
  let pop = $state(null);
  let list = $state(null);
  setContext('kit-menu', { close: () => pop?.close(), get ticks() { return ticks; } });
  export const close = () => pop?.close();

  async function opened() {
    onopen?.();
    await tick();
    enterMenu(list);
  }
</script>

<PopUp {trigger} {width} {end} {overPage} {onclose} onopen={opened} bind:open bind:this={pop}>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div data-menu role="group" aria-label={label} bind:this={list} onkeydown={walkMenu}>{@render children()}</div>
</PopUp>
