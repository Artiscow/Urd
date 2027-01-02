<script>
  /* The settings of several blocks at once: what the marks on the bar over them do, in words, and behind the «Phone» row what they can do on phones. */
  import { getContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { pinnedAsOne } from '$engine/selection.js';
  import { spacedKeys } from '$engine/tip.js';
  import { ICONS } from '../lib/icons.js';
  import { pressThenHome } from '../lib/focus-home.js';
  import Button from '../lib/kit/Button.svelte';
  import Coming from '../lib/kit/Coming.svelte';
  import Group from '../lib/kit/Group.svelte';
  import MenuDivider from '../lib/kit/MenuDivider.svelte';
  import Row from '../lib/kit/Row.svelte';
  import Segments from '../lib/kit/Segments.svelte';
  import SwitchRow from '../lib/kit/SwitchRow.svelte';
  import Tile from '../lib/kit/Tile.svelte';
  import AreaTabs from './AreaTabs.svelte';
  import PhoneRow from './PhoneRow.svelte';
  import { setOnPhones, ownOnPhones } from './set-phone.js';
  import { openSetPhone, setPhoneOpen, showTabs } from './state.svelte.js';
  const ed = getContext('urd-editor');
  const set = $derived(ed.selectedSet);
  const sectionId = $derived(set.section.id);
  const blockIds = $derived(set.blocks.map((b) => b.id));
  const phone = $derived(setPhoneOpen());
  /** The blocks line up by their places on the desktop, which the phone view does not draw. */
  const still = $derived(ed.viewMode === 'mobile');
  const ALIGNS = [
    ['left', 'canvas.ctx.left', ICONS.alignLeft], ['center', 'canvas.ctx.centre', ICONS.alignCentre], ['right', 'canvas.ctx.right', ICONS.alignRight],
    ['top', 'canvas.ctx.top', ICONS.alignTop], ['middle', 'canvas.ctx.middle', ICONS.alignMiddle], ['bottom', 'canvas.ctx.bottom', ICONS.alignBottom],
  ];
  const can = $derived(setOnPhones(set.section, blockIds));

  let rootEl = $state(null);
  /** What the set can do on phones, read from the top, the focus on the first of it that can be pressed. */
  async function openPhone() {
    openSetPhone();
    await tick();
    rootEl?.querySelector('.settings-groups button:not(:disabled)')?.focus({ preventScroll: true });
  }
  const order = (change) => ed.handlePhoneOrder({ sectionId, blockId: blockIds[0], change });
  const layout = (change) => ed.handlePhoneLayout({ sectionId, change, about: blockIds });
  /** A press that leaves its own control with nothing more to do: the focus goes to the one that takes it back. */
  const pressTo = (run, back) => pressThenHome(run, () => rootEl?.querySelector(`[data-set="${back}"]:not(:disabled)`));
  /** A side picked, the focus kept in the row where the side pressed is offered no more. */
  const toSide = (side) => can.align[side] && pressThenHome(() => layout(can.align[side]), () => rootEl?.querySelector('.set-tiles.one button:not(:disabled)'));
  /** What several blocks do on phones is left with them, unless the settings are drawn anew in another place. */
  $effect(() => () => { tick().then(() => { if (setPhoneOpen() && !document.querySelector('.set-rows')) showTabs(); }); });
</script>

<div class="emenu-root whole" bind:this={rootEl}>
  {#key phone}
    <AreaTabs of={blockIds} whole="set" bare rule={false}>
      <div class="set-rows">
        {#if phone}{@render onPhones()}{:else}{@render together()}{/if}
      </div>
    </AreaTabs>
  {/key}
  {#if !phone}<PhoneRow onopen={openPhone} value={ta(ownOnPhones(set, ed) ? 'set.phoneOwn' : 'settings.phone.same')} />{/if}
</div>

{#snippet together()}
  <Group id="set-align" title={ta('canvas.ctx.align')}>
    <div class="set-tiles three">
      {#each ALIGNS as [mode, label, icon] (mode)}
        <Tile {icon} disabled={still} onclick={() => ed.bridge?.sendPlaceSet({ align: mode })}>{ta(label)}</Tile>
      {/each}
    </div>
  </Group>
  <Group id="set-distribute" title={ta('set.distribute')}>
    <div class="set-tiles">
      <!-- Between two blocks there is one space alone, so there is nothing to even out -->
      <Tile icon={ICONS.distributeAcross} disabled={still || blockIds.length < 3} onclick={() => ed.bridge?.sendPlaceSet({ distribute: 'x' })}>{ta('set.across')}</Tile>
      <Tile icon={ICONS.distributeDown} disabled={still || blockIds.length < 3} onclick={() => ed.bridge?.sendPlaceSet({ distribute: 'y' })}>{ta('set.down')}</Tile>
    </div>
  </Group>
  <MenuDivider />
  <SwitchRow label={ta('set.pin')} title={ta('tip.set.pin')} checked={pinnedAsOne(set.blocks)} onchange={(on) => ed.handleStickyGroup({ sectionId, blockIds, on })}>
    {#snippet lead()}{@html ICONS.pinBlock}{/snippet}
  </SwitchRow>
  <Row label={ta('canvas.ctx.duplicate')} value={still ? undefined : spacedKeys('Ctrl+D')} onpress={() => ed.bridge?.sendDuplicate()}>
    {#snippet lead()}{@html ICONS.copy}{/snippet}
  </Row>
  <Row label={ta('canvas.ctx.saveTemplate')} onpress={() => ed.handleSaveTemplate({ kind: 'blocks', blocks: $state.snapshot(set.blocks) })}>
    {#snippet lead()}{@html ICONS.bookmark}{/snippet}
  </Row>
  <Coming strong name={ta('coming.setSetting')} version="v0.8" />
{/snippet}

{#snippet onPhones()}
  <Row label={ta('set.groupPhones')} off={!can.group} press={{ disabled: !can.group, 'data-set': 'group' }} onpress={() => pressTo(() => order(can.group), 'ungroup')}>
    {#snippet lead()}{@html ICONS.group}{/snippet}
  </Row>
  {#if can.ungroup}
    <Row label={ta('set.ungroupPhones')} press={{ 'data-set': 'ungroup' }} onpress={() => pressTo(() => order(can.ungroup), 'group')}>
      {#snippet lead()}{@html ICONS.ungroup}{/snippet}
    </Row>
  {/if}
  <Group id="set-row" title={ta('set.inRow')}>
    <div class="set-tiles one">
      <Segments fill label={ta('set.inRow')} value={can.side} disabled={!can.aligns} options={can.sides.map((side) => [side, ta(`opt.phoneSide.${side}`)])} onchange={toSide} />
    </div>
  </Group>
  <Group id="set-order" title={ta('lbl.order')}>
    <div class="set-tiles">
      <Button icon={ICONS.toFront} disabled={!can.front} data-set="front" onclick={() => pressTo(() => layout(can.front), 'back')}>{ta('canvas.ctx.toFront')}</Button>
      <Button icon={ICONS.toBack} disabled={!can.back} data-set="back" onclick={() => pressTo(() => layout(can.back), 'front')}>{ta('canvas.ctx.toBack')}</Button>
    </div>
  </Group>
{/snippet}

<style>
  .set-rows {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
  }

  .set-tiles {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
    padding-inline: 8px;
  }

  .set-tiles.three {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .set-tiles.one {
    grid-template-columns: minmax(0, 1fr);
  }
</style>
