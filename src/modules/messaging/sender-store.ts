// Keeping somebody unknown as a contact, and the number they gave of themselves (row ZL-3, AC-7), as migration 076 writes it down.
// A number proves nothing here: saving opens no conversation to anybody and attaches nobody to an owner.
import {
  createContact,
  readContactBriefs,
  readNumberHolder,
  type NewContact,
} from "@/modules/contacts/server";
import type { DbClient, OpenedDoor } from "@/modules/identity/server";
import { readKeptUnits } from "@/modules/listings/server";

/** What a number the brokerage has already turns out to be. A buyer is never named. */
export type KnownNumber = { known: "owner" | "buyer" | "two"; name?: string };
type Answer = { saved: true } | KnownNumber | { refused: "changed" } | "forbidden" | "not-found";
type Talk = { contact: string | null; saved: string | null; claimed: string | null };

/** The conversation, held until the end: two people who save at once make one contact. The channel is not held, see the plan. */
async function hold(client: DbClient, conversationId: string): Promise<Talk | undefined> {
  const { rows } = await client.query(
    `select contact_id::text as contact, saved_contact::text as saved, claimed_phone as claimed
       from conversations where id = $1 for update`,
    [conversationId],
  );
  return (rows as Talk[])[0];
}

async function claim(client: DbClient, conversationId: string, phone: string, saved?: string) {
  const { rows } = await client.query("select app.messaging_claim($1, $2, $3) as answer", [
    conversationId,
    phone,
    saved ?? null,
  ]);
  return (rows as { answer: "saved" | "corrected" | "changed" | "not-allowed" | "not-found" }[])[0]!
    .answer;
}

/** Saves who wrote. A number that is somebody's already makes no second contact: it is kept as what they said of themselves. */
export async function saveSender(
  client: DbClient,
  who: OpenedDoor["ctx"],
  conversationId: string,
  { phone: said, ...typed }: Omit<NewContact, "phones"> & { phone?: string | undefined },
): Promise<Answer> {
  const talk = await hold(client, conversationId);
  if (!talk) return "not-found";
  // Without one, the number they gave already: whoever saves does not type it again.
  const phone = said ?? talk.claimed;
  if (!phone) return { refused: "changed" };
  // Pressed again, or by a second person at the same moment.
  if (talk.saved) return talk.claimed === phone ? { saved: true } : { refused: "changed" };
  if (talk.contact || (talk.claimed && talk.claimed !== phone)) return { refused: "changed" };

  await client.query("savepoint save_sender");
  const made = await createContact(client, who, { ...typed, phones: [phone] });
  if ("taken" in made) {
    // Asked also when that number is written already: whoever may not save is not told whose it is.
    const kept = await claim(client, conversationId, phone);
    return kept === "saved" || kept === "corrected"
      ? whose(client, conversationId, phone, null)
      : refusal(kept);
  }
  const kept = await claim(client, conversationId, phone, made.id);
  if (kept === "saved") return { saved: true };
  await client.query("rollback to savepoint save_sender");
  return refusal(kept);
}

/** Changes the number written down at this conversation, and never the one of a contact. */
export async function correctNumber(
  client: DbClient,
  conversationId: string,
  phone: string,
): Promise<Answer> {
  const talk = await hold(client, conversationId);
  if (!talk) return "not-found";
  if (!talk.claimed) return { refused: "changed" };
  const kept = await claim(client, conversationId, phone);
  return kept === "corrected" ? whose(client, conversationId, phone, talk.saved) : refusal(kept);
}

const refusal = (why: string): Answer => {
  if (why === "not-allowed") return "forbidden";
  return why === "not-found" ? why : { refused: "changed" };
};

/** `own`: the contact made out of this conversation, whose number it may be. */
async function whose(
  client: DbClient,
  conversationId: string,
  phone: string,
  own: string | null,
): Promise<Answer> {
  // The number is written at the conversation by now, and is asked about there. Not by the lock: its reason is about the
  // conversation, which may be closed over somebody else, or over nobody.
  const { rows } = await client.query(
    "select app.messaging_claimed_is($1) as kind, app.allowed('saveSenderAsContact') as scope",
    [conversationId],
  );
  const { kind, scope } = rows[0] as {
    kind: KnownNumber["known"] | null;
    scope: string | null;
  };
  if (kind === "two") return { known: "two" };
  const holder = await readNumberHolder(client, phone);
  if (!holder || holder === own) return { saved: true };
  if (kind === "buyer") return { known: "buyer" };
  // Whoever it was given to only is told to ask a team lead, who can attach them (the state table of the design). So is
  // everybody where only a contact that was merged away had this number: nobody is named who is not surely an owner.
  const may =
    kind === "owner" &&
    (scope === "company" ||
      (await readKeptUnits(client)).some((unit) => unit.ownerContactIds.includes(holder)));
  const [owner] = may ? await readContactBriefs(client, [holder]) : [];
  return { known: "owner", ...(owner && { name: owner.name }) };
}
