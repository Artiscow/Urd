<script>
  /* The «?» after a name: a press opens the help card of `title` and its `lines` (the engine's hint.js), which a press outside or Escape closes. */
  import { ta } from '$engine/i18n.js';
  import { toggleHintCard } from '$engine/hint.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import IconButton from './IconButton.svelte';
  let { title, lines } = $props();
</script>

<span class="kit help-mark"><IconButton quiet style="color: var(--urd-color-quiet)" icon={adminIcon('destHelp')} label={ta('hint.how', { title })} expanded={false} onclick={(event) => toggleHintCard(event.currentTarget, { title, lines })} /></span>

<style>
  /* The mark takes the room of a line of its name, and answers over a whole control */
  .help-mark {
    display: inline-flex;
    margin: calc((24px - var(--urd-control)) / 2) 0;
    vertical-align: middle;
  }
</style>
