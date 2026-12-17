// Row 18b: the day in Vietnam, shared by the erase command on the server and its dialog in the browser. Pure: no
// database, no server door, so a "use client" file may import it.

/** Vietnam keeps UTC+7 all year (no daylight saving). */
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** The day in Vietnam at `now`, as YYYY-MM-DD: the latest day a request may be dated. */
export function vnToday(now: Date): string {
  return new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);
}
