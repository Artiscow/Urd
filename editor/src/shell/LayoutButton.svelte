<script>
  /* The layout button at the lower left of the page: it comes up for a moment, and opens the layouts the window has room for (ADR-0041). */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { floatMotion } from '../lib/motion.svelte.js';
  import { STANDS, standFor } from '../lib/status-lines.js';
  import IconButton from '../lib/kit/IconButton.svelte';
  import Menu from '../lib/kit/Menu.svelte';
  import MenuRow from '../lib/kit/MenuRow.svelte';
  const ed = getContext('urd-editor');

  let open = $state(false);

  /** Its time runs while it is left alone, and starts anew each time it comes up; its open menu and the keyboard's focus hold it. */
  const stands = (node) => {
    void ed.layoutButtonCame;
    if (open || !ed.canvasOpened || ed.signInStand === 'asked') return undefined;
    return standFor(node, { ms: STANDS.plain, under: true, sheet: ed.statusCovered || ed.settingsOver, focused: () => node.querySelector(':focus-visible') !== null, leave: () => {
      if (node.contains(document.activeElement)) ed.iframeEl?.focus({ preventScroll: true });
      ed.layoutButtonLeft();
    } });
  };

  /** Its menu goes with it, without a word of closing. */
  const goes = () => () => { open = false; };

  function opened() {
    open = true;
    ed.pressLayoutButton();
  }
</script>

{#if ed.layoutButton && ed.chromeVisible}
  <div class="layout-at" style:--status-over="{ed.statusOver}px" inert={ed.settingsOver} transition:floatMotion {@attach goes} {@attach stands}>
    <Menu label={ta('settings.layout')} overPage onopen={opened} onclose={() => (open = false)}>
      {#snippet trigger(press)}
        <IconButton floats icon={ed.phoneLayout ? ICONS.layoutSide : ICONS.layoutFoot} label={ta('layout.change')} {...press} />
      {/snippet}
      {#each ed.LAYOUTS_HERE as [id, name] (id)}
        <MenuRow chosen={ed.layout === id} onclick={() => (ed.layoutChoice = id)}>{name}</MenuRow>
      {/each}
    </Menu>
  </div>
{/if}

<style>
  /* Under every panel, sheet and table, over the page alone */
  .layout-at {
    position: absolute;
    bottom: calc(16px + var(--status-over, 0px));
    left: 16px;
    z-index: 4;
    transition: bottom var(--urd-motion-open) ease;
  }

  /* A panel that lies over the page at its left side leaves it the room beside it */
  :global(.editor:has(:is(.sheet.from-left.over, .panel.over):not(.fill, .hidden))) .layout-at {
    left: 336px;
  }

  @media (prefers-reduced-motion: reduce) {
    .layout-at {
      transition: none;
    }
  }
</style>
