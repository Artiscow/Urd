<script>
  /* The timeline block in the element menu: its Content and Design areas and one of its events, drawn where the menu asks for one. */
  import { getContext } from 'svelte';
  import ChoiceRow from '../../lib/kit/ChoiceRow.svelte';
  import ColourRow from '../../lib/kit/ColourRow.svelte';
  import Row from '../../lib/kit/Row.svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import Setting from '../../lib/kit/Setting.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import Entries from '../Entries.svelte';
  import Entry from '../Entry.svelte';
  import { ta } from '$engine/i18n.js';
  import { makeGroupHelpers } from '../groups.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const { mutateBlock, setBlockProp, setBlockProps, themeSwatches } = ed;
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  /** `entry` is the place of the event drawn alone, with the area `entry`. */
  let { area, entry = null } = $props();

  /* The timeline block: the events are added, moved and named here; their texts are written on the page. */

  function setTlItem(i, patch) {
    mutateBlock(`edit:${selectedBlock.blockId}:tl${i}`, (b) => {
      b.props.items[i] = { ...b.props.items[i], ...patch };
    });
  }

  function addTlItem() {
    mutateBlock('tl-item', (b) => {
      b.props.items ??= []; b.props.items.push({ year: '', title: ta('seed.timeline.newTitle'), text: '' });
    });
  }

  function removeTlItem(i) {
    mutateBlock('tl-item', (b) => { b.props.items.splice(i, 1); });
  }

  /** Moves an event from one place to another, as the list's drag and keys do. */
  function moveTlItem(from, to) {
    mutateBlock('tl-item', (b) => { b.props.items.splice(to, 0, ...b.props.items.splice(from, 1)); });
  }
</script>

{#if area === 'content'}
  {#snippet tlEvents()}
  <Entries label={ta('lbl.timelineItems')} onmove={moveTlItem} onadd={addTlItem} addLabel={ta('ui.addTlItem')} />
  {/snippet}
  <Fold id="tl-events" defaultOpen title={ta('lbl.timelineItems')} value={String(selectedBlock.props.items?.length ?? 0)}>{@render tlEvents()}</Fold>
{:else if area === 'style'}
  {#snippet tlLook()}
    <Setting key="marker">
      <ChoiceRow label={ta('lbl.timelineMarker')} title={ta('tip.timeline.marker')} value={selectedBlock.props.marker ?? 'filled'}
        options={[['filled', ta('opt.timeline.filled')], ['ring', ta('opt.timeline.ring')]]}
        onchange={(v) => setBlockProp('marker', v)} />
    </Setting>
    <Setting key="accent" source="theme">
      <ColourRow label={ta('lbl.color')} title={ta('tip.timeline.color')} value={selectedBlock.props.accent ?? 'accent'} tokens={themeSwatches()}
        onchange={(v) => setBlockProp('accent', v === 'accent' ? null : v)} />
    </Setting>
  {/snippet}
  <Fold id="tl-look" defaultOpen title={ta('group.appearance')} value={(selectedBlock.props.marker ?? 'filled') === 'ring' ? ta('opt.timeline.ring') : ta('opt.timeline.filled')} group={groupOf('tl-look', { marker: 'filled', accent: null })}>{@render tlLook()}</Fold>
{:else if area === 'entry'}
  {@const item = selectedBlock.props.items[entry]}
  <Entry onremove={removeTlItem}>
    <TextRow label={ta('ph.tlYear')} title={ta('tip.timeline.year')} value={item.year ?? ''} onchange={(e) => setTlItem(entry, { year: e.target.value })} />
    <TextRow label={ta('lbl.title')} value={item.title ?? ''} onchange={(e) => setTlItem(entry, { title: e.target.value })} />
    <!-- The page takes no words in the Phone view, so the text is written here there -->
    {#if ed.viewMode === 'mobile'}
      <TextRow label={ta('entry.text')} lines={3} value={item.text ?? ''} onchange={(e) => setTlItem(entry, { text: e.target.value })} />
    {:else}
      <Row arrow label={ta('entry.text')} value={ta('entry.onPage')} onpress={() => ed.writeEntry(`entry:${entry}`)} />
    {/if}
  </Entry>
{/if}
