<script>
  /* A document's look (doc-look.js), for the privacy page and the terms of sale: only the settings its design draws, each following the theme until chosen. */
  import { getContext } from 'svelte';
  import DropdownRow from '../lib/kit/DropdownRow.svelte';
  import ColourRow from '../lib/kit/ColourRow.svelte';
  import SwitchRow from '../lib/kit/SwitchRow.svelte';
  import ChoiceRow from '../lib/kit/ChoiceRow.svelte';
  import Setting from '../lib/kit/Setting.svelte';
  import { ta } from '$engine/i18n.js';
  import { fontChoices } from '$engine/fonts.js';
  import { DOC_CORNERS, docLookSettings } from '$engine/doc-look.js';
  const ed = getContext('urd-editor');
  const { setBlockProp, themeSwatches } = ed;
  /** `type` is the block ('privacy' or 'terms'), `design` the design it is drawn in. */
  let { type, design } = $props();
  const p = $derived(ed.selectedBlock.props);
  const shows = $derived(docLookSettings(type, design, p));
  const fonts = () => fontChoices(ta, [['', ta('tt.inheritFont')]]);
</script>

{#if shows.side}
  <!-- The side the contents stand on, directly under the design that has them -->
  <Setting key="contentsSide">
    <ChoiceRow label={ta('lbl.docSide')} title={ta('tip.doc.side')} value={p.contentsSide === 'right' ? 'right' : 'left'}
      options={[['left', ta('common.left')], ['right', ta('common.right')]]}
      onchange={(v) => setBlockProp('contentsSide', v === 'right' ? 'right' : null)} />
  </Setting>
{/if}
{#if shows.align}
  <!-- Where the document stands in its block, centred unless set otherwise; the choices follow the design -->
  <Setting key="placement">
    {#if design === 'contents'}
      <ChoiceRow label={ta('lbl.docAlign')} title={ta('tip.doc.align')} value={p.placement === 'start' ? 'start' : 'center'}
        options={[['center', ta('opt.docAlign.center')], ['start', ta('opt.docAlign.beside')]]}
        onchange={(v) => setBlockProp('placement', v === 'start' ? 'start' : null)} />
    {:else}
      <ChoiceRow label={ta('lbl.docPlace')} title={ta('tip.doc.place')} value={p.placement === 'start' ? 'start' : 'center'}
        options={[['center', ta('opt.docAlign.center')], ['start', ta('common.left')]]}
        onchange={(v) => setBlockProp('placement', v === 'start' ? 'start' : null)} />
    {/if}
  </Setting>
{/if}
{#if shows.accent}
  <Setting key="accent" source="theme">
    <ColourRow label={ta('lbl.docAccent')} title={ta('tip.doc.accent')} value={p.accent ?? ''} tokens={themeSwatches()} allowClear none={ta('common.inherit')}
      onchange={(v) => setBlockProp('accent', v || null)} />
  </Setting>
{/if}
{#if shows.headingColor}
  <Setting key="headingColor" source="theme">
    <ColourRow label={ta('lbl.docHeadingColor')} title={ta('tip.doc.headingColor')} value={p.headingColor ?? ''} tokens={themeSwatches()} allowClear none={ta('common.inherit')}
      onchange={(v) => setBlockProp('headingColor', v || null)} />
  </Setting>
{/if}
{#if shows.cardColor}
  <Setting key="cardColor" source="theme">
    <ColourRow label={ta('lbl.docCardColor')} title={ta('tip.doc.cardColor')} value={p.cardColor ?? ''} tokens={themeSwatches()} allowClear none={ta('common.inherit')}
      onchange={(v) => setBlockProp('cardColor', v || null)} />
  </Setting>
{/if}
{#if shows.rules}
  <!-- The questions' lines are the rows' own; the other designs' are the rule over each part -->
  <Setting key="rules">
    <SwitchRow label={ta(design === 'questions' ? 'lbl.docRulesQuestions' : 'lbl.docRules')} title={ta(design === 'questions' ? 'tip.doc.rulesQuestions' : 'tip.doc.rules')}
      checked={p.rules !== false} onchange={(on) => setBlockProp('rules', on ? null : false)} />
  </Setting>
{/if}
{#if shows.corners}
  <Setting key="corners" source="theme">
    <ChoiceRow label={ta('group.corners')} title={ta('tip.doc.corners')} value={DOC_CORNERS.includes(p.corners) ? p.corners : 'md'}
      options={DOC_CORNERS.map((c) => [c, ta(`opt.docCorners.${c}`)])}
      onchange={(v) => setBlockProp('corners', v === 'md' ? null : v)} />
  </Setting>
{/if}
{#if shows.headingFont}
  <Setting key="headingFont" source="theme">
    <DropdownRow label={ta('lbl.docHeadingFont')} title={ta('tip.doc.headingFont')} value={p.headingFont ?? ''} options={fonts()}
      onchange={(v) => setBlockProp('headingFont', v || null)} />
  </Setting>
{/if}
{#if shows.font}
  <Setting key="font" source="theme">
    <DropdownRow label={ta('lbl.docFont')} title={ta('tip.doc.font')} value={p.font ?? ''} options={fonts()}
      onchange={(v) => setBlockProp('font', v || null)} />
  </Setting>
{/if}
