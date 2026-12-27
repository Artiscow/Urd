<script>
  /**
   * The themed date picker: a date, or a date and a time with `time`, chosen on a drawn calendar.
   * `value` is `YYYY-MM-DD`, or `YYYY-MM-DDTHH:MM` with `time`.
   */
  import { lingering, menuMotion } from './motion.svelte.js';
  import { ta, adminLang } from '$engine/i18n.js';
  import { nativeAnchoring, anchorName } from '$engine/anchored.js';
  import { parseDateValue, formatDateValue, weekStartFor, weekdayNames, monthName, monthGrid, shiftMonth, shiftDays, todayParts, formatDateLabel } from './date-grid.js';
  import { zoomOf } from './chrome-zoom.js';
  import { adminIcon } from '$engine/admin-icons.js';

  let { value = '', time = false, onchange, title = null, placeholder = null } = $props();

  const native = nativeAnchoring();
  const anchor = anchorName('urd-dp');
  const popId = anchor.slice(2);
  const lang = adminLang();
  const weekStart = weekStartFor(lang);
  const dayNames = weekdayNames(lang, weekStart);
  const today = todayParts();

  let open = $state(false);
  /** The calendar stays drawn while the closing pop-up fades out (app.css). */
  const drawn = lingering(() => open);
  let rootEl = $state(null);
  let popEl = $state(null);
  let gridEl = $state(null);
  let pos = $state({ top: 0, left: 0 });
  /** The month shown, and the day the keys stand on. */
  let view = $state({ y: today.y, m: today.m });
  let cursor = $state({ ...today });

  const parsed = $derived(parseDateValue(value));
  const label = $derived(formatDateLabel(value, lang));
  const cells = $derived(monthGrid(view.y, view.m, weekStart));
  const same = (a, b) => a && b && a.y === b.y && a.m === b.m && a.d === b.d;

  /** Opening starts the grid on the value's month and day, else on today. */
  function startFromValue() {
    const start = parsed ?? today;
    view = { y: start.y, m: start.m };
    cursor = { y: start.y, m: start.m, d: start.d };
  }

  function place() {
    const r = rootEl.getBoundingClientRect();
    // Placed on screen, the card's own size zoomed with the chrome, and set in its own px.
    const z = zoomOf(rootEl);
    const height = (time ? 372 : 330) * z;
    const width = 272 * z;
    const below = r.bottom + height + 8 <= window.innerHeight;
    pos = {
      top: (below ? r.bottom + 4 : Math.max(8, r.top - height - 4)) / z,
      left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)) / z,
    };
  }

  function toggle() {
    if (open) {
      open = false;
      return;
    }
    startFromValue();
    place();
    open = true;
  }

  function closePop() {
    if (native) popEl?.hidePopover();
    open = false;
  }

  /** A day picked: the value with the time it had, or 12:00 for a first time. */
  function pick(cell) {
    const hh = parsed?.hh ?? 12;
    const mm = parsed?.mm ?? 0;
    onchange?.(formatDateValue({ y: cell.y, m: cell.m, d: cell.d, hh, mm }, time));
    if (!time) closePop();
    else {
      cursor = { y: cell.y, m: cell.m, d: cell.d };
      view = { y: cell.y, m: cell.m };
    }
  }

  /** The hour or the minute typed: written with the date the value has, today when it has none. */
  function setTime(part, raw) {
    if (String(raw).trim() === '') return;
    const base = parsed ?? { ...today, hh: 12, mm: 0 };
    const n = Math.max(0, Math.min(part === 'hh' ? 23 : 59, Math.round(Number(raw) || 0)));
    onchange?.(formatDateValue({ ...base, [part]: n }, true));
  }

  function clear() {
    onchange?.('');
    closePop();
  }

  function moveCursor(days) {
    cursor = shiftDays(cursor, days);
    if (cursor.m !== view.m || cursor.y !== view.y) view = { y: cursor.y, m: cursor.m };
    queueMicrotask(() => gridEl?.querySelector('.dp-day.cursor')?.focus());
  }

  function onGridKey(e) {
    const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in moves) {
      e.preventDefault();
      moveCursor(moves[e.key]);
    } else if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault();
      const next = shiftMonth(view.y, view.m, e.key === 'PageUp' ? -1 : 1);
      view = next;
      cursor = { y: next.y, m: next.m, d: Math.min(cursor.d, 28) };
      queueMicrotask(() => gridEl?.querySelector('.dp-day.cursor')?.focus());
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      const dow = ((new Date(Date.UTC(cursor.y, cursor.m - 1, cursor.d)).getUTCDay() + 6) % 7) + 1;
      const offset = (dow - weekStart + 7) % 7;
      moveCursor(e.key === 'Home' ? -offset : 6 - offset);
    }
  }

  // The same closing rules as the dropdown: a click in the preview blurs the window and closes; without the popover the outside click and Escape are read here.
  $effect(() => {
    if (!open) return;
    const onBlur = () => closePop();
    window.addEventListener('blur', onBlur);
    if (native) return () => window.removeEventListener('blur', onBlur);
    const onDown = (e) => { if (rootEl && !rootEl.contains(e.target)) open = false; };
    const onKey = (e) => { if (e.key === 'Escape') open = false; };
    const onScroll = (e) => { if (rootEl && e.target instanceof Node && !rootEl.contains(e.target)) place(); };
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

{#snippet calendar()}
  <div class="dp-head">
    <button type="button" class="dp-nav" aria-label={ta('dp.prevMonth')} data-tip={ta('dp.prevMonth')} onclick={() => (view = shiftMonth(view.y, view.m, -1))}>
      {@html adminIcon('chevronLeft')}
    </button>
    <span class="dp-month" aria-live="polite">{monthName(view.y, view.m, lang)}</span>
    <button type="button" class="dp-nav" aria-label={ta('dp.nextMonth')} data-tip={ta('dp.nextMonth')} onclick={() => (view = shiftMonth(view.y, view.m, 1))}>
      {@html adminIcon('chevronRight')}
    </button>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div class="dp-grid" role="grid" aria-label={monthName(view.y, view.m, lang)} bind:this={gridEl} onkeydown={onGridKey}>
    {#each dayNames as name (name)}
      <span class="dp-dow" role="columnheader">{name}</span>
    {/each}
    {#each cells as cell (`${cell.y}-${cell.m}-${cell.d}`)}
      <button type="button" class="dp-day" class:outside={!cell.inMonth} class:today={same(cell, today)} class:selected={same(cell, parsed)} class:cursor={same(cell, cursor)}
        role="gridcell" aria-selected={same(cell, parsed)} tabindex={same(cell, cursor) ? 0 : -1}
        aria-label={formatDateLabel(formatDateValue(cell, false), lang)}
        onclick={() => pick(cell)}>{cell.d}</button>
    {/each}
  </div>
  {#if time}
    <div class="dp-time">
      <label data-tip={ta('dp.hour')}><span class="dp-time-label">{ta('dp.hour')}</span>
        <input type="number" min="0" max="23" value={parsed?.hh ?? ''} placeholder="12" onchange={(e) => setTime('hh', e.target.value)} /></label>
      <span class="dp-colon" aria-hidden="true">:</span>
      <label data-tip={ta('dp.minute')}><span class="dp-time-label">{ta('dp.minute')}</span>
        <input type="number" min="0" max="59" step="5" value={parsed?.mm ?? ''} placeholder="00" onchange={(e) => setTime('mm', e.target.value)} /></label>
    </div>
  {/if}
  <div class="dp-foot">
    <button type="button" class="linkish" onclick={() => pick(today)}>{ta('dp.today')}</button>
    {#if value}<button type="button" class="linkish" onclick={clear}>{ta('dp.clear')}</button>{/if}
  </div>
{/snippet}

<span class="dp" bind:this={rootEl}>
  {#if native}
    <button type="button" class="dp-btn" class:dp-empty={!label} data-tip={title} popovertarget={popId} style="anchor-name: {anchor}" onclick={startFromValue}>
      <span class="dp-value">{label || placeholder || ta('dp.pick')}</span>
      <span class="dp-icon" aria-hidden="true">{@html adminIcon('calendar')}</span>
    </button>
    <div class="dp-pop dp-anchored" id={popId} popover="auto" bind:this={popEl} style="position-anchor: {anchor}" ontoggle={(e) => { open = e.newState === 'open'; }}>
      {#if drawn.shown}{@render calendar()}{/if}
    </div>
  {:else}
    <button type="button" class="dp-btn" class:dp-empty={!label} data-tip={title} onclick={toggle}>
      <span class="dp-value">{label || placeholder || ta('dp.pick')}</span>
      <span class="dp-icon" aria-hidden="true">{@html adminIcon('calendar')}</span>
    </button>
    {#if open}
      <div class="dp-pop" style="top: {pos.top}px; left: {pos.left}px" transition:menuMotion>{@render calendar()}</div>
    {/if}
  {/if}
</span>

<style>
  .dp {
    display: flex;
    min-width: 0;
    flex: 1;
  }

  .dp-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
    font: inherit;
    color: inherit;
    text-align: left;
    background: var(--urd-color-raised);
    --urd-color-quiet: var(--urd-color-quiet-field);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-raised);
    padding: 0.45em 0.6em;
    cursor: pointer;
  }

  .dp-btn.dp-empty .dp-value {
    color: var(--urd-color-quiet);
  }

  .dp-value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dp-icon {
    display: flex;
    flex: 0 0 auto;
    opacity: 0.65;
  }

  .dp-pop {
    position: fixed;
    z-index: 600;
    width: 272px;
    box-sizing: border-box;
    padding: 10px;
    color: inherit;
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-wash-4);
    border-radius: 10px;
    box-shadow: var(--urd-shadow-menu);
  }

  @supports (anchor-name: --a) {
    .dp-anchored {
      inset: auto;
      margin: 4px 0 0;
      position-area: block-end span-inline-end;
    }

    .dp-anchored:not(:popover-open) {
      display: none;
    }

    @supports (position-try-fallbacks: flip-block) {
      .dp-anchored {
        position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
      }
    }
  }

  .dp-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    margin-bottom: 6px;
  }

  .dp-month {
    flex: 1;
    text-align: center;
    font-size: 0.9rem;
    font-weight: 600;
    text-transform: capitalize;
  }

  .dp-nav {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
    color: inherit;
    background: transparent;
    border: 1px solid var(--urd-wash-4);
    border-radius: 6px;
    cursor: pointer;
  }

  .dp-grid {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 2px;
  }

  .dp-dow {
    padding: 2px 0 4px;
    text-transform: capitalize;
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    text-align: center;
    color: var(--urd-color-quiet);
    word-spacing: var(--urd-small-word);
  }

  .dp-day {
    height: 32px;
    padding: 0;
    font: inherit;
    font-size: 0.85rem;
    color: inherit;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 6px;
    cursor: pointer;
  }

  .dp-day.outside {
    color: var(--urd-color-quiet);
  }

  /* Today: its number in bold over a short line */
  .dp-day.today {
    font-weight: 700;
    text-decoration: underline 2px;
    text-underline-offset: 3px;
  }

  .dp-day:hover {
    background: color-mix(in srgb, currentColor 10%, transparent);
    --urd-color-quiet: var(--urd-color-quiet-field);
  }

  .dp-day.selected {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    color: var(--urd-color-accent-text);
    background: var(--urd-color-accent);
  }

  .dp-time {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    margin-top: 8px;
  }

  .dp-time label {
    display: flex;
    flex-direction: column;
    gap: 2px;
    flex: 1;
  }

  .dp-time-label {
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    color: var(--urd-color-quiet);
    word-spacing: var(--urd-small-word);
  }

  .dp-time input {
    width: 100%;
    box-sizing: border-box;
    padding: 0.35em 0.5em;
    font: inherit;
    color: inherit;
    background: var(--urd-color-well);
    border: 1px solid var(--urd-color-edge);
    border-radius: 6px;
    box-shadow: var(--urd-shadow-sunk);
  }

  .dp-colon {
    padding-bottom: 0.45em;
    color: var(--urd-color-quiet);
  }

  .dp-foot {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    margin-top: 8px;
    font-size: 0.8rem;
  }
</style>
