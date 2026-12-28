<script>
  /* What scrolls in a panel, a window or a list, going under a fade at its foot while there is more below it. */
  let { class: own = '', el = $bindable(null), children, ...rest } = $props();
</script>

<div class="scroll-area {own}" bind:this={el} {...rest}>{@render children()}</div>

<style>
  .scroll-area {
    min-width: 0;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  /* The fade is --urd-fade high (app.css) and goes as the foot is reached; where nothing scrolls, and without scroll timelines, there is none */
  @supports (animation-timeline: scroll(self)) {
    .scroll-area {
      mask-image: linear-gradient(to top, transparent, currentColor var(--urd-fade));
      animation: under-fade linear both;
      animation-timeline: scroll(self);
      animation-range: calc(100% - 48px) 100%;
    }
  }

  @keyframes under-fade {
    from { --urd-fade: 48px; }
    to { --urd-fade: 0px; }
  }
</style>
