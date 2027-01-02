/**
 * Core block: audio, a native `<audio controls>` with a file from media/ and an optional title.
 * preload="metadata" fetches only the duration before playback.
 * Notes: docs/engine-notes/blocks/audio.md (Urd repository).
 */
// Called only in preview (after the admin dictionary has loaded): never at module level.
import { ta, adminLocaleReady } from '../i18n.js';

export const audioBlock = {
  version: 1,
  // Natural height in the mobile row grid (the player's height is the browser's).
  autoGrow: true,
  label: 'Audio',
  labelKey: 'blocks.audio',
  defaults: () => ({ src: '', title: '', loop: false }),
  migrations: {},
  /**
   * @param {HTMLElement} el
   * @param {{src?: string, title?: string, loop?: boolean}} props
   * @param {object} ctx Render context
   */
  render(el, props, ctx) {
    // With no file: a quiet placeholder in the editor; visitors see nothing.
    if (!props.src) {
      if (ctx.preview) {
        const empty = document.createElement('div');
        empty.className = 'urd-audio-empty';
        adminLocaleReady.then(() => {
          if (empty.isConnected) empty.textContent = ta('canvas.audioEmpty');
        });
        el.appendChild(empty);
      }
      return;
    }

    const host = document.createElement('div');
    host.className = 'urd-audio';
    el.appendChild(host);

    // Without words the title stands in the editor alone, hidden there until its block is selected (preview.css).
    if (props.title || ctx.write) {
      const title = document.createElement('div');
      title.className = 'urd-audio-title';
      title.textContent = props.title ?? '';
      host.appendChild(title);
      ctx.write?.(el, ctx, [{ node: title, key: 'title', hint: 'lbl.audioTitle' }]);
    }

    const audio = document.createElement('audio');
    audio.controls = true;
    audio.preload = 'metadata';
    if (props.loop) audio.loop = true;
    audio.src = props.src;
    host.appendChild(audio);

    if (ctx.preview) {
      // The block's help (ADR-0008): file choice and size considerations need explaining.
      Promise.all([import('../hint.js'), adminLocaleReady]).then(([{ attachHint }]) => {
        if (!el.isConnected) return;
        attachHint(el, {
          title: ta('hintAudio.title'),
          lines: [ta('hintAudio.l1'), ta('hintAudio.l2'), ta('hintAudio.l3')],
        });
      });
    }
  },
};
