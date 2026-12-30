// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E15) on top of row ZL-6: a conversation with somebody who sells and buys has two
// sides, and only the owner's side is ever read by the machine. What is asked is what a stand-in for Claude was sent, never how
// many lines a query gave: the line before a reply leaves with it, whoever wrote it to whom.
//   «dau chu kiem dau khach» — keeps a unit of theirs and looks after them as a buyer.
//   «truong nhom kiem dau chu» — reads every side of every conversation, and keeps a unit.
//   «dong chua ro» — nothing of it leaves before the team lead has placed it, nor after it is placed with the buyer.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { withCompany } from "@/modules/identity/with-company";
import type { EntrySide } from "@/modules/messaging/entry-side";

import { startFakeClaude, type FakeClaude } from "../support/fake-claude-server";
import { dropWorld, type Person } from "./bang-quyen-world";
import { answers, coded, doors, offersIn, pressOf, turn } from "./goi-y-tra-loi-world";
import { as, bring, contact, message, one, recognise, rows } from "./hop-thu-world";
import { buyerWorld, person, PERSON, type BuyerWorld } from "./khach-world";

const { H, T } = PERSON;
/** What they say as a buyer, what they are told as one, and what they say as the owner. */
const BUYS = "Căn bên kia anh trả 3,9 tỷ thôi nhé";
const TOLD = "Dạ bên bán căn ấy chào 4,1 tỷ, anh thấy được không ạ?";
const SELLS = "Căn của anh thôi bớt còn 4 tỷ nhé";
const NOTHING = { status: 200, body: { suggestion: null } };

let fake: FakeClaude;
beforeAll(async () => {
  fake = await startFakeClaude();
});
afterAll(() => fake.stop());
beforeEach(() => {
  fake.requests.length = 0;
  answers(fake, "PriceLowered", "4 tỷ");
});
const worlds: BuyerWorld[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`goi_y_${suffix}`);
  worlds.push(w);
  await turn(w, true);
  return w;
}

/** The very words each request carried. The instructions beside them name prices of their own, so they are left out. */
const sent = () =>
  fake.requests.map(
    ({ body }) =>
      JSON.parse(String(body.messages?.[0]?.content)) as { asked: string | null; said: string[] },
  );
const SELLS_ALONE = [{ asked: null, said: [SELLS] }];

/** Somebody H looks after as a buyer and has found on Zalo; nobody knows yet that they own anything. */
async function buyer(w: BuyerWorld) {
  const id = await person(w, ["Buyer"], H);
  const { phones } = await one<{ phones: string }>(w, "select phones from contacts where id = $1", [
    id,
  ]);
  const user = `zalo-${id}`;
  const talk = await recognise(w, H, id, phones, user);
  return {
    id,
    talk,
    says: async (text: string) => bring(w, await message(w, user, text)),
    /** What H wrote to them; a line of the buyer's side while they only buy. */
    told: (text: string) =>
      rows(
        w,
        `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, delivery,
                                           message_ref, request_id)
         select company_id, id, 'out', $2, $3, '[Tên]', 'delivered', gen_random_uuid()::text, gen_random_uuid()
           from conversations where id = $1`,
        [talk, text, w.id[H]],
      ),
    /** The side of every line, the oldest first: that the scene is the one the case speaks of. */
    sides: async () =>
      (
        await rows<{ side: EntrySide }>(
          w,
          "select transaction_side as side from conversation_entries where conversation_id = $1 and kind in ('in', 'out') order by seq",
          [talk],
        )
      ).map((line) => line.side),
  };
}
/** The team lead says which side the last line with these words is of. */
async function place(w: BuyerWorld, talk: string, text: string, side: "list" | "buyer") {
  const { id } = await one<{ id: string }>(
    w,
    "select id from conversation_entries where conversation_id = $1 and text = $2 order by seq desc limit 1",
    [talk, text],
  );
  const { rows: said } = await as(w, T, (c) =>
    c.query("select app.messaging_set_entry_side($1, $2) as said", [id, side]),
  );
  expect((said[0] as { said: string }).said, "the line was not placed").toBe("set");
}
/** The team lead keeps units too, as in a small brokerage. */
const leadKeepsUnits = (w: BuyerWorld) =>
  rows(
    w,
    "update company_members set roles = '{TeamLead,ListAgent}' where company_id = $1 and user_id = $2 returning user_id",
    [w.A, w.id[T]],
  );
const open = (w: BuyerWorld, who: Person, talk: string) => doors(w, who, fake).open(talk);
/** What was read for it is no longer all the owner's: it is neither shown nor recorded, and each of the two is asked. */
async function isOver(w: BuyerWorld, talk: string, suggestion: Parameters<typeof pressOf>[0]) {
  expect.soft(await open(w, T, talk), "still offered from the words of a buyer").toEqual(NOTHING);
  const pressed = await doors(w, T, fake).record(talk, pressOf(suggestion));
  expect.soft(pressed.body, "recorded from the words of a buyer").toEqual({ notRecorded: "moved" });
  expect.soft(await rows(w, "select 1 from owner_reply_records"), "a record stands").toEqual([]);
}

describe("dau chu kiem dau khach", () => {
  it("what they said as a buyer is no reply of an owner: nothing is sent, nothing is offered", async () => {
    const w = await make("hai_vai");
    const a = await buyer(w);
    await a.says(BUYS);
    await coded(w, H, a.id);
    expect(await a.sides()).toEqual(["buyer"]);
    const answer = await open(w, H, a.talk);
    expect(sent(), "the words of a buyer were sent").toEqual([]);
    expect(answer).toEqual(NOTHING);
  });

  it("what they said as a buyer just before is no part of the owner's reply", async () => {
    const w = await make("lien_nhau");
    const a = await buyer(w);
    await a.says(BUYS);
    await coded(w, H, a.id);
    await a.says(SELLS);
    await place(w, a.talk, SELLS, "list");
    expect(await a.sides()).toEqual(["buyer", "list"]);
    await open(w, H, a.talk);
    expect(sent(), "the words of a buyer were sent within a reply").toEqual(SELLS_ALONE);
  });

  // Words of the brokerage's own people, not of the buyer: they would leave as the question the owner answers.
  it("what H wrote to them as a buyer is not sent as the question before the owner's reply", async () => {
    const w = await make("cau_truoc");
    const a = await buyer(w);
    await a.told(TOLD);
    const { id } = await coded(w, H, a.id);
    await a.says(SELLS);
    await place(w, a.talk, SELLS, "list");
    expect(await a.sides()).toEqual(["buyer", "list"]);
    const { body } = await open(w, H, a.talk);
    expect(sent(), "what an agent wrote to a buyer was sent").toEqual(SELLS_ALONE);
    expect(offersIn(body.suggestion).map((o) => [o.listingId, o.to])).toEqual([
      [id, 4_000_000_000],
    ]);
  });

  it("a unit nobody keeps is told of for a reply of the owner, and not for a word of the buyer", async () => {
    const w = await make("chua_ai_giu");
    const a = await buyer(w);
    await a.says(BUYS);
    await coded(w, H, a.id);
    await coded(w, null, a.id);
    // Told only to whoever reads every unit of the owner here, or was given the conversation: H keeps one, and is not told.
    const unkept = async () => (await doors(w, T, fake).thread(a.id)).body.unkept;
    expect(await unkept(), "told of for the words of a buyer").toEqual([]);
    await a.says(SELLS);
    await place(w, a.talk, SELLS, "list");
    expect(await unkept()).toHaveLength(1);
  });
});

describe("truong nhom kiem dau chu", () => {
  it("reads both sides on the screen, and sends the owner's alone", async () => {
    const w = await make("truong_nhom");
    await leadKeepsUnits(w);
    const a = await buyer(w);
    await a.says(BUYS);
    const { id } = await coded(w, T, a.id);
    const answer = await open(w, T, a.talk);
    expect(sent(), "the words of a buyer were sent").toEqual([]);
    expect(answer).toEqual(NOTHING);
    // Right under it, so that both would be one reply if the side were not asked.
    await a.says(SELLS);
    await place(w, a.talk, SELLS, "list");
    expect(await a.sides()).toEqual(["buyer", "list"]);
    const { body } = await open(w, T, a.talk);
    expect(sent(), "the words of a buyer were sent within a reply").toEqual(SELLS_ALONE);
    expect(offersIn(body.suggestion).map((o) => o.listingId)).toEqual([id]);
  });
});

describe("dong chua ro", () => {
  it("is not sent until it is placed with the owner, also when who opens it may read it", async () => {
    const w = await make("chua_ro");
    await leadKeepsUnits(w);
    const a = await buyer(w);
    await coded(w, T, a.id);
    await a.says(SELLS);
    expect(await a.sides()).toEqual(["unclear"]);
    const answer = await open(w, T, a.talk);
    expect(sent(), "a line nobody has placed was sent").toEqual([]);
    expect(answer).toEqual(NOTHING);
    await place(w, a.talk, SELLS, "list");
    expect(offersIn((await open(w, T, a.talk)).body.suggestion)).toHaveLength(1);
    expect(sent()).toEqual(SELLS_ALONE);
  });

  it("is never sent when it is placed with the buyer", async () => {
    const w = await make("ve_mua");
    await leadKeepsUnits(w);
    const a = await buyer(w);
    await coded(w, T, a.id);
    await a.says(BUYS);
    await place(w, a.talk, BUYS, "buyer");
    const answer = await open(w, T, a.talk);
    expect(sent(), "the words of a buyer were sent").toEqual([]);
    expect(answer).toEqual(NOTHING);
  });

  it("is placed with the buyer after it was read: the suggestion is gone, and a press on the old button records nothing", async () => {
    const w = await make("gan_lai");
    await leadKeepsUnits(w);
    const a = await buyer(w);
    await coded(w, T, a.id);
    await a.says(SELLS);
    await place(w, a.talk, SELLS, "list");
    const { suggestion } = (await open(w, T, a.talk)).body;
    expect(offersIn(suggestion)).toHaveLength(1);
    await place(w, a.talk, SELLS, "buyer");
    await isOver(w, a.talk, suggestion);
    expect(sent(), "read again").toEqual(SELLS_ALONE);
  });

  // The last line of a reply stays where it is: only a line before it turns out to be of the buyer.
  for (const [name, which] of [
    ["first", 0],
    ["middle", 1],
  ] as const)
    it(`of a reply of three lines the ${name} is placed with the buyer after it was read: the suggestion is gone as well`, async () => {
      const w = await make(`gan_lai_${name === "first" ? "dau" : "giua"}`);
      await leadKeepsUnits(w);
      const a = await buyer(w);
      await coded(w, T, a.id);
      const said = ["Căn của anh nhé em", SELLS, "Em báo khách giúp anh nhé"];
      for (const text of said) {
        await a.says(text);
        await place(w, a.talk, text, "list");
      }
      const { suggestion } = (await open(w, T, a.talk)).body;
      expect(offersIn(suggestion)).toHaveLength(1);
      expect(sent()).toEqual([{ asked: null, said }]);
      await place(w, a.talk, said[which]!, "buyer");
      await isOver(w, a.talk, suggestion);
      expect(sent(), "read again").toHaveLength(1);
    });

  it("is the question before the reply, placed with the buyer after it was read: the suggestion is gone as well", async () => {
    const w = await make("gan_lai_cau_hoi");
    await leadKeepsUnits(w);
    const a = await buyer(w);
    await coded(w, T, a.id);
    const asked = "Căn này 4 tỷ anh nhé?";
    await a.told(asked);
    await a.says(SELLS);
    for (const text of [asked, SELLS]) await place(w, a.talk, text, "list");
    const { suggestion } = (await open(w, T, a.talk)).body;
    expect(offersIn(suggestion)).toHaveLength(1);
    expect(sent()).toEqual([{ asked, said: [SELLS] }]);
    await place(w, a.talk, asked, "buyer");
    await isOver(w, a.talk, suggestion);
    expect(sent(), "read again").toHaveLength(1);
  });

  it("lies within a reply: nothing of the reply is sent until it is placed with the owner", async () => {
    const w = await make("xen_giua");
    await leadKeepsUnits(w);
    const a = await buyer(w);
    await coded(w, T, a.id);
    const said = [SELLS, "Bên kia thì thôi em nhé", "Em báo khách giúp anh nhé"];
    for (const text of said) await a.says(text);
    await place(w, a.talk, said[0]!, "list");
    await place(w, a.talk, said[2]!, "list");
    expect(await a.sides()).toEqual(["list", "unclear", "list"]);
    expect(await open(w, T, a.talk)).toEqual(NOTHING);
    expect(sent(), "half a reply was sent").toEqual([]);
    await place(w, a.talk, said[1]!, "list");
    expect(offersIn((await open(w, T, a.talk)).body.suggestion)).toHaveLength(1);
    expect(sent()).toEqual([{ asked: null, said }]);
  });

  it("came before a line that was recorded, and is placed with the owner later: it is offered no more", async () => {
    const w = await make("gan_muon");
    await leadKeepsUnits(w);
    const a = await buyer(w);
    await coded(w, T, a.id);
    const early = "Căn của anh giữ giá 4,2 tỷ nhé";
    await a.says(early);
    const noted = "Dạ em ghi nhận ạ";
    await a.told(noted);
    await a.says(SELLS);
    await place(w, a.talk, SELLS, "list");
    // What the company wrote right before is not placed yet: nobody knows what the reply answers.
    expect(await open(w, T, a.talk)).toEqual(NOTHING);
    expect(sent()).toEqual([]);
    await place(w, a.talk, noted, "list");
    const { suggestion } = (await open(w, T, a.talk)).body;
    expect((await doors(w, T, fake).record(a.talk, pressOf(suggestion))).body).toHaveProperty(
      "recorded",
    );
    await place(w, a.talk, early, "list");
    expect(await open(w, T, a.talk)).toEqual(NOTHING);
    expect(sent()).toEqual([{ asked: noted, said: [SELLS] }]);
  });

  it("is of a side nobody knows, or of none: what is not the owner's is not sent, whatever it is called", async () => {
    const w = await make("phia_la");
    await leadKeepsUnits(w);
    const a = await buyer(w);
    await coded(w, T, a.id);
    await coded(w, null, a.id);
    await a.says(SELLS);
    // Later code may write a side this code has never heard of: the rules that would refuse it today are set aside.
    await rows(w, "alter table conversation_entries drop constraint conversation_entries_side");
    await rows(w, "alter table conversation_entries alter transaction_side drop not null");
    await rows(w, "alter table conversation_entries disable trigger user");
    const { thread } = doors(w, T, fake);
    for (const side of [null, "", "none", "unclear", "buyer", "LIST", "lease", "list"]) {
      await rows(
        w,
        "update conversation_entries set transaction_side = $2 where conversation_id = $1",
        [a.talk, side],
      );
      const { unkept } = (await thread(a.id)).body;
      const { body } = await open(w, T, a.talk);
      const owners = side === "list";
      expect(sent(), `sent as «${side}»`).toEqual(owners ? SELLS_ALONE : []);
      expect(offersIn(body.suggestion), `offered as «${side}»`).toHaveLength(owners ? 1 : 0);
      expect(unkept, `a unit nobody keeps, as «${side}»`).toHaveLength(owners ? 1 : 0);
    }
  });
});

/** Until exactly one session waits for a lock: the two really met, or the case proves nothing. */
const oneWaits = (w: BuyerWorld) =>
  vi.waitFor(
    async () =>
      expect(
        await rows(
          w,
          "select 1 from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'",
        ),
        "the two did not wait for each other",
      ).toHaveLength(1),
    { timeout: 5000, interval: 50 },
  );
/** One reply of the owner that T was offered, with what the unit holds and the press that would record it. */
async function offered(suffix: string) {
  const w = await make(suffix);
  await leadKeepsUnits(w);
  const a = await buyer(w);
  const unit = await coded(w, T, a.id);
  await a.says(SELLS);
  await place(w, a.talk, SELLS, "list");
  const { suggestion } = (await open(w, T, a.talk)).body;
  const { id: line } = await one<{ id: string }>(
    w,
    "select id from conversation_entries where conversation_id = $1 and text = $2",
    [a.talk, SELLS],
  );
  const price = async () =>
    (
      await one<{ price: string }>(
        w,
        "select list_price::text as price from listings where id = $1",
        [unit.id],
      )
    ).price;
  const toBuyer = "select app.messaging_set_entry_side($1, 'buyer') as said";
  return { w, a, line, toBuyer, price, was: await price(), press: pressOf(suggestion) };
}
/** A door that stays shut until it is opened. */
function gate() {
  let open = () => {};
  const passed = new Promise<void>((resolve) => (open = resolve));
  return { open, passed };
}

describe("gan lai dung luc bam ghi", () => {
  it("placed with the buyer first: the press waits for it, and records nothing", async () => {
    const { w, a, line, toBuyer, price, was, press } = await offered("dua_gan_truoc");
    const [placed, go] = [gate(), gate()];
    const placing = as(w, T, async (c) => {
      expect((await c.query(toBuyer, [line])).rows).toEqual([{ said: "set" }]);
      placed.open();
      await go.passed;
    });
    await placed.passed;
    const pressing = doors(w, T, fake).record(a.talk, press);
    // What the press did is asked in the end; that it waited is asked here, and either way the other one is let go.
    const waited = await oneWaits(w).then(
      () => true,
      () => false,
    );
    go.open();
    await placing;
    expect
      .soft((await pressing).body, "recorded from the words of a buyer")
      .toEqual({ notRecorded: "moved" });
    expect.soft(await rows(w, "select 1 from owner_reply_records"), "a record stands").toEqual([]);
    expect.soft(await price(), "the unit was changed").toBe(was);
    expect.soft(waited, "the press did not wait").toBe(true);
  });

  it("recorded first: placing the line waits for it, and the call stays", async () => {
    const { w, a, line, toBuyer, price, was, press } = await offered("dua_ghi_truoc");
    const [written, go] = [gate(), gate()];
    // Everything of the press is done, and nothing of it is kept yet.
    const within: typeof withCompany = (pool, ctx, fn) =>
      withCompany(pool, ctx, async (c) => {
        const done = await fn(c);
        written.open();
        await go.passed;
        return done;
      });
    const pressing = doors(w, T, fake, { withCompany: within }).record(a.talk, press);
    await written.passed;
    const placing = as(w, T, async (c) => (await c.query(toBuyer, [line])).rows);
    const waited = await oneWaits(w).then(
      () => true,
      () => false,
    );
    go.open();
    expect((await pressing).body).toHaveProperty("recorded");
    expect(await placing).toEqual([{ said: "set" }]);
    expect(waited, "the line was placed while the press was being written").toBe(true);
    expect(await price(), "the unit did not keep what was recorded").not.toBe(was);
    expect(await rows(w, "select 1 from owner_reply_records")).toHaveLength(1);
    // The call stays, and nothing new is offered from those words.
    expect(await open(w, T, a.talk)).toEqual(NOTHING);
  });

  it("placed with the buyer while the machine reads: what was sent was sent, and nothing is offered of it", async () => {
    const w = await make("dua_dang_doc");
    await leadKeepsUnits(w);
    const a = await buyer(w);
    await coded(w, T, a.id);
    await a.says(SELLS);
    await place(w, a.talk, SELLS, "list");
    fake.answer({
      as: "wait",
      ms: 1500,
      then: { as: "json", value: { outcome: "PriceLowered", priceWords: "4 tỷ" } },
    });
    const opening = open(w, T, a.talk);
    await vi.waitFor(() => expect(sent()).toEqual(SELLS_ALONE), { timeout: 5000 });
    await place(w, a.talk, SELLS, "buyer");
    expect(await opening, "offered from the words of a buyer").toEqual(NOTHING);
    expect(await open(w, T, a.talk), "offered at the next opening").toEqual(NOTHING);
  });
});

const deadlocks = async (w: BuyerWorld) =>
  (
    await one<{ n: number }>(
      w,
      "select deadlocks::int as n from pg_stat_database where datname = current_database()",
    )
  ).n;
/** How it ended, in one word: that the other side was not thrown out is as much of the case as the press is. */
const ended = (run: Promise<unknown>) =>
  run.then(
    () => "done",
    (err: { code?: string; message?: string }) => err.code ?? err.message,
  );

describe("khong ai ket nhau quanh mot cuoc", () => {
  it("a message comes while the press is written: it waits, both stay", async () => {
    const { w, a, press } = await offered("ket_tin_toi");
    const [written, go] = [gate(), gate()];
    const within: typeof withCompany = (pool, ctx, fn) =>
      withCompany(pool, ctx, async (c) => {
        const done = await fn(c);
        written.open();
        await go.passed;
        return done;
      });
    const pressing = doors(w, T, fake, { withCompany: within }).record(a.talk, press);
    await written.passed;
    const coming = ended(a.says("Em nhớ báo anh nhé"));
    const waited = await oneWaits(w).then(
      () => true,
      () => false,
    );
    go.open();
    expect((await pressing).body).toHaveProperty("recorded");
    expect(await coming).toBe("done");
    expect(waited, "the two did not meet").toBe(true);
    expect(await deadlocks(w)).toBe(0);
  });

  // The merge holds the unit and asks for the conversation at its commit; the press holds the conversation and asks for the unit.
  // Postgres throws one of them out: the press, which runs again by itself, unless the merge took over a second to commit.
  it.each([
    ["at once", 0],
    ["after more than a second", 1300],
  ])(
    "the owner is merged into another contact, and the merge commits %s",
    async (_name, ms) => {
      const { w, a, press, price, was } = await offered(`ket_gop_${ms}`);
      const { id: listing } = await one<{ id: string }>(
        w,
        "select listing_id as id from listing_owners where contact_id = $1 and removed_at is null",
        [a.id],
      );
      const kept = await contact(w, ["0900000099"]);
      const [moved, go] = [gate(), gate()];
      // As the door of contacts does it: the contact, then the links to the units; the conversations follow at the commit.
      const merging = ended(
        as(w, T, async (c) => {
          await c.query(
            "select id from contacts where id = any ($1::uuid[]) order by id for update",
            [[a.id, kept]],
          );
          await c.query(
            "update contacts set merged_into = $2, removed_at = now(), removed_by = $3, updated_by = $3, version = version + 1 where id = $1",
            [a.id, kept, w.id[T]],
          );
          await c.query(
            "update listing_owners set removed_at = now(), removed_by = $2 where contact_id = $1 and removed_at is null",
            [a.id, w.id[T]],
          );
          await c.query(
            "insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values ($1, $2, $3, 'Seller', $4)",
            [w.A, kept, listing, w.id[T]],
          );
          moved.open();
          await go.passed;
        }),
      );
      await Promise.race([moved.passed, merging]);
      const pressing = doors(w, T, fake).record(a.talk, press);
      const waited = await oneWaits(w).then(
        () => true,
        () => false,
      );
      await new Promise((r) => setTimeout(r, ms));
      go.open();
      const [merge, answer] = [await merging, await pressing];
      // One of the two, whole: never a merge that stands beside a call written for the contact that went.
      const records = (await rows(w, "select 1 from owner_reply_records")).length;
      expect(waited, "the two did not meet").toBe(true);
      expect([
        { merge: "done", records: 0 },
        { merge: "40P01", records: 1 },
      ]).toContainEqual({ merge, records });
      expect(answer.body).toHaveProperty(records ? "recorded" : "notRecorded");
      expect(await price(), "the unit").toBe(records ? "4000000000" : was);
    },
    30000,
  );

  it("a press, a placing, a message and an opening at the same moment, six times over: none is thrown out", async () => {
    const w = await make("ket_bon");
    await leadKeepsUnits(w);
    const a = await buyer(w);
    await coded(w, T, a.id);
    const how: unknown[] = [];
    for (const price of ["4,1", "4", "3,9", "3,8", "3,7", "3,6"]) {
      const text = `Căn của anh thôi bớt còn ${price} tỷ nhé`;
      answers(fake, "PriceLowered", `${price} tỷ`);
      await a.told("Dạ em nghe ạ");
      await place(w, a.talk, "Dạ em nghe ạ", "list");
      await a.says(text);
      await place(w, a.talk, text, "list");
      const press = pressOf((await open(w, T, a.talk)).body.suggestion);
      // Now the press comes first, now the others do.
      const late = (n: number) => new Promise((r) => setTimeout(r, how.length % 2 ? 0 : n));
      const [answer, ...rest] = await Promise.all([
        doors(w, T, fake).record(a.talk, press),
        ended(late(40).then(() => place(w, a.talk, text, "buyer"))),
        ended(late(30).then(() => a.says("Em nhớ báo anh nhé"))),
        ended(late(20).then(() => open(w, T, a.talk))),
      ]);
      expect(rest).toEqual(["done", "done", "done"]);
      expect(["recorded", "notRecorded"]).toContain(Object.keys(answer.body as object)[0]);
      how.push(answer.body);
    }
    await new Promise((r) => setTimeout(r, 1200));
    expect(await deadlocks(w)).toBe(0);
  }, 60000);
});
