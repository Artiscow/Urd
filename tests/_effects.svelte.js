/** Runs the effects of the state modules as the shell does at its start; the answer stops them. */
export function runEffects(...parts) {
  return $effect.root(() => { for (const effects of parts) effects?.(); });
}
