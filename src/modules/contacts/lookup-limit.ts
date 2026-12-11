// How often one person may look a number up on the Contacts screen (row 13a, design.md §3): a number typed in full
// names a contact, so many lookups in a row would read the company's book one number at a time. The limit is kept in
// memory, per server instance — enough to stop a script in one session, not a promise across instances (ledger
// lien-he-tren-luoi, S2 approach line on the lookup limit).

const WINDOW_MS = 60_000;

/** A sliding one-minute window per person: true while the person is under `perMinute` lookups, false once over. */
export function createLookupLimit(
  perMinute = 30,
  now: () => number = Date.now,
): (userId: string) => boolean {
  const seen = new Map<string, number[]>();
  return (userId) => {
    const t = now();
    const recent = (seen.get(userId) ?? []).filter((at) => t - at < WINDOW_MS);
    if (recent.length >= perMinute) {
      seen.set(userId, recent);
      return false;
    }
    recent.push(t);
    seen.set(userId, recent);
    return true;
  };
}
