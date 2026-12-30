// Row ZL-8a (ket-ban-va-nhan-tin-khach, E8), migration 085_the_goi_noi_gio_dau: all somebody wrote was deleted after 30 days, while nobody
// knew them, and a team lead opens the card for the call. It tells the hour the conversation keeps, also of somebody who buys: only a team
// lead opens the card, and a team lead reads both sides of every conversation, which the first case here holds. Of a stranger it is
// giao-xac-nhan.db.test.ts.
import { afterEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { readConversation } from "@/modules/messaging/conversation-store";
import { readCallCard } from "@/modules/messaging/unlock-store";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { card, find, numberId, owner, sent } from "./giao-goi-world";
import { age, DAY, stranger } from "./giao-world";
import {
  as,
  bring,
  contact,
  inbox,
  mergeContacts,
  message,
  one,
  poll,
  rows,
} from "./hop-thu-world";
import { type ContactType, person, retype } from "./khach-world";

const Q = "0900000001"; // the owner's
const P = "0900000002"; // the one they were found by

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`khach_the_goi_${suffix}`);
  worlds.push(w);
  return w;
}
const linesOf = (w: World, talk: string) =>
  rows(
    w,
    "select kind, transaction_side as side from conversation_entries where conversation_id = $1 order by seq",
    [talk],
  );

it("a team lead reads what a buyer wrote, in a conversation somebody else looks after", async () => {
  const w = await make("doc");
  const buyer = await person(w, ["Buyer"], "BA");
  const { phone } = await one<{ phone: string }>(
    w,
    "select phone_key as phone from contacts where id = $1",
    [buyer],
  );
  const talk = await stranger(w, "x");
  await find(w, buyer, phone, "x");
  await bring(w, await message(w, "x", "[lời của khách]"));
  expect(await linesOf(w, talk), "not the case it is about").toEqual([
    { kind: "in", side: "buyer" },
    { kind: "in", side: "buyer" },
  ]);
  const reads = async (who: Person) =>
    JSON.stringify(await as(w, who, (c) => readConversation(c, null, { conversation: talk })));
  expect(await reads("BA"), "whoever looks after them").toContain("[lời của khách]");
  expect(await reads("LA"), "a list agent reads a buyer").toBe('"not-found"');
  expect(await reads("TL"), "the lead does not read what a buyer wrote").toContain(
    "[lời của khách]",
  );
});

/** X wrote 31 days ago and was answered 21 days ago; what they wrote is gone. B, in the book with another number, turns out to be X. */
async function found(suffix: string, types: ContactType[]) {
  const w = await make(suffix);
  const { A } = await owner(w, Q);
  const B = await contact(w, [P]);
  await age(w, DAY);
  const talk = await stranger(w, "x");
  await age(w, 10 * DAY);
  expect(await sent(w, "TL", talk)).toBe("sent");
  await age(w, 21 * DAY);
  await poll(w);
  expect(
    await rows(w, "select kind from conversation_entries where conversation_id = $1", [talk]),
    "not the case it is about",
  ).toEqual([{ kind: "out" }]);
  await retype(w, B, types);
  await find(w, B, P, "x");
  expect(
    await one(w, "select contact_id as at from conversations where id = $1", [talk]),
    "not the case it is about",
  ).toEqual({ at: B });
  return { w, A, B, talk };
}
/** The card has the number to call and the hour they first wrote at. */
async function firstHour(w: World, A: string, talk: string) {
  const { at } = await one<{ at: Date }>(
    w,
    "select started_at as at from conversations where id = $1",
    [talk],
  );
  expect(await card(w, "TL", talk), "not the case it is about").toMatchObject({
    contact: A,
    number: await numberId(w, A, Q),
  });
  expect(
    await as(w, "TL", (c) => readCallCard(c, talk)),
    "nobody can be asked, though they did write",
  ).toMatchObject({ wroteAt: at.toISOString() });
}

it("a buyer first, whom the number of an owner shows as well: the card tells the hour they first wrote at", async () => {
  const { w, A, talk } = await found("mua", ["Buyer"]);
  await find(w, A, Q, "x");
  expect(await linesOf(w, talk), "not the case it is about").toEqual([
    { kind: "out", side: "buyer" },
  ]);
  await firstHour(w, A, talk);
});

it("an owner who buys as well, with nothing left of what they wrote on either side: the card tells the hour", async () => {
  const { w, A, B, talk } = await found("hai_phia", ["Seller", "Buyer"]);
  await retype(w, A, ["Seller", "Buyer"]);
  await mergeContacts(w, B, A);
  await find(w, A, Q, null);
  await firstHour(w, A, talk);
});
