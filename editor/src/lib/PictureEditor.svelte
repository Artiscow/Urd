<script>
  /* The image editor: a modal dialog with the picture large at its true shape, its crop window and focus point, and the tools in a column at the right. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import ChosenTick from './ChosenTick.svelte';
  import Slider from './rows/Slider.svelte';
  import { fadingDialog, dialogOut } from './motion.svelte.js';
  import { pictureFilter, pictureStyle, PICTURE_LOOKS, PICTURE_BOUNDS, LOOK_FILTERS, straightenScale, parseColor, duotoneFilterUrl } from '$engine/picture.js';
  import { cropWindow, pointOnPicture, croppedWindow, steppedCorner, stepOnPicture, styleForWindow, frameForCrop, windowAsShown, turned, sectionChanged, KIND_TOOLS, ratioValue, movedFrame, sharpness, dataUrlBytes, isDrawing, isBaked, pickedColour } from './picture-edit.js';
  import { ICONS } from './icons.js';
  import StepField from './StepField.svelte';
  import ColorPicker from './ColorPicker.svelte';
  import { zoomOf } from './chrome-zoom.js';

  const ed = getContext('urd-editor');
  const pic = $derived(ed.picture);
  const target = $derived(ed.pictureTarget);
  const tools = $derived(target ? KIND_TOOLS[target.kind] : null);
  /** What the stage draws: the picture as it is, or as it was opened while Compare is held. */
  const shown = $derived(ed.pictureComparing && ed.pictureOpened ? ed.pictureOpened : pic);
  const style = $derived(shown ? pictureStyle(shown.style) : null);

  let dialogEl = $state(null);
  let stageEl = $state(null);
  let boxEl = $state(null);
  let stageW = $state(0);
  let stageH = $state(0);

  /** How long the dialog waits for its picture before it opens without it. */
  const OPEN_WAIT_MS = 400;

  // The dialog opens once its picture is decoded, or anyway when that takes longer or fails.
  $effect(() => {
    if (!dialogEl || !pic || dialogEl.open) return;
    const at = pic.src;
    let live = true;
    const show = () => {
      if (!live || !dialogEl || dialogEl.open) return;
      live = false;
      dialogEl.showModal();
      // The picture takes the focus, so Enter is «Done» and the arrow keys move the frame from the start.
      stageEl?.focus({ preventScroll: true });
    };
    if (!at) {
      show();
      return;
    }
    const probe = new Image();
    probe.src = at;
    probe.decode()
      .then(() => { if (live && probe.naturalWidth && probe.naturalHeight) ed.pictureNatural = probe.naturalWidth / probe.naturalHeight; })
      .catch(() => {})
      .finally(show);
    const timer = setTimeout(show, OPEN_WAIT_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  });

  $effect(() => {
    if (!stageEl) return;
    const ro = new ResizeObserver(() => {
      stageW = stageEl.clientWidth;
      stageH = stageEl.clientHeight;
    });
    ro.observe(stageEl);
    return () => ro.disconnect();
  });

  /** The picture's own width over its height (known once loaded), else the frame's, so the stage has a shape before the picture arrives. */
  const pictureRatio = $derived(ed.pictureNatural || ed.pictureFrameRatio || 1);
  const quarter = $derived(style ? style.rotate === 90 || style.rotate === 270 : false);
  /** The picture box's own size on the stage, before the turn: as large as the stage allows for the picture as turned. */
  const box = $derived.by(() => {
    const room = { w: Math.max(0, stageW - 48), h: Math.max(0, stageH - 48) };
    const seen = quarter ? 1 / pictureRatio : pictureRatio;
    let w = room.w;
    let h = w / seen;
    if (h > room.h) {
      h = room.h;
      w = h * seen;
    }
    return quarter ? { w: h, h: w } : { w, h };
  });
  const angle = $derived(style ? style.rotate + style.straighten : 0);
  const boxTransform = $derived(style ? `translate(-50%, -50%) rotate(${angle}deg) scale(${style.flipX ? -1 : 1}, ${style.flipY ? -1 : 1})` : '');
  /** The window a handle is dragging, drawn as it is dragged rather than read back from the stored zoom and focus point. */
  let cropping = $state(null);
  /** The crop window as fractions of the picture, the straightening's growth taken off around its centre. */
  const win = $derived.by(() => {
    if (!style || !shown) return null;
    if (cropping) return cropping;
    const w = cropWindow({ pictureRatio, frameRatio: ed.pictureFrameRatio, x: style.x, y: style.y, zoom: style.zoom, fit: shown.fit, quarter });
    const grow = straightenScale(style.straighten);
    if (grow === 1) return w;
    const cx = w.left + w.width / 2;
    const cy = w.top + w.height / 2;
    return { left: cx - w.width / grow / 2, top: cy - w.height / grow / 2, width: w.width / grow, height: w.height / grow };
  });

  /** A pointer over the stage as a point on the picture. */
  function pointAt(event) {
    const r = boxEl.getBoundingClientRect();
    // The pointer is on screen, the box's own size zoomed with the dialog.
    const z = zoomOf(boxEl);
    return pointOnPicture({ clientX: event.clientX, clientY: event.clientY, centerX: r.left + r.width / 2, centerY: r.top + r.height / 2, width: box.w * z, height: box.h * z, angle, flipX: style.flipX, flipY: style.flipY });
  }

  /** The frame moved over the picture, from wherever it is pressed, by as much as the pointer moves; one step, and one write to the page, when it is let go. */
  function startMove(event) {
    if (event.button !== 0 || !boxEl || !win || !style || tools.frameless) return;
    event.preventDefault();
    stageEl.focus({ preventScroll: true });
    const from = pointAt(event);
    const startWin = win;
    const startPoint = { x: style.x, y: style.y };
    const move = (e) => {
      if (!boxEl || !style) return up();
      const p = pointAt(e);
      ed.changePicture({ style: movedFrame(startWin, p.x - from.x, p.y - from.y, startPoint) }, { gesture: true, live: false });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      ed.endPictureGesture();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  /** The crop window's eight handles: its corners and the middles of its edges, each with the edges it moves (-1 the left or top, 1 the right or bottom). */
  const CROP_HANDLES = [
    { id: 'tl', x: -1, y: -1 }, { id: 't', x: 0, y: -1 }, { id: 'tr', x: 1, y: -1 }, { id: 'r', x: 1, y: 0 },
    { id: 'br', x: 1, y: 1 }, { id: 'b', x: 0, y: 1 }, { id: 'bl', x: -1, y: 1 }, { id: 'l', x: -1, y: 0 },
  ];
  /** Whether a crop gives the image block the window's shape: an image block on «Free», its picture filling the frame. Any other picture keeps its frame's shape. */
  const freeCrop = $derived(target?.kind === 'image' && pic?.ratio === 'free' && shown?.fit !== 'contain' && Boolean(pic?.frame));

  /** The window as the page draws it, the straightening's growth put back around its middle and held inside the picture. */
  function baseWindow(shownWin, grow) {
    if (grow === 1) return shownWin;
    let w = shownWin.width * grow;
    let h = shownWin.height * grow;
    const fit = Math.min(1, 1 / w, 1 / h);
    w *= fit;
    h *= fit;
    const cx = shownWin.left + shownWin.width / 2;
    const cy = shownWin.top + shownWin.height / 2;
    return { left: Math.min(1 - w, Math.max(0, cx - w / 2)), top: Math.min(1 - h, Math.max(0, cy - h / 2)), width: w, height: h };
  }

  /** Where a crop begins: the window, and what turns a later window into the picture's settings and, on a free crop, the block's frame (`patch`). */
  function beginCrop() {
    const from = win;
    const point = { x: style.x, y: style.y };
    const grow = straightenScale(style.straighten);
    const free = freeCrop;
    const frame = free ? pic.frame : null;
    const turn = { rotate: style.rotate, flipX: style.flipX, flipY: style.flipY };
    const patch = (to) => {
      const next = styleForWindow(baseWindow(to, grow), point);
      return frame ? { style: next, frame: frameForCrop(frame, windowAsShown(from, turn), windowAsShown(to, turn)) } : { style: next };
    };
    return { from, free, turn, grow, shape: from.width / from.height, patch };
  }

  /**
   * A crop handle dragged: its edges follow the pointer and the opposite ones hold; the page takes the crop as it is let go.
   */
  function startCrop(event, handle) {
    if (event.button !== 0 || !win || !style) return;
    event.preventDefault();
    event.stopPropagation();
    const crop = beginCrop();
    const move = (e) => {
      if (!boxEl || !style) return up();
      const keep = !crop.free || (e.shiftKey && handle.x && handle.y) ? crop.shape : null;
      const to = croppedWindow({ win: crop.from, edge: handle, point: pointAt(e), keep, grow: crop.grow });
      cropping = to;
      ed.changePicture(crop.patch(to), { gesture: true, live: false });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      cropping = null;
      ed.endPictureGesture();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  let settleTimer = 0;
  /** A change from the wheel or the keys: one step once they rest. */
  function restingChange(patch) {
    ed.changePicture(patch, { gesture: true });
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => ed.endPictureGesture(), 500);
  }
  const nudge = (patch) => restingChange({ style: patch });

  /** The arrow keys' step over the picture, a larger one with Shift; null for another key. */
  function arrowStep(event) {
    const step = event.shiftKey ? 0.05 : 0.01;
    return { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key] ?? null;
  }

  /** The keys' crop under way: where it began, the window it has reached, and the picture it left, which any other change replaces. */
  let keyCrop = null;
  /** The arrow keys move a corner as they move the frame, the opposite corner holding. */
  function onCornerKey(event, handle) {
    const step = arrowStep(event);
    if (!step || !win || !style) return;
    event.preventDefault();
    event.stopPropagation();
    if (keyCrop?.left !== pic) keyCrop = { ...beginCrop(), at: win };
    const { free, shape, turn, grow, patch } = keyCrop;
    keyCrop.at = steppedCorner({ win: keyCrop.at, edge: handle, dx: step[0], dy: step[1], keep: free ? null : shape, turn, grow });
    restingChange(patch(keyCrop.at));
    keyCrop.left = pic;
  }
  /** A corner's name for a screen reader, by where the turned picture shows it. */
  function cornerName(handle) {
    const at = windowAsShown({ left: handle.x > 0 ? 1 : 0, top: handle.y > 0 ? 1 : 0, width: 0, height: 0 }, style);
    return ta('pic.cropCorner', { corner: ta(`opt.dock.${at.top ? 'bottom' : 'top'}${at.left ? 'Right' : 'Left'}`) });
  }

  function onWheel(event) {
    if (!style || tools.frameless || tools.zoom === false) return;
    event.preventDefault();
    const zoom = Math.min(PICTURE_BOUNDS.zoom.max, Math.max(1, style.zoom - event.deltaY * 0.002));
    nudge({ zoom: Math.round(zoom * 100) / 100 });
  }

  /** The arrow keys move the frame (Shift a larger step); + and - zoom. */
  function onStageKey(event) {
    if (!style || !win || tools.frameless) return;
    const step = arrowStep(event);
    if (step) {
      event.preventDefault();
      const { x, y } = stepOnPicture(step[0], step[1], style);
      nudge(movedFrame(win, x, y, { x: style.x, y: style.y }));
    } else if ((event.key === '+' || event.key === '-') && tools.zoom !== false) {
      event.preventDefault();
      nudge({ zoom: Math.round(Math.min(PICTURE_BOUNDS.zoom.max, Math.max(1, style.zoom + (event.key === '+' ? 0.1 : -0.1))) * 100) / 100 });
    }
  }

  /** Whether the control with the focus was pressed with the pointer, rather than reached with the keys. */
  let pressed = false;
  /** The keys that never move the focus. */
  const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'AltGraph']);

  /**
   * Enter is «Done», heard before the focused control; a field, or a button reached with the keys, keeps its Enter.
   */
  function onEnter(event) {
    // Any other key may move the focus, as the arrows do in the colour picker's palette.
    if (event.key !== 'Enter' && !MODIFIERS.has(event.key)) pressed = false;
    if (event.key !== 'Enter' || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey || event.isComposing || ed.pictureBaking) return;
    const at = event.target;
    if (at.closest?.('textarea, select, input:not([type="range"])')) return;
    if (!pressed && at.closest?.('button, a[href], summary, [role="button"]')) return;
    event.preventDefault();
    event.stopPropagation();
    ed.donePicture();
  }

  /** The dialog's own keys: its undo and redo; Enter is «Done» (onEnter), and Escape the dialog's cancel. */
  function onDialogKey(event) {
    if (!(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key === 'z' && !event.shiftKey) {
      event.preventDefault();
      ed.undoPicture();
    } else if ((key === 'z' && event.shiftKey) || key === 'y') {
      event.preventDefault();
      ed.redoPicture();
    }
  }

  function onCancel(event) {
    event.preventDefault();
    ed.cancelPicture();
  }

  $effect(() => {
    if (!pic && dialogEl?.open) dialogEl.close();
  });

  const ratioLabel = (r) => ({ free: ta('pic.ratio.free'), original: ta('pic.ratio.original'), auto: ta('opt.auto'), wide: ta('pic.shape.wide'), square: '1:1', portrait: ta('pic.shape.portrait'), circle: ta('pic.shape.circle') }[r] ?? r);
  const OVERLAY_COLORS = ['text', 'accent', 'bg', 'surface'];

  /** A duotone's gradient map for a pair of colours as the site's theme gives them, '' where a colour cannot be read. */
  function duotoneUrl(pair) {
    const dark = parseColor(siteColor(pair.dark));
    const light = parseColor(siteColor(pair.light));
    return dark && light ? duotoneFilterUrl(dark, light) : '';
  }

  /** The duotone's colours: black and white, and the site's own, each colour once (a site whose text is black offers black once). */
  const DUO_CHOICES = [['#000000', 'pic.color.black'], ['#ffffff', 'pic.color.white'], ['text', 'color.text'], ['accent', 'color.accent'], ['bg', 'color.bg'], ['surface', 'color.surface']];
  const DUO_COLORS = $derived.by(() => {
    const seen = new Set();
    return DUO_CHOICES.filter(([color]) => {
      const value = String(siteColor(color)).toLowerCase();
      if (seen.has(value)) return false;
      seen.add(value);
      return true;
    });
  });
  /** A site colour as the site's theme gives it (the admin's own colours are its chrome's), or a hex colour as it is. */
  const siteColor = (color) => (String(color).startsWith('#') ? color : ed.siteDraft?.theme?.tokens?.color?.[color] ?? `var(--urd-color-${color})`);

  /** The open picture's file: its weight in bytes and its own size in pixels, read once for each picture (null until known). */
  const src = $derived(pic?.src ?? '');
  let fileBytes = $state(null);
  let naturalPx = $state(null);
  $effect(() => {
    const at = src;
    fileBytes = null;
    naturalPx = null;
    if (!at) return;
    let live = true;
    const known = dataUrlBytes(at);
    if (known != null) fileBytes = known;
    else fetch(at).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (live && b) fileBytes = b.size; }).catch(() => {});
    const probe = new Image();
    probe.onload = () => { if (live && probe.naturalWidth) naturalPx = { width: probe.naturalWidth, height: probe.naturalHeight }; };
    probe.src = at;
    return () => { live = false; };
  });
  const drawing = $derived(isDrawing(src));
  /** The budget the file is weighed against; a baked picture's original has none, since its bake is made within the budget. */
  const budget = $derived(target && !isBaked(target.kind) ? ed.budgetFor(tools.budget ?? target.kind) : 0);
  const overBudget = $derived(fileBytes != null && budget > 0 && fileBytes > budget);
  /** Whether the picture has the pixels its frame draws it at on the page, with the zoom and the turn it has now. */
  const sharp = $derived(pic && !drawing ? sharpness({
    natural: naturalPx,
    frame: ed.pictureFrameSize,
    zoom: pic.style.zoom,
    fit: pic.fit,
    quarter: pic.style.rotate === 90 || pic.style.rotate === 270,
    grow: straightenScale(pic.style.straighten),
  }) : null);

  /** A slider's value written as it moves, one step when it is let go. */
  const slide = (key) => (e) => ed.changePicture({ style: { [key]: Number(e.target.value) } }, { gesture: true });
  const settle = () => ed.endPictureGesture();
</script>

{#if pic}
  <dialog class="pe dx dx-large" bind:this={dialogEl} use:fadingDialog out:dialogOut|global oncancel={onCancel} onkeydowncapture={onEnter} onpointerdowncapture={() => (pressed = true)} onkeydown={onDialogKey} aria-labelledby="pe-title">
    <div class="pe-card">
      <header class="pe-head">
        <b id="pe-title">{ta(`pic.title.${target.kind}`)}</b>
        <span class="pe-acts">
          <button type="button" class="ghost pe-icon" disabled={!ed.pictureCanUndo} data-tip={ta('pic.undo')} aria-label={ta('pic.undo')} onclick={() => ed.undoPicture()}>{@html ICONS.undo}</button>
          <button type="button" class="ghost pe-icon" disabled={!ed.pictureCanRedo} data-tip={ta('pic.redo')} aria-label={ta('pic.redo')} onclick={() => ed.redoPicture()}>{@html ICONS.redo}</button>
          <button type="button" class="ghost pe-hold" data-tip={ta('tip.pic.compare')} aria-pressed={ed.pictureComparing}
            onpointerdown={() => (ed.pictureComparing = true)} onpointerup={() => (ed.pictureComparing = false)} onpointerleave={() => (ed.pictureComparing = false)}
            onkeydown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); ed.pictureComparing = true; } }}
            onkeyup={() => (ed.pictureComparing = false)}>{@html ICONS.eye}{ta('pic.compare')}</button>
          {#if sectionChanged(pic.style, 'all')}
            <button type="button" class="ghost" data-tip={ta('tip.pic.resetAll')} onclick={() => ed.resetPicture('all')}>{ta('pic.resetAll')}</button>
          {/if}
          <button type="button" class="ghost pe-icon" data-tip={ta('ui.close')} aria-label={ta('ui.close')} onclick={() => ed.cancelPicture()}>{@html ICONS.cross}</button>
        </span>
      </header>

      <!-- The picture at its true shape, turned as the page draws it, with the frame's crop window and the focus point -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions (a canvas the pointer and the keys work on) -->
      <div class="pe-stage" bind:this={stageEl} tabindex="0" role="application" aria-label={ta('tip.pic.stage')} data-tip={ta('tip.pic.stage')}
        onpointerdown={startMove} onwheel={onWheel} onkeydown={onStageKey}>
        {#if shown.src && box.w > 0}
          <div class="pe-box" bind:this={boxEl} style:width="{box.w}px" style:height="{box.h}px" style:transform={boxTransform} style:--urd-color-accent={siteColor('accent')}>
            <img src={shown.src} alt="" draggable="false" style:filter={pictureFilter(style, { duotone: duotoneUrl(style.duotone) })}
              onload={(e) => { const i = e.currentTarget; if (i.naturalWidth && i.naturalHeight) ed.pictureNatural = i.naturalWidth / i.naturalHeight; }} />
            {#if style.look === 'vintage'}<span class="pe-layer urd-pic-look-vintage"></span>{/if}
            {#if style.overlay}<span class="pe-overlay" style:background={siteColor(style.overlay.color)} style:opacity={style.overlay.strength}></span>{/if}
            {#if win && !tools.frameless}
              <span class="pe-window" class:pe-round={tools.round || pic.ratio === 'circle'} style:left="{win.left * 100}%" style:top="{win.top * 100}%" style:width="{win.width * 100}%" style:height="{win.height * 100}%">
                <!-- The corners answer the keyboard too; the middles of the edges, whose work the corners do as well, only the pointer -->
                {#each tools.zoom === false ? [] : CROP_HANDLES as handle (handle.id)}
                  {@const corner = Boolean(handle.x && handle.y)}
                  <!-- svelte-ignore a11y_no_static_element_interactions, a11y_no_noninteractive_tabindex -->
                  <span class="pe-handle pe-{handle.id}" class:pe-edge={!corner} data-tip={ta(freeCrop ? 'tip.pic.crop' : 'tip.pic.cropKept')}
                    tabindex={corner ? 0 : undefined} role={corner ? 'button' : undefined} aria-label={corner ? cornerName(handle) : undefined}
                    onpointerdown={(e) => startCrop(e, handle)} onkeydown={corner ? (e) => onCornerKey(e, handle) : undefined}></span>
                {/each}
              </span>
            {/if}
          </div>
        {:else if !shown.src}
          <!-- No picture yet: the stage offers one -->
          <label class="ghost filepick pe-choose" data-tip={ta('tip.pic.upload')} onpointerdown={(e) => e.stopPropagation()}>{@html ICONS.image}{ta('ui.chooseImage')}
            <input type="file" accept="image/*" onchange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; ed.replacePicture(f); }} /></label>
        {/if}
      </div>

      <div class="pe-under">
        {#if tools.ratios}
          <div class="pe-chips" role="radiogroup" aria-label={ta('pic.shape')} data-tip={ta('tip.pic.ratio')}>
            {#each tools.ratios as r (r)}
              <button type="button" class="pe-chip" class:on={pic.ratio === r} role="radio" aria-checked={pic.ratio === r}
                disabled={r === 'original' && !ed.pictureNatural}
                onclick={() => ed.changePicture({ ratio: r })}>{ratioLabel(r)}</button>
            {/each}
          </div>
        {/if}
        {#if tools.fit}
          <div class="pe-chips" role="radiogroup" aria-label={ta('lbl.imageFit')}>
            <button type="button" class="pe-chip" class:on={pic.fit === 'cover'} role="radio" aria-checked={pic.fit === 'cover'} data-tip={ta('opt.fitFrame.cover')} onclick={() => ed.changePicture({ fit: 'cover' })}>{ta('pic.fit.cover')}</button>
            <button type="button" class="pe-chip" class:on={pic.fit === 'contain'} role="radio" aria-checked={pic.fit === 'contain'} data-tip={ta('opt.fitFrame.contain')} onclick={() => ed.changePicture({ fit: 'contain' })}>{ta('pic.fit.contain')}</button>
          </div>
        {/if}
        {#if !tools.frameless && tools.zoom !== false}
          <label class="pe-slider" data-tip={ta('tip.pic.zoom')}><span>{ta('lbl.zoom')}</span>
            <Slider min={1} max={PICTURE_BOUNDS.zoom.max} step={0.01} value={pic.style.zoom} oninput={slide('zoom')} onchange={settle} />
            <StepField value={pic.style.zoom} min={1} max={PICTURE_BOUNDS.zoom.max} step={0.05} decimals={2} label={ta('lbl.zoom')} onchange={(v) => nudge({ zoom: v })} /></label>
        {/if}
      </div>

      <aside class="pe-tools">
        {#if tools.look !== false}
          <section class="pe-sec">
            <div class="pe-sec-t"><span>{ta('pic.sec.look')}</span>{#if sectionChanged(pic.style, 'look')}<button type="button" class="linkish" data-tip={ta('tip.pic.reset')} onclick={() => ed.resetPicture('look')}>{ta('pic.reset')}</button>{/if}</div>
            <div class="pe-looks" role="radiogroup" aria-label={ta('pic.sec.look')}>
              {#each tools.looks ?? PICTURE_LOOKS as look (look)}
                <button type="button" class="pe-look" class:on={pic.style.look === look} role="radio" aria-checked={pic.style.look === look} onclick={() => ed.changePicture({ style: { look } })}>
                  <span class="pe-look-pic pic">
                    {#if pic.src}<img src={pic.src} alt="" draggable="false" style:filter={look === 'duotone' ? duotoneUrl(pic.style.duotone) || LOOK_FILTERS.duotone : LOOK_FILTERS[look]} />{/if}
                    {#if look === 'vintage'}<span class="pe-layer urd-pic-look-vintage" style:--urd-color-accent={siteColor('accent')}></span>{/if}
                    {#if pic.style.look === look}<ChosenTick />{/if}
                  </span>
                  <span class="pe-look-name">{ta(`opt.galleryTone.${look}`)}</span>
                </button>
              {/each}
            </div>
            {#if pic.style.look === 'duotone'}
              <!-- The duotone's two colours: the shadows and the highlights -->
              {#each [['dark', 'pic.duo.dark', 'tip.pic.duo.dark'], ['light', 'pic.duo.light', 'tip.pic.duo.light']] as [end, label, tip] (end)}
                <div class="pe-duo" role="radiogroup" aria-label={ta(label)} data-tip={ta(tip)}>
                  <span class="pe-duo-label">{ta(label)}</span>
                  {#each DUO_COLORS as [color, name] (color)}
                    <button type="button" class="pe-swatch pic" class:on={pic.style.duotone[end] === color} role="radio" aria-checked={pic.style.duotone[end] === color}
                      style:background={siteColor(color)} data-tip={ta(name)} aria-label={ta(name)}
                      onclick={() => ed.changePicture({ style: { duotone: { ...pic.style.duotone, [end]: color } } })}>{#if pic.style.duotone[end] === color}<ChosenTick small />{/if}</button>
                  {/each}
                  <!-- Any colour: the picker, marked as chosen while the colour is none of the swatches -->
                  <span class="pe-own pic" class:on={!DUO_COLORS.some(([c]) => c === pic.style.duotone[end])} data-tip={ta('pic.ownColour')}>
                    {#if !DUO_COLORS.some(([c]) => c === pic.style.duotone[end])}<ChosenTick small />{/if}
                    <ColorPicker value={pic.style.duotone[end]} tokens={ed.themeSwatches()} label={ta('pic.ownColour')}
                      onchange={(v) => { const c = pickedColour(v); if (c) ed.changePicture({ style: { duotone: { ...pic.style.duotone, [end]: c } } }); }} />
                  </span>
                </div>
              {/each}
            {/if}
          </section>
        {/if}

        {#if tools.turn !== false}
          <section class="pe-sec">
            <div class="pe-sec-t"><span>{ta('pic.sec.turn')}</span>{#if sectionChanged(pic.style, 'turn')}<button type="button" class="linkish" data-tip={ta('tip.pic.reset')} onclick={() => ed.resetPicture('turn')}>{ta('pic.reset')}</button>{/if}</div>
            <div class="pe-row">
              <button type="button" class="ghost pe-icon" data-tip={ta('pic.rotateLeft')} aria-label={ta('pic.rotateLeft')} onclick={() => ed.changePicture({ style: { rotate: turned(pic.style.rotate, -1) } })}>{@html ICONS.rotateLeft}</button>
              <button type="button" class="ghost pe-icon" data-tip={ta('pic.rotateRight')} aria-label={ta('pic.rotateRight')} onclick={() => ed.changePicture({ style: { rotate: turned(pic.style.rotate, 1) } })}>{@html ICONS.rotateRight}</button>
              <button type="button" class="ghost pe-icon" class:on={pic.style.flipX} aria-pressed={pic.style.flipX} data-tip={ta('pic.flipX')} aria-label={ta('pic.flipX')} onclick={() => ed.changePicture({ style: { flipX: !pic.style.flipX } })}>{@html ICONS.flipX}</button>
              <button type="button" class="ghost pe-icon" class:on={pic.style.flipY} aria-pressed={pic.style.flipY} data-tip={ta('pic.flipY')} aria-label={ta('pic.flipY')} onclick={() => ed.changePicture({ style: { flipY: !pic.style.flipY } })}>{@html ICONS.flipY}</button>
            </div>
            <label class="pe-slider" data-tip={ta('tip.pic.straighten')}><span>{ta('pic.straighten')}</span>
              <Slider min={PICTURE_BOUNDS.straighten.min} max={PICTURE_BOUNDS.straighten.max} step={0.5} value={pic.style.straighten} oninput={slide('straighten')} onchange={settle} />
              <StepField value={pic.style.straighten} min={PICTURE_BOUNDS.straighten.min} max={PICTURE_BOUNDS.straighten.max} step={0.5} decimals={1} unit="°" label={ta('pic.straighten')} onchange={(v) => nudge({ straighten: v })} /></label>
          </section>
        {/if}

        {#if tools.adjust !== false}
          <section class="pe-sec">
            <div class="pe-sec-t"><span>{ta('pic.sec.adjust')}</span>{#if sectionChanged(pic.style, 'adjust')}<button type="button" class="linkish" data-tip={ta('tip.pic.reset')} onclick={() => ed.resetPicture('adjust')}>{ta('pic.reset')}</button>{/if}</div>
            {#each [['brightness', 'lbl.brightness'], ['contrast', 'lbl.contrast'], ['saturate', 'lbl.saturate']] as [key, label] (key)}
              <label class="pe-slider" data-tip={ta(`tip.image.${key}`)}><span>{ta(label)}</span>
                <Slider min={0} max={2} step={0.01} value={pic.style[key]} oninput={slide(key)} onchange={settle} />
                <StepField value={pic.style[key]} min={0} max={2} scale={100} unit="%" label={ta(label)} onchange={(v) => nudge({ [key]: v })} /></label>
            {/each}
            <label class="pe-slider" data-tip={ta('tip.pic.blur')}><span>{ta('lbl.blur')}</span>
              <Slider min={0} max={PICTURE_BOUNDS.blur.max} step={0.5} value={pic.style.blur} oninput={slide('blur')} onchange={settle} />
              <StepField value={pic.style.blur} min={0} max={PICTURE_BOUNDS.blur.max} step={0.5} decimals={1} unit="px" label={ta('lbl.blur')} onchange={(v) => nudge({ blur: v })} /></label>
          </section>
        {/if}

        {#if tools.corners && pic.ratio !== 'circle'}
          <section class="pe-sec">
            <div class="pe-sec-t"><span>{ta('pic.sec.corners')}</span></div>
            <div class="pe-chips" role="radiogroup" aria-label={ta('pic.sec.corners')}>
              {#each [['', 'common.none'], ['sm', 'opt.size.sm'], ['md', 'opt.radius.md']] as [r, label] (r)}
                <button type="button" class="pe-chip" class:on={pic.radius === r} role="radio" aria-checked={pic.radius === r} onclick={() => ed.changePicture({ radius: r })}>{ta(label)}</button>
              {/each}
            </div>
          </section>
        {/if}

        {#if tools.overlay}
          <section class="pe-sec">
            <div class="pe-sec-t"><span>{ta('pic.sec.overlay')}</span>{#if sectionChanged(pic.style, 'overlay')}<button type="button" class="linkish" data-tip={ta('tip.pic.reset')} onclick={() => ed.resetPicture('overlay')}>{ta('pic.reset')}</button>{/if}</div>
            <div class="pe-row" role="radiogroup" aria-label={ta('pic.sec.overlay')}>
              <button type="button" class="pe-swatch pe-none pic" class:on={!pic.style.overlay} role="radio" aria-checked={!pic.style.overlay} data-tip={ta('common.none')} aria-label={ta('common.none')} onclick={() => ed.changePicture({ style: { overlay: null } })}>{#if !pic.style.overlay}<ChosenTick small />{/if}</button>
              {#each OVERLAY_COLORS as color (color)}
                <button type="button" class="pe-swatch pic" class:on={pic.style.overlay?.color === color} role="radio" aria-checked={pic.style.overlay?.color === color}
                  style:background={siteColor(color)} data-tip={ta(`color.${color}`)} aria-label={ta(`color.${color}`)}
                  onclick={() => ed.changePicture({ style: { overlay: { color, strength: pic.style.overlay?.strength ?? 0.35 } } })}>{#if pic.style.overlay?.color === color}<ChosenTick small />{/if}</button>
              {/each}
              <span class="pe-own pic" class:on={Boolean(pic.style.overlay) && !OVERLAY_COLORS.includes(pic.style.overlay.color)} data-tip={ta('pic.ownColour')}>
                {#if pic.style.overlay && !OVERLAY_COLORS.includes(pic.style.overlay.color)}<ChosenTick small />{/if}
                <ColorPicker value={pic.style.overlay?.color ?? '#000000'} tokens={ed.themeSwatches()} label={ta('pic.ownColour')}
                  onchange={(v) => { const c = pickedColour(v); if (c) ed.changePicture({ style: { overlay: { color: c, strength: pic.style.overlay?.strength ?? 0.35 } } }); }} />
              </span>
            </div>
            {#if pic.style.overlay}
              <label class="pe-slider" data-tip={ta('tip.pic.overlayStrength')}><span>{ta('lbl.strength')}</span>
                <Slider min={0.05} max={1} step={0.01} value={pic.style.overlay.strength}
                  oninput={(e) => ed.changePicture({ style: { overlay: { color: pic.style.overlay.color, strength: Number(e.target.value) } } }, { gesture: true })} onchange={settle} />
                <StepField value={pic.style.overlay.strength} min={0.05} max={1} scale={100} unit="%" label={ta('lbl.strength')} onchange={(v) => nudge({ overlay: { color: pic.style.overlay.color, strength: v } })} /></label>
            {/if}
          </section>
        {/if}

        {#if tools.alt}
          <section class="pe-sec">
            <div class="pe-sec-t"><span>{ta('pic.sec.text')}</span></div>
            <label class="pe-text" data-tip={ta('tip.image.alt')}><span>{ta('lbl.description')}</span>
              <textarea rows="2" value={pic.alt} placeholder={ta('ph.altText')}
                oninput={(e) => ed.changePicture({ alt: e.target.value }, { gesture: true })} onchange={settle}></textarea></label>
          </section>
        {/if}

        {#if pic.src && ((budget > 0 && fileBytes != null) || sharp || drawing)}
          <section class="pe-sec">
            <div class="pe-sec-t"><span>{ta('pic.sec.size')}</span></div>
            {#if fileBytes != null && budget > 0}
              <div class="pe-budget" class:over={overBudget} data-tip={ta('tip.pic.budget')}>
                <span>{ta('pic.size.weight', { kb: Math.max(1, Math.round(fileBytes / 1000)), budget: Math.round(budget / 1000) })}</span>
                <span class="pe-meter" aria-hidden="true"><span style:width="{Math.min(100, (fileBytes / budget) * 100)}%"></span></span>
              </div>
              {#if overBudget && !drawing}
                <button type="button" class="ghost pe-shrink" data-tip={ta('tip.pic.shrink')} onclick={() => ed.shrinkPicture()}>{ta('pic.shrink')}</button>
              {/if}
            {/if}
            {#if drawing}
              <span class="pe-sharp ok">{@html ICONS.check}{ta('pic.sharp.drawing')}</span>
            {:else if sharp}
              <span class="pe-sharp" class:ok={sharp.sharp} data-tip={sharp.sharp ? ta('tip.pic.sharp.yes') : ta('tip.pic.sharp.no', { w: naturalPx.width, drawn: sharp.drawnWidth })}>{@html sharp.sharp ? ICONS.check : ICONS.warn}{sharp.sharp ? ta('pic.sharp.yes') : ta('pic.sharp.no', { w: naturalPx.width, drawn: sharp.drawnWidth })}</span>
            {/if}
          </section>
        {/if}
      </aside>

      <footer class="pe-foot">
        {#if pic.src && !tools.handed && tools.removable !== false && !(tools.bake && target.fresh)}
          <button type="button" class="ghost action danger" onclick={() => ed.removePicture()}>{@html ICONS.bin} {ta('ui.remove')}</button>
        {/if}
        {#if target.kind === 'gallery' && ed.pictureGalleryCount > 1}
          <button type="button" class="ghost" data-tip={ta('tip.pic.applyAll')} onclick={() => ed.applyPictureToAll()}>{ta('pic.applyAll')}</button>
        {/if}
        <label class="ghost filepick pe-upload" data-tip={ta('tip.pic.upload')}>{@html ICONS.upload}{pic.src ? ta('pic.upload') : ta('ui.chooseImage')}
          <input type="file" accept="image/*" onchange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; ed.replacePicture(f); }} /></label>
        <button type="button" class="ghost pe-cancel" onclick={() => ed.cancelPicture()}>{ta('confirm.cancel')}</button>
        <button type="button" class="primary pe-done" disabled={ed.pictureBaking} onclick={() => ed.donePicture()}>{ta('pic.done')}</button>
      </footer>
    </div>
  </dialog>
{/if}

<style>
  /* The dialog covers the window over a dimmed backdrop; the card is the editor's face */
  .pe {
    /* The window is the container its narrow layout asks, its own width at any «Text size» */
    container: urd-window / inline-size;
    position: fixed;
    inset: 0;
    box-sizing: border-box;
    width: calc(100vw / var(--urd-zoom-here));
    max-width: none;
    height: calc(100vh / var(--urd-zoom-here));
    max-height: none;
    margin: 0;
    padding: calc(2.5vh / var(--urd-zoom-here)) calc(2.5vw / var(--urd-zoom-here));
    color: inherit;
    background: transparent;
    border: 0;
  }

  .pe[open] {
    display: grid;
  }

  .pe::backdrop {
    background: var(--urd-scrim);
  }

  .pe-card {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 21rem;
    grid-template-rows: auto minmax(0, 1fr) auto auto;
    min-height: 0;
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-wash-4);
    border-radius: 12px;
    box-shadow: var(--urd-shadow-window);
    overflow: hidden;
  }

  .pe-head {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.6rem 0.8rem 0.6rem 1.1rem;
    border-bottom: 1px solid var(--urd-wash-3);
  }

  .pe-head b {
    font-size: 1rem;
  }

  .pe-acts {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  .pe-icon {
    display: grid;
    place-items: center;
    width: 2.1rem;
    height: 2.1rem;
    padding: 0;
  }

  .pe-icon.on {
    border-color: var(--urd-color-accent);
    background: color-mix(in srgb, var(--urd-color-accent) 18%, transparent);
  }

  .pe-hold {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .pe-hold[aria-pressed='true'] {
    background: var(--urd-color-chosen);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
  }

  /* The stage: a checked ground the picture stands on, the picture as large as it allows */
  .pe-stage {
    grid-column: 1;
    grid-row: 2;
    position: relative;
    min-height: 0;
    overflow: hidden;
    cursor: move;
    touch-action: none;
    background: conic-gradient(rgb(255 255 255 / 5%) 25%, transparent 0 50%, rgb(255 255 255 / 5%) 0 75%, transparent 0) 0 0 / 20px 20px;
  }

  /* The stage's focus: a white line in a near-black casing, over the darkened picture */
  .pe-stage:focus-visible {
    outline: none !important;
  }

  .pe-stage:focus-visible::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    box-shadow: inset 0 0 0 2px var(--urd-handle-dark), inset 0 0 0 4px var(--urd-handle-light), inset 0 0 0 5.5px var(--urd-handle-dark);
    pointer-events: none;
  }

  .pe-box {
    position: absolute;
    left: 50%;
    top: 50%;
    isolation: isolate;
    user-select: none;
  }

  .pe-box img {
    display: block;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .pe-layer,
  .pe-overlay {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  /* The frame's view, which is dragged to choose what shows: the rest of the picture darkened around it, the thirds inside */
  .pe-window {
    position: absolute;
    box-sizing: border-box;
    border: 2px solid #fff;
    box-shadow: 0 0 0 100vmax rgb(0 0 0 / 50%);
    pointer-events: none;
    background:
      linear-gradient(90deg, transparent calc(33.33% - 0.5px), rgb(255 255 255 / 45%) 0 calc(33.33% + 0.5px), transparent 0 calc(66.66% - 0.5px), rgb(255 255 255 / 45%) 0 calc(66.66% + 0.5px), transparent 0),
      linear-gradient(180deg, transparent calc(33.33% - 0.5px), rgb(255 255 255 / 45%) 0 calc(33.33% + 0.5px), transparent 0 calc(66.66% - 0.5px), rgb(255 255 255 / 45%) 0 calc(66.66% + 0.5px), transparent 0);
  }

  .pe-window.pe-round {
    border-radius: 50%;
  }

  .pe-choose {
    position: absolute;
    left: 50%;
    top: 50%;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    transform: translate(-50%, -50%);
    cursor: pointer;
  }

  /* A handle is near-black with a white line in a near-black casing, so it shows over any picture */
  .pe-handle {
    --urd-line: var(--urd-handle-dark);
    --urd-line-w: 1.5px;
    --urd-line-in: 0px;
    position: absolute;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--urd-handle-dark);
    box-shadow: inset 0 0 0 2px var(--urd-handle-light);
    outline: 1.5px solid var(--urd-handle-dark);
    pointer-events: auto;
  }

  /* At the keyboard's focus a corner is white and half larger, with a dark dot in its middle */
  .pe-handle:focus-visible {
    z-index: 1;
    background: radial-gradient(circle, var(--urd-handle-dark) 2.4px, var(--urd-handle-light) 2.9px);
    transform: scale(1.57);
  }

  .pe-tl { left: -8px; top: -8px; cursor: nwse-resize; }
  .pe-br { right: -8px; bottom: -8px; cursor: nwse-resize; }
  .pe-tr { right: -8px; top: -8px; cursor: nesw-resize; }
  .pe-bl { left: -8px; bottom: -8px; cursor: nesw-resize; }

  /* The middles of the edges: a bar along its edge, moving that edge alone */
  .pe-handle.pe-edge {
    border-radius: 999px;
    box-shadow: inset 0 0 0 1.5px var(--urd-handle-light);
  }

  .pe-t, .pe-b {
    left: calc(50% - 12px);
    width: 24px;
    height: 8px;
    cursor: ns-resize;
  }

  .pe-t { top: -5px; }
  .pe-b { bottom: -5px; }

  .pe-l, .pe-r {
    top: calc(50% - 12px);
    width: 8px;
    height: 24px;
    cursor: ew-resize;
  }

  .pe-l { left: -5px; }
  .pe-r { right: -5px; }

  /* In forced colours the crop window and its handles keep the two colours that show over any picture, and the stage's focus is the system's highlight */
  @media (forced-colors: active) {
    .pe-window {
      forced-color-adjust: none;
    }

    .pe-stage:focus-visible::after {
      border: 3px solid Highlight;
    }
  }

  .pe-under {
    grid-column: 1;
    grid-row: 3;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem 1.2rem;
    padding: 0.7rem 1.1rem;
    border-top: 1px solid var(--urd-wash-3);
  }

  .pe-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .pe-chip {
    padding: 0.3rem 0.7rem;
    font-size: 0.85rem;
    border-radius: 999px;
  }

  .pe-chip.on {
    border-color: var(--urd-color-accent);
    background: color-mix(in srgb, var(--urd-color-accent) 18%, transparent);
  }

  .pe-slider {
    display: grid;
    grid-template-columns: 6rem minmax(0, 1fr) 5.2rem;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.85rem;
    min-width: 14rem;
  }

  .pe-under .pe-slider {
    grid-template-columns: auto minmax(8rem, 14rem) 5.2rem;
  }

  .pe-duo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.85rem;
  }

  .pe-duo-label {
    flex-basis: 100%;
  }

  .pe-text textarea {
    box-sizing: border-box;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid var(--urd-color-edge);
    border-radius: 6px;
    padding: 0.3rem 0.45rem;
  }

  .pe-tools {
    grid-column: 2;
    grid-row: 2 / 4;
    display: grid;
    align-content: start;
    min-height: 0;
    overflow-y: auto;
    border-left: 1px solid var(--urd-wash-3);
    scrollbar-width: thin;
  }

  .pe-sec {
    display: grid;
    gap: 0.6rem;
    padding: 0.9rem 1.1rem;
    border-bottom: 1px solid var(--urd-wash-3);
  }

  .pe-sec-t {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.6rem;
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    color: var(--urd-color-quiet);
    word-spacing: var(--urd-small-word);
  }

  .pe-sec-t .linkish {
    font-size: 0.8rem;
    letter-spacing: 0;
    text-transform: none;
  }

  .pe-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }

  .pe-looks {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.75rem;
  }

  .pe-look {
    display: grid;
    gap: 0.4rem;
    padding: 0;
    font-size: var(--urd-text-small);
    text-align: center;
    background: none;
    border: 0;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .pe-look.on .pe-look-name {
    font-weight: 600;
  }

  .pe-look-pic {
    display: block;
    aspect-ratio: 1;
    isolation: isolate;
    border-radius: 6px;
  }

  .pe-look-pic img {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    object-fit: cover;
  }

  .pe-swatch {
    width: 1.9rem;
    height: 1.9rem;
    padding: 0;
    border: 1px solid var(--urd-color-edge);
    border-radius: 50%;
  }

  /* The own colour: the picker in a swatch's place */
  .pe-own {
    display: inline-grid;
    flex: none;
    width: 1.9rem;
    height: 1.9rem;
    border-radius: 50%;
  }

  /* Round like the swatches beside it */
  .pe-own :global(.cp-swatch:not(.cp-pop *)) {
    width: 1.9rem;
    height: 1.9rem;
    border-radius: 50%;
  }

  /* Until an own colour is chosen the picker shows the colour wheel, not a swatch that is already beside it */
  .pe-own:not(.on) :global(.cp-swatch:not(.cp-pop *)) {
    background: conic-gradient(#f44, #fd3, #4d4, #3dd, #44f, #d4d, #f44) !important;
  }

  /* «None»: a ring with a stroke across */
  .pe-none {
    background: linear-gradient(135deg, transparent calc(50% - 1px), color-mix(in srgb, var(--urd-color-text) 60%, transparent) 0 calc(50% + 1px), transparent 0);
  }

  .pe-text {
    display: grid;
    gap: 0.35rem;
    font-size: 0.85rem;
  }

  .pe-text textarea {
    resize: vertical;
  }

  /* Size: the file's weight on a meter against its budget, red over it, and the sharpness with its mark */
  .pe-budget {
    display: grid;
    gap: 0.3rem;
    font-size: 0.85rem;
    font-variant-numeric: tabular-nums;
  }

  .pe-meter {
    display: block;
    height: 0.35rem;
    border-radius: 999px;
    background: var(--urd-wash-3);
    overflow: hidden;
  }

  .pe-meter > span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--urd-color-accent);
  }

  .pe-budget.over {
    color: var(--urd-color-error);
  }

  .pe-budget.over .pe-meter > span {
    background: var(--urd-color-error);
  }

  .pe-shrink {
    justify-self: start;
  }

  .pe-sharp {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.85rem;
    color: var(--urd-color-error);
  }

  .pe-sharp.ok {
    color: var(--urd-color-ok);
  }

  .pe-sharp :global(svg) {
    flex: none;
  }

  .pe-foot {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.6rem;
    padding: 0.7rem 1.1rem;
    border-top: 1px solid var(--urd-wash-3);
  }

  .pe-foot > :first-child {
    margin-right: auto;
  }

  .pe-upload {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .pe-done,
  .pe-cancel {
    min-width: 6rem;
  }

  /* A narrow window: the tools under the picture */
  @container urd-window (max-width: 760px) {
    .pe-card {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto minmax(14rem, 1fr) auto minmax(0, 40%) auto;
    }

    .pe-tools {
      grid-column: 1;
      grid-row: 4;
      border-left: 0;
      border-top: 1px solid var(--urd-wash-3);
    }
  }
</style>
