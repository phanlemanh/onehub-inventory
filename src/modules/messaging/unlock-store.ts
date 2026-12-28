// The call that opens a locked conversation (row ZL-3, AC-12), as migration 076 answers. The card is worked out when the dialog opens
// and once more at the press; nothing here decides whether a call may open it, and nothing is sent to anybody. The database says which
// contact to call and on which number; their name and units are read as the person who opened the dialog.
import { readContactBriefs } from "@/modules/contacts/server";
import type { DbClient } from "@/modules/identity/server";
import { readUnitsOfOwner } from "@/modules/listings/server";

/** Whom to call, on which number, and what to ask. */
export type CallCard = {
  name: string;
  units: string[];
  /** The last digits; the whole number stands at the contact alone. */
  tail: string;
  /** Which number that is, for the press: a call to another one settles nothing. */
  number: string;
  /** Their own last message, whoever wrote last; their first one, once all of them are past their 30 days. */
  wroteAt: string;
};
export type NoCall = "no-sure-number" | "another-person" | "look-first" | "changed";
type Refused = { refused: NoCall };

const refusal = (why: string): Refused | "forbidden" | "not-found" => {
  if (why === "not-allowed") return "forbidden";
  return why === "not-found" ? why : { refused: why as NoCall };
};

/** When they first wrote, which the conversation keeps after their messages are gone. Null where they never did. */
async function firstWroteAt(client: DbClient, conversationId: string): Promise<Date | null> {
  const { rows } = await client.query(
    "select started_at from conversations where id = $1 and last_in_seq is not null",
    [conversationId],
  );
  return (rows[0] as { started_at: Date } | undefined)?.started_at ?? null;
}

export async function readCallCard(
  client: DbClient,
  conversationId: string,
): Promise<CallCard | Refused | "forbidden" | "not-found"> {
  const { rows } = await client.query("select app.messaging_call_card($1) as card", [
    conversationId,
  ]);
  const { card } = rows[0] as {
    card:
      | { why: string }
      | {
          why?: never;
          contact: string;
          tail: string;
          number: string;
          wroteAt: string | null;
        };
  };
  if (card.why !== undefined) return refusal(card.why);
  const [owner] = await readContactBriefs(client, [card.contact]);
  if (!owner) return "not-found";
  const wroteAt = card.wroteAt ?? (await firstWroteAt(client, conversationId));
  // Without an hour they wrote at there is nothing to ask the owner about.
  if (!wroteAt) return { refused: "changed" };
  const units = await readUnitsOfOwner(client, card.contact);
  return {
    name: owner.name,
    units: units.map((unit) => unit.unitCode).filter(Boolean),
    tail: card.tail,
    number: card.number,
    wroteAt: new Date(wroteAt).toISOString(),
  };
}

/** «Đúng là họ nhắn»: the same `requestId` is the same press. */
export async function confirmCall(
  client: DbClient,
  conversationId: string,
  { requestId, number }: { requestId: string; number: string },
): Promise<{ confirmed: true } | Refused | "forbidden" | "not-found"> {
  const { rows } = await client.query("select app.messaging_confirm($1, $2, $3) as answer", [
    conversationId,
    number,
    requestId,
  ]);
  const { answer } = rows[0] as { answer: { confirmed: true; why?: never } | { why: string } };
  return answer.why === undefined ? { confirmed: true } : refusal(answer.why);
}
