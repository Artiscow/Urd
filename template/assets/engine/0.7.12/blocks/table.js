/**
 * Core block: table, a semantic `<table>` in an overflow-x wrapper so a wide table scrolls in its own surface; cells are edited on the canvas.
 * Notes: docs/engine-notes/blocks/table.md (Urd repository).
 */
// Only called in preview (after the admin dictionary has loaded): never at module level.
import { ta, adminLocaleReady } from '../i18n.js';

/**
 * Rectangularises the rows (pure, node-testable): all rows the same length (short ones padded with empty cells), at least 1 x 1, strings only.
 * @param {unknown} rows props.rows as they stand in the data
 * @returns {string[][]}
 */
export function normalizeRows(rows) {
  const safe = (Array.isArray(rows) ? rows : [])
    .filter(Array.isArray)
    .map((row) => row.map((cell) => String(cell ?? '')));
  if (!safe.length) return [['']];
  const cols = Math.max(1, ...safe.map((row) => row.length));
  return safe.map((row) => [...row, ...Array(cols - row.length).fill('')]);
}

export const tableBlock = {
  version: 1,
  autoGrow: true,
  label: 'Table',
  labelKey: 'blocks.table',
  // The seed rule (ADR-0012): ta() is called only here, on insertion in preview.
  defaults: () => ({
    header: true,
    striped: false,
    lines: 'rows',
    rows: [
      [ta('seed.table.h1'), ta('seed.table.h2'), ta('seed.table.h3')],
      [ta('seed.table.r1c1'), ta('seed.table.r1c2'), ''],
      [ta('seed.table.r2c1'), ta('seed.table.r2c2'), ''],
    ],
  }),
  migrations: {},
  /**
   * @param {HTMLElement} el
   * @param {{header?: boolean, striped?: boolean, lines?: string, rows?: string[][]}} props
   * @param {object} ctx Render context
   */
  render(el, props, ctx) {
    const host = document.createElement('div');
    host.className = 'urd-table';
    el.appendChild(host);

    const rows = normalizeRows(props.rows);
    const table = document.createElement('table');
    const lines = ['rows', 'grid', 'none'].includes(props.lines) ? props.lines : 'rows';
    table.className = `urd-table-table urd-table-lines-${lines}${props.striped ? ' urd-table-striped' : ''}`;

    const makeCell = (tag, text) => {
      const cell = document.createElement(tag);
      cell.textContent = text;
      if (tag === 'th') cell.scope = 'col';
      return cell;
    };
    const body = document.createElement('tbody');
    rows.forEach((row, index) => {
      const tr = document.createElement('tr');
      const headerRow = props.header !== false && index === 0;
      for (const cell of row) tr.appendChild(makeCell(headerRow ? 'th' : 'td', cell));
      if (headerRow) {
        const head = document.createElement('thead');
        head.appendChild(tr);
        table.appendChild(head);
      } else {
        body.appendChild(tr);
      }
    });
    if (body.rows.length) table.appendChild(body);
    host.appendChild(table);

    // Each cell is written on the page; the whole row set is read from the DOM on change, so props always mirror what the table holds.
    const read = () => [...table.rows].map((tr) => [...tr.cells].map((cell) => cell.textContent ?? ''));
    ctx.write?.(el, ctx, [...table.rows].flatMap((tr) => [...tr.cells]).map((node) => ({ node, key: 'rows', long: true, read })));
    if (ctx.preview) {
      // The block's help (ADR-0008): cells on the canvas plus rows/columns in the panel.
      Promise.all([import('../hint.js'), adminLocaleReady]).then(([{ attachHint }]) => {
        if (!el.isConnected) return;
        attachHint(el, {
          title: ta('hintTable.title'),
          lines: [ta('hintTable.l1'), ta('hintTable.l2'), ta('hintTable.l3')],
        });
      });
    }
  },
};
