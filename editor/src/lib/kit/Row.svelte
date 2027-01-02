<script>
  /* A flat row: its name at the left and its value or control at the right, or the control under it with `over`. With `onpress` or `href` the whole row is pressed. */
  import { getContext, untrack } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import { FOCUSABLE, pressThenHome } from '../focus-home.js';
  import IconButton from './IconButton.svelte';
  let {
    /* With `bare` the name of a row whose control stands under it is left out; the control names itself. */
    label, title = undefined, labelId = undefined, as = 'div', over = false, bare = false, off = false, raised = false,
    /* `bold` its name, `snug` a row over its control in a fold, almost in line with the fold's head, and `under` one that belongs to the row over it. */
    bold = false, snug = false, under = false,
    /* Quiet words before the name, and after it, saying where the setting acts. With `faint` the name itself is quiet. */
    before = '', where = '', faint = false,
    /* What stands before the name, quietly under it, and after the value. */
    lead = undefined, hint = '', end = undefined,
    /* A value is quiet while it follows another place's, and in the text's colour where it is the setting's own: with a way back, or with `strong`. */
    value = undefined, strong = false,
    /* Why the site needs the row filled in, behind a dot in the mark's colour after its name, and what else stands right after the name, as a «?». */
    need = '', aside = undefined,
    /* What the row still needs, or what is wrong: in the value's place, or on a line under a control under its name. `polite` lets it wait its turn to be read. */
    missing = '', error = '', noteId = undefined, polite = false,
    onpress = undefined, press = undefined, href = undefined, expanded = undefined, arrow = false,
    /* The press is drawn so that a drag can start from it in every browser, for a row a list moves. */
    grab = false,
    /* The row holds the way back of the setting it stands in (Setting.svelte), and outside a setting its own. */
    back = undefined, backLabel = undefined, wayBack = true,
    class: own = '', children = undefined, ...rest
  } = $props();
  const id = $props.id();
  const nameId = $derived(labelId ?? `${id}-name`);
  const pressed = $derived(Boolean(onpress || press || href));
  const setting = untrack(() => bare) ? undefined : getContext('setting-row')?.take();
  // The setting's next row takes the way back over when this one goes.
  $effect(() => () => setting?.leave());
  const goBack = $derived(!wayBack ? null : setting?.first() ? (setting.own() ? setting.back : null) : back);
  let rowEl = $state(null);
  /** Enter and Space press a row whose press is no button. */
  function pressKeys(e) {
    if (e.defaultPrevented || e.altKey || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    onpress();
  }
  /** The way back goes with its press, and the focus lands on the row's control, or on the row where it only says a value. */
  const takeBack = () => pressThenHome(goBack, () => rowEl?.querySelector(FOCUSABLE) ?? rowEl);
</script>

{#snippet named()}{#if before}<span class="before">{before}</span>{' '}{/if}{label}{#if where}<span class="where">{` · ${where}`}</span>{/if}{/snippet}
{#snippet beside()}{#if aside}<span class="aside">{@render aside()}</span>{/if}{/snippet}
{#snippet way()}{#if goBack}<IconButton quiet class="row-back" icon={ICONS.undo} label={backLabel ?? setting?.tip() ?? ta('menu.resetSetting')} onclick={takeBack} />{/if}{/snippet}
{#snippet words()}{#if value}<span class="value" class:strong={strong || goBack} id="{id}-value" aria-hidden={pressed || undefined}>{#if typeof value === 'function'}{@render value()}{:else}{value}{/if}</span>{/if}{/snippet}
{#snippet note()}<span class="note" class:error id={noteId} role={error ? (polite ? 'status' : 'alert') : undefined}>{@html ICONS.warn}<span>{error || missing}</span></span>{/snippet}

<!-- A row over its control is no `.kit` part itself, so a control the kit has not taken over yet keeps its look in it -->
<svelte:element this={as} bind:this={rowEl} class="{over ? '' : 'kit '}row {own}" class:over class:snug class:under class:bold class:raised class:pressed class:off data-tip={title} {...rest}>
  {#if href}<a class="press" {href} target="_blank" rel="noopener" aria-labelledby={nameId} onclick={onpress} {...press}></a>
  {:else if grab}<div class="press" role="button" tabindex="0" aria-labelledby="{nameId}{value ? ` ${id}-value` : ''}" onclick={onpress} onkeydown={pressKeys} {...press}></div>
  {:else if pressed}<button type="button" class="press" aria-labelledby="{nameId}{value ? ` ${id}-value` : ''}" aria-expanded={expanded} onclick={onpress} {...press}></button>{/if}
  {#if lead}<span class="lead" aria-hidden="true">{@render lead()}</span>{/if}
  {#if over}
    {#if !bare}<span class="line"><span class="row-label" id={nameId}>{@render named()}{#if need}<span class="need" data-tip={need} role="img" aria-label={need}></span>{/if}</span>{@render beside()}{@render words()}{@render way()}</span>{/if}
    {@render children?.()}
    {#if missing || error}{@render note()}{/if}
  {:else}
    <span class="names" class:waits={missing || faint}><span class="name-line"><span class="row-label" id={nameId} aria-hidden={pressed || undefined}>{@render named()}</span>{#if hint}{@render beside()}{/if}</span>{#if hint}<span class="hint">{#if typeof hint === 'function'}{@render hint()}{:else}{hint}{/if}</span>{/if}</span>{#if !hint}{@render beside()}{/if}
    <span class="at-end">
      {#if children || pressed}{@render way()}{/if}
      {#if missing}{@render note()}{:else}{@render words()}{/if}
      {@render children?.()}
      {@render end?.()}
      {#if !children && !pressed}{@render way()}{/if}
      {#if arrow || href}<span class="arrow" aria-hidden="true">{@html href ? ICONS.external : ICONS.chevronRight}</span>{/if}
    </span>
  {/if}
</svelte:element>

<style>
  .row {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 8px;
    min-width: 0;
    min-height: var(--urd-row);
    box-sizing: border-box;
    padding: calc(var(--urd-row-pad) - 2px) 8px;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    color: var(--urd-color-text);
    border-radius: min(var(--urd-radius-control), 12px);
  }

  /* The name breaks its words down to a third of the row, and what stands at the right goes under it only then */
  .names,
  .line > .row-label {
    flex: 1 1 5em;
    min-width: min-content;
    max-width: 100%;
    overflow-wrap: break-word;
  }

  .row-label,
  .hint,
  .name-line {
    display: block;
  }

  /* Over a hint, what stands right after the name keeps to the name's line */
  .name-line:has(> .aside) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 8px;
  }

  .names:has(+ .aside),
  .line > .row-label:has(+ .aside) {
    flex: 0 1 auto;
  }

  .aside {
    flex: none;
    display: inline-flex;
    margin-inline-end: auto;
  }

  /* The name is quiet while the row waits for what it lacks, or has no name of its own to say */
  .waits {
    color: var(--urd-color-quiet);
  }

  .before {
    margin-inline-end: 10px;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    font-variant-numeric: tabular-nums;
    color: var(--urd-color-quiet);
  }

  .where {
    font-weight: 400;
    color: var(--urd-color-quiet);
  }

  .need {
    display: inline-block;
    width: 8px;
    height: 8px;
    margin-inline-start: 7px;
    border-radius: 50%;
    background: var(--urd-color-mark);
  }

  .hint {
    margin-top: 2px;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .lead {
    flex: none;
    display: grid;
    place-items: center;
    min-width: 22px;
  }

  .at-end {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    min-width: 0;
    max-width: 100%;
    margin-left: auto;
  }

  .value {
    min-width: 0;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    text-align: right;
    overflow-wrap: anywhere;
    color: var(--urd-color-quiet);
  }

  .value.strong {
    color: inherit;
  }

  .note {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-mark);
  }

  .note.error {
    color: var(--urd-color-error);
  }

  .arrow {
    flex: none;
    display: grid;
    color: var(--urd-color-quiet);
  }

  /* The way back stands beside the control, and the row keeps its height */
  .row :global(.row-back) {
    margin-block: -4px;
    margin-inline: -6px;
    color: var(--urd-color-quiet);
  }

  .row :global(.row-back:hover) {
    color: var(--urd-color-text);
  }

  .row.over {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: start;
    gap: 5px;
    min-height: 0;
    padding-block: 2px;
  }

  .row.over.snug {
    gap: 7px;
    padding: 4px 2px;
  }

  .row.under > .line {
    padding-inline-start: 12px;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .row.bold .row-label {
    font-weight: 600;
  }

  .line {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .line :global(.row-back) {
    margin-block: calc((1.3 * var(--urd-text-body) - var(--urd-control)) / 2);
  }

  /* The row itself is pressed: a button over the whole of it, under its way back and its ⋮ */
  .row.pressed {
    isolation: isolate;
  }

  .row.pressed > :not(.press) {
    pointer-events: none;
  }

  .row.pressed :global(:is(.row-back, .btn-icon, .pop)) {
    pointer-events: auto;
  }

  .press {
    position: absolute;
    inset: 0;
    z-index: -1;
    margin: 0;
    padding: 0;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    border-radius: inherit;
    cursor: pointer;
  }

  .row.pressed:not(.off):hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-fill-hover);
  }

  .row.raised {
    --urd-color-quiet: var(--urd-color-quiet-field);
    padding-inline: 12px 8px;
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    box-shadow: var(--urd-shadow-raised);
  }

  .row.raised:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  /* The row whose menu is open, and the one whose place stands open beside the list (`aria-current` in `press`) */
  .row.pressed:has(> .press:is([aria-expanded='true'], [aria-current='true'])) {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-chosen);
  }

  .row.pressed:has(> .press[aria-current='true']) .row-label {
    font-weight: 700;
  }

  /* While the menu of its ⋮ is open the row is marked, its name bold, and stands over its neighbours */
  .row:not(.over):has(> .at-end :global([data-menu])) {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    z-index: 1;
    background: var(--urd-color-chosen);
  }

  .row:not(.over):has(> .at-end :global([data-menu])) > .names .row-label {
    font-weight: 600;
  }

  .row:not(.over) > .at-end:has(:global([data-menu])) > :global(.btn-icon.btn-icon[aria-expanded='true']) {
    background: var(--urd-wash-3);
  }

  .row.off {
    --urd-color-quiet: currentColor;
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
  }
</style>
