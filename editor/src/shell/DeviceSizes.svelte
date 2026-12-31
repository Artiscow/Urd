<script>
  /* The sizes of a view, the desktop's or the phone's, each with its ratio: the common sizes, the common ratios at the width it stands at, and an own size. */
  // A size chosen shows its view, and `onpick` closes what the sizes stand in; the fields of the own size leave it open.
  import { getContext } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  import { PHONE_FILL_WIDTH, PHONE_WIDTH_MIN, PHONE_WIDTH_MAX, PHONE_HEIGHT_MIN, PHONE_HEIGHT_MAX } from '../lib/preview-width.js';
  import { SCREEN_WIDTH_MIN, SCREEN_WIDTH_MAX, SCREEN_HEIGHT_MIN, SCREEN_HEIGHT_MAX } from '../lib/own-screen.js';
  import { SCREEN_RATIOS, PHONE_RATIOS, RATIOS, ratioHeight, aspectOf, aspectText } from '../lib/aspect.js';
  import Button from '../lib/kit/Button.svelte';
  import MenuRow from '../lib/kit/MenuRow.svelte';
  import NumberField from '../lib/kit/NumberField.svelte';
  const ed = getContext('urd-editor');
  let { id, onpick } = $props();

  const phone = $derived(id === 'mobile');
  const pref = $derived(phone ? ed.phonePref : ed.screenPref);
  /** The size the view has is marked while the view is shown; the tablet layout, which has one list of sizes, always marks it. */
  const marks = $derived(ed.tabletLayout || (ed.deviceId === id && !ed.freeWidth));
  const chosen = (size) => marks && pref.size === size;
  /** The width the view stands at now, which a common ratio keeps. */
  const width = $derived(ed.devices.find((d) => d.id === id)?.width ?? 0);

  function set(patch) {
    if (phone) ed.setPhonePref(patch);
    else ed.setScreenPref(patch);
    ed.deviceId = id;
  }

  function pick(patch) {
    set(patch);
    onpick();
  }

  /** A size's ratio in the admin's number format («19,5:9» in Norwegian); empty for a size without a height. */
  function ratioOf(w, h) {
    const num = new Intl.NumberFormat(adminLang(), { maximumFractionDigits: 2 });
    return aspectText(aspectOf(w, h), (n) => num.format(n));
  }

  /** A common ratio's name, written as a size's ratio is. */
  const ratioName = (r) => ratioOf(RATIOS[r][0], RATIOS[r][1]);
</script>

{#snippet row(size, words, px, ratio)}
  <MenuRow chosen={chosen(size)} onclick={() => pick({ size })}>{words}{#snippet end()}<span class="size" class:alone={!chosen(size)}><span>{px}</span><span class="ratio">{ratio}</span></span>{/snippet}</MenuRow>
{/snippet}

{#if phone}
  {#each ed.PHONE_SIZES as p (p.id)}{@render row(p.id, ta(`lbl.phoneSize.${p.id}`), `${p.width} × ${p.height}`, ratioOf(p.width, p.height))}{/each}
  {@render row('fill', ta('lbl.phoneSize.fill'), PHONE_FILL_WIDTH, '')}
{:else}
  {@render row('window', ta('lbl.screen.own'), ed.ownWidth, '')}
  {#each ed.SCREEN_SIZES as s (s.id)}{@render row(s.id, ta(`lbl.screenSize.${s.id}`), `${s.width} × ${s.height}`, ratioOf(s.width, s.height))}{/each}
{/if}

<div class="part" role="group" aria-label={ta('lbl.aspectRatios')}>
  <span data-tip={ta('tip.aspectRatios')}>{ta('lbl.aspectRatios')}</span>
  <span class="ratios">
    {#each phone ? PHONE_RATIOS : SCREEN_RATIOS as r (r)}
      <Button small round pressed={chosen('ratio') && pref.ratio === r} data-tip={ta('tip.aspectRatio', { r: ratioName(r), w: width, h: ratioHeight(width, r, phone) })} onclick={() => pick({ size: 'ratio', ratio: r, ratioWidth: width })}>{ratioName(r)}</Button>
    {/each}
  </span>
</div>

<div class="part own" class:on={chosen('own')}>
  <span>{ta('lbl.ownSize')}</span>
  <span class="fields">
    {#if phone}
      <NumberField min={PHONE_WIDTH_MIN} max={PHONE_WIDTH_MAX} value={pref.width} label={ta('lbl.screen.w')} title={ta('tip.phone.width', { min: PHONE_WIDTH_MIN, max: PHONE_WIDTH_MAX })} onchange={(n) => set({ size: 'own', width: n })} />
      <span aria-hidden="true">×</span>
      <NumberField min={PHONE_HEIGHT_MIN} max={PHONE_HEIGHT_MAX} value={pref.height} label={ta('lbl.screen.h')} title={ta('tip.phone.height', { min: PHONE_HEIGHT_MIN, max: PHONE_HEIGHT_MAX })} onchange={(n) => set({ size: 'own', height: n })} />
    {:else}
      <NumberField min={SCREEN_WIDTH_MIN} max={SCREEN_WIDTH_MAX} step={10} value={pref.width} label={ta('lbl.screen.w')} title={ta('tip.screen.width', { min: SCREEN_WIDTH_MIN, max: SCREEN_WIDTH_MAX })} onchange={(n) => set({ size: 'own', width: n })} />
      <span aria-hidden="true">×</span>
      <NumberField min={0} max={SCREEN_HEIGHT_MAX} step={10} empty="0" value={pref.height || ''} label={ta('lbl.screen.h')} title={ta('tip.screen.height', { min: SCREEN_HEIGHT_MIN, max: SCREEN_HEIGHT_MAX })} onchange={(n) => set({ size: 'own', height: n ?? 0 })} />
    {/if}
  </span>
  <span class="ratio">{ratioOf(pref.width, pref.height)}</span>
</div>

<style>
  /* The sizes and their ratios stand in columns, the row that is chosen giving its tick the room the others leave */
  .size {
    display: flex;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .size.alone {
    margin-inline-end: calc(var(--urd-icon, 16px) + 8px);
  }

  .ratio {
    flex: none;
    min-width: 52px;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    font-variant-numeric: tabular-nums;
    text-align: end;
    white-space: nowrap;
    color: var(--urd-color-quiet);
  }

  .part {
    display: grid;
    gap: 6px;
    margin-top: 4px;
    padding: 8px;
    border-top: 1px solid var(--urd-wash-3);
  }

  .ratios {
    display: flex;
    gap: 4px;
  }

  .own {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .own.on {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-chosen);
  }

  .fields {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  /* At touch sizes the name stands over the wider fields */
  :global([data-admin-touch='on']) .own > span:first-child {
    flex-basis: 100%;
  }
</style>
