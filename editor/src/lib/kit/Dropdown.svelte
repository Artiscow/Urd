<script>
  /** A themed dropdown (ADR-0009), raised, of [value, label, note?, face?] options, compared as strings; `other` is the button's word for a value not among them. */
  // A face's `look` is a style on the name in the list alone, and `foot` is drawn under the options.
  import { setContext, untrack } from 'svelte';
  import { ICONS } from '../icons.js';
  import MenuRow from './MenuRow.svelte';
  import PopUp from './PopUp.svelte';

  let { value = null, options = [], onchange = undefined, title = null, disabled = false, compact = false, labelledby = null, fit = false, stay = false, other = '', foot = undefined } = $props();

  /** With `labelledby` the button is named by that element and its own value, the setting's name before the choice. */
  const uid = $props.id();
  const btnId = `${uid}-dd`;
  let pop = $state(null);
  // Its options close the list alone, and a menu around the dropdown stays.
  setContext('kit-menu', null);

  const key = (v) => `${v ?? ''}`;
  const current = $derived(options.find(([v]) => key(v) === key(value)));

  /** Scrolls the opening list so the chosen option stands in its middle; the choice is read untracked, so a pick in a list that stays open moves nothing. */
  function centred(node) {
    if (node.dataset.value !== untrack(() => key(value))) return;
    const list = node.closest('.pop');
    list.scrollTop = node.offsetTop - (list.clientHeight - node.offsetHeight) / 2;
  }

  function pick(v) {
    if (!stay) pop?.close();
    onchange?.(v);
  }
</script>

<!-- An option's label, in its face when it has one (the fourth entry). -->
{#snippet named(label, face)}
  {#if typeof face?.font === 'string' && face.sample}{label}<span class="dd-sample" style:font-family={face.font} aria-hidden="true">{face.sample}</span>{:else if typeof face?.font === 'string'}<span style:font-family={face.font}>{label}</span>{:else}{label}{/if}
{/snippet}

<span class="kit dd" class:dd-fit-root={fit}>
  <PopUp max={320} bind:this={pop}>
    {#snippet trigger(press)}
      <button type="button" class="dd-btn" class:dd-compact={compact} data-tip={title} {disabled} id={labelledby ? btnId : undefined} aria-labelledby={labelledby ? `${labelledby} ${btnId}` : undefined} {...press}>
        <span class="dd-value">{@render named(current?.[1] ?? other, current?.[3])}</span>
        <span class="dd-caret" class:open={press['aria-expanded']} aria-hidden="true">{@html ICONS.chevronDown}</span>
      </button>
    {/snippet}
    <div class="dd-list">
      {#each options as [v, label, note, face] (key(v))}
        <MenuRow chosen={key(v) === key(value)} {note} data-value={key(v)} {@attach centred} onclick={() => pick(v)}>{#if face?.look}<span style={face.look}>{label}</span>{:else}{@render named(label, face)}{/if}</MenuRow>
      {/each}
      {@render foot?.()}
    </div>
  </PopUp>
</span>

<style>
  .dd {
    display: flex;
    min-width: 0;
    flex: 1;
  }

  .dd-btn {
    --urd-color-quiet: var(--urd-color-quiet-field);
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
    min-height: var(--urd-control);
    box-sizing: border-box;
    padding: 4px 8px 4px 10px;
    font: inherit;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    text-align: start;
    color: var(--urd-color-text);
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-raised);
    cursor: pointer;
  }

  .dd-btn:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  .dd-btn[aria-expanded='true'] {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-chosen);
  }

  /* The compact look (a target line under a menu item's name): small, frameless text with the caret. */
  .dd-btn.dd-compact {
    gap: 4px;
    min-height: 24px;
    padding: 2px 4px;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
    background: transparent;
    box-shadow: none;
  }

  .dd-btn.dd-compact:hover {
    color: var(--urd-color-text);
  }

  .dd-btn:disabled {
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    background: var(--urd-wash-1);
    box-shadow: none;
    cursor: default;
  }

  .dd-value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* The button as wide as the chosen option */
  .dd.dd-fit-root {
    flex: 0 1 auto;
  }

  .dd-caret {
    flex: none;
    display: grid;
    transition: transform var(--urd-motion-state) ease;
  }

  .dd-caret.open {
    transform: rotate(180deg);
  }

  .dd-list {
    display: grid;
    gap: 2px;
    white-space: nowrap;
  }

  /* A decorative face's sample beside its name, in the face itself. */
  .dd-sample { margin-left: 0.5em; color: var(--urd-color-quiet); }
</style>
