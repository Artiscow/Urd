<script>
  /* The lines over the page's lower edge that say what happens, two at the most, the newest at the bottom; each leaves by itself. */
  import { getContext } from 'svelte';
  import { lineMotion, lineShift } from '../lib/motion.svelte.js';
  import { standLine } from '../lib/status-lines.js';
  import StatusLine from '../lib/kit/StatusLine.svelte';
  const ed = getContext('urd-editor');

  /** Where the focus stood before it came into a line. */
  let cameFrom = null;

  const stands = (line) => (node) => standLine(node, line, { sheet: ed.statusCovered, leave: () => ed.endLine(line.id), focusFrom: (from) => { cameFrom = from; } });

  /** How long after a press on a line's button another counts as the same one, in ms: a double-click meets the line that took its place. */
  const PRESS_MS = 400;
  let pressedAt = -Infinity;
  /** A press on the line's button. */
  function press(event, line) {
    if (event.timeStamp - pressedAt < PRESS_MS) return;
    pressedAt = event.timeStamp;
    leave(line, event.currentTarget.closest('.stand'), line.action.run);
  }

  /** A press on the line's button or its cross: the line leaves, the focus goes back to where it came from, and the button's action runs. */
  function leave(line, node, act) {
    if (node.contains(document.activeElement)) (cameFrom?.isConnected ? cameFrom : ed.iframeEl)?.focus({ preventScroll: true });
    ed.endLine(line.id);
    act?.();
  }
  /** Without ariaNotify the lines are a live region of their own. */
  const live = globalThis.document?.ariaNotify ? undefined : 'polite';
</script>

<div class="status-lines" class:on-phone={ed.phoneLayout} class:on-tablet={ed.tabletLayout} class:in-preview={!ed.chromeVisible} class:beside-button={ed.layoutButton && ed.chromeVisible}
  style:--status-over="{ed.statusOver}px" aria-live={live}>
  {#each ed.statusLines as line (line.id)}
    <div class="stand" class:acts={line.action} transition:lineMotion animate:lineShift {@attach stands(line)}>
      <StatusLine words={line.words} kind={line.kind} icon={line.icon} action={line.action?.label}
        onaction={(e) => press(e, line)} onclose={(e) => leave(line, e.currentTarget.closest('.stand'))} />
    </div>
  {/each}
</div>

<style>
  .status-lines {
    position: absolute;
    right: 16px;
    bottom: calc(20px + var(--status-over, 0px));
    left: 16px;
    z-index: 300;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    pointer-events: none;
    transition: bottom var(--urd-motion-open) ease;
  }

  .stand {
    max-width: min(100%, 640px);
    pointer-events: auto;
  }

  .on-phone {
    right: 8px;
    bottom: 8px;
    left: 8px;
  }

  .on-phone > .acts {
    width: 100%;
  }

  /* Clear of the layout button at the lower left, and in the middle still */
  .beside-button {
    right: 76px;
    left: 76px;
  }

  /* In the tablet layout a panel lies over the page at its left side, and leaves the lines the room beside it */
  :global(.editor:has(.sheet.from-left:not(.settings-alone))) .on-tablet:not(.in-preview) {
    left: 336px;
  }

  :global(.editor:has(.sheet.from-left:not(.settings-alone))) .on-tablet.beside-button,
  :global(.editor:has(.panel.over:not(.hidden))) .beside-button {
    right: 16px;
    left: 396px;
  }

  /* In Preview they stand over the way back to editing */
  .in-preview:is(.on-phone, .on-tablet) {
    bottom: 68px;
  }

  @media (prefers-reduced-motion: reduce) {
    .status-lines {
      transition: none;
    }
  }
</style>
