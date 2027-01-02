<script>
  /* The quote block in the element menu: its Content and Design areas, and the settings it writes through the editor handle. */
  import { getContext } from 'svelte';
  import Button from '../../lib/kit/Button.svelte';
  import ColourRow from '../../lib/kit/ColourRow.svelte';
  import Row from '../../lib/kit/Row.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import Setting from '../../lib/kit/Setting.svelte';
  import { ta } from '$engine/i18n.js';
  import { makeGroupHelpers } from '../groups.js';
  import { ICONS } from '../../lib/icons.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const { mutateBlock, setBlockProp, setBlockProps, compressOrTrim, imageErrorText, openImageEditor, setStatus, themeSwatches, setWords } = ed;
  const { groupChanged, groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  let { area } = $props();

  /** The closed Quote group reads the name, else the quote's first words. */
  const quoteValue = $derived.by(() => {
    const name = ed.wordsIn('attribution').trim();
    if (name) return name;
    const text = ed.wordsIn('text').trim();
    return text.length > 40 ? `${text.slice(0, 40)}…` : text;
  });

  /** The quote block's portrait (the card variant): through the upload's checks, then the image editor on it to frame it in its circle. */
  async function setQuotePortrait(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const img = await compressOrTrim(file, 'portrait');
      mutateBlock(`edit:${selectedBlock.blockId}`, (b) => {
        b.props.image = img.dataUrl;
        delete b.props.imageStyle;
      });
      openImageEditor();
    } catch (err) {
      setStatus(imageErrorText(err), 'error');
    }
  }
</script>

{#if area === 'content'}
  {#snippet quoteWords()}
    <Row arrow label={ta('lbl.quoteText')} value={ta('entry.onPage')} onpress={() => ed.writeOnPage('text')} />
    <TextRow label={ta('lbl.quoteName')} title={ta('tip.quote.name')} note={ed.wordsNote('attribution')} placeholder={ta('lbl.quoteName')} value={ed.wordsIn('attribution')}
      onchange={(e) => setWords('attribution', e.target.value)} />
    <TextRow label={ta('lbl.quoteRole')} title={ta('tip.quote.role')} note={ed.wordsNote('role')} placeholder={ta('lbl.quoteRole')} value={ed.wordsIn('role')}
      onchange={(e) => setWords('role', e.target.value)} />
    <!-- The short quote's portrait, framed in its circle in the image editor -->
    {#if selectedBlock.props.variant === 'short'}
      <Button files={{ accept: 'image/*', onchange: setQuotePortrait }} data-tip={ta('tip.quote.portrait')}>{ta('ui.quotePortrait')}</Button>
      {#if selectedBlock.props.image}
        <Button data-tip={ta('tip.quote.editPortrait')} onclick={openImageEditor}>{ta('ui.quotePortraitEdit')}</Button>
        <Button kind="danger" icon={ICONS.bin} onclick={() => mutateBlock(`edit:${selectedBlock.blockId}`, (b) => { b.props.image = ''; delete b.props.imageStyle; })}>{ta('ui.quotePortraitRemove')}</Button>
      {/if}
    {/if}
  {/snippet}
  <Fold id="quote-words" defaultOpen title={ta('group.quote')} value={quoteValue}>{@render quoteWords()}</Fold>
{:else if area === 'style'}
  {#snippet quoteLook()}
    <!-- The large spread can stand in a card; the short one already is one -->
    {#if selectedBlock.props.variant !== 'short'}
      <Setting key="card">
        <SwitchRow label={ta('lbl.quoteCard')} title={ta('tip.quote.card')} checked={selectedBlock.props.card === true} onchange={(on) => setBlockProp('card', on)} />
      </Setting>
    {/if}
    <Setting key="accent" source="theme">
      <ColourRow label={ta('lbl.color')} title={ta('tip.quote.color')} value={selectedBlock.props.accent ?? 'accent'} tokens={themeSwatches()}
        onchange={(v) => setBlockProp('accent', v === 'accent' ? null : v)} />
    </Setting>
  {/snippet}
  {@const lookN = groupChanged({ card: false, accent: null })}
  <Fold id="quote-look" title={ta('group.appearance')} value={lookN ? ta('menu.changed', { n: lookN }) : ta('menu.standard')}
    rows={selectedBlock.props.variant === 'short' ? 1 : 2} group={groupOf('quote-look', { card: false, accent: null })}>{@render quoteLook()}</Fold>
{/if}
