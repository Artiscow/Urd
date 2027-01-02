<script>
  /* The text block in the element menu: its Design area, with «The whole text» at its top and the text box as a capability. */
  import { getContext } from 'svelte';
  import WholeText from '../WholeText.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import AddedGroup from '../../lib/kit/AddedGroup.svelte';
  import Setting from '../../lib/kit/Setting.svelte';
  import BoxStyle from '../BoxStyle.svelte';
  import { ta } from '$engine/i18n.js';
  import { makeGroupHelpers } from '../groups.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const { setBlockProp, setBlockProps } = ed;
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  let { area } = $props();
</script>

<!-- The words are written on the page, where the text is editable: the text block has no Content of its own here -->
{#if area === 'style'}
  {#snippet textBox()}
    <Setting key="box" pin="textBox">
      <SwitchRow label={ta('lbl.textBoxToggle')} title={ta('tip.blocks.textBox')} checked={Boolean(selectedBlock.props.box)} onchange={(on) => setBlockProp('box', on)} />
    </Setting>
    {#if selectedBlock.props.box}
      <BoxStyle />
    {/if}
  {/snippet}
  <WholeText />
  <!-- The box, a capability; with its switch in Pinned the box's own style goes there with it -->
  <AddedGroup id="text-box" group={groupOf('text-box', { box: false, boxStyle: null })}>{@render textBox()}</AddedGroup>
{/if}
