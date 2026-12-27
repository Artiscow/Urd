<script>
  /* The confirmation and prompt dialog asked before a step that cannot be undone, a modal that stands above another modal; Escape cancels. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { fadingDialog, dialogOut } from '../lib/motion.svelte.js';
  import { showFocus } from '../lib/shown-focus.js';
  import Dropdown from '../lib/Dropdown.svelte';

  const ed = getContext('urd-editor');
  let dialogEl = $state(null);

  $effect(() => {
    if (!ed.confirmBox || !dialogEl || dialogEl.open) return;
    dialogEl.showModal();
    showFocus(document.activeElement);
  });

  /** Escape cancels, as the Cancel button does. */
  function onCancel(e) {
    e.preventDefault();
    ed.answerConfirm(false);
  }
</script>

{#if ed.confirmBox}
  {@const box = ed.confirmBox}
  <!-- A click on the backdrop cancels, at click rather than pointerdown, so the click never reaches the panel below. -->
  <!-- The backdrop is a mouse shortcut; Escape and the Cancel button are the keyboard paths. -->
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
  <dialog class="confirm-dialog dx" bind:this={dialogEl} use:fadingDialog out:dialogOut|global aria-labelledby="confirm-title" oncancel={onCancel}
    onpointerdown={(e) => (ed.confirmDownOnOverlay = e.target === e.currentTarget)}
    onclick={(e) => ed.confirmDownOnOverlay && e.target === e.currentTarget && ed.answerConfirm(false)}>
    <div class="setup-card" class:confirm-wide={box.sections?.length}>
      <h2 id="confirm-title">{box.title}</h2>
      {#each box.lines as line (line)}
        <p class="dialog-line">{line}</p>
      {/each}
      {#each box.sections ?? [] as section, i (i)}
        <section class="confirm-section">
          <h3>{section.heading}</h3>
          {#each section.lines as line, j (j)}
            <p class="dialog-line">{line}</p>
          {/each}
          {#if section.action}
            <!-- A way to act on what the warning says, in place of publishing: the dialog closes as cancelled, and the action runs -->
            <button type="button" class="ghost confirm-act" onclick={() => { ed.answerConfirm(false); section.action.run(); }}>{section.action.label}</button>
          {/if}
        </section>
      {/each}
      {#if box.destination}
        {@const d = box.destination}
        <!-- Where the visitors of the address go: the front page, another page, or nowhere -->
        <div class="dest" role="radiogroup" aria-labelledby="dest-lead">
          <span class="confirm-line dest-lead" id="dest-lead">{d.lead}</span>
          <button type="button" class="dest-choice" class:on={d.choice === 'front'} role="radio" aria-checked={d.choice === 'front'}
            data-tip={ta('tip.dest.front')} onclick={() => (d.choice = 'front')}><span class="dest-dot" aria-hidden="true"></span>{ta('dest.front')}</button>
          {#if d.options.length}
            <div class="dest-choice" class:on={d.choice === 'page'}>
              <button type="button" class="dest-pick" role="radio" aria-checked={d.choice === 'page'} data-tip={ta('tip.dest.page')}
                onclick={() => (d.choice = 'page')}><span class="dest-dot" aria-hidden="true"></span>{ta('dest.page')}</button>
              <Dropdown value={d.page} options={d.options} title={ta('tip.dest.page')}
                onchange={(v) => { d.page = v; d.choice = 'page'; }} />
            </div>
          {/if}
          <button type="button" class="dest-choice" class:on={d.choice === 'none'} role="radio" aria-checked={d.choice === 'none'}
            data-tip={ta('tip.dest.none')} onclick={() => (d.choice = 'none')}><span class="dest-dot" aria-hidden="true"></span>{ta('dest.none')}</button>
        </div>
      {/if}
      {#if box.prompt}
        <!-- svelte-ignore a11y_autofocus (single-field modal: focus belongs in the field) -->
        <input autofocus bind:value={box.value} placeholder={box.placeholder}
          onkeydown={(e) => e.key === 'Enter' && box.value.trim() && ed.answerConfirm(true)} />
      {/if}
      <span class="setup-actions">
        <button class="ghost" onclick={() => ed.answerConfirm(false)}>{box.cancelLabel}</button>
        <button class="primary" class:danger={box.danger} onclick={() => ed.answerConfirm(true)}>{box.okLabel}</button>
      </span>
    </div>
  </dialog>
{/if}

<style>
  /* An answer that undoes much: the removal's red, not the accent */
  .setup-actions .primary.danger {
    background: var(--urd-color-danger);
    border-color: var(--urd-color-danger-edge);
    color: var(--urd-color-on-danger);
  }

  .setup-actions .primary.danger:hover {
    background: var(--urd-color-danger-hover);
  }

  /* The card is the dialog's face; the dialog itself covers the window and centres it over a dimmed backdrop, so a press beside the card lands on the dialog */
  .confirm-dialog {
    position: fixed;
    inset: 0;
    box-sizing: border-box;
    width: calc(100vw / var(--urd-zoom-here));
    max-width: none;
    height: calc(100vh / var(--urd-zoom-here));
    max-height: none;
    margin: 0;
    padding: 1rem;
    color: inherit;
    background: transparent;
    border: 0;
    overflow: visible;
  }

  .confirm-dialog[open] {
    display: grid;
    place-items: center;
  }

  .confirm-dialog::backdrop {
    background: var(--urd-scrim);
  }

  .dest {
    display: grid;
    gap: 0.4rem;
  }

  .dest-lead {
    font-size: var(--urd-text-body);
  }

  /* A choice as a tile with a drawn dot, the chosen one on a faint accent surface */
  .dest-choice {
    display: flex;
    box-sizing: border-box;
    align-items: center;
    justify-content: flex-start;
    gap: 0.6rem;
    height: 2.7rem;
    padding: 0 0.75rem;
    font-size: var(--urd-text-body);
    text-align: left;
    background: transparent;
    border: 1px solid var(--urd-wash-4);
    border-radius: min(var(--urd-radius-control), 12px);
  }

  .dest-choice.on {
    border-color: color-mix(in srgb, var(--urd-color-accent) 70%, transparent);
    background: color-mix(in srgb, var(--urd-color-accent) 12%, transparent);
  }

  .dest-pick {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: flex-start;
    gap: 0.6rem;
    align-self: stretch;
    padding: 0;
    text-align: left;
    background: transparent;
    border: 0;
  }

  /* The page to choose: a slim framed field on a faint fill of its own at the tile's right end, in the tile's own size, dimmed until the choice is taken */
  .dest-choice :global(.dd) {
    flex: 0 1 11rem;
    min-width: 0;
    margin-left: auto;
  }

  .dest-choice :global(.dd-btn) {
    height: 1.9rem;
    min-height: 0;
    padding: 0 0.55rem;
    font-size: var(--urd-text-body);
    background: var(--urd-color-fill);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
  }

  .dest-choice:not(.on) :global(.dd-btn) {
    color: var(--urd-color-quiet);
  }

  .dest-choice:has(.dest-pick) {
    padding-right: 0.4rem;
  }

  .dest-dot {
    flex: none;
    width: 13px;
    height: 13px;
    border: 2px solid currentColor;
    border-radius: 50%;
    opacity: 0.6;
  }

  .on .dest-dot {
    border-color: var(--urd-color-accent);
    background: radial-gradient(circle, var(--urd-color-accent) 40%, transparent 45%);
    opacity: 1;
  }
</style>
