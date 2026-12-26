import "server-only";

// The whole path from an owner's words to what was understood of them, with no database in it, so the server and the
// paid measure of row ZL-6 (evals/tra-loi-thanh-ket-qua-goi) run the very same code.
import { type AskDeps, askReply } from "./ask";
import type { BurstWords } from "./burst";
import { readingOf, type Reading } from "./judge";
import { type Names, outgoing } from "./outgoing";

/** What was understood; null when there is nothing to suggest; "failed" when it may be asked once more. */
export async function readBurst(
  burst: BurstWords,
  names: Names,
  deps: AskDeps,
): Promise<Reading | null | "failed"> {
  const request = outgoing(burst, names);
  if (request === null) return null;
  const raw = await askReply(request, deps);
  return raw === "failed" ? raw : readingOf(raw, burst);
}
