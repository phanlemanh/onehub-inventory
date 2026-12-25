// Row ZL-5 (nhan-chu-nha-tu-hom-nay, E4, E7, E8 and E9), migration 078: which unit a message asks about. Only whoever keeps the unit
// asks, only its owner is asked, both hold again when the message leaves, and what a screen is told beforehand is what a press gets.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { assign, changeKeeper, erase } from "./giao-world";
import {
  as,
  code,
  connect,
  contact,
  disconnect,
  disown,
  handOver,
  HASH_2,
  inbox,
  one,
  phones,
  poll,
  recognise,
  rows,
  send,
  talk,
  unit,
  type Company,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`hoi_can_${suffix}`);
  worlds.push(w);
  return w;
}

/** LA asks the owner about the unit; the message waits for the service. */
async function asked(w: World) {
  const { owner, listing, conversation } = await talk(w);
  const { taskId, entryId, why } = await send(
    w,
    "LA",
    conversation,
    "Căn này anh chị còn bán không?",
    {
      listingId: listing,
    },
  );
  expect(why, "refused while they keep the unit").toBeUndefined();
  return { owner, listing, conversation, taskId, entryId: entryId! };
}
/** The service asks for the task: how many it may carry to Zalo, and what the message says after. */
async function afterGrant(w: World, taskId: string, entryId: string) {
  const { granted } = await poll(w, { claims: [taskId] });
  const { delivery, why } = await one<{ delivery: string; why: string | null }>(
    w,
    "select delivery, why from conversation_entries where id = $1",
    [entryId],
  );
  return { calls: granted?.length ?? 0, delivery, why };
}
/** The messages about the unit that `who` reads, and what became of the last one. One that asked for somebody who lost the unit says nothing of it. */
async function markFor(w: World, who: Person, listing: string) {
  const asks = (
    await as(w, who, (c) =>
      c.query("select delivery, why from conversation_entries where listing_id = $1 order by seq", [
        listing,
      ]),
    )
  ).rows as { delivery: string; why: string | null }[];
  const last = asks.filter(({ why }) => why !== "unit-moved").at(-1);
  return { read: asks.length, mark: last?.delivery ?? null };
}

describe("mat can truoc luc tin di", () => {
  it("the only unit they kept: the message says the unit moved, and the next keeper has asked nothing", async () => {
    const w = await make("can_duy_nhat");
    const { owner, listing, conversation, taskId, entryId } = await asked(w);
    await handOver(w, listing, "X");
    // With that unit went every right of theirs in this conversation: a refusal that asks the general right first says «not-allowed».
    const { ok } = await one<{ ok: boolean }>(
      w,
      "select app.messaging_still_allowed($1, $2, $3, 'sendMessage', $4) as ok",
      [w.A, w.id.LA, owner, conversation],
    );
    expect(ok, "this case would not tell the two orders apart").toBe(false);
    expect(await afterGrant(w, taskId, entryId)).toEqual({
      calls: 0,
      delivery: "not-sent",
      why: "unit-moved",
    });
    expect(await markFor(w, "X", listing)).toEqual({ read: 1, mark: null });
  });

  it("another unit of the same owner is still theirs: the message about this one stays all the same", async () => {
    const w = await make("con_can_khac");
    const { owner, listing, taskId, entryId } = await asked(w);
    await unit(w, "LA", owner);
    await handOver(w, listing, "X");
    expect(await afterGrant(w, taskId, entryId)).toEqual({
      calls: 0,
      delivery: "not-sent",
      why: "unit-moved",
    });
    expect(await markFor(w, "X", listing)).toEqual({ read: 1, mark: null });
    // Nothing else was held back: they may still write to this owner without a unit.
    const [conversation] = await rows<{ id: string }>(
      w,
      "select id from conversations where contact_id = $1",
      [owner],
    );
    expect((await send(w, "LA", conversation!.id, "Chào anh chị")).taskId).toBeDefined();
  });

  it("the owner is taken off this unit and keeps another one: the message does not leave", async () => {
    const w = await make("chu_roi_can");
    const { owner, listing, taskId, entryId } = await asked(w);
    await unit(w, "LA", owner);
    await w.db.owner.query(
      "update listing_owners set removed_at = now(), removed_by = $2 where listing_id = $1",
      [listing, w.id.TL],
    );
    expect(await afterGrant(w, taskId, entryId)).toEqual({
      calls: 0,
      delivery: "not-sent",
      why: "unit-moved",
    });
  });

  it("nothing changed: it leaves", async () => {
    const w = await make("khong_doi");
    const { listing, taskId, entryId } = await asked(w);
    expect(await afterGrant(w, taskId, entryId)).toEqual({
      calls: 1,
      delivery: "sending",
      why: null,
    });
    expect((await markFor(w, "LA", listing)).mark).toBe("sending");
  });
});

const ASK = "Căn này anh chị còn bán không?";
const NOWHERE = "00000000-0000-4000-8000-000000000999";
type Counts = { messages: number; tasks: number };
const counts = (w: World) =>
  one<Counts>(
    w,
    `select (select count(*)::int from conversation_entries where kind = 'out') as messages,
            (select count(*)::int from messaging_tasks where kind = 'send-text') as tasks`,
  );
const unitOf = async (w: World, entryId: string | undefined) =>
  (
    await one<{ unit: string | null }>(
      w,
      "select listing_id as unit from conversation_entries where id = $1",
      [entryId],
    )
  ).unit;
/** Another owner of LA's, recognised, who has written once. */
const another = (w: World) => talk(w, "u2", "0900000002");

describe("mot tin mot can", () => {
  it("one press is one message and one task about one unit, also when the press is repeated", async () => {
    const w = await make("mot_lan_bam");
    const { listing, conversation } = await talk(w);
    const requestId = randomUUID();
    const first = await send(w, "LA", conversation, ASK, { listingId: listing, requestId });
    const second = await send(w, "LA", conversation, ASK, { listingId: listing, requestId });
    expect(second).toEqual(first);
    expect(await unitOf(w, first.entryId)).toBe(listing);
    expect(await counts(w)).toEqual({ messages: 1, tasks: 1 });
    // A message written in the inbox asks about none.
    expect(await unitOf(w, (await send(w, "LA", conversation, "Chào anh chị")).entryId)).toBeNull();
  });

  it("a unit and a receiver that do not belong together write nothing", async () => {
    const w = await make("khong_khop");
    const { owner, listing, conversation } = await talk(w);
    const other = await another(w);
    const colleague = await unit(w, "X", owner);
    const removed = await unit(w, "LA", owner);
    await as(w, "TL", (c) =>
      c.query(
        "select code from app.remove_listing($1, (select version from listings where id = $1))",
        [removed],
      ),
    );
    expect(
      await rows(w, "select 1 from listings where id = $1 and removed_at is not null", [removed]),
    ).toHaveLength(1);
    const theirs = await unit(w, "Y", await contact(w, ["0900000003"], "B"), "B");
    for (const [what, talkId, listingId] of [
      ["unit of another owner accepted", conversation, other.listing],
      ["another owner asked about this unit", other.conversation, listing],
      ["unit of a colleague accepted", conversation, colleague],
      ["removed unit accepted", conversation, removed],
      ["unit of another company accepted", conversation, theirs],
      ["unit that is nowhere accepted", conversation, NOWHERE],
      ["conversation that is nowhere accepted", NOWHERE, listing],
    ] as const)
      expect(await send(w, "LA", talkId, ASK, { listingId }), what).toEqual({ why: "unit-moved" });
    expect(await counts(w)).toEqual({ messages: 0, tasks: 0 });
  });

  it("whoever answers this owner without keeping the unit does not ask about it", async () => {
    const w = await make("khong_giu");
    const { listing, conversation } = await talk(w);
    await assign(w, conversation, "X");
    for (const who of ["TL", "CA", "X"] as const) {
      expect(await send(w, who, conversation, ASK, { listingId: listing }), who).toEqual({
        why: "unit-moved",
      });
      expect((await send(w, who, conversation, "Chào anh chị")).why, who).toBeUndefined();
    }
    expect(await send(w, "BA", conversation, ASK, { listingId: listing })).toEqual({
      why: "unit-moved",
    });
    expect(
      await rows(w, "select 1 from conversation_entries where listing_id is not null"),
    ).toEqual([]);
  });

  it("only a message that goes out has a unit, of its own brokerage, and nobody writes it by hand", async () => {
    const w = await make("chi_tin_di");
    const { listing, conversation } = await talk(w);
    const theirs = await unit(w, "Y", await contact(w, ["0900000003"], "B"), "B");
    const line = (kind: string, listingId: string) =>
      `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id, listing_id)
       values ('${w.A}', '${conversation}', '${kind}', '${w.id.LA}', '[Tên]', 'x', gen_random_uuid(), '${listingId}')`;
    const refused = (run: Promise<unknown>) => run.then(() => "written", code);
    expect(await refused(w.db.owner.query(line("note", listing)))).toBe("23514");
    expect(await refused(w.db.owner.query(line("out", theirs)))).toMatch(/^23(503|514)$/);
    expect(await refused(as(w, "LA", (c) => c.query(line("note", listing))))).toBe("42501");
    const { entryId } = await send(w, "LA", conversation, ASK);
    expect(
      await refused(
        as(w, "LA", (c) =>
          c.query("update conversation_entries set listing_id = $2 where id = $1", [
            entryId,
            listing,
          ]),
        ),
      ),
    ).toBe("42501");
  });
});

describe("gui lai", () => {
  it("asks about the same unit, by whoever keeps it now and by nobody else", async () => {
    const w = await make("gui_lai");
    const { owner, listing, conversation, entryId } = await asked(w);
    // Both keep another unit of the owner, so that what is refused is refused for the unit alone.
    await unit(w, "LA", owner);
    await unit(w, "X", owner);
    const again = (who: Person, more = {}) =>
      send(w, who, conversation, "Em hỏi lại căn này ạ.", { again: entryId, ...more });
    const mine = await again("LA");
    expect(await unitOf(w, mine.entryId)).toBe(listing);
    for (const who of ["X", "TL", "CA"] as const)
      expect(await again(who), who).toEqual({ why: "unit-moved" });

    await handOver(w, listing, "X");
    expect(await again("LA"), "whoever kept it before").toEqual({ why: "unit-moved" });
    expect(await unitOf(w, (await again("X")).entryId)).toBe(listing);

    expect(await changeKeeper(w, listing, null)).toBe("ok");
    for (const who of ["LA", "X", "TL"] as const)
      expect(await again(who), `${who}, kept by nobody`).toEqual({ why: "unit-moved" });
  });

  it("copies nothing from a message without a unit, and takes no other unit from the caller", async () => {
    const w = await make("khong_chep");
    const { owner, listing, conversation } = await talk(w);
    const second = await unit(w, "LA", owner);
    const plain = await send(w, "LA", conversation, "Chào anh chị");
    const about = await send(w, "LA", conversation, ASK, { listingId: listing });
    const repeat = (again: string | undefined, more = {}) =>
      send(w, "LA", conversation, "x", { again, ...more });
    expect(
      await unitOf(w, (await repeat(plain.entryId, { listingId: second })).entryId),
    ).toBeNull();
    expect(await unitOf(w, (await repeat(about.entryId, { listingId: second })).entryId)).toBe(
      listing,
    );
  });

  it("a message of another conversation, of the owner, or of nobody is not one to repeat", async () => {
    const w = await make("khong_phai_tin_nay");
    const { conversation, entryId } = await asked(w);
    const other = await another(w);
    const written = await one<{ id: string }>(
      w,
      "select id from conversation_entries where conversation_id = $1 and kind = 'in'",
      [conversation],
    );
    const before = await counts(w);
    for (const [what, talkId, again] of [
      ["message of another conversation accepted", other.conversation, entryId],
      ["message of the owner accepted", conversation, written.id],
      ["message that is nowhere accepted", conversation, NOWHERE],
    ] as const)
      expect(await send(w, "LA", talkId, "x", { again }), what).toEqual({ why: "not-allowed" });
    expect(await counts(w)).toEqual(before);
  });
});

describe("ai doc duoc can", () => {
  it("whoever reads the message reads its unit, and nobody else either", async () => {
    const w = await make("doc_can");
    const { listing, conversation, entryId } = await asked(w);
    await assign(w, conversation, "X");
    const read = async (who: Person, company: Company = "A") =>
      (
        await as(
          w,
          who,
          (c) =>
            c.query("select listing_id as unit from conversation_entries where id = $1", [entryId]),
          company,
        )
      ).rows;
    for (const who of ["LA", "TL", "CA", "X"] as const)
      expect(await read(who), who).toEqual([{ unit: listing }]);
    expect(await read("BA")).toEqual([]);
    expect(await read("Y", "B"), "unit of another company").toEqual([]);
  });

  it("an owner who is erased leaves no message about a unit", async () => {
    const w = await make("xoa");
    const { owner } = await asked(w);
    await disown(w, owner);
    await erase(w, owner);
    expect(
      await rows(w, "select 1 from conversation_entries where listing_id is not null"),
    ).toEqual([]);
  });
});

/** Before a press: what the database says a press would be told. */
const maySend = (
  w: World,
  who: Person,
  conversation: string,
  listing?: string,
  company?: Company,
) =>
  as(
    w,
    who,
    async (c) =>
      (
        (
          await c.query("select app.messaging_may_send($1, $2) as r", [
            conversation,
            listing ?? null,
          ])
        ).rows[0] as { r: string | null }
      ).r,
    company,
  );
/** What a press is told: nothing when it is on its way. */
async function press(w: World, who: Person, conversation: string, listing?: string) {
  const { why, entryId } = await send(
    w,
    who,
    conversation,
    ASK,
    listing ? { listingId: listing } : {},
  );
  if (why) return why;
  const line = await one<{ why: string | null }>(
    w,
    "select why from conversation_entries where id = $1",
    [entryId],
  );
  return line.why;
}

describe("hoi truoc bang luc bam", () => {
  it("says in every state what the press then gets", async () => {
    const w = await make("hoi_truoc");
    const { owner, listing, conversation } = await talk(w);
    const other = await another(w);
    const silent = await contact(w, ["0900000003"]);
    const quiet = await unit(w, "LA", silent);
    const empty = await recognise(w, "LA", silent, "0900000003", "u3");
    const same = async (what: string, who: Person, talkId: string, unitId?: string) => {
      const told = await maySend(w, who, talkId, unitId);
      expect(await press(w, who, talkId, unitId), `drawer and door disagree: ${what}`).toBe(told);
      return told;
    };
    const seen = [
      await same("all is well", "LA", conversation, listing),
      await same("without a unit", "LA", conversation),
      await same("another owner's unit", "LA", conversation, other.listing),
      await same("not the keeper", "TL", conversation, listing),
      await same("a team lead without a unit", "TL", conversation),
      await same("no right here", "BA", conversation),
      await same("never wrote", "LA", empty, quiet),
      await same("no such conversation", "LA", NOWHERE),
    ];
    await phones(w, owner, ["0900000009"]);
    seen.push(await same("the number changed", "LA", conversation, listing));
    await disconnect(w);
    seen.push(await same("not connected", "LA", other.conversation, other.listing));
    expect(seen).toEqual([
      null,
      null,
      "unit-moved",
      "unit-moved",
      null,
      "not-allowed",
      "never-wrote",
      "not-allowed",
      "number-changed",
      "offline",
    ]);
  });
});

describe("nguoi lam o hai san", () => {
  it("asks about a unit from the brokerage that keeps it, and from nowhere else", async () => {
    const w = await make("hai_san");
    await connect(w, HASH_2, "B");
    await poll(w, {}, "B");
    await poll(w);
    const here = await talk(w);
    await w.db.owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{ListAgent,TeamLead}')",
      [w.B, w.id.LA],
    );
    const theirOwner = await contact(w, ["0900000001"], "B");
    const theirUnit = await unit(w, "LA", theirOwner, "B");
    const { id: theirTalk } = await one<{ id: string }>(
      w,
      `insert into conversations (company_id, channel_id, account, zalo_user, contact_id, last_in_seq)
       select company_id, id, account, 'u1-b', $2, 1 from messaging_channels where company_id = $1 returning id`,
      [w.B, theirOwner],
    );
    // The control: at home, each of the two is nothing out of the ordinary.
    expect(await maySend(w, "LA", here.conversation, here.listing)).toBeNull();
    for (const [what, company, talkId, unitId, answer] of [
      ["A's conversation and unit from B", "B", here.conversation, here.listing, "unit-moved"],
      ["B's conversation and unit from A", "A", theirTalk, theirUnit, "unit-moved"],
      ["A's conversation about B's unit", "A", here.conversation, theirUnit, "unit-moved"],
      ["B's conversation about A's unit", "A", theirTalk, here.listing, "unit-moved"],
      ["A's conversation from B", "B", here.conversation, undefined, "not-allowed"],
      ["B's conversation from A", "A", theirTalk, undefined, "not-allowed"],
    ] as const)
      expect(await maySend(w, "LA", talkId, unitId, company), what).toBe(answer);
    for (const [talkId, unitId] of [
      [theirTalk, theirUnit],
      [here.conversation, theirUnit],
      [theirTalk, here.listing],
    ] as const)
      expect(await send(w, "LA", talkId, ASK, { listingId: unitId })).toEqual({
        why: "unit-moved",
      });
    expect(await counts(w)).toEqual({ messages: 0, tasks: 0 });
  });
});
