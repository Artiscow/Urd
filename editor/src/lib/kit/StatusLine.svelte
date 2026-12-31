<script>
  /* What just happened, said in one line over the page: its mark, its words, and with an `action` a button with a cross after it. */
  // `kind` gives the mark: done (`ok`), under way (`busy`), a note (`info`), a warning (`warn`) or an error; `icon` is another in its place.
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import Button from './Button.svelte';
  import IconButton from './IconButton.svelte';
  let { words, kind = 'info', icon = '', action = '', onaction = undefined, onclose = undefined, ...rest } = $props();
  const MARKS = { ok: ICONS.check, busy: ICONS.clock, info: ICONS.alert, warn: ICONS.warn, error: ICONS.alert };
</script>

<div class="kit status-line {kind}" class:acts={action} {...rest}>
  <span class="mark">{@html icon || MARKS[kind]}</span>
  <span class="words">{words}</span>
  {#if action}
    <span class="ends">
      <Button aria-label="{action}: {words}" onclick={onaction}>{action}</Button>
      <IconButton quiet icon={ICONS.cross} label={ta('ui.close')} aria-label="{ta('ui.close')}: {words}" onclick={onclose} />
    </span>
  {/if}
</div>

<style>
  .status-line {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: flex;
    align-items: center;
    gap: 12px;
    max-width: 100%;
    max-height: calc(40vh / var(--urd-zoom-here));
    min-height: 40px;
    box-sizing: border-box;
    padding: 7px 14px;
    overflow-y: auto;
    font-size: var(--urd-text-body);
    line-height: 1.4;
    color: var(--urd-color-text);
    background: var(--urd-color-raised);
    border: 1px solid var(--urd-wash-3);
    border-radius: var(--urd-radius-float);
    box-shadow: var(--urd-shadow-menu);
  }

  .status-line.acts {
    padding: 3px 3px 3px 14px;
  }

  .mark {
    display: flex;
    flex: none;
  }

  .ok > .mark {
    color: var(--urd-color-ok);
  }

  .warn > .mark {
    color: var(--urd-color-mark);
  }

  .error > .mark {
    color: var(--urd-color-error);
  }

  /* A long message wraps, also an address or a reply from GitHub without spaces in it */
  .words {
    flex: 1 1 auto;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  /* The button stands one step over the line's own raised ground */
  .ends {
    --urd-color-raised: var(--urd-color-chosen);
    --urd-color-raised-hover: color-mix(in srgb, var(--urd-color-chosen) 90%, var(--urd-color-text));
    display: flex;
    flex: none;
    align-items: center;
    gap: 2px;
  }

  :global([data-admin-touch='on']) .status-line {
    --urd-icon: 20px;
    --urd-icon-line: 1.2;
    min-height: 48px;
  }
</style>
