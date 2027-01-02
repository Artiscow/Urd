/** The rules of the points kept in the list of changes: how many, their names, and where each stands in the list. Pure, node-tested. */

/** How many points are kept at most. */
export const POINT_LIMIT = 10;

const plain = (name) => name.trim().replace(/\s+/g, ' ').toLocaleLowerCase();

/** Whether another point than `own` has the name already. */
export const nameTaken = (points, name, own = null) => points.some((point) => point.id !== own && plain(point.name) === plain(name));

/** A name no point has: the one given, or it with a number after it. */
export function freeName(points, name) {
  let free = name;
  for (let n = 2; nameTaken(points, free); n += 1) free = `${name} (${n})`;
  return free;
}

/** How many of the changes lie under a point: those up to the one it was kept after, or those made before it where that one is gone. */
function changesUnder(point, made) {
  if (!point.after) return 0;
  const at = made.lastIndexOf(point.after);
  return at === -1 ? made.filter((when) => when <= point.at).length : at + 1;
}

/**
 * The rows of the list with the points in their places, each over the change it was kept after, the newest first; the line of a publish keeps its time among them.
 * @param {Array<{id: number, published: number}>} rows The rows of the changes (stepRows in history-model.js)
 * @param {Array<{id: string, name: string, at: number, after: number}>} points
 * @param {number[]} made When each change was made, the oldest first, those undone among them
 * @returns {Array<object>} A point's row holds it as `point`, and the first row under the line has its time as `published`
 */
export function rowsWithPoints(rows, points, made) {
  const newest = [...points].sort((a, b) => b.at - a.at);
  const rowOf = (point) => ({ id: point.id, point, published: 0 });
  if (!rows.length) return newest.map(rowOf);
  const places = new Map(newest.map((point) => [point.id, changesUnder(point, made)]));
  return rows.flatMap((row) => {
    const here = newest.filter((point) => places.get(point.id) === row.id);
    const over = here.filter((point) => point.at > row.published);
    const under = [...here.filter((point) => point.at <= row.published).map(rowOf), { ...row }];
    under[0].published = row.published;
    return [...over.map(rowOf), ...under.map((one, i) => (i ? { ...one, published: 0 } : one))];
  });
}
