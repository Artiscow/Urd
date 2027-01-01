<script>
  /* The table block's Content and Design areas in the element menu. */
  import { getContext } from 'svelte';
  import Button from '../../lib/kit/Button.svelte';
  import ChoiceRow from '../../lib/kit/ChoiceRow.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import { pinnedNow } from '../pinned.js';
  import Fold from '../../lib/kit/Fold.svelte';
  import Setting from '../../lib/kit/Setting.svelte';
  import { ta } from '$engine/i18n.js';
  import { makeGroupHelpers } from '../groups.js';
  import { ICONS } from '../../lib/icons.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const { mutateBlock, setBlockProp, setBlockProps } = ed;
  /** A fold counts the settings it holds now: one of a single setting is that setting alone. */
  const pinned = pinnedNow();
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  let { area } = $props();

  /** The grid's shape as the closed group reads it: rows × columns. */
  const shape = $derived.by(() => {
    const rows = Array.isArray(selectedBlock.props.rows) ? selectedBlock.props.rows : [];
    const cols = Math.max(1, ...rows.map((row) => (Array.isArray(row) ? row.length : 1)), 1);
    return `${Math.max(1, rows.length)} × ${cols}`;
  });
  const lineOptions = () => [['rows', ta('opt.table.rows')], ['grid', ta('opt.table.grid')], ['none', ta('common.none')]];

  /** The table's shape: rows and columns are added and removed at the end, the rows made rectangular first. */
  function tableResize(dRows, dCols) {
    mutateBlock(`edit:${selectedBlock.blockId}:table-form`, (b) => {
      let rows = (Array.isArray(b.props.rows) && b.props.rows.length ? b.props.rows : [['']])
        .map((row) => (Array.isArray(row) ? row.map((cell) => String(cell ?? '')) : ['']));
      const cols = Math.max(1, ...rows.map((row) => row.length));
      rows = rows.map((row) => [...row, ...Array(cols - row.length).fill('')]);
      if (dRows > 0) rows.push(Array(cols).fill(''));
      else if (dRows < 0 && rows.length > 1) rows.pop();
      if (dCols > 0) rows = rows.map((row) => [...row, '']);
      else if (dCols < 0 && cols > 1) rows = rows.map((row) => row.slice(0, cols - 1));
      b.props.rows = rows;
    });
  }
</script>

{#if area === 'content'}
  {#snippet tableShape()}
    <!-- The cells are typed directly on the canvas; the menu owns the grid's shape. -->
    <span class="toolbar-row">
      <Button icon={ICONS.plus} onclick={() => tableResize(1, 0)}>{ta('ui.addRow')}</Button>
      <Button kind="danger" icon={ICONS.bin} onclick={() => tableResize(-1, 0)}>{ta('ui.removeRow')}</Button>
    </span>
    <span class="toolbar-row">
      <Button icon={ICONS.plus} onclick={() => tableResize(0, 1)}>{ta('ui.addColumn')}</Button>
      <Button kind="danger" icon={ICONS.bin} onclick={() => tableResize(0, -1)}>{ta('ui.removeColumn')}</Button>
    </span>
    <Setting key="header">
      <SwitchRow label={ta('lbl.tableHeader')} title={ta('tip.table.header')} checked={selectedBlock.props.header !== false} onchange={(on) => setBlockProp('header', on)} />
    </Setting>
  {/snippet}
  <Fold id="table-shape" defaultOpen title={ta('group.rowsColumns')} value={shape} group={groupOf('table-shape', { header: true })}>{@render tableShape()}</Fold>
{:else if area === 'style'}
  {#snippet tableLines()}
    <Setting key="lines" pin="tableLines">
      <ChoiceRow label={ta('lbl.tableLines')} title={ta('tip.table.lines')} value={selectedBlock.props.lines ?? 'rows'} options={lineOptions()}
        onchange={(v) => setBlockProp('lines', v)} />
    </Setting>
    <Setting key="striped">
      <SwitchRow label={ta('lbl.tableStriped')} title={ta('tip.table.striped')} checked={Boolean(selectedBlock.props.striped)} onchange={(on) => setBlockProp('striped', on)} />
    </Setting>
  {/snippet}
  <Fold id="table-lines" defaultOpen rows={1 + pinned.left('tableLines')} title={ta('lbl.tableLines')} value={lineOptions().find(([v]) => v === (selectedBlock.props.lines ?? 'rows'))?.[1] ?? ''} group={groupOf('table-lines', { lines: 'rows', striped: false })}>{@render tableLines()}</Fold>
{/if}
