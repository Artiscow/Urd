/** What a press on a reset that acts at its second press does (kit/ResetTwice.svelte): asks for another, sets back, or takes the reset back once `done`. */
export function pressReset({ done, armed }) {
  if (done) return { act: 'undo', armed: false };
  return armed ? { act: 'reset', armed: false } : { act: null, armed: true };
}
