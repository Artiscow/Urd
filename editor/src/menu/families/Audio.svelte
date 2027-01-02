<script>
  /* The audio block in the element menu: its Content and Design areas, and the settings it writes through the editor handle. */
  import { getContext } from 'svelte';
  import { WARN_BYTES } from '$engine/imageTools.js';
  import Button from '../../lib/kit/Button.svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import Setting from '../../lib/kit/Setting.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import { ta } from '$engine/i18n.js';
  import { makeGroupHelpers } from '../groups.js';
  import { ICONS } from '../../lib/icons.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const { setBlockProp, setBlockProps, setStatus, setWords } = ed;
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  let { area } = $props();

  /** Audio file to data URL in the draft; publishing writes it to media/.
   *  Audio is not compressed (no canvas path), so the size is warned about. */
  function setAudioFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setBlockProp('src', String(reader.result ?? ''));
      if (file.size > WARN_BYTES) {
        setStatus(ta('status.audioLarge', { kb: Math.round(file.size / 1024) }), 'warn');
      }
    };
    reader.onerror = () => setStatus(ta('status.imageReadError'), 'error');
    reader.readAsDataURL(file);
  }
</script>

{#if area === 'content'}
  {#snippet audioFile()}
    <Button files={{ accept: 'audio/*', onchange: setAudioFile }} data-tip={ta('tip.blocks.audioFile')}>{ta('ui.chooseAudio')}</Button>
    {#if selectedBlock.props.src}
      <Button kind="danger" icon={ICONS.bin} onclick={() => setBlockProp('src', '')}>{ta('ui.removeAudio')}</Button>
    {/if}
    <TextRow label={ta('lbl.audioTitle')} title={ta('tip.audio.title')} note={ed.wordsNote('title')} placeholder={ta('lbl.audioTitle')} value={ed.wordsIn('title')}
      onchange={(e) => setWords('title', e.target.value)} />
    <Setting key="loop" pin="loop">
      <SwitchRow label={ta('lbl.audioLoop')} title={ta('tip.audio.loop')} checked={Boolean(selectedBlock.props.loop)} onchange={(on) => setBlockProp('loop', on)} />
    </Setting>
  {/snippet}
  <Fold id="audio-file" title={ta('blocks.audio')} value={ed.wordsIn('title') || (selectedBlock.props.src ? ta('blocks.audio') : ta('common.none'))}
    group={groupOf('audio-file', { loop: false })}>{@render audioFile()}</Fold>
{/if}
