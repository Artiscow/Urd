/**
 * The Help menu's links: the user guide and the release notes of the version installed, on GitHub.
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
