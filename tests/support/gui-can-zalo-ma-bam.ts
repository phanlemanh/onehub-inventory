/**
 * The digest of a message (units-message.ts) is made by the machine, outside the clock a test holds: on a busy machine it comes late,
 * and a test that lets a fixed number of turns go by reads the page too early. Loaded once in a file, this knows every digest being
 * made; it replaces the function itself, which `restoreAllMocks` leaves alone.
 */
const making = new Set<Promise<unknown>>();
const digest = crypto.subtle.digest.bind(crypto.subtle);
Object.defineProperty(crypto.subtle, "digest", {
  configurable: true,
  writable: true,
  value: (...given: Parameters<SubtleCrypto["digest"]>) => {
    const made = digest(...given);
    const over = () => void making.delete(made);
    making.add(made);
    made.then(over, over);
    return made;
  },
});

/** Gives the page one turn outside the clock of the test, and waits for every digest it is making. */
export async function digestsMade(): Promise<void> {
  await new Promise((done) => setImmediate(done));
  while (making.size > 0) await Promise.allSettled(making);
}
