// The people of ket-ban-va-nhan-tin-khach (row ZL-8a) on the inbox world of ZL-2: who works for the brokerage, the buyers
// and owners of the contract, and the lines they and the brokerage wrote. Lines are written by the owner of the tables, in the
// order the story had them, so that a line gets the side its moment gives it. What everybody may read of them is in
// khach-bang.ts.
import type { Role } from "@/generated/ontology";

import type { Person, World } from "./bang-quyen-world";
import { as, channel, disown, HASH, inbox, one, rows, unit } from "./hop-thu-world";
import type { Line, Reader, Somebody } from "./khach-bang";
import { LINES } from "./khach-bang";

/** Each reader of the contract as a person of the permission-table world; K2, H and KB are added to it here. */
export const PERSON: Record<Reader | "KB", Person> = {
  ...{ K: "BA", D: "LA", F: "X", T: "TL", CA: "CA" },
  ...{ K2: "K2" as Person, H: "H" as Person, KB: "KB" as Person },
};
export const PHONES: Record<Exclude<Somebody, "S">, string> = {
  ...{ M: "0900000011", Q: "0900000012", P: "0900000013", U: "0900000014", N: "0900000015" },
  ...{ A: "0900000016", A2: "0900000017", R: "0900000018", G: "0900000019" },
  V: "0900000020",
};
export const nameOf = (of: Somebody) => `[Tên] ${of}`;
export const zaloOf = (of: Somebody) => `zalo-${of}`;
/** The words of a line; no two lines share them, so one that leaks tells which it was. */
export const wordsOf = (line: Line) =>
  `[lời ${[line.of, line.kind, line.by, line.when].filter(Boolean).join("-")}]`;

export interface BuyerWorld extends World {
  contacts: Record<Exclude<Somebody, "S">, string>;
  conversations: Record<Exclude<Somebody, "N">, string>;
  units: Record<"P" | "R" | "A" | "V", string>;
  /** The id of each line that was written, by its words. */
  lines: Record<string, string>;
}

async function hire(w: World, key: "K2" | "H" | "KB", company: string, roles: Role[]) {
  const email = `${key.toLowerCase()}@example.test`;
  const { id } = await one<{ id: string }>(
    w,
    "insert into identity.users (email, name) values ($1, $2) returning id",
    [email, nameOf(key as Somebody)],
  );
  await rows(
    w,
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', $3)",
    [company, id, roles],
  );
  Object.assign(w.id, { [key]: id });
  Object.assign(w.email, { [key]: email });
}

export type ContactType = "Seller" | "Landlord" | "Buyer" | "Tenant";
export async function record(
  w: World,
  of: Exclude<Somebody, "S">,
  types: ContactType[],
  inCharge: Reader | "KB",
  company = w.A,
): Promise<string> {
  const { id } = await one<{ id: string }>(
    w,
    `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member, lead_source)
     values ($1, $2, $3, $4, $4, $5, $5, 'Referral') returning id`,
    [company, nameOf(of), types, PHONES[of], w.id[PERSON[inCharge]]],
  );
  return id;
}
let numbers = 100;
/** A number nobody of the contract has. */
export const freshPhone = () => `0900000${(numbers += 1)}`;
/** One more contact, who is nobody of the contract; K is responsible, unless said. */
export async function person(
  w: World,
  types: ContactType[],
  inCharge: Person = PERSON.K,
): Promise<string> {
  return (
    await one<{ id: string }>(
      w,
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member, lead_source)
       values ($1, '[Tên]', $2, $3, $3, $4, $4, 'Referral') returning id`,
      [w.A, types, freshPhone(), w.id[inCharge]],
    )
  ).id;
}
/** The team lead changes the types of a contact; the database lets nobody without the right do it, its owner included. */
export const retype = (w: World, contact: string, types: ContactType[]) =>
  as(w, "TL", (c) =>
    c.query(
      "update contacts set contact_types = $2, updated_by = $3, updated_at = now(), version = version + 1 where id = $1",
      [contact, types, w.id.TL],
    ),
  );
/** The team lead removes a unit; only this function of the database may, whoever asks. */
export async function removeUnit(w: World, listing: string): Promise<void> {
  const { version } = await one<{ version: number }>(
    w,
    "select version from listings where id = $1",
    [listing],
  );
  const { rows: said } = await as(w, "TL", (c) =>
    c.query("select code from app.remove_listing($1, $2)", [listing, version]),
  );
  if ((said[0] as { code: string }).code !== "ok") throw new Error("the unit was not removed");
}

/** A line of giving a conversation (to D) or of confirming a number: no words, and what it is about in columns of its own. */
export const GIVEN = `
  case when $2 = 'assign' then $5::uuid end, case when $2 = 'assign' then '[Tên]' end,
  case when $2 = 'confirm' then gen_random_uuid() end, case when $2 = 'confirm' then gen_random_uuid() end,
  case when $2 = 'confirm' then false end`;
/** One line of a conversation, by the owner of the tables. */
export async function say(w: World, conversation: string, line: Line): Promise<string> {
  const words = wordsOf(line);
  const { id } = await one<{ id: string }>(
    w,
    `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, delivery,
                                       message_ref, request_id, about_user_id, about_name, number_id, owner_contact_id,
                                       told_apart)
     select company_id, id, $2, case when $2 in ('in', 'out', 'note') then $3 end, $4::uuid,
            case when $4::uuid is null then null else '[Tên]' end,
            case when $2 = 'out' then 'delivered' end, case when $2 in ('in', 'out') then $3 end,
            case when $4::uuid is null then null else gen_random_uuid() end, ${GIVEN}
       from conversations where id = $1 returning id`,
    [conversation, line.kind, words, line.by ? w.id[PERSON[line.by]] : null, w.id[PERSON.D]],
  );
  return id;
}

export async function buyerWorld(suffix: string): Promise<BuyerWorld> {
  const w = await inbox(`khach_${suffix}`);
  await hire(w, "K2", w.A, ["BuyerAgent"]);
  await hire(w, "H", w.A, ["ListAgent", "BuyerAgent"]);
  await hire(w, "KB", w.B, ["BuyerAgent"]);

  const contacts = {
    M: await record(w, "M", ["Buyer"], "K"),
    Q: await record(w, "Q", ["Buyer"], "K2"),
    P: await record(w, "P", ["Buyer"], "K"),
    U: await record(w, "U", ["Seller"], "K"),
    N: await record(w, "N", ["Buyer"], "K"),
    A: await record(w, "A", ["Seller"], "D"),
    A2: await record(w, "A2", ["Seller"], "D"),
    R: await record(w, "R", ["Buyer"], "H"),
    G: await record(w, "G", ["Seller"], "D"),
    V: await record(w, "V", ["Buyer"], "K"),
  };
  // The other brokerage knows a buyer by the number of M.
  await record(w, "M", ["Buyer"], "KB", w.B);

  const { id: channelId } = await channel(w);
  const open = async (of: Somebody) =>
    (
      await one<{ id: string }>(
        w,
        `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
         values ($1, $2, $3, $4, $5) returning id`,
        [w.A, channelId, HASH, zaloOf(of), of === "S" ? null : contacts[of]],
      )
    ).id;
  const conversations = {
    ...{ M: await open("M"), Q: await open("Q"), P: await open("P"), U: await open("U") },
    ...{ A: await open("A"), A2: await open("A2"), R: await open("R"), S: await open("S") },
    ...{ G: await open("G"), V: await open("V") },
  };
  const lines: Record<string, string> = {};
  const tell = async (when: Line["when"]) => {
    for (const line of LINES)
      if (line.when === when && line.of !== "N")
        lines[wordsOf(line)] = await say(w, conversations[line.of], line);
  };

  // First U, A2 and G own a unit D keeps, and P, R and V only buy.
  const units = { A: await unit(w, "LA", contacts.A) };
  for (const of of ["U", "A2", "G"] as const) await unit(w, "LA", contacts[of]);
  await tell("owner");
  await tell("buyer");
  // Then they are what the contract says they are.
  for (const of of ["U", "A2", "G"] as const) await disown(w, contacts[of]);
  await retype(w, contacts.U, ["Seller", "Buyer"]);
  const owned = {
    ...units,
    P: await unit(w, "LA", contacts.P),
    R: await unit(w, PERSON.H, contacts.R),
    V: await unit(w, PERSON.H, contacts.V),
  };
  await tell(undefined);
  return Object.assign(w, { contacts, conversations, units: owned, lines });
}
