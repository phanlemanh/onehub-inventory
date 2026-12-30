// Who looks after a conversation and who has it open, as migration 075 answers (row ZL-3). The functions ask the permission and the
// brokerage themselves; nothing here decides who may do what.
import type { DbClient } from "@/modules/identity/server";

export type Assigned = { requestId: string; to: string | null; seen: string | null };
/** Somebody assigned it since: who, and to whom; `to` is null when they took it back. */
export type AssignRefusal =
  | { refused: "changed"; by: string | null; to: string | null }
  | { refused: "not-a-member" }
  /** They buy: whoever looks after them is changed at their contact (row ZL-8a). */
  | { refused: "buyer" };
export type Assignee = { userId: string; name: string };

type Answer =
  | { assignment: string | null; why?: undefined }
  | { why: "changed"; by: string | null; to: string | null }
  | { why: "not-a-member" | "not-allowed" | "not-found" };

/** Gives a conversation to one person, or to nobody. `seen` is the version on the screen, so an undo is an assignment too. */
export async function assignConversation(
  client: DbClient,
  conversationId: string,
  { requestId, to, seen }: Assigned,
): Promise<{ assignment: string | null } | AssignRefusal | "forbidden" | "not-found"> {
  const { rows } = await client.query("select app.messaging_assign($1, $2, $3, $4) as answer", [
    conversationId,
    to,
    seen,
    requestId,
  ]);
  const { answer } = rows[0] as { answer: Answer };
  switch (answer.why) {
    case undefined:
      return { assignment: answer.assignment };
    case "changed":
      return { refused: "changed", by: answer.by, to: answer.to };
    case "not-a-member":
      return { refused: "not-a-member" };
    case "not-allowed":
      return to !== null && (await isBuyersTalk(client, conversationId))
        ? { refused: "buyer" }
        : "forbidden";
    case "not-found":
      return "not-found";
  }
}

/** Told by the database only to whoever reads the whole brokerage. */
async function isBuyersTalk(client: DbClient, conversationId: string): Promise<boolean> {
  const { rows } = await client.query(
    `select g.is_buyer as "isBuyer" from app.conversation_given() g where g.conversation_id = $1`,
    [conversationId],
  );
  return (rows as { isBuyer: boolean | null }[])[0]?.isBuyer === true;
}

export async function readAssignees(client: DbClient): Promise<{ people: Assignee[] }> {
  const { rows } = await client.query(
    `select user_id::text as "userId", name from app.conversation_assignees()`,
  );
  return { people: rows as Assignee[] };
}

/** Says that this person has the conversation open, or leaves it, and who else has. */
export async function beHere(
  client: DbClient,
  conversationId: string,
  leaving: boolean,
): Promise<{ others: string[] } | "not-found"> {
  const { rows } = await client.query("select app.messaging_here($1, $2) as answer", [
    conversationId,
    leaving,
  ]);
  const others = (rows[0] as { answer: string[] | null }).answer;
  return others ? { others } : "not-found";
}
