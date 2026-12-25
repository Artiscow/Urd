/**
 * Core block: statistic.
 * A number with a prefix, suffix and label that counts up on first entrance, standing in its final state where motion is off (ADR-0011).
 * Notes: docs/engine-notes/blocks/stats.md (Urd repository).
 */
// Only called in preview (after the admin dictionary is loaded): never at module level.
import { ta, adminLocaleReady, siteLang } from '../i18n.js';

/** The decimal mark of the site's language; a comma where the browser does not know the language. */
function decimalMark() {
  const lang = siteLang();
  try {
    return Intl.NumberFormat.supportedLocalesOf([lang]).length && new Intl.NumberFormat(lang).format(1.5).includes('.') ? '.' : ',';
  } catch {
    return ',';
  }
}

/**
 * Parses the display value as a number, thousands grouped or not; null for anything else.
 * The language's decimal mark decides a lone mark before three digits.
 * @param {string} value The display value from props
 * @param {','|'.'} [decimal] The language's decimal mark
 * @returns {{num: number, decimals: number, mark: string, group: string}|null}
 */
export function parseStatValue(value, decimal = ',') {
  const text = String(value ?? '').trim();
  const shape = (whole, group, mark = '', tail = '') => ({ num: Number(`${whole.replace(/\D/g, '')}.${tail || 0}`), decimals: tail.length, mark, group });
  const grouped = text.match(/^([1-9]\d{0,2}(?:([.,])\d{3})(?:\2\d{3})*)(?:([.,])(\d+))?$/);
  if (grouped) {
    const [, whole, group, mark, tail] = grouped;
    const lone = !mark && whole.split(group).length === 2;
    if (mark !== group && !(lone && group === decimal)) return shape(whole, group, mark, tail);
  }
  const plain = text.match(/^(\d[\d\s]*?)(?:([.,])(\d+))?$/);
  if (!plain) return null;
  return shape(plain[1], plain[1].match(/\d(\s)\d/)?.[1] ?? '', plain[2], plain[3]);
}

/**
 * Formats a number during the count in the form of the target value: its decimals, its decimal mark and its grouping.
 * @param {number} n The number to show
 * @param {{decimals: number, mark: string, group: string}} shape The target value's form, from parseStatValue
 * @returns {string}
 */
export function formatStatValue(n, { decimals, mark, group }) {
  const [whole, tail] = n.toFixed(decimals).split('.');
  const spaced = group ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, group) : whole;
  return tail ? spaced + mark + tail : spaced;
}

/** How the figure is dressed: bare, in a card, or on a band of the accent colour. */
export const STAT_VARIANTS = ['plain', 'cards', 'band'];

/** The variant, bare for anything unknown. */
export function statVariant(variant) {
  return STAT_VARIANTS.includes(variant) ? variant : 'plain';
}

export const statsBlock = {
  version: 1,
  autoGrow: true,
  label: 'Statistic',
  labelKey: 'blocks.stats',
  // The seed rule (ADR-0012): ta() is called only here, on insertion in preview.
  defaults: () => ({
    value: '4800',
    prefix: '',
    suffix: '+',
    label: ta('seed.statsBlock.label'),
    countUp: true,
  }),
  migrations: {},
  /**
   * @param {HTMLElement} el
   * @param {{value: string, prefix?: string, suffix?: string, label?: string, countUp?: boolean,
   *          variant?: 'plain'|'cards'|'band'}} props
   * @param {object} ctx Render context
   */
  render(el, props, ctx) {
    const host = document.createElement('div');
    host.className = `urd-stats urd-stats-${statVariant(props.variant)}`;
    // The figure stands in a box of its own, the width the narrow rules ask (stats.css), so the figure follows the width the content is laid out in.
    const box = document.createElement('div');
    box.className = 'urd-stats-box';
    box.appendChild(host);
    el.appendChild(box);
    const post = (msg) => window.parent?.postMessage(msg, location.origin);
    const editable = Boolean(ctx.preview) && ctx.viewport !== 'mobile';

    const row = document.createElement('div');
    row.className = 'urd-stat-number';
    const prefix = document.createElement('span');
    prefix.textContent = props.prefix ?? '';
    const value = document.createElement('span');
    value.className = 'urd-stat-value';
    value.textContent = props.value ?? '';
    const suffix = document.createElement('span');
    suffix.textContent = props.suffix ?? '';
    row.append(prefix, value, suffix);
    const label = document.createElement('div');
    label.className = 'urd-stat-label';
    label.textContent = props.label ?? '';
    host.append(row, label);

    if (ctx.preview) {
      // Click-and-type on the value and the label, the phone view writing the label as the phone's own (ADR-0033); a change hands back the fields as they stand.
      const fields = editable ? [[value, 'value'], [label, 'label']] : [[label, 'label']];
      for (const [node] of fields) {
        try {
          node.contentEditable = 'plaintext-only';
        } catch {
          node.contentEditable = 'true';
        }
        node.addEventListener('input', () => {
          post({
            type: 'urd-edit',
            sectionId: ctx.section.id,
            blockId: el.dataset.blockId,
            props: { ...props, ...Object.fromEntries(fields.map(([field, key]) => [key, field.textContent ?? ''])) },
            ...(ctx.viewport === 'mobile' ? { phone: true } : {}),
          });
        });
      }
    }
    if (editable) {
      // The help chip (ADR-0008): count-up is a special function.
      Promise.all([import('../hint.js'), adminLocaleReady]).then(([{ attachHint }]) => {
        if (!el.isConnected || el.querySelector('.urd-hint-chip')) return;
        attachHint(el, {
          title: ta('hintStats.title'),
          lines: [ta('hintStats.l1'), ta('hintStats.l2'), ta('hintStats.l3')],
        });
      });
    }

    // Count-up on first entrance: only for visitors, only when the value is a number, and never under reduced motion - otherwise the final state stands.
    const parsed = parseStatValue(props.value, decimalMark());
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (props.countUp !== false && parsed && parsed.num > 0 && !editable && !reduce
      && typeof IntersectionObserver === 'function') {
      const io = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const start = performance.now();
        const duration = 1200;
        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - (1 - t) ** 3;
          value.textContent = formatStatValue(parsed.num * eased, parsed);
          if (t < 1) requestAnimationFrame(tick);
          else value.textContent = props.value;
        };
        requestAnimationFrame(tick);
      }, { threshold: 0.4 });
      io.observe(host);
    }
  },
};
