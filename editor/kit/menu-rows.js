/**
 * The rows the engine gives a menu on the canvas (openContextMenu and openSectionContextMenu in preview-edit.js), as [words, the desktop's keys, more], null a divider.
 * `phone` is the phone view's keys, `rows` the menu beside the row, `coming` the version that brings it, and `help` a row that stands where the element has help.
 */
export const MENUS = {
  block: {
    label: 'canvas.ctx.label',
    rows: [
      ['canvas.ctx.settings', ''], null,
      ['canvas.ctx.cut', 'Ctrl+X'], ['canvas.ctx.copy', 'Ctrl+C'], ['canvas.ctx.paste', 'Ctrl+V', { disabled: true }], ['canvas.ctx.duplicate', 'Ctrl+D'], null,
      ['canvas.ctx.style', '', { rows: [
        ['canvas.ctx.copyStyle', 'Ctrl+Alt+C'], ['canvas.ctx.pasteStyle', 'Ctrl+Alt+V', { disabled: true }],
      ] }],
      ['canvas.ctx.align', '', { rows: [
        ['canvas.ctx.left', ''], ['canvas.ctx.centre', ''], ['canvas.ctx.right', ''], null,
        ['canvas.ctx.top', ''], ['canvas.ctx.middle', ''], ['canvas.ctx.bottom', ''], null,
        ['canvas.ctx.toBlocks', '', { coming: 'v0.8' }],
      ] }],
      ['canvas.ctx.order', '', { rows: [
        ['canvas.ctx.toFront', 'Ctrl+Shift+↑', { phone: 'Ctrl+Shift+↑' }], ['canvas.ctx.forward', 'Ctrl+]', { phone: 'Ctrl+]' }],
        ['canvas.ctx.backward', 'Ctrl+[', { phone: 'Ctrl+[' }], ['canvas.ctx.toBack', 'Ctrl+Shift+↓', { phone: 'Ctrl+Shift+↓' }],
      ] }],
      ['canvas.ctx.onPhones', '', { rows: [
        ['canvas.ctx.hideMobile', ''], ['canvas.ctx.phoneOnly', ''], null,
        ['canvas.ctx.groupPhone', '', { phone: 'Ctrl+G', disabled: true }], null,
        ['canvas.ctx.pinPhone', '', { disabled: true }],
      ] }], null,
      ['canvas.ctx.saveTemplate', ''], ['canvas.ctx.lock', '', { coming: 'v0.7.47' }], ['canvas.ctx.help', '', { help: true }], null,
      ['canvas.ctx.delete', 'Delete', { danger: true }],
    ],
  },
  section: {
    label: 'canvas.ctx.sectionLabel',
    rows: [
      ['canvas.ctx.newBlockHere', '/'], ['canvas.ctx.paste', 'Ctrl+V', { disabled: true }], null,
      ['canvas.ctx.sectionSettings', ''], ['canvas.ctx.newSectionBelow', ''], ['canvas.ctx.sectionUp', ''], ['canvas.ctx.sectionDown', ''], ['canvas.fitHeight', ''], null,
      ['canvas.ctx.cutSection', 'Ctrl+X'], ['canvas.ctx.copySection', 'Ctrl+C'], ['canvas.ctx.duplicateSection', ''], ['canvas.ctx.saveSection', ''], ['canvas.ctx.help', '', { help: true }], null,
      ['canvas.ctx.deleteSection', '', { danger: true, arm: 'canvas.ctx.pressAgain' }],
    ],
  },
};
