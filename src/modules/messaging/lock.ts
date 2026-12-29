// Why nobody may send in a conversation although the connection is well (row ZL-3, decision 0103): it is not certain that the person
// writing is the owner. The database decides (app.messaging_judge, migration 076); this names its reasons. Safe in the browser.
export const LOCKS = [
  "claimed-two",
  "claimed-other-person",
  "claimed-owner",
  "late-message",
  "other-confirmed",
  "once-set-aside",
  "merged",
  "merged-no-number",
  "merged-other",
  "merged-late",
  "merged-nobody",
] as const;
export type Lock = (typeof LOCKS)[number];
/** What the database says instead of a reason to whoever does not read the owner's side (row ZL-8a): the reasons speak of an owner. */
const UNSAID = "locked";
/** The database also names the blocks the inbox knows by itself (`never-wrote`, `number-changed`, `old-account`): not a lock. */
export const isLock = (why: string): why is Lock => (LOCKS as readonly string[]).includes(why);

/** `mine`: the person of the session does it here; `lead`: a team lead has to; absent: there is nothing of the kind to do. */
export type Way = "mine" | "lead";
export type LockView = {
  /** With `locked` nothing else is there: no reason, and no button that would tell one. */
  why: Lock | typeof UNSAID;
  /** One number of the owner is left to look up. */
  find?: Way;
  /** `sure`: a number surely the owner's can be called. Without one, only the team lead's dialog says what comes next. */
  call?: Way;
  sure?: true;
  /** This person can write a number into the owner's contact. */
  mayAddNumber?: true;
};

/** Not surely the owner: a call named somebody else, or a merge is still open. Nobody invites them, whether they wrote or not. */
type Aside = { aside?: true };

/**
 * What app.conversation_lock answers for a locked conversation. `unsure`: why it is not certain that the owner writes there, one of
 * LOCKS or absent; `why` may name a change of the number or the account, which says nothing of the person. `aside` asks another
 * question, whether the owner may be invited here: it may be there without `unsure`, and `unsure` without it.
 */
export type LockFacts = Aside & {
  why: string;
  find: boolean;
  call: "sure" | "no-sure-number" | null;
  unsure?: string;
};

/** What it answers for an open one, when there is something to say: a reminder, or a claimed number that this person may look up. */
export type OpenFacts = Aside & { why?: never; reminder?: string; find?: true };

/** What this person can do about it. A call comes only after every number was looked up, and nobody is sent to ask for a call that cannot be made. */
export function lockView(
  facts: LockFacts,
  may: { find: boolean; unlock: boolean; addNumber: boolean },
): LockView | null {
  if (facts.why === UNSAID) return { why: UNSAID };
  if (!isLock(facts.why)) return null;
  const sure = facts.call === "sure";
  const call = facts.find || !facts.call ? null : may.unlock ? "mine" : sure ? "lead" : null;
  return {
    why: facts.why,
    ...(facts.find && { find: may.find ? "mine" : "lead" }),
    ...(call && { call }),
    ...(sure && { sure }),
    ...(may.addNumber && { mayAddNumber: true }),
  };
}
