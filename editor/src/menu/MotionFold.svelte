<script>
  /* The block's motion at the foot of Design: its entrance, with duration and delay, and its pointer effect; a capability (ADR-0031). */
  import { getContext } from 'svelte';
  import AddedGroup from '../lib/kit/AddedGroup.svelte';
  import Button from '../lib/kit/Button.svelte';
  import Setting from '../lib/kit/Setting.svelte';
  import DropdownRow from '../lib/kit/DropdownRow.svelte';
  import NumberRow from '../lib/kit/NumberRow.svelte';
  import SwitchRow from '../lib/kit/SwitchRow.svelte';
  import { ICONS } from '../lib/icons.js';
  import { hoverOf } from './capabilities.js';
  import { ta } from '$engine/i18n.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const { setBlockAnimation, setBlockHover, setBlockAnimProp, setBlockEntranceMobile, isEntrance, blockEntranceOptions, blockHoverOptions } = ed;

  /** The block's own choice under the pointer (capabilities.js hoverOf); '' follows its section, or is none where the section gives none. */
  const hoverNow = $derived(hoverOf(selectedBlock, ed));
</script>

<AddedGroup id="motion">
  <Setting own={isEntrance(selectedBlock.animation)} reset={() => setBlockAnimation(null)}>
    <DropdownRow label={ta('lbl.animIn')} title={ta('tip.props.blockAnim')} value={isEntrance(selectedBlock.animation) ? selectedBlock.animation.type : ''}
      options={blockEntranceOptions()} onchange={(v) => setBlockAnimation(v || null)} />
    {#if isEntrance(selectedBlock.animation)}
      <!-- Plays the entrance once on the canvas as this screen shows it; greyed out where this screen draws no entrance -->
      <Button icon={ICONS.play} disabled={ed.viewMode === 'mobile' ? !selectedBlock.entranceMobile || selectedBlock.hideMobile : selectedBlock.hideDesktop} onclick={() => ed.bridge?.sendDemoAnim(selectedBlock.sectionId, selectedBlock.blockId)}>{ta('ui.playEntrance')}</Button>
      <NumberRow label={ta('lbl.duration')} title={ta('tip.anim.duration')} value={selectedBlock.animation.props.duration} min={100} max={4000} step={100} unit="ms"
        onchange={(v) => setBlockAnimProp('duration', Number(v))} />
      <NumberRow label={ta('lbl.delay')} title={ta('tip.anim.delay')} value={selectedBlock.animation.props.delay ?? 0} min={0} max={4000} step={100} unit="ms"
        onchange={(v) => setBlockAnimProp('delay', Number(v))} />
      <SwitchRow label={ta('lbl.entranceMobile')} checked={selectedBlock.entranceMobile} onchange={(on) => setBlockEntranceMobile(on)} />
    {/if}
  </Setting>
  <Setting own={Boolean(hoverNow)} reset={() => setBlockHover(null)}>
    <DropdownRow label={ta('lbl.onHover')} title={ta('tip.props.blockHover')} value={hoverNow}
      options={blockHoverOptions(selectedBlock)} onchange={(v) => setBlockHover(v || null)} />
  </Setting>
</AddedGroup>
