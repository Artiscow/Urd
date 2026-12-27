<script>
  /* The font and the size of a whole text at once, in both views, read from its first paragraph and given to every paragraph. */
  import { getContext } from 'svelte';
  import DropdownRow from '../lib/kit/DropdownRow.svelte';
  import NumberRow from '../lib/kit/NumberRow.svelte';
  import Setting from '../lib/kit/Setting.svelte';
  import { ta } from '$engine/i18n.js';
  import { fontChoices } from '$engine/fonts.js';
  import { SIZE_MIN, SIZE_MAX, matchFontStack } from '$engine/text-typo.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);

  const wholeStyle = $derived.by(() => {
    if (typeof DOMParser === 'undefined') return { font: '', size: '' };
    const doc = new DOMParser().parseFromString(selectedBlock.props.html ?? '', 'text/html');
    const first = doc.body.querySelector('p,h1,h2,h3,h4,h5,h6,li,blockquote,div');
    const size = Number.parseInt(first?.style.fontSize ?? '', 10);
    return { font: matchFontStack(first?.style.fontFamily ?? ''), size: Number.isFinite(size) ? size : '' };
  });
</script>

{#key selectedBlock.blockId}
  <!-- Each with its way back to the theme's font and size -->
  <Setting source="theme" own={Boolean(wholeStyle.font)} reset={() => ed.setTextStyle({ fontFamily: null })}>
    <DropdownRow label={ta('lbl.wholeFont')} title={ta('tip.wholeFont')} value={wholeStyle.font} options={fontChoices(ta, [['', ta('tt.inheritFont')]])}
      onchange={(v) => ed.setTextStyle({ fontFamily: v || null })} />
  </Setting>
  <Setting source="theme" own={Boolean(wholeStyle.size)} reset={() => ed.setTextStyle({ fontSize: null })}>
    <!-- Emptied, the size is the theme's again -->
    <NumberRow label={ta('lbl.wholeSize')} title={ta('tip.wholeSize')} min={SIZE_MIN} max={SIZE_MAX} unit="px" value={wholeStyle.size} empty={ta('tt.inheritFont')}
      onchange={(px) => ed.setTextStyle({ fontSize: px === null ? null : `${px}px` })} />
  </Setting>
{/key}
