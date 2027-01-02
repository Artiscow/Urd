<script>
  /* A part that comes later, in the place it will stand: its name and the version that brings it, in an outline that cannot be pressed. */
  // `strong` is as bold as a card's name, `small` for one on a card, and with an `icon` its parts stand as a destination's.

  // `beside` stands the icon before the name, and `alone` leaves it by itself. `bar` is for both in a bar of tools, the version in the tooltip.
  let { name, version, strong = false, small = false, icon = '', beside = false, alone = false, bar = false } = $props();
</script>

{#if alone}
  <div class="kit coming alone" class:bar role="img" aria-label="{name}, {version}" data-tip="{name} ({version})">{@html icon}</div>
{:else}
  <div class="kit coming" class:bar class:strong class:small class:beside class:stacked={icon && !beside} data-tip={bar ? version : undefined}>{@html icon}<span>{name}</span>{#if !bar}<span class="version"><small>{version}</small></span>{/if}</div>
{/if}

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

  .coming.small {
    display: inline-grid;
    min-height: 0;
    padding: 2px 8px;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .coming.stacked {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    gap: 4px;
    padding: 0;
    font-size: var(--urd-text-small);
    font-weight: 500;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .coming.beside {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }

  .coming.alone {
    display: inline-grid;
    grid-template-columns: auto;
    place-content: center;
    padding: 0;
  }

  .coming.bar {
    flex: none;
    min-width: 28px;
    height: 30px;
    min-height: 0;
    margin: 0 3px;
  }

  .coming.bar.beside {
    display: inline-grid;
    grid-template-columns: auto auto;
    padding: 0 8px;
  }

  :global([data-admin-touch='on']) .coming.bar {
    min-width: 44px;
    height: 44px;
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
