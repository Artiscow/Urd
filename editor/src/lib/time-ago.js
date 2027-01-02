/**
 * How long ago something happened, in the admin's language: minutes, hours or days, and '' under a minute, for the caller to say «now».
 * @param {number} at The moment, in ms
 * @param {string} lang The admin language; a code Intl rejects falls back to the browser's own
 * @param {number} [now]
 * @returns {string}
 */
export function timeAgo(at, lang, now = Date.now()) {
  const seconds = Math.round((now - (at || now)) / 1000);
  if (seconds < 60) return '';
  let format;
  try {
    format = new Intl.RelativeTimeFormat(lang, { style: 'narrow', numeric: 'auto' });
  } catch {
    format = new Intl.RelativeTimeFormat(undefined, { style: 'narrow', numeric: 'auto' });
  }
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return format.format(-minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (hours < 24) return format.format(-hours, 'hour');
  return format.format(-Math.round(hours / 24), 'day');
}

/** An Intl format in the admin's language; a code Intl rejects falls back to the browser's own. */
function make(Format, lang, opts) {
  try {
    return new Format(lang, opts);
  } catch {
    return new Format(undefined, opts);
  }
}

/** The whole days from one moment's date to another's. */
function daysBetween(at, now) {
  const dayOf = (ms) => {
    const d = new Date(ms);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000;
  };
  return dayOf(now) - dayOf(at);
}

/** A moment's clock and its day in the admin's language: «today» and «yesterday» as words, else the date. */
function parts(at, lang, now) {
  const clock = make(Intl.DateTimeFormat, lang, { hour: '2-digit', minute: '2-digit' }).format(at);
  const days = daysBetween(at, now);
  if (days === 0 || days === 1) return { days, clock, day: make(Intl.RelativeTimeFormat, lang, { numeric: 'auto' }).format(-days, 'day') };
  return { days, dated: make(Intl.DateTimeFormat, lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(at) };
}

/**
 * When something happened, as a day and a clock: «Today 12:40», «Yesterday 18:02», else the date with the clock, in the admin's language.
 * @param {number} at The moment, in ms
 * @param {string} lang The admin language
 * @param {number} [now]
 * @returns {string}
 */
export function dayAndTime(at, lang, now = Date.now()) {
  const { clock, day, dated } = parts(at, lang, now);
  return dated ?? `${day.charAt(0).toUpperCase()}${day.slice(1)} ${clock}`;
}

/**
 * When something was done, for the end of a line that says what: «14:02» today, «yesterday 18:40», else the date with the clock.
 * @param {number} at The moment, in ms
 * @param {string} lang The admin language
 * @param {number} [now]
 * @returns {string}
 */
export function whenDone(at, lang, now = Date.now()) {
  const { days, clock, day, dated } = parts(at, lang, now);
  return dated ?? (days === 0 ? clock : `${day} ${clock}`);
}

/** A moment as a name: its day with the month in words, and the clock, as «1 January 12:47». */
export function dayAndClock(at, lang) {
  return [{ day: 'numeric', month: 'long' }, { hour: '2-digit', minute: '2-digit' }].map((opts) => make(Intl.DateTimeFormat, lang, opts).format(at)).join(' ');
}

/** How many days ago a day is still told in days. */
const DAYS_TOLD = 7;

/**
 * The day something happened, inside a sentence: «today», «yesterday» and «3 days ago», and from a week on the date with its month in words.
 * @param {number} at The moment, in ms
 * @param {string} lang The admin language
 * @param {number} [now]
 * @returns {string}
 */
export function dayWords(at, lang, now = Date.now()) {
  const days = daysBetween(at, now);
  if (days >= 0 && days < DAYS_TOLD) return make(Intl.RelativeTimeFormat, lang, { numeric: 'auto' }).format(-days, 'day');
  return make(Intl.DateTimeFormat, lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(at);
}
