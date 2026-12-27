<script>
  /* An address field with the site's places to pick from: the arrow at its end opens them in a popover, grouped and narrowed to what the field holds. */
  import { lingering } from '../lib/motion.svelte.js';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { zoomOf } from '../lib/chrome-zoom.js';

  /** places: [{ group, label, path }]; the field's own events go to oninput, onchange and onkeydown, a pick to onpick. */
  let { value = '', places = [], placeholder = '', title = '', label = '', invalid = false, warn = false, inputEl = $bindable(null), oninput, onchange, onkeydown, onpick } = $props();

  let wrapEl = $state(null);
  let popEl = $state(null);
  let open = $state(false);
  /** The places stay drawn while the closing pop-up fades out (app.css). */
  const drawn = lingering(() => open);
  /** What the field held as the list opened. */
  let query = $state('');
  const uid = `pf-${Math.random().toString(36).slice(2, 8)}`;

  /** The places the list shows: all of them, or those that match what the field held while it is not one of them. */
  const shown = $derived.by(() => {
    const text = query.trim().toLowerCase();
    if (!text || places.some((p) => p.path.toLowerCase() === text)) return places;
    const hits = places.filter((p) => p.path.toLowerCase().includes(text) || p.label.toLowerCase().includes(text));
    return hits.length ? hits : places;
  });

  /** The list under the field, at its width at least, placed as it opens. */
  function onToggle(e) {
    open = e.newState === 'open';
    if (!open || !wrapEl || !popEl) return;
    query = inputEl?.value ?? String(value ?? '');
    const rect = wrapEl.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    // Placed on screen and set in the list's own px, zoomed with the chrome.
    const z = zoomOf(popEl);
    popEl.style.left = `${Math.round(rect.left) / z}px`;
    popEl.style.minWidth = `${Math.round(rect.width) / z}px`;
    if (below < 240 * z && rect.top > below) {
      popEl.style.top = 'auto';
      popEl.style.bottom = `${Math.round(window.innerHeight - rect.top + 4) / z}px`;
    } else {
      popEl.style.bottom = 'auto';
      popEl.style.top = `${Math.round(rect.bottom + 4) / z}px`;
    }
  }

  function pick(place) {
    popEl?.hidePopover();
    onpick?.(place.path);
    inputEl?.focus();
  }
</script>

<span class="pf" bind:this={wrapEl}>
  <input class="rd-field pf-input" class:warn bind:this={inputEl} {value} {placeholder} data-tip={title} aria-label={label} aria-invalid={invalid ? 'true' : undefined}
    oninput={(e) => oninput?.(e.target.value)} onchange={(e) => onchange?.(e.target.value)} {onkeydown} />
  <button type="button" class="pf-caret" class:open popovertarget={uid} data-tip={ta('tip.redirects.places')} aria-label={ta('tip.redirects.places')} aria-expanded={open} tabindex="-1">{@html ICONS.caret}</button>
</span>
<div class="pf-pop" id={uid} popover="auto" bind:this={popEl} ontoggle={onToggle}>
  {#if drawn.shown}
    {#each shown as place, i (`${place.group}:${place.path}`)}
      {#if i === 0 || shown[i - 1].group !== place.group}
        <span class="pf-group">{place.group}</span>
      {/if}
      <button type="button" class="pf-place" data-tip={place.path} onclick={() => pick(place)}>
        <span class="pf-label">{place.label}</span>
        <span class="pf-path">{place.path}</span>
      </button>
    {:else}
      <span class="pf-none">{ta('redirects.noPlaces')}</span>
    {/each}
  {/if}
</div>

<style>
  .pf {
    position: relative;
    display: flex;
    min-width: 0;
  }

  /* An address in the panels' field look, monospaced, the arrow inside its frame at the right end */
  .pf .pf-input {
    flex: 1;
    width: 100%;
    min-width: 0;
    padding-right: 1.9rem;
    font-family: var(--urd-font-mono);
    font-size: 0.8rem;
  }

  /* A warning: amber, the reason in the tooltip; an error takes the error colour (aria-invalid) */
  .pf .pf-input.warn {
    border-color: color-mix(in srgb, var(--urd-color-mark) 70%, transparent);
  }

  /* The arrow inside the field's frame at its right end, on a faint fill of its own, kept in the field under the shell's hover and press */
  .pf .pf-caret {
    position: absolute;
    top: 0;
    right: 0.3rem;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.55rem;
    height: 1.55rem;
    margin-block: auto;
    padding: 0;
    color: inherit;
    cursor: pointer;
    background: var(--urd-wash-2);
    border: 0;
    border-radius: 5px;
    opacity: 0.85;
    transform: none;
  }

  .pf .pf-caret:hover,
  .pf .pf-caret.open {
    background: var(--urd-wash-4);
    border-color: transparent;
    opacity: 1;
  }

  .pf .pf-caret:active {
    transform: none;
  }

  .pf-caret :global(svg) {
    display: block;
  }

  .pf-pop {
    position: fixed;
    inset: auto;
    max-width: min(26rem, calc(calc(100vw / var(--urd-zoom-here)) - 2rem));
    max-height: 18rem;
    margin: 0;
    padding: 0.3rem;
    overflow-y: auto;
    color: var(--urd-color-text);
    font-family: var(--urd-font-ui);
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-wash-4);
    border-radius: 9px;
    box-shadow: var(--urd-shadow-menu);
    scrollbar-width: thin;
  }

  .pf-group {
    display: block;
    padding: 0.45rem 0.55rem 0.2rem;
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    color: var(--urd-color-quiet);
    word-spacing: var(--urd-small-word);
  }

  .pf-place {
    display: flex;
    align-items: center;
    gap: 1rem;
    width: 100%;
    padding: 0.4rem 0.55rem;
    font: inherit;
    font-size: 0.85rem;
    color: inherit;
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: 6px;
  }

  .pf-place:hover {
    background: var(--urd-wash-2);
    --urd-color-quiet: var(--urd-color-quiet-field);
  }

  .pf-label {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .pf-path {
    margin-left: auto;
    font-family: var(--urd-font-mono);
    font-size: 0.76rem;
    white-space: nowrap;
    color: var(--urd-color-quiet);
  }

  .pf-none {
    display: block;
    padding: 0.5rem 0.6rem;
    font-size: 0.82rem;
    color: var(--urd-color-quiet);
  }
</style>
