// Two moments either side of midnight in Vietnam, exactly as the server sends them (tests/db/don-mot-kieu.db.test.ts holds
// that on Postgres), and the day a person there reads. In world time both are still 23/12.
export const MOMENTS = [
  ["2026-12-23T18:30:00.000Z", "24/12/2026"],
  ["2026-12-23T16:59:00.000Z", "23/12/2026"],
] as const;

/** The first day written in a text, however it is written. */
export const dayIn = (text: string | null) =>
  /\d{2}\/\d{2}(\/\d{4})?|\d{4}-\d{2}-\d{2}/.exec(text ?? "")?.[0];

export function sameDay(text: string | null, wanted: string): void {
  const shown = dayIn(text);
  if (shown !== wanted) throw new Error(`${wanted} expected, ${shown} shown`);
}
