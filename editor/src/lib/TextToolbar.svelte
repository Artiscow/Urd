<script>
  /* The text bar over the stage: each tool is sent to the preview as a command on its selection, and a press keeps the focus in the text. */
  import { getContext } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  import { fontChoices } from '$engine/fonts.js';
  import { SIZE_MIN, SIZE_MAX, LINE_HEIGHTS } from '$engine/text-typo.js';
  import { GLYPH_CATEGORIES, readRecentGlyphs, saveRecentGlyph } from '$engine/glyphs.js';
  import Button from './kit/Button.svelte';
  import Dropdown from './kit/Dropdown.svelte';
  import ColorPicker from './kit/ColorPicker.svelte';
  import IconButton from './kit/IconButton.svelte';
  import NumberField from './kit/NumberField.svelte';
  import { placeClearOf } from './menu-place.js';
  import { chromeZoom } from './chrome-zoom.js';
  import { textBarState as bar } from '../state/text-bar.svelte.js';
  import { canvasBarState } from '../state/canvas-bar.svelte.js';
  import { menuMotion, rowMotion } from './motion.svelte.js';
  import { chromeZoomState } from './zoom-state.svelte.js';
  import { adminIcon } from '$engine/admin-icons.js';

  const ed = getContext('urd-editor');

  const PALETTE = adminIcon('textColour');
  const SPACING = adminIcon('lineHeight');
  const OUTDENT = adminIcon('outdent');
  const INDENT = adminIcon('indent');
  const QUOTE = adminIcon('blockquote');
  const GLYPH = adminIcon('glyph');
  const LINK = adminIcon('link');
  const CLEAR = adminIcon('clearFormat');
  const ALIGNS = [
    ['justifyLeft', 'tt.alignLeft', adminIcon('textLeft')],
    ['justifyCenter', 'tt.alignCenter', adminIcon('textCentre')],
    ['justifyRight', 'tt.alignRight', adminIcon('textRight')],
    ['justifyFull', 'tt.alignJustify', adminIcon('textJustify')],
  ];
  const UL = adminIcon('bullets');
  const SUP = adminIcon('superscript');
  const SUB = adminIcon('subscript');
  const HL_A = adminIcon('textA');
  const OL = adminIcon('numbers');

  const levels = [['p', ta('tt.paragraph')], ...[1, 2, 3, 4, 5, 6].map((n) => [`h${n}`, ta('tt.headingN', { n })])];
  const fonts = fontChoices(ta, [['', ta('tt.inheritFont')]]);
  const lhFormat = new Intl.NumberFormat(adminLang(), { minimumFractionDigits: 1, maximumFractionDigits: 2 });

  let barEl = $state(null);
  let w = $state(0);
  let h = $state(0);
  /** The sub-row standing open under the bar's rows: the colours, the spacing or the glyphs. */
  let sub = $state(null);
  /** The letter spacing last given here, for the field to step from; the selection's own is not known. */
  let letterSpacing = $state(null);
  /** The colour and the highlight last picked here, which the pickers open on where the selection's own are not known. */
  let ownColour = $state('#ffffff');
  let ownHighlight = $state('#ffe066');
  let recent = $state(readRecentGlyphs());
  /** Counted up when the window or the stage changes size, or the stage is panned, so the bar's place is reckoned again. */
  let resized = $state(0);
  /** The chrome's zoom: the bar is placed on screen and set in its own px. */
  const zoom = chromeZoomState();

  const sel = $derived(bar.selection);
  const open = $derived(Boolean(bar.blockId && bar.rect && sel && ed.chromeVisible && !ed.looking));
  const swatch = (name) => ed.themeSwatches().find(([token]) => token === name)?.[1] ?? 'transparent';
  /** The site's own text on its accent, or black or white by the accent's contrast where the theme sets none. */
  const accentInk = () => ed.themeSwatches().find(([token]) => token === 'accent-text')?.[1] ?? ed.readableOn(swatch('accent'));

  /** The stage's box on screen, short of a panel that lies over its left side in the tablet layout. */
  function stageOf(wrap) {
    const { left, top, right, bottom } = wrap.getBoundingClientRect();
    const over = ed.tabletLayout && ed.activePanel && ed.activePanel !== 'properties' ? (ed.panelEl?.getBoundingClientRect().width ?? 0) : 0;
    return { left: left + over, top, right, bottom, width: right - left - over };
  }

  /** The bar's place in the window: the block's box from the canvas's px through the canvas's place and zoom, beside the canvas or above the block. */
  const place = $derived.by(() => {
    void resized;
    const frame = ed.iframeEl;
    const wrap = ed.frameWrapEl;
    if (!open || !frame || !wrap) return null;
    const ir = frame.getBoundingClientRect();
    const stage = stageOf(wrap);
    const s = ed.scale || 1;
    const z = zoom.value;
    const r = bar.rect;
    const block = { left: ir.left + s * r.left, top: ir.top + s * r.top, right: ir.left + s * r.right, bottom: ir.top + s * r.bottom };
    const canvas = { left: Math.max(ir.left, stage.left), right: Math.min(ir.right, stage.right) };
    // In the phone view the block's and the section's bars stand by the canvas too (CanvasBar.svelte): the text bar stands clear of them.
    const at = placeClearOf(block, { w: (w || 440) * z, h: (h || 120) * z }, canvas, stage, [canvasBarState.placed, canvasBarState.sectionPlaced, canvasBarState.navPlaced]);
    // Placed on screen, set in the bar's own zoomed px.
    return { left: at.left / z, top: at.top / z };
  });

  /** The least room beside the phone the bar stands in. */
  const BESIDE_MIN = 300;
  /** The widest the bar may stand, in its own px: the room beside the canvas when it stands beside the phone, else the stage's width. */
  const roomFor = $derived.by(() => {
    void resized;
    const frame = ed.iframeEl;
    const wrap = ed.frameWrapEl;
    if (!open || !frame || !wrap) return BESIDE_MIN;
    const ir = frame.getBoundingClientRect();
    const stage = stageOf(wrap);
    const z = zoom.value;
    // The room placeTextBar asks of a bar beside the canvas: its box, the gap to the canvas and the margin to the stage's edge, a pixel to spare.
    const beside = Math.floor(Math.max(Math.max(ir.left, stage.left) - stage.left, stage.right - Math.min(ir.right, stage.right)) - 22);
    return beside >= BESIDE_MIN * z ? beside / z : Math.floor(stage.width - 16) / z;
  });

  /** The width that holds the tools' groups in two even lines, the bar's own edges included, in px; 0 until measured. */
  let twoLines = $state(0);

  /** The bar's padding and border on either side together, which its width holds beside the tools (box-sizing: border-box), a pixel to spare. */
  const BAR_EDGES = 15;

  /**
   * The tools' groups flow in even lines, split where the longer of two lines is shortest; a group that opens a line hides its divider, keeping its room.
   */
  function markLineStarts(node) {
    const mark = () => {
      const groups = [...node.querySelectorAll('.tb-group')];
      const z = chromeZoom();
      const widths = groups.map((group) => group.getBoundingClientRect().width / z + (Number.parseFloat(getComputedStyle(group).marginLeft) || 0));
      const total = widths.reduce((sum, w) => sum + w, 0);
      let first = 0;
      let best = total;
      for (const w of widths.slice(0, -1)) {
        first += w;
        best = Math.min(best, Math.max(first, total - first));
      }
      const wanted = Math.ceil(best) + BAR_EDGES;
      if (total && wanted !== twoLines) twoLines = wanted;
      let top = null;
      for (const group of groups) {
        const at = group.offsetTop;
        group.classList.toggle('tb-line-start', top !== null && at > top + 2);
        top = at;
      }
    };
    // The groups are watched too: a group grows or shrinks with what it shows (the font's name) while the tools' box keeps its width.
    const ro = new ResizeObserver(mark);
    ro.observe(node);
    for (const group of node.querySelectorAll('.tb-group')) ro.observe(group);
    mark();
    return () => ro.disconnect();
  }

  // The text's writing changed: the sub-row closes.
  $effect(() => {
    void bar.blockId;
    sub = null;
    letterSpacing = null;
  });

  $effect(() => {
    const wrap = ed.frameWrapEl;
    const onMove = () => { resized += 1; };
    window.addEventListener('resize', onMove);
    wrap?.addEventListener('scroll', onMove, { passive: true });
    const ro = wrap ? new ResizeObserver(onMove) : null;
    ro?.observe(wrap);
    return () => {
      window.removeEventListener('resize', onMove);
      wrap?.removeEventListener('scroll', onMove);
      ro?.disconnect();
    };
  });

  // A press in the editor outside the bar and its pickers ends the writing, as a press elsewhere on the canvas does.
  $effect(() => {
    if (!open) return;
    const press = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target || barEl?.contains(target) || target.closest('.pop, dialog')) return;
      bar.end();
    };
    document.addEventListener('pointerdown', press, true);
    return () => document.removeEventListener('pointerdown', press, true);
  });

  /** A press on the bar keeps the focus where it is, so the text keeps its caret; its fields take it. */
  function keepFocus(event) {
    if (event.target instanceof Element && event.target.closest('input, textarea')) return;
    event.preventDefault();
  }

  const toggle = (name) => { sub = sub === name ? null : name; };
  const pressed = (cmd) => Boolean(sel?.marks?.[cmd]);

  /** Whether the focus stands in the bar, where a step by the keys leaves it; an arrow pressed with the mouse leaves it in the text. */
  const inBar = () => Boolean(barEl?.contains(document.activeElement));
  /** The focus back to the text, for the owner to go on typing. */
  const toText = () => bar.run('focus', null, true);

  /** The size typed; an emptied one is a step of its own, so that one undo brings the size back. */
  function setSize(n) {
    if (n === null) ed.ownStepNext(`edit:${ed.viewMode === 'mobile' ? 'phone-words-' : ''}${bar.blockId}`);
    bar.run('size', n ?? '');
  }

  function glyph(value) {
    bar.run('glyph', value, true);
    saveRecentGlyph(value);
    recent = readRecentGlyphs();
  }
</script>

{#if open && place}
  <!-- The bar holds the mouse's press so the text keeps its focus; its tools are buttons and fields of their own -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div class="text-bar" role="toolbar" aria-label={ta('tt.toolbar')} tabindex="-1" bind:this={barEl} bind:offsetWidth={w} bind:offsetHeight={h}
    style="left: {place.left}px; top: {place.top}px; max-width: min({twoLines ? Math.min(roomFor, twoLines) : roomFor}px, calc(100vw / var(--urd-zoom-here) - 16px))" onmousedown={keepFocus} transition:menuMotion>
    <div class="tb-tools" {@attach markLineStarts}>
    <div class="tb-row">
      <span class="tb-group">
        <span class="tb-pick"><Dropdown value={sel.level} options={levels} title={ta('tt.level')} onchange={(v) => bar.run('level', v, true)} /></span>
        <span class="tb-pick"><Dropdown value={sel.font} options={fonts} title={ta('tt.fontTitle')} onchange={(v) => bar.run('font', v, true)} /></span>
      </span>
      <span class="tb-group">
        <NumberField min={SIZE_MIN} max={SIZE_MAX} empty="" value={sel.size} label={ta('tt.sizeTitle')}
          onchange={setSize} onstep={(n) => bar.run('sizeStep', n, !inBar())} onenter={toText} />
      </span>
    </div>
    <div class="tb-row">
      <span class="tb-group">
        <IconButton quiet icon={adminIcon('bold')} label={ta('tt.bold')} pressed={pressed('bold')} onclick={() => bar.run('mark', 'bold', true)} />
        <IconButton quiet icon={adminIcon('italic')} label={ta('tt.italic')} pressed={pressed('italic')} onclick={() => bar.run('mark', 'italic', true)} />
        <IconButton quiet icon={adminIcon('underline')} label={ta('tt.underline')} pressed={pressed('underline')} onclick={() => bar.run('mark', 'underline', true)} />
        <IconButton quiet icon={adminIcon('strike')} label={ta('tt.strike')} pressed={pressed('strikeThrough')} onclick={() => bar.run('mark', 'strikeThrough', true)} />
        <IconButton quiet icon={SUP} label={ta('tt.superscript')} pressed={pressed('superscript')} onclick={() => bar.run('mark', 'superscript', true)} />
        <IconButton quiet icon={SUB} label={ta('tt.subscript')} pressed={pressed('subscript')} onclick={() => bar.run('mark', 'subscript', true)} />
      </span>
      <span class="tb-group">
        <IconButton quiet icon={PALETTE} label={ta('tt.colors')} expanded={sub === 'colour'} onclick={() => toggle('colour')} />
      </span>
      <span class="tb-group">
        {#each ALIGNS as [cmd, key, icon] (cmd)}
          <IconButton quiet icon={icon} label={ta(key)} pressed={pressed(cmd)} onclick={() => bar.run('mark', cmd, true)} />
        {/each}
        <IconButton quiet icon={SPACING} label={ta('tt.spacing')} expanded={sub === 'spacing'} onclick={() => toggle('spacing')} />
      </span>
    </div>
    <div class="tb-row">
      <span class="tb-group">
        <IconButton quiet icon={UL} label={ta('tt.ul')} pressed={pressed('insertUnorderedList')} onclick={() => bar.run('mark', 'insertUnorderedList', true)} />
        <IconButton quiet icon={OL} label={ta('tt.ol')} pressed={pressed('insertOrderedList')} onclick={() => bar.run('mark', 'insertOrderedList', true)} />
        <IconButton quiet icon={OUTDENT} label={ta('tt.outdent')} onclick={() => bar.run('indent', -1, true)} />
        <IconButton quiet icon={INDENT} label={ta('tt.indent')} onclick={() => bar.run('indent', 1, true)} />
      </span>
      <span class="tb-group">
        <IconButton quiet icon={QUOTE} label={ta('tt.quote')} pressed={Boolean(sel.quote)} onclick={() => bar.run('quote', null, true)} />
        <IconButton quiet icon={GLYPH} label={ta('tt.glyphs')} expanded={sub === 'glyph'} onclick={() => toggle('glyph')} />
      </span>
      <span class="tb-group">
        <IconButton quiet icon={LINK} label={ta('tt.link')} disabled={!sel.linkable} onclick={() => bar.run('link')} />
        <IconButton quiet icon={CLEAR} label={ta('tt.clearFormat')} onclick={() => bar.run('clear', null, true)} />
      </span>
    </div>
    </div>
    {#if sub === 'colour'}
      <!-- The theme's text and accent colours keep following the theme in the words; a colour of its own is a fixed one -->
      <div class="tb-sub tb-colours" transition:rowMotion>
        <button type="button" class="tb-swatch pic" style="background: {swatch('text')}" data-tip={ta('tt.textColorTheme')} aria-label={ta('tt.textColorTheme')} onclick={() => bar.run('colour', 'text', true)}></button>
        <button type="button" class="tb-swatch pic" style="background: {swatch('accent')}" data-tip={ta('tt.accentColorTheme')} aria-label={ta('tt.accentColorTheme')} onclick={() => bar.run('colour', 'accent', true)}></button>
        <ColorPicker value={sel.colour || ownColour} tokens={ed.themeSwatches()} label={ta('tt.customTextColor')} onchange={(v) => { ownColour = v; bar.run('colour', v); }} />
        <span class="tb-sep" aria-hidden="true"></span>
        <IconButton quiet label={ta('tt.hlAccent')} onclick={() => bar.run('highlight', 'accent', true)}><span class="tb-hl" style="background: {swatch('accent')}; color: {accentInk()}">{@html HL_A}</span></IconButton>
        <ColorPicker value={sel.highlight || ownHighlight} tokens={ed.themeSwatches()} label={ta('tt.hlCustom')} onchange={(v) => { ownHighlight = v; bar.run('highlight', v); }} />
        <IconButton quiet label={ta('tt.hlNone')} onclick={() => bar.run('highlight', '', true)}><span class="tb-hl tb-hl-none">{@html HL_A}</span></IconButton>
      </div>
    {:else if sub === 'spacing'}
      <div class="tb-sub tb-spacing" transition:rowMotion>
        <span class="tb-label">{ta('tt.lineHeight')}</span>
        {#each LINE_HEIGHTS as [value] (value)}
          {@const label = value ? lhFormat.format(Number(value)) : ta('common.inherit')}
          <Button small data-tip={value ? ta('tt.lineHeightN', { label }) : ta('tt.inheritLh')} onclick={() => bar.run('lineHeight', value, true)}>{label}</Button>
        {/each}
        <span class="tb-sep" aria-hidden="true"></span>
        <span class="tb-label">{ta('tt.letterSpacing')}</span>
        <!-- The number stays as the selection moves on, so Enter gives it to the words selected now -->
        <NumberField min={-2} max={10} step={0.1} decimals={1} empty={ta('common.inherit')} value={letterSpacing} label={ta('tt.letterSpacingTitle')}
          onchange={(n) => { letterSpacing = n; bar.run('letterSpacing', n ?? ''); }} onenter={(isNew) => (isNew ? toText() : bar.run('letterSpacing', letterSpacing ?? '', true))} />
      </div>
    {:else if sub === 'glyph'}
      <div class="tb-sub tb-glyphs" transition:rowMotion>
        {#if recent.length}
          <div class="tb-glyphhead">{ta('common.recent')}</div>
          <div class="tb-glyphgrid">
            {#each recent as g, i (`${g}-${i}`)}<Button kind="quiet" data-tip={ta('tt.insert')} onclick={() => glyph(g)}>{g}</Button>{/each}
          </div>
        {/if}
        {#each GLYPH_CATEGORIES as [name, glyphs] (name)}
          <div class="tb-glyphhead">{ta(name)}</div>
          <div class="tb-glyphgrid">
            {#each glyphs.split(' ') as g, i (`${g}-${i}`)}<Button kind="quiet" data-tip={ta('tt.insert')} onclick={() => glyph(g)}>{g}</Button>{/each}
          </div>
        {/each}
      </div>
    {/if}
  </div>
{/if}

<style>
  .text-bar {
    position: fixed;
    z-index: 315;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    width: max-content;
    padding: 4px 6px;
    background: var(--urd-color-surface);
    color: var(--urd-color-text);
    border: 1px solid var(--urd-wash-4);
    border-radius: 8px;
    box-shadow: var(--urd-shadow-menu);
    font: 600 var(--urd-text-small)/1 var(--urd-font-ui);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    font-variant-numeric: tabular-nums;
  }

  /* The tools' groups in one flow, wrapping only where the bar's room ends; a row of the markup is no box of its own */
  .tb-tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    row-gap: 4px;
  }

  .tb-row {
    display: contents;
  }

  .tb-sub {
    border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent);
    padding-top: 4px;
    margin-top: 4px;
  }

  /* Groups wrap whole with a divider between; one that opens a line keeps its divider's room without the line */
  .tb-group {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    border-left: 1px solid color-mix(in srgb, currentColor 18%, transparent);
    padding-left: 6px;
    margin-left: 2px;
  }

  .tb-row:first-child > .tb-group:first-child {
    border-left: 0;
    padding-left: 0;
    margin-left: 0;
  }

  .tb-group:global(.tb-line-start) {
    border-left-color: transparent;
  }

  /* A choice in the bar shows its whole name, never cut short */
  .tb-pick {
    flex: none;
  }

  .tb-pick :global(.dd-btn) {
    width: max-content;
  }

  .tb-colours,
  .tb-spacing {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 6px;
  }

  .tb-swatch {
    width: 20px;
    height: 20px;
    padding: 0;
    border-radius: 50%;
    border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
    --pic-edge: 1px;
    cursor: pointer;
  }

  .tb-hl {
    display: inline-grid;
    place-items: center;
    padding: 1px 3px;
    border-radius: 3px;
    color: var(--urd-color-accent-text);
  }

  .tb-hl-none {
    color: inherit;
    border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
    background: linear-gradient(to top right, transparent 44%, var(--urd-color-error) 44% 56%, transparent 56%);
  }

  .tb-sep {
    width: 1px;
    height: 18px;
    background: color-mix(in srgb, currentColor 18%, transparent);
  }

  .tb-label,
  .tb-glyphhead {
    font: 600 var(--urd-text-small)/1.2 var(--urd-font-ui);
    letter-spacing: var(--urd-small-track);
    color: var(--urd-color-quiet);
    word-spacing: var(--urd-small-word);
    font-variant-numeric: tabular-nums;
  }

  .tb-glyphs {
    max-height: 220px;
    overflow-y: auto;
  }

  .tb-glyphhead {
    padding: 6px 2px 3px;
  }

  .tb-glyphgrid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(38px, 1fr));
    gap: 2px;
  }
</style>
