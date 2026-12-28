<script>
  /* A sunk field with one line of rich text (an entry's title): bold stands bold, and its size and colours, which are the page's, are left to the page. */
  import { setRichHtml, plainText } from '$engine/sanitize.js';
  import { trimLine } from '../rich-line.js';

  /** `empty` is what an emptied field is given; `field` names it for the panels that put the focus in it. */
  let { value, label, field, empty = '', onchange } = $props();
  let line = $state(null);
  /** The value the field was last drawn from or gave, and the markup it then held. */
  let held = null;
  let markup = '';

  function draw(html) {
    setRichHtml(line, html);
    held = html;
    markup = trimLine(line.innerHTML);
  }

  $effect(() => {
    const html = value ?? '';
    if (line && html !== held) draw(html);
  });

  /** Gives the line on where it has changed, as a plain field does when it is left. */
  function commit() {
    const html = trimLine(line.innerHTML);
    if (html === markup) return;
    const next = plainText(html) ? html : empty;
    if (next === html) {
      held = next;
      markup = html;
    } else {
      draw(next);
    }
    onchange(next);
  }

  /** Puts words in at the selection, on one line and without the look they had where they came from; a picture has none, and changes nothing. */
  function insert(text) {
    if (text) document.execCommand('insertText', false, text.replace(/\s*[\r\n]+\s*/g, ' '));
  }

  function onPaste(event) {
    event.preventDefault();
    insert(event.clipboardData?.getData('text/plain') ?? '');
  }

  /** Enter keeps the line as it stands, and dropped words land where the browser would put them. */
  function onBeforeInput(event) {
    if (event.inputType === 'insertParagraph' || event.inputType === 'insertLineBreak') {
      event.preventDefault();
      commit();
    } else if (event.inputType === 'insertFromDrop') {
      event.preventDefault();
      const at = event.getTargetRanges()[0];
      if (at) document.getSelection().setBaseAndExtent(at.startContainer, at.startOffset, at.endContainer, at.endOffset);
      insert(event.dataTransfer?.getData('text/plain') ?? '');
    }
  }
</script>

<div class="kit rich-line" contenteditable="true" role="textbox" tabindex="0" aria-label={label} data-field={field} bind:this={line}
  onblur={commit} onpaste={onPaste} onbeforeinput={onBeforeInput}></div>

<style>
  .rich-line {
    box-sizing: border-box;
    min-width: 0;
    min-height: var(--urd-control);
    padding: calc((var(--urd-control) - 1.3em) / 2 - 1px) 10px;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    color: var(--urd-color-text);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    cursor: text;
    background: var(--urd-color-well);
    border: 1px solid var(--urd-color-edge);
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-sunk);
  }

  /* The words keep their weight, slant and lines; size, font and colours are the page's */
  .rich-line :global(*) {
    margin: 0;
    font-family: inherit !important;
    font-size: inherit !important;
    line-height: inherit !important;
    letter-spacing: inherit !important;
    color: inherit !important;
    background: none !important;
  }
</style>
