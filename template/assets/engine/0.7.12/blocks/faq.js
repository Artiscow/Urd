/**
 * Core block: FAQ accordion on the native <details name>, the browser owning the open state and keyboard; open answers are view state, never content.
 * Notes: docs/engine-notes/blocks/faq.md (Urd repository).
 */
import { setRichHtml, EDIT_HANDLES } from '../sanitize.js';
import { boxStyleCss } from '../box-style.js';
// Only called in preview (after the admin dictionary is loaded): never at module level.
import { ta, adminLocaleReady } from '../i18n.js';

/**
 * The group name for the FAQ elements: one per block without `multi`, so one answer is open at a time, and empty with it. Pure (node-testable).
 * @param {string} blockId The block id
 * @param {boolean} multi Whether several answers can be open at the same time
 * @returns {string} The name attribute, or '' when it should not be set
 */
export function groupName(blockId, multi) {
  return multi ? '' : `urd-faq-${blockId || 'x'}`;
}

/** How the questions are dressed: each in its own card, or as rows with a rule between them. */
export const FAQ_VARIANTS = ['cards', 'list'];

/** The variant, cards (the look the block began with) for anything unknown. */
export function faqVariant(variant) {
  return FAQ_VARIANTS.includes(variant) ? variant : 'cards';
}

const CHEVRON = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6"/></svg>';

export const faqBlock = {
  version: 1,
  autoGrow: true,
  label: 'FAQ',
  labelKey: 'blocks.faq',
  // The seed rule (ADR-0012): ta() is called only here, on insertion in preview.
  defaults: () => ({
    items: [
      { q: ta('seed.faq.q1'), a: ta('seed.faq.answer') },
      { q: ta('seed.faq.q2'), a: ta('seed.faq.answer') },
      { q: ta('seed.faq.q3'), a: ta('seed.faq.answer') },
    ],
    multi: false,
  }),
  migrations: {},
  /**
   * @param {HTMLElement} el
   * @param {{items: Array<{q: string, a: string}>, multi?: boolean, boxStyle?: object, variant?: 'cards'|'list'}} props
   * @param {object} ctx Render context
   */
  render(el, props, ctx) {
    const host = document.createElement('div');
    const variant = faqVariant(props.variant);
    host.className = `urd-faq urd-faq-${variant}`;
    el.appendChild(host);
    /** The whole items list as its texts stand on the page. */
    const read = () => [...host.querySelectorAll('.urd-faq-item')].map((item) => ({
      q: item.querySelector('.urd-faq-q')?.textContent ?? '',
      a: item.querySelector('.urd-faq-a .urd-text')?.innerHTML ?? '',
    }));

    const name = groupName(el.dataset.blockId, Boolean(props.multi));

    (props.items ?? []).forEach((entry) => {
      const item = document.createElement('details');
      // A card wears the shared box style; a row in the list is bare, with a rule under it (base.css).
      item.className = variant === 'list' ? 'urd-faq-item' : 'urd-faq-item urd-text-box';
      if (name) item.name = name;
      if (variant !== 'list') Object.assign(item.style, boxStyleCss(props.boxStyle, ctx.section?.theme));

      const head = document.createElement('summary');
      head.className = 'urd-faq-head';
      const q = document.createElement('span');
      q.className = 'urd-faq-q';
      q.textContent = entry.q ?? '';
      // The arrow icon is decorative: summary is the native toggle itself, so the icon must not be announced separately (aria-hidden).
      const chevron = document.createElement('span');
      chevron.className = 'urd-faq-toggle';
      chevron.setAttribute('aria-hidden', 'true');
      chevron.innerHTML = CHEVRON;
      // Stops pointerdown bubbling to the block's drag and selection listeners, keeping the default, so the native toggle still fires.
      chevron.addEventListener('pointerdown', (event) => event.stopPropagation());
      head.append(q, chevron);

      const region = document.createElement('div');
      region.className = 'urd-faq-a';
      const answer = document.createElement('div');
      answer.className = 'urd-text';
      setRichHtml(answer, entry.a ?? '', ctx.site?.pages ?? [], { dropClasses: EDIT_HANDLES });
      region.appendChild(answer);
      item.append(head, region);
      host.appendChild(item);

      if (ctx.write) {
        // The question is plain text, the answer formatted text with the text block's tools (.urd-text[contenteditable]).
        ctx.write(el, ctx, [
          { node: q, key: 'items', name: 'question', hint: 'faq.question', read },
          { node: answer, key: 'items', name: 'answer', hint: 'faq.answer', rich: true, read },
        ]);
        // While the question is written in only the arrow icon unfolds; in the Clean view the whole row does.
        head.addEventListener('click', (event) => {
          if (q.isContentEditable && !chevron.contains(event.target)) event.preventDefault();
        });
        // Space and Enter while the question is edited are typed, not a toggle.
        q.addEventListener('keydown', (event) => {
          if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
        });
      }
    });

    if (ctx.preview) {
      // The block's help (ADR-0008), loaded with adminLocaleReady, since the first render can come before boot has loaded the dictionary.
      Promise.all([import('../hint.js'), adminLocaleReady]).then(([{ attachHint }]) => {
        if (!el.isConnected) return;
        attachHint(el, {
          title: ta('hintFaq.title'),
          lines: [
            ta('hintFaq.l1'),
            ta('hintFaq.l2'),
            ta('hintFaq.l3'),
            ta('hintFaq.l4'),
          ],
        });
      });
    }
  },
};
