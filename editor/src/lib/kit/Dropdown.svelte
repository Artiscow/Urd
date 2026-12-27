<script>
  /**
   * A themed dropdown (ADR-0009), raised, of [value, label, note?, face?] options, compared as strings.
   * It opens as an anchored popover, else as a measured list.
   */
  import { untrack } from 'svelte';
  import { lingering, menuMotion } from '../motion.svelte.js';
  import { nativeAnchoring, anchorName } from '$engine/anchored.js';
  import { zoomOf } from '../chrome-zoom.js';
  import { ICONS } from '../icons.js';
  import MenuRow from './MenuRow.svelte';

  let { value = null, options = [], onchange = undefined, title = null, disabled = false, compact = false, labelledby = null, fit = false, stay = false } = $props();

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

  const key = (v) => `${v ?? ''}`;
  const current = $derived(options.find(([v]) => key(v) === key(value)));

  function place() {
    const r = rootEl.getBoundingClientRect();
    // Placed on screen, the list's own size zoomed with the chrome, and set in its own px.
    const z = zoomOf(rootEl);
    const height = Math.min(320, options.reduce((sum, option) => sum + (option[2] ? 76 : 34), 12)) * z;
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
    if (!open) place();
    open = !open;
  }

  /** Scrolls the opening list so the chosen option stands in its middle; the choice is read untracked, so a pick in a list that stays open moves nothing. */
  function centred(node) {
    if (node.dataset.value !== untrack(() => key(value))) return;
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

{#snippet rows()}
  {#each options as [v, label, note, face] (key(v))}
    <MenuRow chosen={key(v) === key(value)} {note} data-value={key(v)} {@attach centred} onclick={() => pick(v)}>{@render named(label, face)}</MenuRow>
  {/each}
{/snippet}

<span class="kit dd" class:dd-fit-root={fit} bind:this={rootEl}>
  <button type="button" class="dd-btn" class:dd-compact={compact} data-tip={title} {disabled} aria-expanded={open} id={labelledby ? btnId : undefined} aria-labelledby={labelledby ? `${labelledby} ${btnId}` : undefined}
    popovertarget={native ? popId : undefined} style={native ? `anchor-name: ${anchor}` : undefined} onclick={native ? undefined : toggle}>
    <span class="dd-value">{@render named(current?.[1] ?? '', current?.[3])}</span>
    <span class="dd-caret" class:open aria-hidden="true">{@html ICONS.chevronDown}</span>
  </button>
  {#if native}
    <div class="dd-pop dd-anchored" id={popId} popover="auto" data-tip="" bind:this={popEl} style="position-anchor: {anchor}" ontoggle={(e) => { open = e.newState === 'open'; }}>
      {#if drawn.shown}{@render rows()}{/if}
    </div>
  {:else if open}
    <div class="dd-pop" data-tip="" style="top: {pos.top}px; left: {pos.left}px; min-width: {pos.width}px" transition:menuMotion>{@render rows()}</div>
  {/if}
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

  .dd-pop {
    position: fixed;
    z-index: 600;
    max-height: 320px;
    overflow-y: auto;
    display: grid;
    gap: 2px;
    padding: 5px;
    white-space: nowrap;
    color: var(--urd-color-text);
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

  /* A decorative face's sample beside its name, in the face itself. */
  .dd-sample { margin-left: 0.5em; color: var(--urd-color-quiet); }
</style>
