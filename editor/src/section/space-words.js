/** A section's space in the words of its settings. */
import { ta } from '$engine/i18n.js';
import { spaceStep } from '$engine/section-space.js';

export const stepWord = (step) => (step === 'none' ? ta('common.none') : ta(`opt.space.${step}`));

/** What the closed group shows: each side's step or px, once where both are alike. */
export function spaceValue(now) {
  const sides = [now?.top, now?.bottom].filter((px) => Number.isFinite(px)).map((px) => (spaceStep(px) ? stepWord(spaceStep(px)) : `${px} px`));
  return [...new Set(sides)].join(' · ');
}
