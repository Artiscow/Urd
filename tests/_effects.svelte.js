/** Runs the effects of the state modules as the shell does at its start; the answer stops them. */
export function runEffects(...parts) {
  return $effect.root(() => { for (const effects of parts) effects?.(); });
}

/** Data whose changes the state modules follow. */
export function reactive(data) {
  const live = $state(data);
  return live;
}
