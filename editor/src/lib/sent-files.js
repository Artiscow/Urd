/**
 * The files a publish sent to media/, kept until the next one, so a saved point can hold them itself once that publish is undone.
 */
import { copyJSON } from './json-copy.js';
import { materializeState } from './materialize.js';

/** A path in media/, at its root or in a folder, in any text of a document. */
const PATH_RE = /\/media\/(?:[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*\.[a-z0-9]+/gi;

/**
 * The pictures, films and files a state holds that a publish sent, each data address by the path it was given.
 * @param {object} state As the history's stateObject gives it
 * @param {Set<string>} paths The paths the publish sent
 * @param {(title: string) => string} plainTitle
 * @returns {Record<string, string>}
 */
export function picturesSent(state, paths, plainTitle) {
  const after = copyJSON(state);
  materializeState(after, paths, plainTitle);
  const found = {};
  const visit = (was, is) => {
    if (typeof was === 'string') {
      if (was !== is && was.startsWith('data:')) found[is] = was;
    } else if (was && typeof was === 'object') {
      for (const key of Object.keys(was)) if (is?.[key] !== undefined) visit(was[key], is[key]);
    }
  };
  visit(state, after);
  return found;
}

/** A state as it stands without a publish: what it sent held in the state itself, and the files it moved where they lay before. */
export function backFrom(state, { pictures, moves }) {
  const was = new Map([...Object.entries(pictures), ...moves.map(({ from, to }) => [`/${to}`, `/${from}`])].map(([path, back]) => [path.toLowerCase(), back]));
  const visit = (value) => {
    if (typeof value === 'string') return value.startsWith('data:') ? value : value.replace(PATH_RE, (path) => was.get(path.toLowerCase()) ?? path);
    if (Array.isArray(value)) return value.map(visit);
    return value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, visit(item)])) : value;
  };
  return was.size ? visit(state) : state;
}
