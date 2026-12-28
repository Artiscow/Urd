/** The rows the engine gives a menu on the canvas (openContextMenu and openSectionContextMenu in preview-edit.js), as [words, the desktop's keys, more]; `phone` is the phone view's keys, and null a divider. */
export const MENUS = {
  block: {
    label: 'canvas.ctx.label',
    rows: [
      ['canvas.ctx.settings', 'Enter', { phone: 'Enter' }], null,
      ['canvas.ctx.cut', 'Ctrl+X'], ['canvas.ctx.copy', 'Ctrl+C'], ['canvas.ctx.duplicate', 'Ctrl+D'], null,
      ['canvas.ctx.copyStyle', 'Ctrl+Alt+C'], ['canvas.ctx.pasteStyle', 'Ctrl+Alt+V', { disabled: true }], null,
      ['canvas.ctx.toFront', 'Ctrl+Shift+↑', { phone: 'Ctrl+Shift+↑' }], ['canvas.ctx.toBack', 'Ctrl+Shift+↓', { phone: 'Ctrl+Shift+↓' }], ['canvas.ctx.hideMobile', ''],
      ['canvas.ctx.groupPhone', '', { phone: 'Ctrl+G', disabled: true }], ['canvas.ctx.takeOutPhone', '', { disabled: true }], ['canvas.ctx.ungroupPhone', '', { phone: 'Ctrl+Shift+G', disabled: true }],
      ['canvas.ctx.pinPhone', '', { disabled: true }], ['canvas.ctx.saveTemplate', ''], null,
      ['canvas.ctx.delete', 'Delete', { danger: true }],
    ],
  },
  section: {
    label: 'canvas.ctx.sectionLabel',
    rows: [
      ['canvas.ctx.newBlockHere', '/'], ['canvas.ctx.paste', 'Ctrl+V', { disabled: true }], null,
      ['canvas.ctx.sectionSettings', ''], ['canvas.ctx.newSectionBelow', ''], ['canvas.ctx.sectionUp', ''], ['canvas.ctx.sectionDown', ''], ['canvas.fitHeight', ''], null,
      ['canvas.ctx.cutSection', 'Ctrl+X'], ['canvas.ctx.copySection', 'Ctrl+C'], ['canvas.ctx.duplicateSection', ''], ['canvas.ctx.saveSection', ''], null,
      ['canvas.ctx.deleteSection', '', { danger: true, arm: 'canvas.ctx.pressAgain' }],
    ],
  },
};
