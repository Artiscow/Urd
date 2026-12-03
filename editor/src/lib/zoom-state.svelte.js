/* The chrome's zoom (chrome-zoom.js) as state, for a part placed on screen and set in its own px that stays open while «Text size» changes. */
import { chromeZoom } from './chrome-zoom.js';

/** The zoom, read again whenever the root's style changes, where the theme and «Text size» are set; called while a component starts. */
export function chromeZoomState() {
  let zoom = $state(chromeZoom());
  $effect(() => {
    const watch = new MutationObserver(() => { zoom = chromeZoom(); });
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    return () => watch.disconnect();
  });
  return { get value() { return zoom; } };
}
