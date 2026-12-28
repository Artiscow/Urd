<script>
  /* The tick of what is chosen, in the corner of its picture (.pic in app.css draws the frame); `small` on a swatch. */
  import { ICONS } from '../icons.js';
  let { small = false } = $props();
</script>

<span class="chosen-tick" class:small aria-hidden="true">{@html ICONS.check}</span>
