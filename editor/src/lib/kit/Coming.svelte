<script>
  /* A part that comes later, in the place it will stand: its name and the version that brings it, in an outline that cannot be pressed. */
  // `strong` is for one last among cards or found rows, its name as bold as a card's.
  let { name, version, strong = false } = $props();
</script>

<div class="kit coming" class:strong><span>{name}</span><span class="version"><small>{version}</small></span></div>

<style>
  .coming {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-content: center;
    align-items: center;
    gap: 8px;
    min-height: var(--urd-control);
    box-sizing: border-box;
    padding: 6px 8px;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    color: var(--urd-color-coming);
    border: 1px dashed currentColor;
    border-radius: var(--urd-radius-control);
  }

  .coming.strong {
    padding: 9px 10px;
    font-weight: 600;
  }

  /* Its box keeps the name's type, so both stand on one line */
  .version small {
    font-weight: 400;
    line-height: 1;
    font-family: var(--urd-font-mono);
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }
</style>
