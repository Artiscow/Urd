<script>
  /* The mark of what is dragged over a picture or beside the page (KF7a): a point, a bar on an edge or a pill, in two colours that show over anything. */
  // It stands in what is pressed, whose focus at the keyboard turns it white and half larger.
  /** @type {{kind?: 'point'|'edge'|'pill', upright?: boolean, selected?: boolean, held?: boolean}} `held`: it is dragged, which a finger does not always show as pressed */
  let { kind = 'point', upright = false, selected = false, held = false } = $props();
</script>

<span class="handle {kind}" class:upright class:selected class:held aria-hidden="true"></span>

<style>
  .handle {
    --line: 1.5px;
    display: block;
    box-sizing: border-box;
    border-radius: 999px;
    background: var(--urd-handle-dark);
    box-shadow: inset 0 0 0 var(--line) var(--urd-handle-light), 0 0 0 1.5px var(--urd-handle-dark);
  }

  .point {
    --line: 2px;
    width: 14px;
    height: 14px;
  }

  .edge {
    width: 24px;
    height: 8px;
  }

  .edge.upright {
    width: 8px;
    height: 24px;
  }

  .selected {
    background: var(--urd-color-stage-accent);
  }

  /* The pill's three dots stand in its middle */
  .pill {
    --dot: var(--urd-handle-light);
    display: grid;
    place-items: center;
    width: 12px;
    height: 52px;
  }

  .pill::after {
    content: '';
    width: 3px;
    height: 19px;
    background: radial-gradient(circle at 1.5px 1.5px, var(--dot) 1.4px, transparent 1.7px) 0 0 / 3px 8px repeat-y;
  }

  .pill.held,
  :global(:is(:hover, :active)) > .pill {
    background: color-mix(in srgb, var(--urd-handle-light) 30%, var(--urd-handle-dark));
  }

  /* What holds the mark draws no line of its own: the mark answers for it */
  :global(:has(> .handle):focus-visible) {
    outline: none !important;
  }

  :global(:focus-visible) > .handle {
    background: var(--urd-handle-light);
  }

  :global(:focus-visible) > .point {
    background: radial-gradient(circle, var(--urd-handle-dark) 2.4px, var(--urd-handle-light) 2.9px);
    transform: scale(1.55);
  }

  :global(:focus-visible) > .pill {
    --dot: var(--urd-handle-dark);
    width: 18px;
    height: 60px;
  }

  /* In forced colours the two colours stay, with the system's highlight as the edge of the one at the keyboard */
  @media (forced-colors: active) {
    .handle {
      forced-color-adjust: none;
    }

    :global(:focus-visible) > .handle {
      border: 2px solid Highlight;
    }
  }
</style>
