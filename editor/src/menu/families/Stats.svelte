<script>
  /* The statistic block in the element menu: its Content and Design areas, and the settings it writes through the editor handle. */
  import { getContext } from 'svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import Setting from '../../lib/kit/Setting.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import { ta } from '$engine/i18n.js';
  import { makeGroupHelpers } from '../groups.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const { setBlockProp, setBlockProps, setWords } = ed;
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  /** What a row the phone cannot have of its own says there (MenuArea.svelte). */
  const menuArea = getContext('menu-area');
  let { area } = $props();
</script>

{#if area === 'content'}
  {#snippet statNumber()}
    <TextRow label={ta('lbl.statValue')} note={menuArea?.shared} title={ta('tip.stat.value')} placeholder={ta('lbl.statValue')} value={selectedBlock.props.value ?? ''}
      onchange={(e) => setBlockProp('value', e.target.value)} />
    <TextRow label={ta('lbl.statPrefix')} note={menuArea?.shared} title={ta('tip.stat.prefix')} value={selectedBlock.props.prefix ?? ''}
      onchange={(e) => setBlockProp('prefix', e.target.value)} />
    <TextRow label={ta('lbl.statSuffix')} note={menuArea?.shared} title={ta('tip.stat.suffix')} value={selectedBlock.props.suffix ?? ''}
      onchange={(e) => setBlockProp('suffix', e.target.value)} />
    <TextRow label={ta('lbl.statLabel')} title={ta('tip.stat.label')} note={ed.wordsNote('label')} placeholder={ta('lbl.statLabel')} value={ed.wordsIn('label')}
      onchange={(e) => setWords('label', e.target.value)} />
  {/snippet}
  <Fold id="stat-number" defaultOpen title={ta('group.number')} value={`${selectedBlock.props.prefix ?? ''}${selectedBlock.props.value ?? ''}${selectedBlock.props.suffix ?? ''}`.trim()}>{@render statNumber()}</Fold>
{:else if area === 'style'}
  {#snippet statLook()}
    <Setting key="countUp">
      <SwitchRow label={ta('lbl.statCountUp')} title={ta('tip.stat.countUp')} checked={selectedBlock.props.countUp !== false} onchange={(on) => setBlockProp('countUp', on)} />
    </Setting>
  {/snippet}
  <Fold id="stat-look" defaultOpen rows={1} title={ta('group.appearance')} value={selectedBlock.props.countUp !== false ? ta('common.on') : ta('common.off')} group={groupOf('stat-look', { countUp: true })}>{@render statLook()}</Fold>
{/if}
