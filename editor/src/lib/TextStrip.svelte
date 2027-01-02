<script>
  /* The text tools as a strip over the canvas while a text is written: it makes room as it narrows, and an arrow at its end folds it to a tab. */
  // It lies over the page, which slides down from under it only where the line being written would stand there.
  import { flushSync, getContext, tick, untrack } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import BarTool from './kit/BarTool.svelte';
  import FoldTab from './kit/FoldTab.svelte';
  import TextTools from './TextTools.svelte';
  import { ICONS } from './icons.js';
  import { menuMotion } from './motion.svelte.js';
  import { inMore, LAST_STEP, standClear, wordsAt } from './text-strip.js';
  import { textBarState as bar } from '../state/text-bar.svelte.js';

  const ed = getContext('urd-editor');

  const writing = $derived(Boolean(bar.blockId && bar.rect && bar.selection && ed.chromeVisible && !ed.looking && !ed.settingsOver && ed.textStrip));
  const open = $derived(writing && !bar.folded);

  let stripEl = $state(null);
  let roomEl = $state(null);
  let h = $state(0);
  let step = $state(0);
  /** The tools in «⋯», set once a step is found, so that its menu stands still while the steps are tried. */
  let more = $state([]);

  /** The first step whose tools fit the strip's room, tried from the widest within one frame. */
  function fit() {
    const tools = roomEl?.firstElementChild;
    if (!tools) return;
    const held = tools.contains(document.activeElement);
    for (let n = 0; n <= LAST_STEP; n += 1) {
      step = n;
      flushSync();
      if (Math.max(tools.offsetWidth, tools.scrollWidth) <= roomEl.clientWidth) break;
    }
    more = inMore(step);
    // A tool that went away takes the menu it had open with it, and the text has the focus again.
    const gone = tools.querySelector('button[hidden][aria-expanded="true"]');
    gone?.click();
    flushSync();
    const on = document.activeElement;
    if (gone || (held && (!tools.contains(on) || on.closest('[hidden]')))) bar.run('focus', null, true);
  }

  function watchRoom(node) {
    const sizes = new ResizeObserver(fit);
    sizes.observe(node);
    return () => sizes.disconnect();
  }

  // What the tools say changes their width: the level's and the font's names, and the numbers.
  $effect(() => {
    const { level, font, size, spacing } = bar.selection ?? {};
    void [level, font, size, spacing?.line, spacing?.tracking];
    if (open) tick().then(fit);
  });

  /** How long the page waits before it slides, so that a double press lands twice on the same word. */
  const SETTLE = 350;
  let caretWas = '';

  /** Brings the line being written clear of the strip, or the page back where the strip is gone. */
  function stand() {
    const frame = ed.iframeEl;
    if (!frame) return;
    if (!open || !stripEl || !bar.caret) {
      caretWas = '';
      bar.slide = 0;
      return;
    }
    const scale = ed.scale || 1;
    const now = Number.parseFloat(getComputedStyle(frame.parentElement).translate.split(' ')[1]) || 0;
    const foot = stripEl.getBoundingClientRect().bottom;
    const line = `${bar.blockId} ${Math.round(bar.caret.top + bar.scrolled)} ${Math.round(foot)}`;
    const to = standClear({ foot, top: frame.getBoundingClientRect().top - now + scale * bar.caret.top, scrolled: scale * bar.scrolled, slide: bar.slide, moved: line !== caretWas });
    caretWas = line;
    if (to.scroll) frame.contentWindow?.scrollBy({ top: -to.scroll / scale, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    bar.slide = to.slide;
  }

  $effect(() => {
    void [open, bar.blockId, bar.caret, bar.scrolled, h];
    if (bar.pressed) return;
    const timer = setTimeout(() => untrack(stand), SETTLE);
    return () => clearTimeout(timer);
  });
  $effect(() => { bar.height = h; });
  $effect(() => () => { bar.slide = 0; });

  /** A press on the strip keeps the focus where it is, so the text keeps its caret; its fields take it. */
  function keepFocus(event) {
    if (event.target instanceof Element && event.target.closest('input, textarea')) return;
    event.preventDefault();
  }

  /** The strip folded or shown, the caret kept in the text. */
  function fold(on) {
    bar.setFolded(on);
    bar.run('focus', null, true);
  }
</script>

<!-- The strip holds the mouse's press so the text keeps its focus; its tools are buttons and fields of their own -->
{#if open}
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div class="text-strip" class:see-through={ed.textEditor === 'see'} role="toolbar" aria-label={ta('tt.toolbar')} tabindex="-1" bind:this={stripEl} bind:offsetHeight={h}
    onmousedown={keepFocus} transition:menuMotion>
    <div class="ts-room" bind:this={roomEl} {@attach watchRoom}><TextTools words={wordsAt(step)} {more} /></div>
    <span class="ts-sep" aria-hidden="true"></span>
    <BarTool icon={ICONS.chevronUp} label={ta('tt.fold')} onclick={() => fold(true)} />
  </div>
{:else if writing}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="text-strip ts-folded" onmousedown={keepFocus} transition:menuMotion><FoldTab low label={ta('tt.unfold')} onclick={() => fold(false)} /></div>
{/if}

<style>
  .text-strip {
    position: absolute;
    inset: 0 0 auto;
    z-index: 5;
    display: flex;
    align-items: flex-start;
    box-sizing: border-box;
    min-height: 44px;
    padding: 6px 6px 6px 8px;
    color: var(--urd-color-text);
    background: color-mix(in srgb, var(--urd-color-text) 2%, var(--urd-color-surface));
    border-bottom: 1px solid var(--urd-wash-3);
  }

  .ts-room {
    flex: 1;
    min-width: 0;
  }

  .ts-sep {
    flex: none;
    width: 1px;
    height: 20px;
    margin: 5px 3px;
    background: var(--urd-wash-4);
  }

  :global([data-admin-touch='on']) .ts-sep {
    margin-block: 12px;
  }

  /* The blur stands on a layer of its own, so the menus the strip opens are placed against the window */
  .text-strip.see-through {
    background: none;
  }

  .text-strip.see-through::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: color-mix(in srgb, var(--urd-color-surface) 55%, transparent);
    backdrop-filter: blur(10px);
  }

  .text-strip.ts-folded {
    inset: 0 8px auto auto;
    min-height: 0;
    padding: 0;
    background: none;
    border: 0;
  }
</style>
