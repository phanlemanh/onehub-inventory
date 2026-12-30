// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E4), migrations 082 and 084 on this lane's Postgres: the turns of a day at the press.
// The buyers have 40 lookups and 8 invitations inside the brokerage's 100 and 20.
//   «luot cuoi» — the last turn goes and the next does not, for the buyers and for everybody; also when five press at once.
//   «chu nha dung truoc» — the owners took all of it: the first press for a buyer hears the brokerage's sentence.
// What counts as a turn of a buyer is khach-phu-trach.db.test.ts.
import { afterEach, describe, expect, it } from "vitest";

import { dropWorld, type World } from "./bang-quyen-world";
import { ABLE, invite, lookUp, one, poll, rows } from "./hop-thu-world";
import type { Reader } from "./khach-bang";
import { buyerWorld, PERSON, PHONES, type BuyerWorld } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
type Kind = "find-user" | "ask-friend";
/** Turns of a day: of the whole brokerage, and of its buyers. */
const LIMIT: Record<Kind, { all: number; buyers: number }> = {
  "find-user": { all: 100, buyers: 40 },
  "ask-friend": { all: 20, buyers: 8 },
};
const KINDS = Object.keys(LIMIT) as Kind[];
/** Who presses for whom: two for a buyer, two for an owner. */
const PRESSES: readonly (readonly [Reader, "M" | "A"])[] = [
  ["K", "M"],
  ["T", "M"],
  ["D", "A"],
  ["T", "A"],
];

/** Everybody of the contract is known not to be a friend, so that an invitation stops for no other reason. */
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`luot_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  await rows(
    w,
    `insert into messaging_relations (company_id, conversation_id, relation, found_at, looked_at, looked_by)
     select company_id, id, 'none', now(), now(), $2 from conversations where company_id = $1 and contact_id is not null`,
    [w.A, w.id.TL],
  );
  return w;
}
/** Turns of today for one contact, as if they had been pressed one by one and reached Zalo. */
const spend = (w: BuyerWorld, kind: Kind, contact: string, times: number) =>
  rows(
    w,
    `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, phone, zalo_user, greeting, state, ended_at)
     select c.company_id, c.id, c.account, $2, $3, gen_random_uuid(), $4,
            case $2 when 'find-user' then '0900000099' end, case $2 when 'ask-friend' then 'x' end,
            case $2 when 'ask-friend' then 'x' end, 'done', now()
       from messaging_channels c, generate_series(1, $5::int) where c.company_id = $1`,
    [w.A, kind, w.id.TL, contact, times],
  );
const press = (w: BuyerWorld, kind: Kind, who: Reader, of: "M" | "A" | "U" | "R") =>
  kind === "find-user"
    ? lookUp(w, PERSON[who], PHONES[of], { contactId: w.contacts[of] })
    : invite(w, PERSON[who], w.conversations[of]);
const placed = async (w: World, kind: Kind) =>
  (
    await one<{ n: number }>(
      w,
      "select count(*)::int as n from messaging_tasks where company_id = $1 and kind = $2 and state = 'waiting'",
      [w.A, kind],
    )
  ).n;

describe("luot cuoi", () => {
  it.each(KINDS)(
    "%s: the last one of the brokerage goes, the next is refused to every role",
    async (kind) => {
      const w = await make("ca_san");
      // The buyers keep most of their share: what runs out is the brokerage's.
      await spend(w, kind, w.contacts.A2, LIMIT[kind].all - 1);
      // For somebody else's buyer, so that everyone below still has a person of their own to press for.
      expect(
        (await press(w, kind, "H", "R")).taskId,
        "the last turn of the brokerage",
      ).toBeTruthy();
      for (const [who, of] of PRESSES)
        expect(await press(w, kind, who, of), `turn past the limit, ${who} for ${of}`).toEqual({
          why: "day-full",
        });
      expect(await placed(w, kind)).toBe(1);
    },
  );

  it.each(KINDS)(
    "%s: five press the last turn of the buyers at once, and one goes",
    async (kind) => {
      const w = await make("cung_luc_khach");
      await spend(w, kind, w.contacts.M, LIMIT[kind].buyers - 1);
      const said = await Promise.all(
        (["K", "T", "K", "T", "K"] as const).map((who) => press(w, kind, who, "M")),
      );
      expect(
        said.filter((s) => s.taskId),
        "two took the last turn",
      ).toHaveLength(1);
      expect(await placed(w, kind)).toBe(1);
      expect((await press(w, kind, "D", "A")).taskId, "the owners lost theirs").toBeTruthy();
    },
  );

  it.each(KINDS)(
    "%s: five press the last turn of the brokerage at once, and one goes",
    async (kind) => {
      const w = await make("cung_luc_san");
      await spend(w, kind, w.contacts.A2, LIMIT[kind].all - 1);
      const said = await Promise.all(
        [...PRESSES, ["K", "M"] as const].map(([who, of]) => press(w, kind, who, of)),
      );
      expect(
        said.filter((s) => s.taskId),
        "two took the last turn",
      ).toHaveLength(1);
      // Whoever presses for the person the winner invited hears that first.
      const heard = new Set(said.flatMap((s) => s.why ?? []));
      expect(heard, "refused for another reason").toEqual(
        new Set(kind === "ask-friend" ? ["day-full", "asked"] : ["day-full"]),
      );
      expect(await placed(w, kind)).toBe(1);
    },
  );
});

describe("chu nha dung truoc", () => {
  it.each(KINDS)(
    "%s: the owners used all of it, and the first press for a buyer hears so",
    async (kind) => {
      const w = await make("dung_het");
      await spend(w, kind, w.contacts.A, LIMIT[kind].all);
      expect(await press(w, kind, "K", "M")).toEqual({ why: "day-full" });
    },
  );
});
