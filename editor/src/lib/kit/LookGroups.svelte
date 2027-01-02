<script>
  /* Every design of a choice as pictures in their groups, a press or an arrow key picking one. `fill` sets them closer, as in a window of their own. */
  // `families` are { family, label, designs }, each design as LookTile draws it; a single group needs no name over it.
  import LookTile from './LookTile.svelte';
  // `onstep` is what an arrow key does where it is other than a press.
  let { families, current = null, onpick, onstep = onpick, fill = false, named = families.length > 1 } = $props();

  /** The one in use is brought into view once the pictures are laid out. */
  const intoView = (node) => {
    const frame = requestAnimationFrame(() => node.querySelector('[data-look][aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' }));
    return () => cancelAnimationFrame(frame);
  };
</script>

<div class="kit look-groups" class:fill data-looks {@attach intoView}>
  {#each families as group (group.family)}
    <section aria-label={group.label}>
      {#if named}<h3>{group.label}</h3>{/if}
      <div class="pictures">
        {#each group.designs as look (look.id)}<LookTile {look} on={look.id === current} {onpick} {onstep} />{/each}
      </div>
    </section>
  {/each}
</div>

<style>
  .look-groups {
    display: grid;
    gap: 16px;
    align-content: start;
  }

  /* In line with the name of what they stand in */
  .look-groups:not(.fill) {
    padding-inline: 8px;
  }

  h3 {
    margin: 0 0 12px;
    font-size: var(--urd-text-body);
    font-weight: 600;
    line-height: 1.3;
    color: var(--urd-color-quiet);
  }

  .pictures {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(125px, calc(50% - 6px)), 1fr));
    gap: 12px;
  }

  .fill .pictures {
    grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
    gap: 14px 10px;
  }

  .look-groups :global(.look) {
    scroll-margin: 24px;
  }
</style>
