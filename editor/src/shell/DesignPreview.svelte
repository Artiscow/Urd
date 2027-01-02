<script>
  /* One design drawn live in a frame of its own, by the same engine as the page: scaled to the room, as high as what it draws. */
  import { getContext } from 'svelte';
  import { PREVIEW_BLOCK } from '../lib/design-sources.js';
  /** `preview` is a source's, with the page each design is drawn on, and `id` the design drawn now. */
  let { preview, id } = $props();
  const ed = getContext('urd-editor');
  let frameEl = $state(null);
  let room = $state(0);
  let ready = $state(false);
  let height = $state(600);
  const scale = $derived(room ? Math.min(1, room / preview.width) : 0.4);

  const post = (msg) => frameEl?.contentWindow?.postMessage(msg, location.origin);

  /** The frame follows the drawn block's foot, with a little of its page under it. */
  function measure() {
    const win = frameEl?.contentWindow;
    const block = win?.document.querySelector(`[data-block-id="${PREVIEW_BLOCK}"]`);
    if (block) height = Math.max(160, Math.ceil(block.getBoundingClientRect().bottom + win.scrollY + 24));
  }

  let watcher = null;
  let watched = null;
  /** Watches the size of the block each draw makes anew, past the one still standing. */
  function watch() {
    watcher?.disconnect();
    watcher = null;
    const win = frameEl?.contentWindow;
    if (!win?.ResizeObserver) return;
    let tries = 0;
    const find = () => {
      const block = win.document.querySelector(`[data-block-id="${PREVIEW_BLOCK}"]`);
      if (block && block !== watched) {
        watched = block;
        watcher = new win.ResizeObserver(measure);
        watcher.observe(block);
        measure();
      } else if (tries++ < 300) win.requestAnimationFrame(find);
    };
    find();
  }

  const site = () => $state.snapshot(ed.siteDraft);

  /** The frame's handshake, from this frame alone: the design stands without the site's bars, and its page never scrolls. */
  function onMessage(event) {
    if (event.origin !== location.origin || event.source !== frameEl?.contentWindow || event.data?.type !== 'urd-ready') return;
    const doc = frameEl.contentDocument;
    const style = doc.createElement('style');
    style.textContent = '.urd-nav, #urd-announce, .urd-nav-announce, .urd-totop, #urd-footer { display: none !important; } html { overflow: hidden !important; scrollbar-gutter: auto !important; }';
    doc.head.append(style);
    if (ed.siteDraft) post({ type: 'urd-site', site: site() });
    const plugins = $state.snapshot(ed.pluginsView)?.enabled ?? [];
    if (plugins.length) post({ type: 'urd-plugins', enabled: plugins });
    if (ed.collectionsView) post({ type: 'urd-collections', collections: $state.snapshot(ed.collectionsView) });
    post({ type: 'urd-viewport', mode: preview.viewport });
    post({ type: 'urd-chrome', visible: false });
    ready = true;
  }

  $effect(() => {
    if (!ready) return;
    const page = ed.store?.data ? $state.snapshot(ed.store.data) : null;
    post({ type: 'urd-preview-full', pageId: 'design-preview', page: $state.snapshot(preview.page(id, page, site())) });
    watch();
  });
  $effect(() => () => watcher?.disconnect());
</script>

<svelte:window onmessage={onMessage} />

<div class="room" bind:clientWidth={room}>
  <div class="drawn" style="width:{preview.width * scale}px; height:{height * scale}px">
    <iframe bind:this={frameEl} title={preview.head} src="/?preview=1" tabindex="-1" style="width:{preview.width}px; height:{height}px; transform:scale({scale})"></iframe>
  </div>
</div>

<style>
  .room {
    flex: 0 1 auto;
    min-height: 8rem;
    overflow: hidden auto;
    scrollbar-width: thin;
    border: 1px solid var(--urd-wash-3);
    border-radius: min(var(--urd-radius-control), 8px);
  }

  .drawn {
    position: relative;
    overflow: hidden;
    transition: height var(--urd-motion-state) ease-out;
  }

  iframe {
    display: block;
    border: 0;
    transform-origin: top left;
    pointer-events: none;
  }
</style>
