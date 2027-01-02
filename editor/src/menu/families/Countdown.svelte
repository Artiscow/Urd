<script>
  /* The countdown block's Content and Design areas in the element menu. */
  import DatePicker from '../../lib/kit/DatePicker.svelte';
  import { getContext } from 'svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import { pinnedNow } from '../pinned.js';
  import Setting from '../../lib/kit/Setting.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import Row from '../../lib/kit/Row.svelte';
  import { ta } from '$engine/i18n.js';
  import { makeGroupHelpers } from '../groups.js';
  const ed = getContext('urd-editor');
  /** A fold counts the settings it holds now: one whose every setting stands in Pinned is left out, and one of a single setting is that setting alone. */
  const pinned = pinnedNow();
  const selectedBlock = $derived(ed.selectedBlock);
  const { setBlockProp, setBlockProps, setWords } = ed;
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  /** What a row the phone cannot have of its own says there (MenuArea.svelte). */
  const menuArea = getContext('menu-area');
  let { area } = $props();
</script>

{#if area === 'content'}
  {#snippet countdownTarget()}
    <Row over label={ta('lbl.countdownTarget')} title={ta('tip.countdown.target')} value={menuArea?.shared}>
      <DatePicker value={selectedBlock.props.target ?? ''} time onchange={(v) => setBlockProp('target', v)} title={ta('tip.countdown.target')} />
    </Row>
    <TextRow label={ta('lbl.countdownDone')} title={ta('tip.countdown.done')} note={ed.wordsNote('doneText')} placeholder={ta('lbl.countdownDone')} value={ed.wordsIn('doneText')}
      onchange={(e) => setWords('doneText', e.target.value)} />
  {/snippet}
  <Fold id="countdown-target" defaultOpen title={ta('group.target')} value={selectedBlock.props.target ? selectedBlock.props.target.replace('T', ' ') : ta('common.none')}>{@render countdownTarget()}</Fold>
{:else if area === 'style'}
  {#snippet countdownLook()}
    <Setting key="showSeconds" pin="seconds">
      <SwitchRow label={ta('lbl.countdownSeconds')} title={ta('tip.countdown.seconds')} checked={selectedBlock.props.showSeconds !== false} onchange={(on) => setBlockProp('showSeconds', on)} />
    </Setting>
  {/snippet}
  <Fold id="countdown-look" defaultOpen title={ta('group.appearance')} value={selectedBlock.props.showSeconds !== false ? ta('common.on') : ta('common.off')}
    rows={pinned.left('seconds')} group={groupOf('countdown-look', { showSeconds: true })}>{@render countdownLook()}</Fold>
{/if}
