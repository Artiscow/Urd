<script>
  /* A setting that lives in another panel, in the row kit: its name and `value` on the left, the panel it opens on the right with an arrow. */
  import { ICONS } from '../icons.js';
  let { label, to, title = undefined, onclick, value = undefined } = $props();
</script>

<button type="button" class="row-link" data-tip={title} {onclick}>
  <span class="row-link-name">{label}{#if value}<span class="row-link-value">{@render value()}</span>{/if}</span>
  <span class="row-link-to">{to}{@html ICONS.chevronRight}</span>
</button>

<style>
  .row-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    width: 100%;
    min-height: var(--urd-row);
    padding: var(--urd-row-pad) 0.7rem;
    font: inherit;
    font-size: var(--urd-text-body);
    color: inherit;
    text-align: left;
    background: var(--urd-color-raised);
    --urd-color-quiet: var(--urd-color-quiet-field);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-raised);
    cursor: pointer;
  }

  .row-link:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  .row-link-name {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.2rem 0.5rem;
    min-width: 0;
  }

  .row-link-value {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  /* The value's words are dimmed beside the name; a mark among them (a chip) keeps its strength */
  .row-link-value > :global(span:not([class])) {
    color: var(--urd-color-quiet);
  }

  .row-link-to {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    color: var(--urd-color-accent);
  }
</style>
