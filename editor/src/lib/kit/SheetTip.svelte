<script>
  /* The tip a sheet is held by: a finger pulls it, the sheet following (`onpull`), and lets go of it (`onend`), each with how far down it went in px. */
  // A tap or a key ends at 0, and `foot` is the tip under a sheet that comes down from the top.
  import { followPointer } from '../follow-pointer.js';
  import { PULL_FROM } from '../layout.js';
  let { label, foot = false, expanded = undefined, onpull, onend } = $props();
  let by = 0;
  let pulled = false;

  function press(event) {
    if (event.button !== 0) return;
    const from = event.clientY;
    pulled = false;
    followPointer(event, (e) => {
      by = e.clientY - from;
      if (!pulled && Math.abs(by) < PULL_FROM) return;
      pulled = true;
      onpull(by);
    }, () => { if (pulled) onend(by); });
  }

  /** The click that ends a pull is no tap; one from the keyboard has no detail. */
  function tap(event) {
    if (pulled && event.detail) return;
    onend(0);
  }
</script>

<button type="button" class="kit sheet-tip" class:foot aria-label={label} aria-expanded={expanded} onpointerdown={press} onclick={tap}><span></span></button>

<style>
  .sheet-tip {
    position: relative;
    flex: none;
    display: grid;
    place-items: center;
    width: 100%;
    height: 32px;
    padding: 0;
    background: transparent;
    border: 0;
    border-radius: var(--urd-radius-float) var(--urd-radius-float) 0 0;
    cursor: grab;
    touch-action: none;
  }

  /* It answers a finger over the height of any other target, reaching out over the page */
  .sheet-tip::before {
    content: '';
    position: absolute;
    inset: -12px 0 0;
  }

  .sheet-tip.foot::before {
    inset: 0 0 -12px;
  }

  .sheet-tip.foot {
    border-radius: 0 0 var(--urd-radius-float) var(--urd-radius-float);
  }

  .sheet-tip:active {
    cursor: grabbing;
  }

  .sheet-tip span {
    width: 48px;
    height: 5px;
    background: var(--urd-color-thumb);
    border-radius: 999px;
  }

  .sheet-tip:hover span {
    background: var(--urd-color-quiet);
  }
</style>
