/** The selected section's space for the settings: measured on its blocks, set a side at a time or both together, and shown as bands while it is set. */
import { spaceChange, spaceOf, spaceStep, writeSpace, SPACE_STEPS } from '$engine/section-space.js';

/** The latest to ask for a measure: settings on their way out stop none that others have asked for. */
let asked = 0;

/** @param {object} ed The editor's handle (context urd-editor) */
export function sectionSpace(ed) {
  /** Whether both sides are set together: the owner's choice, kept while the section is selected, or null, which links sides that are alike. */
  let chosen = $state(null);
  let exact = $state({ top: false, bottom: false });
  /** The side and the step under the mouse, and under the keyboard's focus; the one that moved last is shown. */
  let pointed = $state.raw({ mouse: null, keys: null });
  let latest = $state('mouse');

  const id = $derived(ed.activeSectionId);
  const section = () => ed.sections.find((s) => s.id === id);
  const drawn = () => ed.sectionsDrawn?.[id] ?? null;
  const now = $derived.by(() => {
    void [ed.pageId, ed.edits, ed.restores];
    return section() ? spaceOf(section(), drawn()) : null;
  });
  const linked = $derived(chosen ?? (now !== null && now.top === now.bottom));
  const sidesOf = (side) => (linked ? ['top', 'bottom'] : [side]);

  $effect(() => {
    void id;
    chosen = null;
    exact = { top: false, bottom: false };
    pointed = { mouse: null, keys: null };
  });

  // The preview tells the heights of the section whose settings stand open, and a page loaded anew is asked again as it is ready (onReady).
  $effect(() => {
    const { bridge } = ed;
    if (!id) return;
    const mine = ++asked;
    bridge?.sendMeasure(id);
    return () => { if (mine === asked) bridge?.sendMeasure(); };
  });

  /** The bands' px, as words, so a measure that gives the same sends nothing. */
  const bands = $derived.by(() => {
    const at = pointed[latest] ?? pointed.mouse ?? pointed.keys;
    if (!now || !at) return '';
    const px = SPACE_STEPS.find(([name]) => name === at.step)?.[1];
    return JSON.stringify({ ...Object.fromEntries(sidesOf(at.side).map((side) => [side, px ?? now[side] ?? undefined])), ...(px !== undefined && now.bottom !== null && { under: now.bottom }) });
  });
  $effect(() => {
    if (!bands || !id) return;
    ed.bridge?.sendSpace(id, JSON.parse(bands));
    return () => ed.bridge?.sendSpace();
  });

  /** Sets a side, and the other with it while they are linked; `typed` joins the changes of one number into one undo step. */
  function set(side, px, typed = false) {
    if (!now || !Number.isFinite(px)) return;
    const sides = sidesOf(side);
    chosen = linked;
    const change = spaceChange(section(), Object.fromEntries(sides.map((s) => [s, px])), drawn());
    if (change) ed.mutateSection(typed ? `edit:section-space-${side}:${id}` : 'section-space', (s) => writeSpace(s, change));
  }

  return {
    get now() { return now; },
    /** Whether a side stands at a number between the steps, or has its number open. */
    get exact() { return ['top', 'bottom'].some((side) => exact[side] || (Number.isFinite(now?.[side]) && !spaceStep(now[side]))); },
    /** Both sides to the step «M», as one undo step. */
    reset() {
      exact = { top: false, bottom: false };
      const m = SPACE_STEPS.find(([step]) => step === 'm')[1];
      const change = spaceChange(section(), { top: m, bottom: m }, drawn());
      if (change) ed.mutateSection('section-space', (s) => writeSpace(s, change));
    },
    get linked() { return linked; },
    link() { chosen = !linked; },
    /** What a side's row shows: its step, `own` for a number, or '' where the space is not known. */
    valueOf(side) {
      const px = now?.[side];
      if (sidesOf(side).some((s) => exact[s])) return 'own';
      return px === undefined || px === null ? '' : spaceStep(px) ?? 'own';
    },
    /** A step pressed on a side's row, or `own` for the exact number. */
    pick(side, value) {
      for (const s of sidesOf(side)) exact[s] = value === 'own';
      if (value !== 'own') set(side, SPACE_STEPS.find(([step]) => step === value)[1]);
    },
    set,
    /** Shows the bands while the `mouse` or the `keys` stand on a side, as the step there would make them; without a step the one they stand on is kept. */
    show(by, side = null, step = pointed[by]?.side === side ? pointed[by]?.step : null) {
      pointed = { ...pointed, [by]: side && { side, step } };
      if (side) latest = by;
    },
  };
}
