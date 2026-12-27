<script>
  /**
   * A themed dropdown (ADR-0009) of [value, label, note?, face?] options, compared as strings.
   * It opens as an anchored popover, else as a fixed, measured list.
   */
  import { untrack } from 'svelte';
  import { lingering, menuMotion } from './motion.svelte.js';
  import { nativeAnchoring, anchorName } from '$engine/anchored.js';
  import { zoomOf } from './chrome-zoom.js';
  import { adminIcon } from '$engine/admin-icons.js';

  let { value = null, options = [], onchange, title = null, disabled = false, filled = false, compact = false, labelledby = null, fit = false, stay = false } = $props();

  const native = nativeAnchoring();
  const anchor = anchorName('urd-dd');
  const popId = anchor.slice(2);
  /** With `labelledby` the button is named by that element and its own value, the setting's name before the choice. */
  const btnId = `${popId}-btn`;

  let open = $state(false);
  /** The list stays drawn while the closing pop-up fades out (app.css). */
  const drawn = lingering(() => open);
  let rootEl = $state(null);
  let popEl = $state(null);
  let pos = $state({ top: 0, left: 0, width: 160 });

  const current = () => options.find(([v]) => `${v ?? ''}` === `${value ?? ''}`);

  function place() {
    const r = rootEl.getBoundingClientRect();
    // Placed on screen, the list's own size zoomed with the chrome, and set in its own px.
    const z = zoomOf(rootEl);
    const height = Math.min(320, options.reduce((sum, option) => sum + (option[2] ? 76 : 32), 12)) * z;
    const width = Math.max(r.width, 160 * z);
    const below = r.bottom + height + 8 <= window.innerHeight;
    pos = {
      top: (below ? r.bottom + 4 : Math.max(8, r.top - height - 4)) / z,
      left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)) / z,
      width: width / z,
    };
  }

  function toggle() {
    if (disabled) return;
    if (open) {
      open = false;
      return;
    }
    place();
    open = true;
  }

  /** Scrolls the opening list so the chosen option stands in its middle; the choice is read untracked, so a pick in a list that stays open moves nothing. */
  function centred(node) {
    if (node.dataset.value !== untrack(() => `${value ?? ''}`)) return;
    const list = node.parentElement;
    list.scrollTop = node.offsetTop - (list.clientHeight - node.offsetHeight) / 2;
  }

  function pick(v) {
    if (!stay) {
      if (native) popEl?.hidePopover();
      open = false;
    }
    onchange?.(v);
  }

  // A click in the preview iframe never reaches this document; the focus moving there blurs the window, which closes the list.
  $effect(() => {
    if (!open) return;
    const onBlur = () => { if (native) popEl?.hidePopover(); else open = false; };
    window.addEventListener('blur', onBlur);
    if (native) return () => window.removeEventListener('blur', onBlur);
    const onDown = (e) => {
      if (rootEl && !rootEl.contains(e.target)) open = false;
    };
    const onKey = (e) => {
      if (e.key === 'Escape') open = false;
    };
    // A scroll outside moves the list with its button; it never closes the list.
    const onScroll = (e) => {
      if (rootEl && e.target instanceof Node && !rootEl.contains(e.target)) place();
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('scroll', onScroll, true);
    };
  });
</script>

<!-- An option's label, in its face when it has one (the fourth entry). -->
{#snippet named(label, face)}
  {#if typeof face?.font === 'string' && face.sample}{label}<span class="dd-sample" style:font-family={face.font} aria-hidden="true">{face.sample}</span>{:else if typeof face?.font === 'string'}<span style:font-family={face.font}>{label}</span>{:else}{label}{/if}
{/snippet}

<!-- The caret is drawn, never a character, and turns over while the menu is open; sized in em to follow the button's text. -->
{#snippet caret()}
  <span class="dd-caret" class:dd-caret-open={open} aria-hidden="true">
    {@html adminIcon('chevronDown')}
  </span>
{/snippet}

<span class="dd" class:dd-fit-root={fit} bind:this={rootEl}>
  {#if native}
    <button type="button" class="dd-btn" class:dd-filled={filled} class:dd-compact={compact} data-tip={title} {disabled} id={labelledby ? btnId : undefined} aria-labelledby={labelledby ? `${labelledby} ${btnId}` : undefined} popovertarget={popId} style="anchor-name: {anchor}">
      <span class="dd-value">{@render named(current()?.[1] ?? '', current()?.[3])}</span>
      {@render caret()}
    </button>
    <div class="dd-pop dd-anchored" id={popId} popover="auto" data-tip="" bind:this={popEl}
      style="position-anchor: {anchor}" ontoggle={(e) => { open = e.newState === 'open'; }}>
      {#if drawn.shown}
        {#each options as [v, label, note, face] (`${v ?? ''}`)}
          <button type="button" class="dd-opt" class:selected={`${v ?? ''}` === `${value ?? ''}`} aria-current={`${v ?? ''}` === `${value ?? ''}` ? 'true' : undefined} data-value={`${v ?? ''}`} {@attach centred}
            onclick={() => pick(v)}>{@render named(label, face)}{#if note}<span class="dd-note">{note}</span>{/if}</button>
        {/each}
      {/if}
    </div>
  {:else}
    <button type="button" class="dd-btn" class:dd-filled={filled} class:dd-compact={compact} data-tip={title} {disabled} id={labelledby ? btnId : undefined} aria-labelledby={labelledby ? `${labelledby} ${btnId}` : undefined} onclick={toggle}>
      <span class="dd-value">{@render named(current()?.[1] ?? '', current()?.[3])}</span>
      {@render caret()}
    </button>
    {#if open}
      <div class="dd-pop" data-tip="" style="top: {pos.top}px; left: {pos.left}px; min-width: {pos.width}px" transition:menuMotion>
        {#each options as [v, label, note, face] (`${v ?? ''}`)}
          <button type="button" class="dd-opt" class:selected={`${v ?? ''}` === `${value ?? ''}`} aria-current={`${v ?? ''}` === `${value ?? ''}` ? 'true' : undefined} data-value={`${v ?? ''}`} {@attach centred}
            onclick={() => pick(v)}>{@render named(label, face)}{#if note}<span class="dd-note">{note}</span>{/if}</button>
        {/each}
      </div>
    {/if}
  {/if}
</span>

<style>
  .dd {
    display: flex;
    min-width: 0;
    flex: 1;
  }

  .dd-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
    min-height: 0;
    font: inherit;
    color: inherit;
    text-align: left;
    background: var(--urd-color-fill);
    --urd-color-quiet: var(--urd-color-quiet-field);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    padding: 0.45em 0.6em;
    cursor: pointer;
    box-shadow: inset 0 -1px 0 var(--urd-color-line);
  }

  /* The filled look (under a stacked label): a tinted field without a frame. */
  .dd-btn.dd-filled {
    background: var(--urd-color-fill);
    border-color: transparent;
    min-height: 2.2rem;
  }

  /* The compact look (a target line under a menu item's name): small, frameless text with the caret. */
  .dd-btn.dd-compact {
    background: transparent;
    border-color: transparent;
    box-shadow: none;
    padding: 0.1em 0.2em;
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    gap: 4px;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .dd-btn.dd-compact:hover {
    color: var(--urd-color-text);
  }

  .dd-btn:disabled {
    opacity: 0.5;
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
    flex: 0 0 auto;
    display: inline-flex;
    opacity: 0.65;
  }

  .dd-caret svg {
    transition: transform var(--urd-motion-state) ease;
  }

  .dd-caret-open svg {
    transform: rotate(180deg);
  }

  @media (prefers-reduced-motion: reduce) {
    .dd-caret svg {
      transition: none;
    }
  }

  .dd-pop {
    position: fixed;
    z-index: 600;
    max-height: 320px;
    overflow-y: auto;
    display: grid;
    gap: 2px;
    padding: 5px;
    color: inherit;
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-wash-4);
    border-radius: var(--urd-radius-float);
    box-shadow: var(--urd-shadow-menu);
  }

  /* The anchored branch: the popover is placed against the button by CSS, at least as wide as the button. */
  @supports (anchor-name: --a) {
    .dd-anchored {
      inset: auto;
      margin: 4px 0 0;
      position-area: block-end span-inline-end;
      min-width: max(160px, anchor-size(width));
    }

    .dd-anchored:not(:popover-open) {
      display: none;
    }

    @supports (position-try-fallbacks: flip-block) {
      .dd-anchored {
        position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
      }
    }
  }

  .dd-opt {
    font: inherit;
    color: inherit;
    text-align: left;
    background: transparent;
    border: 0;
    border-radius: var(--urd-radius-control);
    padding: 0.4em 0.6em;
    min-height: 0;
    cursor: pointer;
    white-space: nowrap;
  }

  /* A decorative face's sample beside its name, in the face itself. */
  .dd-sample { margin-left: 0.5em; color: var(--urd-color-quiet); }
  /* An option's note: a smaller line under the label that wraps inside a list no wider than a panel. */
  .dd-note {
    display: block;
    max-width: 21rem;
    margin-top: 2px;
    font-size: max(0.8em, var(--urd-text-small));
    line-height: 1.35;
    white-space: normal;
    color: var(--urd-color-quiet);
  }

  .dd-opt:hover {
    background: var(--urd-wash-3);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
  }

  .dd-opt.selected {
    background: color-mix(in srgb, var(--urd-color-accent) 30%, transparent);
    --urd-color-quiet: currentColor;
  }
</style>
