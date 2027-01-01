// One press on «Gửi» for the units ticked, and every end it can have (row ZL-8, AC-3 and AC-6). The text of a unit is never sent: the ids
// go in the order ticked with the person's own words, and the digest of the text they saw. The server builds that text again and stores
// nothing when it differs.
import { messageDigest, type PublicUnitField } from "@/modules/sharing";

import { ANOTHER_OWNER } from "../../tab-owner";
import { ended, nobodyKnows, settle, type Ask } from "../inbox/press";
import type { UnitPresses, UnitsFor } from "./presses";

/** `text`: the whole message as the person sees it. */
export type UnitsToSend = UnitsFor & { conversationId: string; text: string };
/** A unit that is not as it was shown: with its text of now, or no longer to be sent at all. */
export type MovedUnit = { listingId: string } & (
  | { copyText: string; heldBack?: readonly PublicUnitField[]; gone?: never }
  | { gone: "not-active" | "not-ready" | "removed"; copyText?: never; heldBack?: never }
);
export type SendEnd =
  /** The chat app took it. */
  | { is: "sent" }
  | { is: "not-sent"; entryId: string; why?: string }
  /** The service pressed, and cannot tell, or the id is of another message: known to be unknown, so the next press is another one. */
  | { is: "unclear" }
  /** Nobody told us: the same press again is still this message. */
  | { is: "unsure"; signedOut?: true }
  /** Nothing went: the units differ from what was shown. */
  | { is: "moved"; units: MovedUnit[] }
  /** Nothing went: the buyer is not theirs to write to any more. */
  | { is: "customer-moved" }
  /** Nothing went, for a reason of the conversation, the day or the person. */
  | { is: "refused"; why: string };

type End = { state: "going" | "done" | "not-done" | "unclear"; why?: string };

export async function sendUnits(
  ask: Ask,
  presses: UnitPresses,
  { conversationId, contactId, listingIds, words, text }: UnitsToSend,
): Promise<SendEnd> {
  const press = presses.press({ contactId, listingIds, words });
  const body = { requestId: press.id, listingIds, words, digest: await messageDigest(text) };
  let moved: MovedUnit[] = [];
  const placed = await settle(
    { again: press.again, over: () => {}, lost: press.lost },
    async () => {
      const answer = await ask<{ taskId: string; entryId: string }>(
        `/conversations/${conversationId}/listings`,
        "POST",
        body,
      );
      if (!answer.ok && answer.said) moved = (answer.said as { units?: MovedUnit[] }).units ?? [];
      return answer;
    },
  );
  if (!placed.ok && nobodyKnows(placed))
    return { is: "unsure", ...(placed.why === "signed-out-unsure" && { signedOut: true }) };
  if (!placed.ok) {
    // The door looks at who is signed in before it looks for the press: that answer says nothing of the message.
    if (placed.why === ANOTHER_OWNER) press.lost();
    else press.over();
    if (placed.why === "units-moved") return { is: "moved", units: moved };
    // A message is stored under this id, and it is not this one: the first may have gone, so nobody is told that nothing did.
    if (placed.why === "another-press") return { is: "unclear" };
    if (placed.why === "not-found" || placed.why === "forbidden") return { is: "customer-moved" };
    return { is: "refused", why: placed.why };
  }
  // It is stored. The id stays until its end is known, or the same press would make a second message of it.
  const { taskId, entryId } = placed.body;
  const end = await ended<End>(ask, `/tasks/${taskId}`);
  if (end === null || end === "signed-out" || end.state === "going") {
    press.lost();
    return { is: "unsure", ...(end === "signed-out" && { signedOut: true }) };
  }
  press.over();
  if (end.state === "done") return { is: "sent" };
  if (end.state === "unclear") return { is: "unclear" };
  return { is: "not-sent", entryId, ...(end.why && { why: end.why }) };
}
