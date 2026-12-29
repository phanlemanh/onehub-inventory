// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-1, AC-3, AC-6, AC-7, AC-8): the reading door, with a stand-in for Claude that
// keeps every request. One reply is read once, by a keeper of a unit of that owner, only while the switch and the server's
// marks stand, and never past the readings of the day; everything else is silence.
import { randomUUID } from "node:crypto";

import Anthropic from "@anthropic-ai/sdk";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { withCompany } from "@/modules/identity/with-company";
import { saveChange } from "@/modules/listings/server";
import type { ReplyDeps } from "@/modules/messaging/reply-http";

import { startFakeClaude, type FakeClaude } from "../support/fake-claude-server";
import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  answers,
  book,
  callsToday,
  coded,
  doors,
  LATER_MS,
  neighbour,
  OF_A_REPLY,
  OPEN,
  offersIn,
  owner,
  pressOf,
  replyWorld,
  turn,
} from "./goi-y-tra-loi-world";
import {
  as,
  bring,
  eraseContact,
  handOver,
  message,
  removeContact,
  rows,
  send,
} from "./hop-thu-world";

let fake: FakeClaude;
beforeAll(async () => {
  fake = await startFakeClaude();
});
afterAll(() => fake.stop());
beforeEach(() => {
  fake.requests.length = 0;
  answers(fake, "PriceLowered", "4 tỷ");
});

const worlds: World[] = [];
const make = async (suffix: string) => {
  const w = await replyWorld(`doc_${suffix}`);
  worlds.push(w);
  return w;
};
afterEach(async () => {
  vi.restoreAllMocks();
  for (const w of worlds.splice(0)) await dropWorld(w);
});
const by = (w: World, who: Person, more: Partial<ReplyDeps> = {}) => doors(w, who, fake, more);
const LOWER = "Thôi anh bớt còn 4 tỷ nhé";
const asked = () => fake.requests.length;
const NOTHING = { status: 200, body: { suggestion: null } };
const later = (ms: number): Partial<ReplyDeps> => ({ now: () => new Date(Date.now() + ms) });
const slowly = (ms: number) =>
  fake.answer({
    as: "wait",
    ms,
    then: { as: "json", value: { outcome: "PriceLowered", priceWords: "4 tỷ" } },
  });

describe("the reading", () => {
  it("offers the unit, the result and both prices under the last message, read once for two people and two screens", async () => {
    const w = await make("mot_lan");
    const a = await owner(w);
    const x = await coded(w, "X", a.id, { price: 4_500_000_000 });
    await a.says(LOWER);
    const [one, two, three] = await Promise.all([
      by(w, "LA").open(a.talk),
      by(w, "LA").open(a.talk),
      by(w, "X").open(a.talk),
    ]);
    expect(asked(), "read twice").toBe(1);
    // Who did not claim it is told to ask again, and then gets it too.
    for (const { status, body } of [one, two, three])
      expect([status, body.suggestion !== null || body.again === 1000]).toEqual([200, true]);
    const mine = (await by(w, "LA").open(a.talk)).body.suggestion;
    const [last] = await rows<{ seq: string }>(
      w,
      "select max(seq) as seq from conversation_entries",
    );
    expect(mine!.under).toBe(Number(last!.seq));
    expect(JSON.stringify(mine), "other keeper's listing leaked").not.toContain(x.code);
    // X keeps another unit of the same owner and the words name none: a choice, never one button.
    expect(mine!.offers).toEqual({
      kind: "pick",
      offers: [
        {
          listingId: a.unit.id,
          unitCode: a.unit.code,
          transaction: "sale",
          version: 1,
          outcome: "PriceLowered",
          from: 4_200_000_000,
          to: 4_000_000_000,
          press: "save",
        },
      ],
    });
    const theirs = offersIn((await by(w, "X").open(a.talk)).body.suggestion);
    expect(theirs.map((o) => [o.listingId, o.from])).toEqual([[x.id, 4_500_000_000]]);
    expect([asked(), await callsToday(w)]).toEqual([1, 1]);
  });

  it("waits for the owner to stop, and reads again when they add something", async () => {
    const w = await make("ngung_nhan");
    const a = await owner(w);
    await a.says(LOWER);
    const early = await by(w, "LA", later(0)).open(a.talk);
    expect(early.body.suggestion).toBeNull();
    expect(early.body.again).toBeGreaterThan(15_000);
    expect(asked()).toBe(0);
    expect(offersIn((await by(w, "LA").open(a.talk)).body.suggestion)).toHaveLength(1);
    await a.says("ok em");
    expect(offersIn((await by(w, "LA").open(a.talk)).body.suggestion)).toHaveLength(1);
    expect(asked(), "a word of courtesy read again").toBe(1);
    answers(fake, "none");
    await a.says("À để anh nghĩ lại đã");
    expect(await by(w, "LA").open(a.talk)).toEqual(NOTHING);
    expect(await by(w, "LA").open(a.talk)).toEqual(NOTHING);
    expect(asked()).toBe(2);
  });

  it("two who open it during one slow reading both end with the suggestion, and the conversation does not wait", async () => {
    const w = await make("cham");
    const a = await owner(w);
    await a.says(LOWER);
    slowly(1500);
    const first = by(w, "LA").open(a.talk);
    await vi.waitFor(() => expect(asked()).toBe(1), { timeout: 5000 });
    const before = Date.now();
    const thread = await by(w, "LA").thread(a.id);
    const second = await by(w, "LA").open(a.talk);
    expect(Date.now() - before, "thread waits for the model").toBeLessThan(1000);
    expect([thread.status, thread.body.entries.length]).toEqual([200, 1]);
    expect(second.body).toEqual({ suggestion: null, again: 1000 });
    expect((await first).body.suggestion).not.toBeNull();
    expect((await by(w, "LA").open(a.talk)).body.suggestion).not.toBeNull();
    expect(asked(), "read twice").toBe(1);
  });

  it("the owner writes again during a slow reading: the new reply is not claimed by an answer that reads nothing", async () => {
    const w = await make("nhan_them");
    const a = await owner(w);
    await a.says(LOWER);
    slowly(1500);
    const first = by(w, "LA").open(a.talk);
    await vi.waitFor(() => expect(asked()).toBe(1), { timeout: 5000 });
    await a.says("Em cứ báo khách giúp anh");
    expect((await first).body).toEqual({ suggestion: null, again: 1000 });
    expect(await rows(w, "select 1 from owner_reply_suggestions where state = 'reading'")).toEqual(
      [],
    );
    expect([asked(), await callsToday(w)], "paid for a reading nobody made").toEqual([1, 1]);
    // The next opening reads it at once, not after the 30 seconds of a claim left behind.
    answers(fake, "PriceLowered", "4 tỷ");
    expect((await by(w, "LA").open(a.talk)).body.suggestion).not.toBeNull();
    expect(asked()).toBe(2);
  });

  it("the owner is erased during a slow reading: what comes back late is written nowhere", async () => {
    const w = await make("ve_muon");
    const a = await owner(w);
    await a.says(LOWER);
    slowly(3000);
    let back = false;
    const first = by(w, "LA")
      .open(a.talk)
      .finally(() => (back = true));
    await vi.waitFor(() => expect(asked()).toBe(1), { timeout: 5000 });
    expect(await rows(w, "select state from owner_reply_suggestions")).toEqual([
      { state: "reading" },
    ]);
    await eraseContact(w, a.id);
    expect(back, "the answer came before the erasure, so this proves nothing").toBe(false);
    expect((await first).status).toBe(404);
    for (const table of ["conversations", "conversation_entries", ...OF_A_REPLY])
      expect(await rows(w, `select 1 from ${table}`), table).toEqual([]);
    expect((await book(w, a.unit.id)).calls).toEqual([]);
    // The reading was paid for: a number for the day, and nothing of whom.
    expect(await callsToday(w)).toBe(1);
    expect((await by(w, "LA").open(a.talk)).status).toBe(404);
    expect(asked()).toBe(1);
  });

  it("each of five failures is read once more at a later opening, then never; no error reaches the screen", async () => {
    const w = await make("hong");
    const quick = {
      ask: {
        ...{ log: () => undefined, timeoutMs: 300 },
        client: () => new Anthropic({ baseURL: fake.url, apiKey: "made-up" }),
      },
    };
    let n = 0;
    for (const answer of [
      { as: "refusal" },
      { as: "status", status: 500 },
      { as: "status", status: 429 },
      { as: "text", text: "không phải JSON" },
      { as: "wait", ms: 600, then: { as: "refusal" } },
    ] as const) {
      const a = await owner(w);
      await a.says(LOWER);
      fake.answer(answer);
      for (let i = 0; i < 4; i += 1)
        expect(await by(w, "LA", quick).open(a.talk), JSON.stringify(answer)).toEqual(NOTHING);
      expect(asked(), JSON.stringify(answer)).toBe((n += 2));
    }
    expect(await callsToday(w), "a second try is counted").toBe(10);
  });

  it("a reading left behind is taken up after 30 seconds, once", async () => {
    const w = await make("bo_do");
    const a = await owner(w);
    await a.says(LOWER);
    const put = (reads: number, secondsAgo: number) =>
      w.db.owner.query(
        `insert into owner_reply_suggestions as s (company_id, conversation_id, from_seq, to_seq, reads, started_at)
         select $1, $2, seq, seq, $3, $4 from conversation_entries where conversation_id = $2
         on conflict (conversation_id, to_seq) do update
            set state = 'reading', reads = excluded.reads, started_at = excluded.started_at, outcome = null, price = null`,
        [w.A, a.talk, reads, new Date(Date.now() + LATER_MS - secondsAgo * 1000)],
      );
    await put(1, 20);
    expect((await by(w, "LA").open(a.talk)).body).toEqual({ suggestion: null, again: 1000 });
    expect(asked()).toBe(0);
    await put(2, 31);
    expect(await by(w, "LA").open(a.talk)).toEqual(NOTHING);
    expect(asked()).toBe(0);
    await put(1, 31);
    expect((await by(w, "LA").open(a.talk)).body.suggestion).not.toBeNull();
    expect(asked()).toBe(1);
  });

  it("twenty openings with one reading left take one, and none is left for a second try", async () => {
    const w = await make("het_luot");
    const talks = [];
    for (let i = 0; i < 20; i += 1) {
      const a = await owner(w);
      await a.says(LOWER);
      talks.push(a.talk);
    }
    const one = by(w, "LA", { limits: () => ({ shut: null, perDay: 1 }) });
    const got = await Promise.all(talks.map((talk) => one.open(talk)));
    expect(asked(), "over the daily cap").toBe(1);
    expect(got.every((g) => g.status === 200)).toBe(true);
    expect(got.filter((g) => g.body.suggestion)).toHaveLength(1);
    // Nothing is left claimed: with readings again, the others are read as if for the first time.
    expect(await rows(w, "select 1 from owner_reply_suggestions")).toHaveLength(1);
    const none = by(w, "LA", { limits: () => ({ shut: null, perDay: 0 }) });
    expect(await none.open(talks[0]!)).toEqual(NOTHING);
  });
});

describe("a unit that moved after the owner wrote", () => {
  const MOVES = {
    "a new price": { field: "listPrice", listPrice: 4_300_000_000 },
    "a new status": { field: "call", outcome: "Deposited" },
    "a call by hand": { field: "call", outcome: "PriceKept" },
  } as const;
  it.each(
    Object.keys(MOVES).flatMap((move) =>
      (["read", "not read yet"] as const).map((when) => [move, when] as const),
    ),
  )("%s, the reply %s: nothing is suggested", async (move, when) => {
    const n = Object.keys(MOVES).indexOf(move);
    const w = await make(`doi_${n}_${when === "read" ? "da" : "chua"}`);
    const a = await owner(w);
    await a.says(LOWER);
    const la = by(w, "LA");
    if (when === "read") expect(offersIn((await la.open(a.talk)).body.suggestion)).toHaveLength(1);
    const before = asked();
    await as(w, "LA", (c) =>
      saveChange(
        c,
        { ctx: { userId: w.id.LA }, scope: "own" },
        { id: a.unit.id, version: 1, change: MOVES[move as keyof typeof MOVES] as never },
      ),
    );
    const [unit] = await rows<{ version: number }>(
      w,
      "select version from listings where id = $1",
      [a.unit.id],
    );
    expect(unit!.version, "the unit did not move").toBe(2);
    expect(await la.open(a.talk), "suggested on a listing changed since").toEqual(NOTHING);
    expect(asked(), "read though it can say nothing new").toBe(before);
  });
});

describe("who has it read", () => {
  it("nobody without a unit of this owner: refused, or not there, and 0 calls", async () => {
    const w = await make("ai_duoc");
    const a = await owner(w);
    const other = await owner(w);
    await handOver(w, other.unit.id, "X");
    await a.says(LOWER);
    for (const who of ["TL", "CA", "BA"] as const)
      expect((await by(w, who).open(a.talk)).status, who).toBe(403);
    // A list agent who keeps none of this owner's units finds no such conversation.
    expect((await by(w, "X").open(a.talk)).status).toBe(404);
    // One who leads a team too may read it, and keeps none of the units: the role does not stand in the way, the unit does.
    await w.db.owner.query(
      "update company_members set roles = '{TeamLead,ListAgent}' where user_id = $1",
      [w.id.TL],
    );
    expect((await by(w, "TL").open(a.talk)).status, "suggested to a non-keeper").toBe(403);
    expect([asked(), await callsToday(w)]).toEqual([0, 0]);
    // A team lead who is a list agent too and keeps one is a keeper like any other.
    await coded(w, "TL", a.id);
    expect(
      offersIn((await by(w, "TL").open(a.talk)).body.suggestion),
      "keeper refused by role",
    ).toHaveLength(1);
  });

  it("the id of a conversation of the brokerage beside is answered to the byte as one that is nowhere, and reads nothing", async () => {
    const w = await make("nhu_khong_co");
    const a = await owner(w);
    await a.says(LOWER);
    await neighbour(w, LOWER);
    const y = doors(w, "Y", fake, { company: "B" });
    const nowhere = randomUUID();
    const kept = async () =>
      JSON.stringify(
        await Promise.all(
          [...OF_A_REPLY, "owner_reply_call_days", "messaging_tasks"].map((table) =>
            rows(w, `select to_jsonb(t) as row from ${table} t order by to_jsonb(t)::text`),
          ),
        ),
      );
    /** With reading on there and off, and with a unit of here named or not. */
    const same = async (when: string) => {
      for (const on of [true, false]) {
        await w.db.owner.query(
          "update owner_reply_switches set reading = $1 where company_id = $2",
          [on, w.B],
        );
        const [before, calls] = [await kept(), asked()];
        for (const about of [null, a.unit.id]) {
          const real = await y.openRaw(a.talk, about);
          expect(real, `told that it is there, ${when}, reading ${on}`).toEqual(
            await y.openRaw(nowhere, about),
          );
          expect(real.status, `${when}, reading ${on}`).toBe(on ? 404 : 200);
        }
        expect(asked(), `asked across companies, ${when}`).toBe(calls);
        expect(await kept(), `written across companies, ${when}`).toBe(before);
      }
    };
    await same("before anybody had it read");
    // The very same id, to who keeps the unit: the door does its work, so the silence above is about the company.
    const mine = (await by(w, "LA").open(a.talk)).body.suggestion;
    expect(
      offersIn(mine).map((o) => o.listingId),
      "nothing for the keeper either",
    ).toEqual([a.unit.id]);
    expect(asked()).toBe(1);
    await same("with a suggestion there");
  });

  it("somebody of the brokerage beside, who has all it takes there, finds, sets aside and records nothing here", async () => {
    const w = await make("san_ben");
    const a = await owner(w);
    await a.says(LOWER);
    const b = await neighbour(w, LOWER);
    const y = doors(w, "Y", fake, { company: "B" });
    expect((await y.open(a.talk)).status, "read across companies").toBe(404);
    expect(asked(), "asked across companies").toBe(0);
    const { suggestion } = (await by(w, "LA").open(a.talk)).body;
    const press = pressOf(suggestion);
    for (const [what, said] of [
      ["opened", await y.open(a.talk)],
      ["set aside", await y.dismiss(a.talk, suggestion!.id)],
      ["set aside from their own", await y.dismiss(b.talk, suggestion!.id)],
      [
        "recorded with a unit they keep",
        await y.record(a.talk, { ...press, listingId: b.unit.id }),
      ],
      ["read", await y.thread(a.id)],
    ] as const) {
      expect(said.status, `across companies: ${what}`).toBe(404);
      expect(JSON.stringify(said.body), `across companies: ${what}`).not.toContain(a.unit.id);
    }
    // On a unit that is not theirs the answer is the same whether the unit is of this brokerage or of none at all.
    const nowhere = { ...press, listingId: randomUUID() };
    for (const talk of [a.talk, b.talk]) {
      const said = await y.record(talk, press);
      expect(said, "recorded across companies").toEqual({
        status: 403,
        body: { error: "forbidden" },
      });
      expect(await y.record(talk, nowhere), "told which units there are").toEqual(said);
    }
    expect(await rows(w, "select 1 from owner_reply_records"), "recorded across companies").toEqual(
      [],
    );
    // The same person, the same doors, one conversation of their own: everything is there for them, and none of it here.
    const own = (await y.open(b.talk)).body.suggestion;
    // A suggestion of the brokerage beside, pressed in one's own conversation on one's own unit: from here, and from there.
    const recorded = await rows(w, "select 1 from owner_reply_records");
    for (const [who, said] of [
      ["LA", await by(w, "LA").record(a.talk, { ...press, suggestionId: own!.id })],
      ["Y", await y.record(b.talk, { ...pressOf(own), suggestionId: suggestion!.id })],
    ] as const)
      expect(said, `a suggestion of another brokerage served ${who}`).toEqual({
        status: 404,
        body: { error: "not-found" },
      });
    expect(await rows(w, "select 1 from owner_reply_records"), "recorded across companies").toEqual(
      recorded,
    );
    expect(
      offersIn(own).map((o) => o.listingId),
      "nothing for them at home either",
    ).toEqual([b.unit.id]);
    expect((await y.record(b.talk, pressOf(own))).body).toHaveProperty("recorded");
    expect((await y.thread(b.id)).body.recorded.map((r) => r.listingId)).toEqual([b.unit.id]);
    expect((await by(w, "LA").open(b.talk)).status, "read across companies").toBe(404);
    expect((await by(w, "LA").record(a.talk, press)).body, "touched from B").toHaveProperty(
      "recorded",
    );
  });

  it("nothing in a conversation that may not be the owner's: a stranger, a number that changed", async () => {
    const w = await make("khoa");
    const a = await owner(w);
    await a.says(LOWER);
    await w.db.owner.query("update conversations set phone_changed_at = now() where id = $1", [
      a.talk,
    ]);
    expect(await by(w, "LA").open(a.talk), "suggested in a locked conversation").toEqual(NOTHING);
    await bring(w, await message(w, "nguoi-la", LOWER));
    const [stranger] = await rows<{ id: string }>(
      w,
      "select id from conversations where zalo_user = 'nguoi-la'",
    );
    expect((await by(w, "LA").open(stranger!.id)).status).toBe(404);
    // Nor is it read for one who sees the stranger's conversation and may have a reply read.
    await w.db.owner.query(
      "update company_members set roles = '{TeamLead,ListAgent}' where user_id = $1",
      [w.id.LA],
    );
    const seen = await as(w, "LA", (c) =>
      c.query("select 1 from conversations where id = $1", [stranger!.id]),
    );
    expect(seen.rows, "the scene has nobody who sees the stranger").toHaveLength(1);
    expect((await by(w, "LA").open(stranger!.id)).status, "suggested for a stranger").toBe(404);
    expect(asked()).toBe(0);
    // The same words of the same owner, no longer in doubt.
    await rows(w, "update conversations set phone_changed_at = null where id = $1", [a.talk]);
    expect(
      (await by(w, "LA").open(a.talk)).body.suggestion,
      "nothing once it is open",
    ).not.toBeNull();
  });

  it("set aside by one, it stays for the other, and does not come back", async () => {
    const w = await make("bo_qua");
    const a = await owner(w);
    await coded(w, "X", a.id);
    await a.says(LOWER);
    const la = by(w, "LA");
    const { suggestion } = (await la.open(a.talk)).body;
    expect((await la.dismiss(a.talk, suggestion!.id)).status).toBe(200);
    expect((await la.dismiss(a.talk, suggestion!.id)).status, "pressed twice").toBe(200);
    expect(await la.open(a.talk)).toEqual(NOTHING);
    expect((await by(w, "X").open(a.talk)).body.suggestion).not.toBeNull();
    // Not a suggestion of this conversation, and not one of a conversation the person reads.
    const b = await owner(w);
    expect((await la.dismiss(b.talk, suggestion!.id)).status).toBe(404);
    await b.says(LOWER);
    const ofB = (await la.open(b.talk)).body.suggestion;
    expect((await by(w, "X").dismiss(b.talk, ofB!.id)).status).toBe(404);
  });
});

describe("the switch", () => {
  it("is off for a brokerage nobody turned on, and off means nothing is read, counted or shown", async () => {
    const w = await make("tat");
    await w.db.owner.query("delete from owner_reply_switches");
    const a = await owner(w);
    await coded(w, null, a.id);
    await a.says(LOWER);
    const la = by(w, "LA");
    expect(await la.open(a.talk), "reading on for a new company").toEqual(NOTHING);
    expect((await la.thread(a.id)).body).toMatchObject({ recorded: [], unkept: [] });
    expect([asked(), await rows(w, "select 1 from owner_reply_suggestions")]).toEqual([0, []]);
    // Only the switch stood in the way of both.
    await turn(w, true);
    expect((await la.open(a.talk)).body.suggestion, "nothing once it is on").not.toBeNull();
    await turn(w, false);
    expect(await la.open(a.talk), "still suggested with reading off").toEqual(NOTHING);
    await w.db.owner.query("delete from owner_reply_switches");
    expect((await by(w, "CA").reading()).body).toEqual({
      on: false,
      shut: null,
      spent: false,
      perDay: 200,
    });
  });

  it("only the company admin turns it; who and when is kept, and a second press of the same changes neither", async () => {
    const w = await make("ai_bat");
    const ca = by(w, "CA");
    expect((await ca.turn(false)).body).toMatchObject({ on: false });
    for (const who of ["LA", "BA", "TL"] as const)
      expect(
        [(await by(w, who).turn(true)).status, (await by(w, who).reading()).status],
        who,
      ).toEqual([403, 403]);
    const on = (await ca.turn(true)).body;
    expect(on).toMatchObject({ on: true, by: "[Tên]" });
    expect((await by(w, "CA", later(3_600_000)).turn(true)).body).toEqual(on);
  });

  it("shut, it cannot be turned on; a mark taken away stops a brokerage that is on, and it can still turn it off", async () => {
    const w = await make("dong");
    const a = await owner(w);
    await a.says(LOWER);
    for (const shut of ["no-key", "not-measured", "file-not-reviewed"] as const) {
      const closed = { limits: () => ({ ...OPEN, shut }) };
      expect(await by(w, "LA", closed).open(a.talk), shut).toEqual(NOTHING);
      expect((await by(w, "CA", closed).reading()).body).toMatchObject({ on: true, shut });
    }
    const shut = by(w, "CA", { limits: () => ({ ...OPEN, shut: "file-not-reviewed" }) });
    expect((await shut.turn(false)).body).toMatchObject({ on: false });
    const again = await shut.turn(true);
    expect(
      [again.status, again.body],
      "switch opened without the owner's word on the transfer file",
    ).toEqual([409, { error: "conflict", why: "file-not-reviewed" }]);
    // The marks are back, the brokerage is off: nothing is read until its admin turns it on again.
    expect(await by(w, "LA").open(a.talk)).toEqual(NOTHING);
    expect(asked()).toBe(0);
    await by(w, "CA").turn(true);
    expect((await by(w, "LA").open(a.talk)).body.suggestion, "nothing once open").not.toBeNull();
  });

  it("with no key the messages, a call by hand and a message sent are what they were", async () => {
    const w = await make("khong_khoa");
    const a = await owner(w);
    await a.says(LOWER);
    const bare = by(w, "LA", { limits: () => ({ ...OPEN, shut: "no-key" as const }) });
    const { status, body } = await bare.thread(a.id);
    expect(status).toBe(200);
    expect(JSON.stringify(body.entries), "the message is not there").toContain(LOWER);
    expect(body.entries).toEqual((await by(w, "LA").thread(a.id)).body.entries);
    expect(await bare.open(a.talk)).toEqual(NOTHING);

    const { taskId } = await send(w, "LA", a.talk, "Dạ em ghi nhận ạ");
    expect(
      await rows(w, "select kind, state from messaging_tasks where id = $1", [taskId]),
      "the message is not on its way",
    ).toEqual([{ kind: "send-text", state: "waiting" }]);
    const byHand = await as(w, "LA", (c) =>
      saveChange(
        c,
        { ctx: { userId: w.id.LA }, scope: "own" },
        {
          ...{ id: a.unit.id, version: 1 },
          change: { field: "call", outcome: "PriceLowered", listPrice: 4_000_000_000 },
        },
      ),
    );
    expect(byHand.kind).toBe("saved");
    expect((await book(w, a.unit.id)).calls).toEqual([
      { outcome: "PriceLowered", source: "Call", note: null },
    ]);
    expect([asked(), await callsToday(w)], "asked with no key").toEqual([0, 0]);
  });

  it("the admin is told when the readings of the day are used up", async () => {
    const w = await make("het_ngay");
    const a = await owner(w);
    await a.says(LOWER);
    const limits = () => ({ shut: null, perDay: 1 });
    await by(w, "LA", { limits }).open(a.talk);
    expect((await by(w, "CA", { limits }).reading()).body).toMatchObject({
      on: true,
      spent: true,
      perDay: 1,
    });
  });
});

describe("what is not read", () => {
  it("a reply of 71 hours is suggested from, one of 73 hours is not and is not even asked about", async () => {
    const w = await make("ba_ngay");
    for (const [hours, offered] of [
      [71, 1],
      [73, 0],
    ] as const) {
      fake.requests.length = 0;
      const a = await owner(w);
      await a.says(LOWER);
      const { suggestion } = (await by(w, "LA", later(hours * 3_600_000)).open(a.talk)).body;
      expect([offersIn(suggestion).length, asked()], `stale message suggested: ${hours} h`).toEqual(
        [offered, offered],
      );
    }
  });

  it.each(["photo", "voice", "file", "sticker"] as const)(
    "a %s, alone or before the words: nothing is suggested, nobody asked",
    async (kind) => {
      const w = await make(`khong_chu_${kind}`);
      const alone = await owner(w);
      await alone.says("", { body: { kind } });
      expect(await by(w, "LA").open(alone.talk), kind).toEqual(NOTHING);
      expect(asked(), kind).toBe(0);
      const mixed = await owner(w);
      await mixed.says("", { body: { kind } });
      await mixed.says("để 4 tỷ nhé");
      // What it says may be the opposite of the words after it.
      expect(await by(w, "LA").open(mixed.talk), `${kind}, then words`).toEqual(NOTHING);
      expect(asked(), `${kind}, then words`).toBe(0);
    },
  );

  it.each(["photo", "voice", "file"] as const)(
    "a %s after the words: nothing is suggested, nobody asked, and what was suggested before it is gone",
    async (kind) => {
      const w = await make(`chu_roi_${kind}`);
      const together = await owner(w);
      await together.says("để 4 tỷ nhé");
      await together.says("", { body: { kind } });
      expect(await by(w, "LA").open(together.talk), `words, then ${kind}`).toEqual(NOTHING);
      expect(asked(), `words, then ${kind}`).toBe(0);
      const read = await owner(w);
      await read.says(LOWER);
      expect(offersIn((await by(w, "LA").open(read.talk)).body.suggestion)).toHaveLength(1);
      await read.says("", { body: { kind } });
      expect(await by(w, "LA").open(read.talk), `${kind} after a suggestion`).toEqual(NOTHING);
      expect(asked(), `${kind} after a suggestion`).toBe(1);
    },
  );
});

describe("which unit stands first", () => {
  it("the one the brokerage asked about, though the owner names none and its code comes after", async () => {
    const w = await make("can_vua_hoi");
    const a = await owner(w, { code: "S1.01-0905" });
    const second = await coded(w, "LA", a.id, { code: "S1.01-1203", price: 4_500_000_000 });
    // An owner who never wrote and is no friend cannot be written to.
    await a.says("Chào em");
    const sent = await send(w, "LA", a.talk, "Căn S1.01-1203 mình để giá bao nhiêu ạ?");
    expect(sent.entryId, `not sent: ${JSON.stringify(sent)}`).toBeTruthy();
    await w.db.owner.query(
      "update conversation_entries set delivery = 'delivered' where kind = 'out'",
    );
    await a.says(LOWER);
    const { suggestion } = (await by(w, "LA").open(a.talk)).body;
    expect(suggestion!.offers.kind, "listing guessed").toBe("pick");
    expect(
      offersIn(suggestion).map((o) => [o.unitCode, o.from, o.to]),
      "the unit asked about does not stand first",
    ).toEqual([
      [second.code, 4_500_000_000, 4_000_000_000],
      [a.unit.code, 4_200_000_000, 4_000_000_000],
    ]);
  });
});

describe("what leaves", () => {
  it("only the masked words of the reply and the question before it: no note, no floor, no other message", async () => {
    const w = await make("ra_ngoai");
    const a = await owner(w);
    await a.says("TINCŨ chào em");
    await send(w, "LA", a.talk, "Anh giữ giá 4 tỷ 2 không ạ?");
    // The message has left: the service says so.
    await w.db.owner.query(
      "update conversation_entries set delivery = 'delivered' where kind = 'out'",
    );
    await w.db.owner.query(
      `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
       select $1, $2, 'note', $3, name, 'GHICHÚ giá đáy 3 tỷ 9', gen_random_uuid() from company_members where user_id = $3`,
      [w.A, a.talk, w.id.LA],
    );
    const { rows: call } = await w.db.owner.query(
      `insert into owner_calls (company_id, listing_id, outcome, note, caller_user_id, caller_roles, called_at)
       values ($1, $2, 'Talked', 'GHICHÚ chủ cần tiền', $3, '{ListAgent}', now() - interval '1 day') returning id`,
      [w.A, a.unit.id, w.id.LA],
    );
    // The floor price of the unit, and where it stands, as the book has them.
    await w.db.owner.query(
      `insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by)
       values ($1, $2, $3, 3987654321, current_date, $4)`,
      [w.A, a.unit.id, (call[0] as { id: string }).id, w.id.LA],
    );
    const upi = "TEST-UPI-RA-NGOAI";
    const of = "0".repeat(26);
    await w.db.owner.query(
      "insert into catalog_nodes (slug, node_type, name) values ('du-an-ra-ngoai', 'project', 'Dự án thử')",
    );
    await w.db.owner.query(
      `insert into catalog_buildings (building_key, subdivision_key, building_name, upi)
       values ($1, 'du-an-ra-ngoai', 'T1', 'TEST-BLD-RA-NGOAI')`,
      [`bld_${of}`],
    );
    await w.db.owner.query(
      `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number, property_type,
                                  property_sub_type, street_name, street_number)
       values ($1, $2, 'du-an-ra-ngoai', $3, 'T1', 'T9871', 'Residential', 'Condominium', 'ĐƯỜNGTHỬ', 'SỐ9871')`,
      [`unt_${of}`, upi, `bld_${of}`],
    );
    const inStreet = await coded(w, "LA", a.id);
    await w.db.owner.query(
      "update listing_pending_units set moved_at = now(), open = false where listing_id = $1",
      [inStreet.id],
    );
    await w.db.owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [inStreet.id, w.A, upi],
    );
    await a.says(`${LOWER}, gọi 0900 000 012`);
    await by(w, "LA").open(a.talk);
    expect(asked()).toBe(1);
    const { raw } = fake.requests[0]!;
    expect(raw, "call note leaked").not.toMatch(/GHICHÚ|TINCŨ|đáy|S1\.01|0900/);
    for (const inside of [a.id, a.talk, a.unit.id, inStreet.id, inStreet.code, w.A, w.id.LA, upi])
      expect(raw, "an inside code left the company").not.toContain(inside);
    // Written whole, with separators, or in short.
    expect(raw, "floor price left the company").not.toMatch(/3\D?987/);
    expect(raw, "address left the company").not.toMatch(/ĐƯỜNGTHỬ|SỐ9871/);
    expect(
      await rows(
        w,
        `select f.net_amount::text as floor, cu.street_name as street
           from owner_floor_prices f, listing_units lu join catalog_units cu on cu.upi = lu.upi
          where f.listing_id = $1 and lu.listing_id = $2`,
        [a.unit.id, inStreet.id],
      ),
      "the book never had them",
    ).toEqual([{ floor: "3987654321", street: "ĐƯỜNGTHỬ" }]);
    expect(raw).toContain("bớt còn 4 tỷ");
  });

  // The approved words are «tên người của sàn», with no exception for who left.
  // Row ZL-3 (migration 074) leaves one state where a conversation is read and its owner's name is not: the contact is taken out
  // of the book between the two readings of one opening. The door reads them in one transaction, each statement as things are.
  it("nothing leaves when the owner's own contact cannot be read, and no reading is spent", async () => {
    const w = await make("khong_ten");
    const a = await owner(w);
    await a.says(LOWER);
    let taken = 0;
    const during: ReplyDeps["withCompany"] = (pool, ctx, fn) =>
      withCompany(pool, ctx, (client) =>
        fn({
          release: () => client.release(),
          query: async (text, params) => {
            if (/from contacts where id = any/.test(text) && taken++ === 0)
              await removeContact(w, a.id);
            return client.query(text, params);
          },
        }),
      );
    const said = await by(w, "LA", { withCompany: during }).open(a.talk);
    expect(taken, "the contact was not removed between the two readings").toBe(1);
    // What left comes first: an answer that merely differs is the smaller half of it.
    expect([asked(), await callsToday(w)], "sent without knowing whom to hide").toEqual([0, 0]);
    expect(said, "answered without knowing whom to hide").toEqual(NOTHING);
    expect(await rows(w, "select 1 from owner_reply_suggestions")).toEqual([]);
  });

  it("a contact removed before the opening: the conversation is nobody's to read, and nothing leaves", async () => {
    const w = await make("da_go");
    const a = await owner(w);
    await a.says(LOWER);
    const seen = async () =>
      (await as(w, "LA", (c) => c.query("select 1 from conversations where id = $1", [a.talk])))
        .rows.length;
    expect(await seen(), "never LA's to read").toBe(1);
    await removeContact(w, a.id);
    expect([await seen(), (await by(w, "LA").open(a.talk)).status]).toEqual([0, 404]);
    expect([asked(), await callsToday(w)]).toEqual([0, 0]);
  });

  it("a name of who left the brokerage is hidden, though typed small and though they worked on another owner's unit", async () => {
    const w = await make("nguoi_da_nghi");
    const a = await owner(w);
    const other = await owner(w);
    await w.db.owner.query(
      `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles, occurred_at)
       values ($1, $2, 'OwnerConfirmed', $3, '{ListAgent}', now() - interval '9 days')`,
      [w.A, other.unit.id, w.id.X],
    );
    await w.db.owner.query(
      "update company_members set name = 'Nguyễn Thử Mẫu', locked_at = now(), locked_by = $2 where user_id = $1",
      [w.id.X, w.id.CA],
    );
    await a.says(`hồi đó thử mẫu có hỏi rồi, ${LOWER}`);
    await by(w, "LA").open(a.talk);
    expect(asked()).toBe(1);
    expect(fake.requests[0]!.raw, "a name left the company").not.toMatch(/thử mẫu/i);
    expect(fake.requests[0]!.raw).toContain("bớt còn 4 tỷ");
  });

  it("a name of who left is hidden though the unit they kept was removed, where anything was done on it", async () => {
    const w = await make("can_da_xoa");
    const a = await owner(w);
    const gone = await coded(w, "X", (await owner(w)).id);
    await w.db.owner.query(
      `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles, occurred_at)
       values ($1, $2, 'OwnerConfirmed', $3, '{ListAgent}', now() - interval '9 days')`,
      [w.A, gone.id, w.id.X],
    );
    const removed = await as(w, "TL", (c) =>
      c.query(
        "select code from app.remove_listing($1, (select version from listings where id = $1))",
        [gone.id],
      ),
    );
    expect(removed.rows, "the unit was not removed").toEqual([{ code: "ok" }]);
    await w.db.owner.query(
      "update company_members set name = 'Nguyễn Thử Mẫu', locked_at = now(), locked_by = $2 where user_id = $1",
      [w.id.X, w.id.CA],
    );
    await a.says(`hồi đó thử mẫu có hỏi rồi, ${LOWER}`);
    await by(w, "LA").open(a.talk);
    expect(asked()).toBe(1);
    expect(fake.requests[0]!.raw, "a name left the company").not.toMatch(/thử mẫu/i);
  });

  // A unit that was removed says to nobody who kept it, and removing one leaves no other mark.
  it("a name of who left is hidden though the unit they kept was removed and nothing was ever done on it", async () => {
    const w = await make("can_da_xoa_trong");
    const a = await owner(w);
    const gone = await coded(w, "X", (await owner(w)).id);
    const removed = await as(w, "TL", (c) =>
      c.query(
        "select code from app.remove_listing($1, (select version from listings where id = $1))",
        [gone.id],
      ),
    );
    expect(removed.rows, "the unit was not removed").toEqual([{ code: "ok" }]);
    await w.db.owner.query(
      "update company_members set name = 'Nguyễn Thử Mẫu', locked_at = now(), locked_by = $2 where user_id = $1",
      [w.id.X, w.id.CA],
    );
    await a.says(`hồi đó thử mẫu có hỏi rồi, ${LOWER}`);
    await by(w, "LA").open(a.talk);
    expect(asked()).toBe(1);
    expect(fake.requests[0]!.raw, "a name left the company").not.toMatch(/thử mẫu/i);
  });

  it("a name of who left and never touched a unit, typed small, is hidden too", async () => {
    const w = await make("da_nghi_chua_dung_can");
    const a = await owner(w);
    await w.db.owner.query(
      "update company_members set name = 'Nguyễn Thử Mẫu', locked_at = now(), locked_by = $2 where user_id = $1",
      [w.id.BA, w.id.CA],
    );
    await a.says(`hồi đó thử mẫu có hỏi rồi, ${LOWER}`);
    const logs = (["log", "info", "warn", "error", "debug"] as const).map((way) =>
      vi.spyOn(console, way).mockImplementation(() => undefined),
    );
    const la = by(w, "LA");
    const seen = [await la.open(a.talk), await la.open(a.talk)];
    const logged = logs.flatMap((log) => log.mock.calls);
    logs.forEach((log) => log.mockRestore());
    expect(asked()).toBe(1);
    expect(fake.requests[0]!.raw, "a name left the company").not.toMatch(/thử mẫu/i);
    // The names are for hiding alone.
    expect(JSON.stringify(seen), "a name to hide reached the browser").not.toMatch(/thử mẫu/i);
    expect(seen[1]!.body, "nothing was suggested").toHaveProperty("suggestion");
    expect(JSON.stringify(logged), "a name to hide in log").not.toMatch(/thử mẫu/i);
  });

  it("after LA recorded, X who opens first has only the new words read", async () => {
    const w = await make("loat_moi");
    const a = await owner(w);
    await coded(w, "X", a.id);
    await a.says("CÂUCŨ anh bớt còn 4 tỷ");
    const la = by(w, "LA");
    const { suggestion } = (await la.open(a.talk)).body;
    expect((await la.record(a.talk, pressOf(suggestion))).body).toHaveProperty("recorded");
    await a.says("CÂUMỚI thôi 4 tỷ nhé");
    await by(w, "X").open(a.talk);
    expect(asked()).toBe(2);
    expect(fake.requests[1]!.raw).toContain("CÂUMỚI");
    expect(fake.requests[1]!.raw).not.toContain("CÂUCŨ");
  });
});

describe("the units nobody keeps", () => {
  it("shows them to who may read the owner of any unit, with the way they have, while reading is on and the reply is fresh", async () => {
    const w = await make("chua_ai_giu");
    const a = await owner(w);
    const free = await coded(w, null, a.id);
    await coded(w, null, a.id, { status: "Closed" });
    await a.says(LOWER);
    // Who only keeps another unit of the owner has just that one beside the conversation, so they are told of none.
    expect((await by(w, "LA").thread(a.id)).body.unkept).toEqual([]);
    // A list agent who leads a team too reads the owner of every unit.
    await w.db.owner.query(
      "update company_members set roles = '{TeamLead,ListAgent}' where user_id = $1",
      [w.id.LA],
    );
    const both = by(w, "LA");
    expect((await both.thread(a.id)).body.unkept).toEqual([
      { listingId: free.id, unitCode: free.code, way: "claim" },
    ]);
    const old = later(4 * 24 * 3_600_000);
    expect((await by(w, "LA", old).thread(a.id)).body.unkept).toEqual([]);
    const shut = { limits: () => ({ ...OPEN, shut: "not-measured" as const }) };
    expect((await by(w, "LA", shut).thread(a.id)).body.unkept).toEqual([]);
    await turn(w, false);
    expect((await both.thread(a.id)).body.unkept).toEqual([]);
  });
});
