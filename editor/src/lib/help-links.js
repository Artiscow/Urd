/**
 * The admin's links to the guides and the release notes of the version installed, on GitHub.
 */

/** The repository the guide stands in, and the template repository whose releases are the versions a site installs. */
export const URD_REPO = 'Artiscow/Urd';
export const TEMPLATE_REPO = 'Artiscow/urd-template';

/** The languages the user guide is written in; any other admin language reads the English one. */
export const GUIDE_LANGS = ['en-GB', 'nb', 'nn', 'se', 'tr'];

/**
 * The user guide of the installed version, in the admin's language.
 * @param {string} version The engine's version, as `urd.json` names it
 * @param {string} lang The admin's language
 * @returns {string}
 */
export function guideUrl(version, lang) {
  const guide = GUIDE_LANGS.includes(lang) ? lang : 'en-GB';
  return `https://github.com/${URD_REPO}/blob/v${version}/docs/languages/user-guide/GUIDE-${guide}.md`;
}

/**
 * The release notes of the installed version.
 * @param {string} version
 * @returns {string}
 */
export function notesUrl(version) {
  return `https://github.com/${TEMPLATE_REPO}/releases/tag/v${version}`;
}

/** The setup guide's part on handing over the site, by its heading's address in each language the guide is written in. */
export const HANDOVER_PARTS = {
  'en-GB': 'handing-over-the-site',
  nb: 'overlate-nettstedet-til-andre',
  nn: 'overlate-nettstaden-til-andre',
  se: 'neahttabáikki-addin-earáide',
  tr: 'siteyi-devretme',
};

/**
 * The setup guide of the installed version at its part on handing over the site, in the admin's language.
 * @param {string} version
 * @param {string} lang
 * @returns {string}
 */
export function handoverUrl(version, lang) {
  const guide = Object.hasOwn(HANDOVER_PARTS, lang) ? lang : 'en-GB';
  return `https://github.com/${URD_REPO}/blob/v${version}/docs/languages/setup-publication/SETUP-${guide}.md#${encodeURIComponent(HANDOVER_PARTS[guide])}`;
}
