<script>
  /**
   * The themed date picker: a date, or a date and a time with `time`, chosen on a drawn calendar.
   * `value` is `YYYY-MM-DD`, or `YYYY-MM-DDTHH:MM` with `time`.
   */
  import { ta, adminLang } from '$engine/i18n.js';
  import { parseDateValue, formatDateValue, weekStartFor, weekdayNames, monthName, monthGrid, shiftMonth, shiftDays, todayParts, formatDateLabel } from '../date-grid.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import IconButton from './IconButton.svelte';
  import Link from './Link.svelte';
  import NumberField from './NumberField.svelte';
  import PopUp from './PopUp.svelte';

  let { value = '', time = false, onchange, title = null, placeholder = null } = $props();

  const lang = adminLang();
  const weekStart = weekStartFor(lang);
  const dayNames = weekdayNames(lang, weekStart);
  const today = todayParts();

  let pop = $state(null);
  let gridEl = $state(null);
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

  /** A day picked: the value with the time it had, or 12:00 for a first time. */
  function pick(cell) {
    const hh = parsed?.hh ?? 12;
    const mm = parsed?.mm ?? 0;
    onchange?.(formatDateValue({ y: cell.y, m: cell.m, d: cell.d, hh, mm }, time));
    if (!time) pop?.close();
    else {
      cursor = { y: cell.y, m: cell.m, d: cell.d };
      view = { y: cell.y, m: cell.m };
    }
  }

  /** The hour or the minute set: written with the date the value has, today when it has none; one emptied stays as it was. */
  function setTime(part, n) {
    if (n === null) return;
    onchange?.(formatDateValue({ ...(parsed ?? { ...today, hh: 12, mm: 0 }), [part]: Math.round(n) }, true));
  }

  function clear() {
    onchange?.('');
    pop?.close();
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
</script>

<div class="kit dp">
<PopUp width={272} onopen={startFromValue} bind:this={pop}>
  {#snippet trigger(press)}
    <button type="button" class="dp-btn" class:dp-empty={!label} data-tip={title} {...press}>
      <span class="dp-value">{label || placeholder || ta('dp.pick')}</span>
      <span class="dp-icon" aria-hidden="true">{@html adminIcon('calendar')}</span>
    </button>
  {/snippet}
  <div class="dp-head">
    <IconButton quiet icon={adminIcon('chevronLeft')} label={ta('dp.prevMonth')} onclick={() => (view = shiftMonth(view.y, view.m, -1))} />
    <span class="dp-month" aria-live="polite">{monthName(view.y, view.m, lang)}</span>
    <IconButton quiet icon={adminIcon('chevronRight')} label={ta('dp.nextMonth')} onclick={() => (view = shiftMonth(view.y, view.m, 1))} />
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
      <span class="dp-part"><span class="dp-time-label" aria-hidden="true">{ta('dp.hour')}</span><NumberField wide min={0} max={23} empty="12" title="" value={parsed?.hh ?? ''} label={ta('dp.hour')} onchange={(n) => setTime('hh', n)} /></span>
      <span class="dp-colon" aria-hidden="true">:</span>
      <span class="dp-part"><span class="dp-time-label" aria-hidden="true">{ta('dp.minute')}</span><NumberField wide min={0} max={59} step={5} empty="00" title="" value={parsed?.mm ?? ''} label={ta('dp.minute')} onchange={(n) => setTime('mm', n)} /></span>
    </div>
  {/if}
  <div class="dp-foot">
    <Link onclick={() => pick(today)}>{ta('dp.today')}</Link>
    {#if value}<Link onclick={clear}>{ta('dp.clear')}</Link>{/if}
  </div>
</PopUp>
</div>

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
    min-height: var(--urd-control);
    box-sizing: border-box;
    padding: 4px 10px;
    font: inherit;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    text-align: start;
    color: var(--urd-color-text);
    background: var(--urd-color-raised);
    --urd-color-quiet: var(--urd-color-quiet-field);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-raised);
    cursor: pointer;
  }

  .dp-btn:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  .dp-btn[aria-expanded='true'] {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-chosen);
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
    color: var(--urd-color-quiet);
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
    font-size: var(--urd-text-body);
    font-weight: 600;
    text-transform: capitalize;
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
    font-size: var(--urd-text-body);
    color: inherit;
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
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
    background: var(--urd-wash-2);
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

  .dp-part {
    display: grid;
    gap: 2px;
    flex: 1;
    min-width: 0;
  }

  .dp-time-label {
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    color: var(--urd-color-quiet);
    word-spacing: var(--urd-small-word);
  }

  .dp-colon {
    line-height: var(--urd-control);
    color: var(--urd-color-quiet);
  }

  .dp-foot {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    margin-top: 8px;
  }
</style>
