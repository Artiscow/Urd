/** The hatched bands that show a section's space on the page while it is set. */

/**
 * Draws the bands, in place of any drawn before. No space at all is a line.
 * @param {HTMLElement} host The section element
 * @param {{ top?: number, bottom?: number, under?: number }} space The sides shown, in px, none for no bands;
 *   `under` is the space now at the foot where `bottom` is one to choose, which reaches from the blocks past the foot
 */
export function drawSpaceBands(host, space = {}) {
  for (const side of ['top', 'bottom']) {
    const px = space[side];
    let band = host.querySelector(`:scope > .urd-space-${side}`);
    if (!(px >= 0)) {
      band?.remove();
      continue;
    }
    if (!band) {
      band = document.createElement('div');
      band.className = `urd-space-band urd-space-${side}`;
      band.setAttribute('aria-hidden', 'true');
      host.append(band);
    }
    band.style.height = `${px}px`;
    if (side === 'bottom') band.style.bottom = `${(space.under ?? px) - px}px`;
  }
}
