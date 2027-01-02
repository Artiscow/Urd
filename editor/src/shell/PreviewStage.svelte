<script>
  /* The preview stage: the iframe with the real page, scaled to the device and the zoom, in a frame that pans when the page is larger, with its width handle. */
  import { getContext, untrack } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import LookBanner from './LookBanner.svelte';
  import SharedWordsLine from './SharedWordsLine.svelte';
  import CanvasCover from '../lib/CanvasCover.svelte';
  import Handle from '../lib/kit/Handle.svelte';
  import { textBarState } from '../state/text-bar.svelte.js';
  const ed = getContext('urd-editor');
  const src = $derived(`/?page=${ed.pageId}&preview=1`);
  // The frame opens at the page chosen first, and another page takes its place in the browser's history, so Back never brings an older page into the frame.
  const opensAt = untrack(() => src);
  let asked = opensAt;
  // Another page asked for covers the canvas anew, before the frame starts loading it.
  $effect.pre(() => {
    void src;
    untrack(() => ed.coverCanvas());
  });
  $effect(() => {
    if (src === asked) return;
    asked = src;
    ed.iframeEl?.contentWindow?.location.replace(src);
  });
  let dragging = $state(false);
  /** Where on the handle the pointer took hold, from the canvas's right edge, so the first move does not jump. */
  let grab = 0;
  let stageEl = $state(null);
  const breakpoint = $derived(ed.siteDraft?.breakpoints?.mobile ?? 640);
  /** The width handle stands beside the canvas where the stage leaves room for it, else on the canvas's own edge. */
  const handleOut = $derived((ed.frameW - ed.stageW) / 2 >= 25);
  function onDown(e) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging = true;
    grab = stageEl.getBoundingClientRect().right - e.clientX;
  }
  /** The width that puts the canvas's right edge under the pointer: from its middle while it stands centred in its frame, else from its left edge. */
  function onMove(e) {
    if (!dragging) return;
    const stage = stageEl.getBoundingClientRect();
    const frame = ed.frameWrapEl?.getBoundingClientRect();
    const scale = ed.scale || 1;
    const edge = e.clientX + grab;
    const centred = Boolean(frame) && stage.width < frame.width - 1;
    const shown = centred ? 2 * (edge - (stage.left + stage.width / 2)) : edge - stage.left;
    ed.setFreeWidth(shown / scale, 8 / scale);
  }
  function onUp(e) {
    if (!dragging) return;
    dragging = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  }
  /** A press on the stage around the canvas, outside the page and its own scrollbars, lets go of whatever is selected on it. */
  function onStagePress(e) {
    const wrap = e.currentTarget;
    if (e.button !== 0 || (e.target !== wrap && e.target !== stageEl)) return;
    const box = wrap.getBoundingClientRect();
    if (e.clientX >= box.left + wrap.clientLeft + wrap.clientWidth || e.clientY >= box.top + wrap.clientTop + wrap.clientHeight) return;
    ed.clearSelection();
  }
  /** The wheel over the stage scrolls the page in the canvas, unless the stage pans or Ctrl or Cmd asks for the browser's zoom. */
  function onStageWheel(e) {
    if (ed.canPan || e.ctrlKey || e.metaKey) return;
    const win = ed.iframeEl?.contentWindow;
    if (!win) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? win.innerHeight : 1;
    win.scrollBy({ left: e.deltaX * unit, top: e.deltaY * unit, behavior: 'instant' });
  }
  function onKey(e) {
    const step = e.shiftKey ? 50 : 10;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); ed.setFreeWidth(ed.device.width + step); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); ed.setFreeWidth(ed.device.width - step); }
  }
</script>

<!-- The stage's press is the pointer's way to deselect; the keyboard's is Esc on the canvas. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="frame-wrap" data-phone={ed.phoneView} class:mobile={ed.phoneFrame} class:pan={ed.canPan} class:fold={ed.targetH > 0} class:looking={Boolean(ed.looking)} inert={ed.settingsOver} bind:this={ed.frameWrapEl} onpointerdown={onStagePress} onwheel={onStageWheel}>
  <!-- A saved draft looked at: its banner over the canvas, the canvas framed in amber -->
  <LookBanner />
  <!-- .stage has the scaled size, so the frame scrolls and centres a real box. -->
  <div class="stage" class:dragging style="width:{ed.stageW}px; height:{ed.stageH}px; --stage-scale:{ed.scale}; --phone-status:{ed.statusH}px{textBarState.slide ? `; translate: 0 ${textBarState.slide}px` : ''}" bind:this={stageEl}>
    {#if ed.statusH}
      <!-- The phone's status bar, island and home bar, drawn round the page in «Outline with island» -->
      <div class="phone-status" aria-hidden="true">
        <span>9:41</span>
        <svg viewBox="0 0 44 14" fill="currentColor"><rect x="0" y="9" width="3" height="4" rx="1"/><rect x="5" y="7" width="3" height="6" rx="1"/><rect x="10" y="5" width="3" height="8" rx="1"/><rect x="15" y="3" width="3" height="10" rx="1"/><rect x="21.75" y="1.75" width="20.5" height="10.5" rx="3" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="24" y="4" width="12" height="6" rx="1.5"/></svg>
      </div>
      <span class="phone-island" aria-hidden="true"></span>
      <span class="phone-home" aria-hidden="true"></span>
    {/if}
    <iframe
      bind:this={ed.iframeEl}
      title={ta('ui.previewTitle')}
      src={opensAt}
      onload={ed.onIframeLoad}
      style="width:{ed.targetW}px; height:{ed.iframeH}px; margin-top:{ed.statusH * ed.scale}px; transform:scale({ed.scale}); transform-origin:top left"
    ></iframe>
    <CanvasCover covered={ed.canvasCovered || ed.pageAwaited} step={ed.pageAwaited ? 0 : ed.canvasStep} look={ed.canvasCover} />
    <SharedWordsLine />
    {#if ed.chromeVisible && !ed.looking && !ed.touchLayout}
      <button type="button" class="stage-handle" class:out={handleOut} data-tip={ta('tip.dragWidth')} aria-label={ta('tip.dragWidth')}
        onpointerdown={onDown} onpointermove={onMove} onpointerup={onUp} onpointercancel={onUp} onkeydown={onKey}><Handle kind="pill" held={dragging} /></button>
      {#if dragging}
        <span class="stage-readout" aria-hidden="true">{ed.device.width} px</span>
        {#if breakpoint * ed.scale < ed.stageW}
          <span class="stage-bp" aria-hidden="true" style="left:{breakpoint * ed.scale}px"><span>{ta('lbl.breakpointMark', { bp: breakpoint })}</span></span>
        {/if}
      {/if}
    {/if}
  </div>
</div>
