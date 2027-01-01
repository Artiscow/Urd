<script>
  /* A «Canvas loading» look's drawing, drawn as far as `--p` says, from 0 to 1, with its rings turning: on the cover over a canvas, and in the sign-in window. */
  import { coverArt } from './canvas-cover.js';
  let { look = 'circle', p = undefined, el = $bindable(null) } = $props();
</script>

<!-- The drawing is one of the admin's own constant strings -->
<div class="cc-art" style:--p={p} bind:this={el}>{@html coverArt(look)}</div>

<style>
  /* The drawing stands at once, its first part drawn (the first step's point), so the cover is never seen without it */
  .cc-art {
    width: min(108px, 36%);
    aspect-ratio: 1;
    animation: cc-in 0.1s ease both;
  }

  .cc-art :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  @keyframes cc-in {
    from { opacity: 0; }
  }

  /* A stroke is drawn over its span of the load (--a to --b), and a mark grows in over its span */
  .cc-art :global(.cc-draw) {
    stroke-dasharray: 1;
    stroke-dashoffset: calc(1 - clamp(0, (var(--p) - var(--a, 0)) / (var(--b, 1) - var(--a, 0)), 1));
  }

  .cc-art :global(.cc-pop) {
    transform-box: fill-box;
    transform-origin: center;
    transform: scale(clamp(0, (var(--p) - var(--a, 0)) / (var(--b, 1) - var(--a, 0)), 1));
  }

  /* The rings turn and the sparks rise the whole time, whatever the load */
  .cc-art :global(.cc-spin),
  .cc-art :global(.cc-spin-back) {
    transform-box: view-box;
    transform-origin: 60px 60px;
    animation: cc-spin 26s linear infinite;
  }

  .cc-art :global(.cc-spin-back) {
    animation-duration: 18s;
    animation-direction: reverse;
  }

  @keyframes cc-spin {
    to { transform: rotate(360deg); }
  }

  .cc-art :global(.cc-glow) {
    filter: drop-shadow(0 0 3px var(--urd-color-stage-accent));
  }

  .cc-art :global(.cc-mote) {
    animation: cc-rise 2.8s ease-out var(--d, 0s) infinite backwards;
  }

  @keyframes cc-rise {
    0% { transform: translateY(0); opacity: 0; }
    20% { opacity: 1; }
    100% { transform: translateY(-46px); opacity: 0; }
  }

  /* Reduced motion: the drawing stands finished and still, and the sparks leave */
  @media (prefers-reduced-motion: reduce) {
    .cc-art {
      --p: 1 !important;
      animation-duration: 0s;
    }

    .cc-art :global(*) {
      animation: none !important;
    }
  }
</style>
