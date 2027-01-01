// One lookup of one number on the chat app (row ZL-2), from the press to how it ended: of the inbox, and of the drawer of Today (row
// ZL-5). Whoever asks reads its own page again afterwards.
import type { NotDone } from "../../service-protocol";
import { ended, type Ask } from "./press";

export type Lookup =
  | "found"
  | "not-found"
  | "attached"
  /** Somebody unknown who wrote before, while the owner has a person already: a call comes first (row ZL-3). */
  | "held"
  | "refused"
  | "offline"
  | "waited"
  | "unclear"
  | "day-full"
  /** The buyers' share of it (row ZL-8a). */
  | "buyer-day-full"
  | "signed-out"
  | "forbidden"
  | "error";
/** Why a lookup found nobody the person can write to, as the task says it. */
export type LookupReason =
  NotDone | "not-found" | "attached" | "held" | "number-changed" | "forbidden";

/** «unclear» is only for a lookup the chat app left without an answer; what failed otherwise is tried again. */
const LOOKUP_ENDS: Record<LookupReason, Lookup> = {
  refused: "refused",
  offline: "offline",
  waited: "waited",
  "not-allowed": "forbidden",
  forbidden: "forbidden",
  "not-found": "not-found",
  attached: "attached",
  held: "held",
  "wrong-account": "error",
  unsupported: "error",
  "number-changed": "error",
};
const endOf = (why: string): Lookup =>
  (LOOKUP_ENDS as Partial<Record<string, Lookup>>)[why] ?? "error";

/** One number of an owner, by its place among theirs; or the one a locked conversation still has to be checked by (row ZL-3). */
export type Sought = { contactId: string; phone: number } | { conversationId: string };

/**
 * `placed`: a task was made of it; without one, somebody had looked already or nobody may look now. `named` is for a buyer (row
 * ZL-8a): it is told the last digits of the number once the press is taken.
 */
export async function placeLookup(
  ask: Ask,
  what: Sought,
  named?: (tail: string) => void,
): Promise<{ end: Lookup; placed: boolean }> {
  const body = { requestId: crypto.randomUUID(), ...what };
  const placed = await ask<{ taskId?: string; tail?: string; found?: true }>("/find", "POST", body);
  if (placed.ok) {
    const { taskId, tail } = placed.body;
    if (tail) named?.(tail);
    const end = taskId ? await endOfTask(ask, taskId, named !== undefined) : "found";
    return { end, placed: true };
  }
  const refused = (end: Lookup) => ({ end, placed: false });
  if (placed.rule === "day-full" || placed.rule === "buyer-day-full") return refused(placed.rule);
  if (placed.rule === "nothing-to-look-up") return refused("found");
  // «offline» of a lookup is the brokerage's connection; this one is the person's own.
  if (placed.why === "signed-out" || placed.why === "forbidden") return refused(placed.why);
  return refused("error");
}
/** `ofBuyer`: whoever lost the buyer is told no reason, so «not-allowed» says that the contact changed: a new press is the way on. */
async function endOfTask(ask: Ask, taskId: string, ofBuyer: boolean): Promise<Lookup> {
  const end = await ended<{ state: string; why?: string }>(ask, `/tasks/${taskId}`);
  if (end === "signed-out") return end;
  if (!end) return "error";
  const { state, why } = end;
  if (ofBuyer && why === "not-allowed") return "error";
  if (why) return endOf(why);
  if (state === "done") return "found";
  return state === "not-done" ? "error" : "unclear";
}
