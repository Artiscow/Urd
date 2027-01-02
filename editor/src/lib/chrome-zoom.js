/** The zoom «Text size» sets on the admin's chrome (ADR-0038 decision 5): a place measured on screen is divided by it before it is set inside the chrome. */
export function chromeZoom() {
  if (typeof document === 'undefined' || (typeof CSS !== 'undefined' && !CSS.supports?.('zoom', '2'))) return 1;
  const zoom = Number.parseFloat(document.documentElement?.style?.getPropertyValue?.('--urd-text-size'));
  return zoom > 0 ? zoom : 1;
}

/** A length measured on screen, in the chrome's own pixels. */
export const inChrome = (px) => px / chromeZoom();

/** The parts app.css zooms by «Text size», as its rule after the washes names them. */
export const ZOOMED = '.topbar, .rail, .phone-bar, .tab-bar, .tablet-bar, .panel, .sheet, .chrome-restore, .status-lines, .layout-at, .phone-scope, .words-line, .drafts-pill, .look-banner, .block-menu, .text-bar, .text-strip, .canvas-bar, .canvas-menu, .review-card, .setup-overlay, .stage-area :is(section.ct, .it, .pt, .phone-dock, .gallery-room), dialog.dx, .float-window';

/** The zoom an element is drawn at: the chrome's inside a zoomed part, 1 on the stage and elsewhere. */
export function zoomOf(el) {
  return el?.closest?.(ZOOMED) ? chromeZoom() : 1;
}

/** A box measured on screen, in the px of a part drawn at `zoom`. */
export function boxIn(rect, zoom) {
  return { left: rect.left / zoom, top: rect.top / zoom, right: rect.right / zoom, bottom: rect.bottom / zoom, width: rect.width / zoom, height: rect.height / zoom };
}
