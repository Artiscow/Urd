<script>
  /* The space above a section's blocks and below them, each as a step or an exact number (space.svelte.js). */
  import { adminIcon } from '$engine/admin-icons.js';
  import { ta } from '$engine/i18n.js';
  import { SPACE_STEPS } from '$engine/section-space.js';
  import Coming from '../lib/kit/Coming.svelte';
  import Link from '../lib/kit/Link.svelte';
  import NumberField from '../lib/kit/NumberField.svelte';
  import Row from '../lib/kit/Row.svelte';
  import Segments from '../lib/kit/Segments.svelte';
  import { stepWord } from './space-words.js';
  /** @type {{ space: ReturnType<typeof import('./space.svelte.js').sectionSpace> }} */
  let { space } = $props();
  const MOST = 2000;
  const off = $derived(!space.now);
  const options = $derived([...SPACE_STEPS.map(([step, px]) => [step, stepWord(step), `${px} px`]), ['own', '', ta('ui.exactNumber'), ta('ui.exactNumber')]]);
  /** The steps chosen, whose px a quiet line says; a number says its own. */
  const steps = $derived([...new Set(['top', 'bottom'].map((side) => space.valueOf(side)))].filter((step) => !['', 'own', 'none'].includes(step)));
  $effect(() => () => {
    space.show('mouse');
    space.show('keys');
  });
</script>

{#snippet link()}<Link plain onclick={space.link} data-tip={space.linked ? ta('ui.spaceUnlink') : undefined}
  aria-label={space.linked ? `${ta('ui.spaceLinked')}: ${ta('ui.spaceUnlink')}` : undefined}>{ta(space.linked ? 'ui.spaceLinked' : 'ui.spaceLink')}</Link>{/snippet}
{#snippet mark(step)}{#if step === 'own'}<span class="dots">{@html adminIcon('destMore')}</span>{/if}{/snippet}

{#each [['top', 'lbl.spaceTop'], ['bottom', 'lbl.spaceBottom']] as [side, key] (side)}
  <Row over label={ta(key)} {off} value={side === 'top' && !off ? link : undefined}
    onpointerenter={(e) => { if (e.pointerType === 'mouse') space.show('mouse', side); }} onpointerleave={() => space.show('mouse')}
    onfocusin={(e) => { if (e.target.matches(':focus-visible')) space.show('keys', side); }} onfocusout={() => space.show('keys')}>
    <Segments fill wrap label={ta(key)} value={space.valueOf(side)} {options} {mark} disabled={off} onpoint={(value, by) => space.show(by, side, value)} onchange={(value) => space.pick(side, value)} />
    {#if !off && space.valueOf(side) === 'own'}
      <NumberField class="space-exact" label={`${ta(key)}: ${ta('ui.exactNumber')}`} value={space.now[side]} min={0} max={MOST} unit="px" empty="" onchange={(px) => space.set(side, px, true)} />
    {/if}
  </Row>
{/each}
<p class="steps">{[ta('lbl.spaceWhere'), ...steps.map((step) => ta('lbl.spaceIs', { step: stepWord(step), n: String(SPACE_STEPS.find(([id]) => id === step)[1]) }))].join(' · ')}</p>
<Coming strong name={ta('lbl.spacingScale')} version="v0.8" />

<style>
  :global(.step-field.space-exact) {
    justify-self: end;
  }

  .dots {
    display: inline-flex;
    vertical-align: middle;
  }

  .steps {
    margin: 0;
    padding: 0 8px;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }
</style>
