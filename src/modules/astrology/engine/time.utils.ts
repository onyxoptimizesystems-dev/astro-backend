/** Time helpers for birth moments. Pure — no Nest, DB or HTTP. */

export const DAY_MS = 86_400_000;

export const julianDay = (ms: number) => ms / DAY_MS + 2440587.5;
/** Julian centuries since J2000.0. */
export const centuries = (ms: number) => (julianDay(ms) - 2451545) / 36525;

const LOCAL_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;

/** Offset of an IANA zone from UTC at an instant, in minutes (IST = 330). Uses the zone's history. */
export function zoneOffsetMinutes(utcMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(utcMs));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  return Math.round((asUtc - Math.floor(utcMs / 1000) * 1000) / 60_000);
}

/**
 * Wall-clock time at the birthplace ("1981-12-23T09:40") → UTC milliseconds, using the
 * offset the zone had on that date (e.g. Asia/Kolkata was +06:30 in 1942–45).
 */
export function localToUtc(local: string, timeZone: string): number {
  const m = LOCAL_RE.exec(local);
  if (!m) throw new Error(`Invalid local date-time: ${local}`);
  const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] ?? 0));
  // Two passes settle the offset even across a DST or historical change.
  let utc = wall - zoneOffsetMinutes(wall, timeZone) * 60_000;
  utc = wall - zoneOffsetMinutes(utc, timeZone) * 60_000;
  return utc;
}

/** UTC instant → YYYY-MM-DD as the calendar reads in that zone. */
export function zoneDate(utcMs: number, timeZone: string): string {
  return new Date(utcMs + zoneOffsetMinutes(utcMs, timeZone) * 60_000).toISOString().slice(0, 10);
}

export const isValidLocalDateTime = (s: string) => LOCAL_RE.test(s);

/** UTC instant → HH:mm on the clock in that zone. */
export function zoneTime(utcMs: number, timeZone: string): string {
  return new Date(utcMs + zoneOffsetMinutes(utcMs, timeZone) * 60_000).toISOString().slice(11, 16);
}

/** UTC instant of 00:00 on a calendar date (YYYY-MM-DD) in that zone. */
export const zoneMidnight = (date: string, timeZone: string) =>
  localToUtc(`${date}T00:00`, timeZone);

/** 0 = Sunday … 6 = Saturday for a calendar date (YYYY-MM-DD). */
export const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

/** The calendar date one day before (YYYY-MM-DD). */
export const previousDate = (date: string) =>
  new Date(Date.parse(`${date}T00:00:00Z`) - DAY_MS).toISOString().slice(0, 10);

/** A fixed-offset zone from the longitude, for points far from any known place (at sea). */
export const zoneFromLongitude = (lon: number) => {
  const h = Math.round(lon / 15);
  return h === 0 ? 'Etc/GMT' : `Etc/GMT${h > 0 ? '-' : '+'}${Math.abs(h)}`;
};
