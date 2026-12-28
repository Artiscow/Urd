<script>
  /* Undo, redo and the session's steps: the arrows naming the step in their tooltips, and the caret that opens the steps' list (StepsList.svelte). */
  import { menuMotion } from '../lib/motion.svelte.js';
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { undoWords, redoWords } from '../lib/step-words.js';
  import IconButton from '../lib/kit/IconButton.svelte';
  import StepsList from './StepsList.svelte';

  const ed = getContext('urd-editor');
  const steps = $derived(ed.steps);
  const open = $derived(ed.toolMenu === 'steps');
  /* The rest that opens the steps, and the list it opened, which the press that often follows the rest keeps open. */
  let restTimer = null;
  let restOpened = false;
  $effect(() => () => clearTimeout(restTimer));
  function rest(on, event) {
    if (event.pointerType !== 'mouse' || ed.looking) return;
    // The list keeps itself open while the focus is in it; the focus left on undo or redo beside it does not.
    const pop = event.currentTarget.closest('.undo-group')?.querySelector('.steps-pop');
    clearTimeout(restTimer);
    restTimer = setTimeout(() => {
      if (on && !open && (steps.undo.length || steps.redo.length)) {
        ed.toolMenu = 'steps';
        restOpened = true;
      } else if (!on && open && restOpened && !pop?.contains(document.activeElement)) {
        ed.toolMenu = null;
        restOpened = false;
      }
    }, on ? 180 : 280);
  }
  /** A press on the caret opens or closes the steps, but leaves a list a rest just opened standing, now as a list a press opened. */
  function press() {
    clearTimeout(restTimer);
    if (open && restOpened) {
      restOpened = false;
      return;
    }
    restOpened = false;
    ed.toolMenu = open ? null : 'steps';
  }

  const undoTip = $derived(undoWords(steps));
  const redoTip = $derived(redoWords(steps));
</script>

<span class="toolmenu undo-group" role="group" aria-label={ta('history.title')}>
  <IconButton quiet icon={ICONS.undo} label={undoTip} disabled={!steps.undo.length || Boolean(ed.looking)} onclick={() => ed.undo()} />
  <IconButton quiet icon={ICONS.redo} label={redoTip} disabled={!steps.redo.length || Boolean(ed.looking)} onclick={() => ed.redo()} />
  <IconButton quiet class="undo-caret" icon={ICONS.chevronDown} label={ta('tip.steps')} tip={false} expanded={open} disabled={(!steps.undo.length && !steps.redo.length) || Boolean(ed.looking)}
    onclick={press} onpointerenter={(e) => rest(true, e)} onpointerleave={(e) => rest(false, e)} />
  {#if open}
    <div class="tool-pop steps-pop" transition:menuMotion role="dialog" tabindex="-1" aria-label={ta('history.title')} onpointerenter={(e) => rest(true, e)} onpointerleave={(e) => rest(false, e)}><StepsList /></div>
  {/if}
</span>

<style>
  /* Undo, redo and the steps' caret side by side, without a frame */
  .undo-group {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }

  .undo-group > :global(.undo-caret) {
    width: 24px;
  }

  /* As wide as the longest step needs, from 21rem to 30rem; a longer one is cut short with an ellipsis */
  .steps-pop {
    width: max-content;
    min-width: 21rem;
    max-width: min(30rem, calc(calc(100vw / var(--urd-zoom-here)) - 2rem));
  }
</style>
