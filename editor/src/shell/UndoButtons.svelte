<script>
  /* Undo, redo and the arrow that opens the latest changes (StepsList.svelte), three parts of one raised button; undo and redo name the change in their tooltips. */
  import { menuMotion } from '../lib/motion.svelte.js';
  import { getContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { undoWords, redoWords } from '../lib/step-words.js';
  import { undoFocus } from '../lib/focus-home.js';
  import IconButton from '../lib/kit/IconButton.svelte';
  import StepsList from './StepsList.svelte';

  const ed = getContext('urd-editor');
  const steps = $derived(ed.steps);
  const open = $derived(ed.toolMenu === 'steps');
  /* The rest that opens the list, and whether it did, which the press that often follows the rest keeps open. */
  let restTimer = null;
  let restOpened = false;
  $effect(() => () => clearTimeout(restTimer));
  function rest(on, event) {
    if (event.pointerType !== 'mouse' || ed.looking) return;
    // The list keeps itself open while the focus is in it; the focus left on undo or redo beside it does not.
    const pop = event.currentTarget.closest('.undo-group')?.querySelector('.steps-pop');
    clearTimeout(restTimer);
    restTimer = setTimeout(() => {
      if (on && !open) {
        ed.toolMenu = 'steps';
        restOpened = true;
      } else if (!on && open && restOpened && !pop?.contains(document.activeElement)) {
        ed.toolMenu = null;
        restOpened = false;
      }
    }, on ? 180 : 280);
  }
  let list = $state(null);
  /** A press on the arrow closes the list, or opens it and goes into it; one a rest just opened stands, now as a list a press opened. */
  async function press() {
    clearTimeout(restTimer);
    const shuts = open && !restOpened;
    restOpened = false;
    ed.toolMenu = shuts ? null : 'steps';
    if (shuts) return;
    await tick();
    list?.enter();
  }

  const undoTip = $derived(undoWords(steps));
  const redoTip = $derived(redoWords(steps));
</script>

<span class="toolmenu undo-group">
  <span class="undo-parts" {@attach undoFocus} role="group" aria-label={ta('lbl.group.undo')}>
    <IconButton data-undo-part quiet small icon={ICONS.undo} label={undoTip} disabled={!steps.undo.length || Boolean(ed.looking)} onclick={() => ed.undo()} />
    <IconButton data-undo-part quiet small icon={ICONS.redo} label={redoTip} disabled={!steps.redo.length || Boolean(ed.looking)} onclick={() => ed.redo()} />
    <IconButton quiet small class="undo-caret" icon={ICONS.chevronDown} label={ta('tip.steps')} tip={false} expanded={open} disabled={Boolean(ed.looking)}
      onclick={press} onpointerenter={(e) => rest(true, e)} onpointerleave={(e) => rest(false, e)} />
  </span>
  {#if open}
    <div class="tool-pop steps-pop" transition:menuMotion role="dialog" tabindex="-1" aria-label={ta('shell.steps')} onpointerenter={(e) => rest(true, e)} onpointerleave={(e) => rest(false, e)}>
      <b class="steps-head">{ta('shell.steps')}</b>
      <StepsList bind:this={list} />
    </div>
  {/if}
</span>

<style>
  /* One raised button as high as the others in the bar, its parts a little inside its edge */
  .undo-parts {
    --urd-part: calc(var(--urd-control) - 4px);
    --urd-color-quiet: var(--urd-color-quiet-field);
    --undo-corner: max(0px, calc(var(--urd-radius-control) - 2px));
    display: inline-flex;
    gap: 2px;
    box-sizing: border-box;
    height: var(--urd-control);
    padding: 1px;
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-raised);
  }

  .undo-parts > :global(*) {
    --urd-radius-control: var(--undo-corner);
  }

  .undo-parts > :global(.undo-caret) {
    width: 24px;
  }

  /* One width, in which a long name takes a second line */
  .steps-pop {
    width: 21.75rem;
    max-width: calc(calc(100vw / var(--urd-zoom-here)) - 2rem);
  }

  .steps-head {
    padding: 4px 8px 6px;
    line-height: 1.3;
  }
</style>
