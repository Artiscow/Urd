<script>
  /* A row of a menu that opens another menu beside it: on a press, on the mouse's rest, or on the arrow to the right, and the arrow to the left goes back. */
  import { getContext, setContext, tick } from 'svelte';
  import { ICONS } from '../icons.js';
  import { enterMenu, walkMenu } from '../menu-walk.js';
  import { goesIn } from '../pop-rules.js';
  import MenuRow from './MenuRow.svelte';
  import PopUp from './PopUp.svelte';
  // With `ticks` its own rows keep room for one, whatever the menu it stands in does.
  let { icon = '', label, children, width = 210, ticks = undefined } = $props();
  const around = getContext('kit-menu');
  setContext('kit-menu', { close: () => around?.close(), get ticks() { return ticks ?? around?.ticks; } });
  let pop = $state(null);
  let owner = $state(null);
  let list = $state(null);
  let open = $state(false);
  /** Whether the mouse opened it: a press then keeps it, and the mouse going away closes it. */
  let byMouse = false;
  let timer = 0;
  $effect(() => () => clearTimeout(timer));

  async function goIn() {
    clearTimeout(timer);
    byMouse = false;
    pop?.show();
    await tick();
    enterMenu(list);
  }

  /** The row names its menu to the browser, so a press on it is no press outside that menu, and opens and closes it itself. */
  function press(event) {
    event.preventDefault();
    if (goesIn(open, byMouse)) goIn();
    else pop?.close();
  }

  function rest(event, inside) {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(timer);
    if (inside && !open) timer = setTimeout(() => { byMouse = true; pop?.show(); }, 120);
    else if (!inside && byMouse) timer = setTimeout(() => { if (!list?.contains(document.activeElement)) pop?.close(); }, 250);
  }

  function onKey(event) {
    if (event.key !== 'ArrowRight') return;
    event.preventDefault();
    goIn();
  }

  function goBack(event) {
    if (event.key !== 'ArrowLeft' || event.target.matches('input, textarea')) return walkMenu(event);
    event.preventDefault();
    event.stopPropagation();
    pop?.close();
    owner?.focus();
  }
</script>

{#snippet arrow()}{@html ICONS.chevronRight}{/snippet}

<PopUp beside {width} bind:open bind:this={pop}>
  {#snippet trigger(held)}
    <MenuRow {icon} stays ticks={around?.ticks} end={arrow} bind:el={owner} onkeydown={onKey} onpointerenter={(e) => rest(e, true)} onpointerleave={(e) => rest(e, false)} {...held}
      onclick={press}>{label}</MenuRow>
  {/snippet}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div data-menu role="group" aria-label={label} bind:this={list} onkeydown={goBack} onpointerenter={(e) => rest(e, true)} onpointerleave={(e) => rest(e, false)}>{@render children()}</div>
</PopUp>
