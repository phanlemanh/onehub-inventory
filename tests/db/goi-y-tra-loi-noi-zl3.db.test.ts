// Row ZL-6 on row ZL-3: the four places of ZL-6 that stand on what ZL-3 brings: whom a conversation is given to and the units
// beside it (migrations 074 and 075), why it is locked (076), and who reads every conversation (074).
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { startFakeClaude, type FakeClaude } from "../support/fake-claude-server";
import { dropWorld, PEOPLE, type Person, type World } from "./bang-quyen-world";
import {
  answers,
  callsToday,
  coded,
  doors,
  give,
  owner,
  pressOf,
  recordsOf,
  replyWorld,
} from "./goi-y-tra-loi-world";
import {
  as,
  bring,
  connect,
  contact,
  disconnect,
  HASH_2,
  mergeContacts,
  message,
  recognise,
  rows,
} from "./hop-thu-world";

const LOWER = "Chị bớt còn 4 tỷ nhé em";

let fake: FakeClaude;
const worlds: World[] = [];
const make = async (suffix: string) => {
  const w = await replyWorld(`noi_${suffix}`);
  worlds.push(w);
  return w;
};
const by = (w: World, who: Person) => doors(w, who, fake);
/** A conversation in which LA recorded what the owner wrote; X keeps no unit of theirs. */
async function recorded(w: World) {
  const a = await owner(w);
  await a.says(LOWER);
  const la = by(w, "LA");
  const { suggestion } = (await la.open(a.talk)).body;
  expect((await la.record(a.talk, pressOf(suggestion))).body).toHaveProperty("recorded");
  return a;
}
const linesFor = async (w: World, who: Person, contactId: string) =>
  (await by(w, who).thread(contactId)).body.recorded?.map((line) => line.listingId);

beforeAll(async () => {
  fake = await startFakeClaude();
});
beforeEach(() => answers(fake, "PriceLowered", "4 tỷ"));
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
afterAll(() => fake.stop());

describe("joined with ZL-3", () => {
  it("ZL-3, 074: whoever the conversation is assigned to reads what was recorded, and gets no suggestion", async () => {
    const w = await make("nguoi_duoc_giao");
    const a = await recorded(w);
    expect(await linesFor(w, "X", a.id), "read by who neither keeps nor was given").toBeUndefined();
    await give(w, a.talk, "X");
    expect(await linesFor(w, "X", a.id), "assignee cannot see the record").toEqual([a.unit.id]);
    expect((await by(w, "X").open(a.talk)).status, "suggested to a non-keeper").toBe(403);
    // To read is all it gives: the same words offered by hand are refused, and end with the assignment.
    // The machine must point at the price of these words, or the reading is dropped and nothing is left to refuse.
    answers(fake, "PriceLowered", "3,9 tỷ");
    await a.says("Thôi chị bớt còn 3,9 tỷ");
    const { suggestion } = (await by(w, "LA").open(a.talk)).body;
    expect(suggestion, "nothing for the assignee to be refused").not.toBeNull();
    expect((await by(w, "X").open(a.talk)).status, "suggested to a non-keeper").toBe(403);
    expect(
      await by(w, "X").record(a.talk, pressOf(suggestion)),
      "a non-keeper is told another reason",
    ).toEqual({ status: 403, body: { error: "forbidden" } });
    expect(await recordsOf(w, a.talk), "a refused press left a record").toHaveLength(1);
    await give(w, a.talk, null);
    expect(await linesFor(w, "X", a.id), "still reads it").toBeUndefined();
  });

  it("ZL-3, 075: giving the conversation to somebody is not a line of it: what the owner wrote is still suggested, and read alone", async () => {
    const w = await make("dong_giao");
    const a = await owner(w);
    await a.says("Chị bớt còn");
    await give(w, a.talk, "X");
    await a.says("4 tỷ nhé em");
    await give(w, a.talk, null);
    const { suggestion } = (await by(w, "LA").open(a.talk)).body;
    expect(suggestion, "the assignment hid what the owner wrote").toBeTruthy();
    const [read] = await rows<{ from: number; to: number }>(
      w,
      "select from_seq::int as from, to_seq::int as to from owner_reply_suggestions where conversation_id = $1",
      [a.talk],
    );
    // Both messages of the owner are one reply, with the line of the assignment between them.
    expect(read!.to - read!.from, "the reply was cut by the assignment").toBe(2);
  });

  it("ZL-3, 076: a conversation locked for any reason of ZL-3 gives no suggestion and records nothing", async () => {
    const w = await make("khoa");
    const a = await owner(w);
    const la = by(w, "LA");
    await a.says(LOWER);
    const { suggestion } = (await la.open(a.talk)).body;
    // Another owner is merged into this one with a unit of their own, and no number of that side ever showed this person.
    const other = await contact(w, ["0900000099"]);
    await coded(w, "LA", other);
    await mergeContacts(w, other, a.id);
    const [state] = await rows<{ changed: Date | null; lock: unknown }>(
      w,
      "select phone_changed_at as changed, app.messaging_lock(id) as lock from conversations where contact_id = $1",
      [a.id],
    );
    expect(state!.changed, "the scene no longer needs the rule of ZL-3").toBeNull();
    expect(state!.lock, "the scene is not locked").not.toBeNull();
    expect((await la.record(a.talk, pressOf(suggestion))).body, "recorded while locked").toEqual({
      notRecorded: "locked",
    });
    expect((await la.open(a.talk)).body.suggestion, "suggested while locked").toBeNull();
  });

  // The lock answers null to who may not read the conversation, just as it does when nothing is locked: readTalk tells the two
  // apart only as long as the row and the function open for the same people.
  it("ZL-3, 074 and 076: whoever reads a locked conversation is told that it is locked, and nobody else", async () => {
    const w = await make("khoa_va_quyen_doc");
    const a = await owner(w);
    await a.says(LOWER);
    const asked = async () => {
      const [reads, told]: Person[][] = [[], []];
      for (const who of PEOPLE)
        await as(
          w,
          who,
          async (c) => {
            const { rows: row } = await c.query("select 1 from conversations where id = $1", [
              a.talk,
            ]);
            const { rows: lock } = await c.query(
              "select coalesce(app.conversation_lock($1) ? 'why', false) as why",
              [a.talk],
            );
            if (row.length > 0) reads!.push(who);
            if ((lock[0] as { why: boolean }).why) told!.push(who);
          },
          who === "Y" ? "B" : "A",
        );
      return { reads, told };
    };
    expect((await asked()).told, "locked before the scene locks it").toEqual([]);
    await rows(w, "update conversations set phone_changed_at = now() where id = $1", [a.talk]);
    for (const to of [null, "X"] as const) {
      if (to) await give(w, a.talk, to);
      const { reads, told } = await asked();
      expect(reads, "the scene has nobody who reads, or nobody who does not").toEqual(
        PEOPLE.filter((who) => ["LA", "TL", "CA", to].includes(who)),
      );
      expect(told, "read without being told of the lock").toEqual(reads);
    }
  });

  it("ZL-3, 076: once the brokerage connects another Zalo account, only what is written to that one is read", async () => {
    const w = await make("tai_khoan_khac");
    const a = await owner(w);
    const la = by(w, "LA");
    await a.says(LOWER);
    const { suggestion } = (await la.open(a.talk)).body;
    const press = pressOf(suggestion);
    await disconnect(w);
    await connect(w, HASH_2);
    expect((await la.open(a.talk)).body.suggestion, "suggested on the former account").toBeNull();
    expect((await la.record(a.talk, press)).body, "recorded on the former account").toEqual({
      notRecorded: "locked",
    });
    expect(await callsToday(w), "read on the former account").toBe(1);

    const now = await recognise(w, "LA", a.id, a.phone, `${a.user}-moi`);
    expect(now, "the scene has one conversation").not.toBe(a.talk);
    await bring(w, await message(w, `${a.user}-moi`, LOWER, { account: HASH_2 }));
    const again = (await la.open(now)).body.suggestion;
    expect(
      (await la.record(now, pressOf(again))).body,
      "nothing on the new account",
    ).toHaveProperty("recorded");
    expect(await recordsOf(w, a.talk)).toEqual([]);
  });

  // A list agent reads the owner of no unit but their own (listing_owners, migration 063): the unit comes from the list of
  // ZL-3 (app.conversation_units), and no right of our own is added.
  it("ZL-3, 074: whoever the conversation is assigned to is told of a unit nobody keeps, and may take it", async () => {
    const w = await make("can_chua_ai_giu");
    const a = await owner(w);
    const nobodys = await coded(w, null, a.id);
    await a.says(LOWER);
    await give(w, a.talk, "X");
    expect((await by(w, "X").thread(a.id)).body.unkept, "a unit nobody keeps is not told").toEqual([
      { listingId: nobodys.id, unitCode: nobodys.code, way: "claim" },
    ]);
  });

  it("ZL-3, 074: a team lead and a company admin read what was recorded and the units nobody keeps", async () => {
    const w = await make("nguoi_quan_ly");
    const a = await recorded(w);
    const nobodys = await coded(w, null, a.id);
    await bring(w, await message(w, a.user, "Căn kia thì sao em"));
    for (const [who, way] of [
      ["TL", "change"],
      ["CA", "ask-lead"],
    ] as const) {
      expect(await linesFor(w, who, a.id), `${who} cannot see the record`).toEqual([a.unit.id]);
      expect((await by(w, who).thread(a.id)).body.unkept, who).toEqual([
        { listingId: nobodys.id, unitCode: nobodys.code, way },
      ]);
    }
  });
});
