// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E15) on top of row ZL-6, for the person the row is for: an agent who keeps the
// unit and is nothing else. They read the owner's side alone, so a line that goes to the buyer, or that nobody has placed,
// is not there for them at all. A line that is not seen must never be taken for a line that is the owner's.
//   «xep lai» — a line the machine read is placed with the buyer afterwards.
//   «chua ro xen giua» — a line nobody has placed lies within a reply.
//   «dung luc bam» — the line is placed while the press waits for it.
//   «cau hoi cua co so du lieu» — app.reply_all_owners (migration 086): to whom, of what, it ever says yes.
//   «sua cho gan nham» — a line is placed with the buyer by mistake, the rest is read, and the line comes back.
//   «viec mua xen giua hoi va dap» — what is said of the buying between a question to the owner and the answer to it.
//   «may tu ghi phia ban» — somebody stopped being a buyer, so the machine places their lines with the owner by itself.
//   «da ghi roi moi doi phia» — a line changes side after a person has recorded what was offered.
//   «bo qua roi doc lai» — somebody set the suggestion aside, and the reply is read again as a whole.
//   «doc hong roi doc lai» — the reading failed, a line was placed, and the second reading took it along.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DbClient } from "@/modules/identity/server";
import { saveChange } from "@/modules/listings/server";
import type { EntrySide } from "@/modules/messaging/entry-side";

import { startFakeClaude, type FakeClaude } from "../support/fake-claude-server";
import { dropWorld, type Person } from "./bang-quyen-world";
import {
  answers,
  book,
  coded,
  doors,
  offersIn,
  pressOf,
  recordsOf,
  turn,
} from "./goi-y-tra-loi-world";
import { as, bring, message, one, recognise, rows, send, settle } from "./hop-thu-world";
import { buyerWorld, person, PERSON, removeUnit, retype, type BuyerWorld } from "./khach-world";

const { CA, D, F, H, K, KB, T } = PERSON;
const PRICED = "Căn của anh thôi bớt còn 4 tỷ nhé";
const AFTER = ["Anh đang cần bán sớm", "Em báo khách giúp anh nhé"] as const;
const ASKED = "Căn này 4 tỷ anh nhé?";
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

const sent = () =>
  fake.requests.map(
    ({ body }) =>
      JSON.parse(String(body.messages?.[0]?.content)) as { asked: string | null; said: string[] },
  );

/** Somebody H looks after as a buyer, who owns a unit `keeper` keeps. */
async function scene(suffix: string, keeper: Person) {
  const w = await buyerWorld(`dau_chu_${suffix}`);
  worlds.push(w);
  await turn(w, true);
  if (keeper === T)
    await rows(
      w,
      "update company_members set roles = '{TeamLead,ListAgent}' where company_id = $1 and user_id = $2 returning user_id",
      [w.A, w.id[T]],
    );
  const id = await person(w, ["Buyer"], H);
  const { phones } = await one<{ phones: string }>(w, "select phones from contacts where id = $1", [
    id,
  ]);
  const user = `zalo-${id}`;
  const talk = await recognise(w, H, id, phones, user);
  const unit = await coded(w, keeper, id);
  const door = doors(w, keeper, fake);
  const lineOf = (text: string) =>
    one<{ id: string }>(
      w,
      "select id from conversation_entries where conversation_id = $1 and text = $2",
      [talk, text],
    );
  return {
    w,
    talk,
    unit,
    contact: id,
    stopsBuying: () => retype(w, id, ["Seller"]),
    older: async (text: string, hours: number) => {
      const { id: line } = await lineOf(text);
      await rows(
        w,
        "update conversation_entries set wrote_at = wrote_at - make_interval(hours => $2) where id = $1",
        [line, hours],
      );
    },
    door,
    lineOf,
    open: () => door.open(talk),
    says: async (text: string) => bring(w, await message(w, user, text)),
    told: (text: string) =>
      rows(
        w,
        `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, delivery,
                                           message_ref, request_id)
         select company_id, id, 'out', $2, $3, '[Tên]', 'delivered', gen_random_uuid()::text, gen_random_uuid()
           from conversations where id = $1`,
        [talk, text, w.id[H]],
      ),
    /** Who keeps the unit writes to the owner by the door of the inbox, and the service delivers it. */
    writes: async (text: string) => {
      const { taskId, why } = await send(w, keeper, talk, text, { listingId: unit.id });
      expect(why ?? null, "the message was refused").toBeNull();
      await settle(w, taskId, {
        ...{ outcome: "done", kind: "send-text", messageRef: crypto.randomUUID() },
      });
    },
    place: async (text: string, side: "list" | "buyer") => {
      const { id: line } = await lineOf(text);
      const { rows: said } = await as(w, T, (c) =>
        c.query("select app.messaging_set_entry_side($1, $2) as said", [line, side]),
      );
      expect((said[0] as { said: string }).said, "the line was not placed").toBe("set");
    },
    sides: async () =>
      (
        await rows<{ side: EntrySide }>(
          w,
          "select transaction_side as side from conversation_entries where conversation_id = $1 and kind in ('in', 'out') order by seq",
          [talk],
        )
      ).map((line) => line.side),
    /** What the person themselves is let read, in order: that the scene is the one the case speaks of. */
    seen: () =>
      as(w, keeper, async (c) =>
        (
          await c.query(
            "select text from conversation_entries where conversation_id = $1 and kind in ('in', 'out') order by seq",
            [talk],
          )
        ).rows.map((line) => (line as { text: string }).text),
      ),
    price: async () =>
      (
        await one<{ price: string }>(
          w,
          "select list_price::text as price from listings where id = $1",
          [unit.id],
        )
      ).price,
  };
}
type Scene = Awaited<ReturnType<typeof scene>>;

/** Neither shown nor recorded, and the unit as it was: each is asked, whatever the others say. */
async function isOver(s: Scene, suggestion: Parameters<typeof pressOf>[0]) {
  const was = await s.price();
  expect.soft(await s.open(), "still offered from the words of a buyer").toEqual(NOTHING);
  const pressed = await s.door.record(s.talk, pressOf(suggestion));
  expect.soft(pressed.body, "recorded from the words of a buyer").toEqual({ notRecorded: "moved" });
  expect.soft(await rows(s.w, "select 1 from owner_reply_records"), "a record stands").toEqual([]);
  expect.soft(await s.price(), "the unit was changed").toBe(was);
}

describe("xep lai", () => {
  // The price is in the line that goes; the last line stays, so that the reply is still the last one.
  it.each([
    ["first", [PRICED, ...AFTER]],
    ["middle", [AFTER[0], PRICED, AFTER[1]]],
  ] as const)(
    "the %s line of a reply goes to the buyer after it was read: gone for who keeps the unit",
    async (which, said) => {
      const s = await scene(`xep_${which}`, D);
      for (const text of said) {
        await s.says(text);
        await s.place(text, "list");
      }
      const { suggestion } = (await s.open()).body;
      expect(sent()).toEqual([{ asked: null, said }]);
      expect(offersIn(suggestion).map((o) => o.to)).toEqual([4_000_000_000]);
      await s.place(PRICED, "buyer");
      expect(await s.seen(), "the line is hidden from them").toEqual([...AFTER]);
      await isOver(s, suggestion);
      expect(sent(), "read again").toHaveLength(1);
    },
  );

  it("the last line of a reply goes to the buyer after it was read: a press says so, not that the owner wrote again", async () => {
    const s = await scene("xep_last", D);
    for (const text of [PRICED, AFTER[0]]) {
      await s.says(text);
      await s.place(text, "list");
    }
    const { suggestion } = (await s.open()).body;
    expect(offersIn(suggestion)).toHaveLength(1);
    await s.place(AFTER[0], "buyer");
    const pressed = await s.door.record(s.talk, pressOf(suggestion));
    expect(pressed.body, "the wrong reason").toEqual({ notRecorded: "moved" });
  });

  it("the question before the reply goes to the buyer after it was read: gone for who keeps the unit", async () => {
    const s = await scene("xep_cau_hoi", D);
    await s.told(ASKED);
    await s.says(PRICED);
    for (const text of [ASKED, PRICED]) await s.place(text, "list");
    const { suggestion } = (await s.open()).body;
    expect(sent()).toEqual([{ asked: ASKED, said: [PRICED] }]);
    expect(offersIn(suggestion)).toHaveLength(1);
    await s.place(ASKED, "buyer");
    expect(await s.seen(), "the line is hidden from them").toEqual([PRICED]);
    await isOver(s, suggestion);
    expect(sent(), "read again").toHaveLength(1);
  });

  it("a line goes to the buyer while the machine reads: nothing is offered of it to who keeps the unit", async () => {
    const s = await scene("xep_dang_doc", D);
    const said = [PRICED, ...AFTER];
    for (const text of said) {
      await s.says(text);
      await s.place(text, "list");
    }
    fake.answer({
      as: "wait",
      ms: 1500,
      then: { as: "json", value: { outcome: "PriceLowered", priceWords: "4 tỷ" } },
    });
    const opening = s.open();
    await vi.waitFor(() => expect(sent()).toEqual([{ asked: null, said }]), { timeout: 5000 });
    await s.place(PRICED, "buyer");
    expect.soft(await opening, "offered from the words of a buyer").toEqual(NOTHING);
    expect.soft(await s.open(), "offered at the next opening").toEqual(NOTHING);
    // The machine did answer, and its answer is kept in the row: whoever presses on it by its number is refused all the same.
    const [kept] = await rows<{ id: string; state: string }>(
      s.w,
      "select id::text as id, state from owner_reply_suggestions where conversation_id = $1",
      [s.talk],
    );
    expect(kept?.state, "the machine had not answered, so this proves nothing").toBe("suggested");
    const { version } = await one<{ version: number }>(
      s.w,
      "select version::int as version from listings where id = $1",
      [s.unit.id],
    );
    const was = await s.price();
    const pressed = await s.door.record(s.talk, {
      as: "offered",
      suggestionId: kept!.id,
      listingId: s.unit.id,
      version,
      requestId: crypto.randomUUID(),
      outcome: "PriceLowered",
      price: 4_000_000_000,
    });
    expect
      .soft(pressed.body, "the answer that came back late was recorded")
      .toEqual({ notRecorded: "moved" });
    expect.soft(await s.price(), "the unit was changed").toBe(was);
  });
});

describe("chua ro xen giua", () => {
  it.each([
    ["the owner's side alone", D],
    ["both sides", H],
  ] as const)(
    "nothing of the reply is sent for who keeps the unit and reads %s, until the line is placed",
    async (_reads, keeper) => {
      const s = await scene(`xen_giua_${keeper.toLowerCase()}`, keeper);
      const said = [PRICED, ...AFTER];
      for (const text of said) await s.says(text);
      await s.place(said[0]!, "list");
      await s.place(said[2]!, "list");
      expect(await s.sides()).toEqual(["list", "unclear", "list"]);
      expect(await s.seen(), "the line is hidden from them").toEqual([said[0], said[2]]);
      const answer = await s.open();
      expect.soft(sent(), "half a reply was sent").toEqual([]);
      expect.soft(answer, "offered from half a reply").toEqual(NOTHING);
      fake.requests.length = 0;
      await s.place(said[1]!, "list");
      expect.soft(offersIn((await s.open()).body.suggestion)).toHaveLength(1);
      expect.soft(sent()).toEqual([{ asked: null, said }]);
    },
  );
});

// A line of theirs nobody has placed counts as a line that is surely the owner's would in the same place, only that the machine is
// silent where it would read it (burst.ts): right before a reply it is a part of it, and after it, however late and whatever the
// company wrote in between, it is a newer reply. One difference, on the silent side: «ok em» holds too, until it is placed, for the
// database does not weigh the words. It lies outside what was read, so it has to be asked for by itself.
describe("chua ro o hai dau", () => {
  const FIRST = "Anh chưa chốt đâu nhé";
  const LAST = "À mà khoan để anh hỏi lại vợ";
  const readers = [
    ["the owner's side alone", D],
    ["both sides", H],
  ] as const;
  const ends = [
    ["first", [FIRST, PRICED], FIRST],
    ["last", [PRICED, LAST], LAST],
  ] as const;
  const cases = ends.flatMap(([which, said, open]) =>
    readers.map(([reads, keeper]) => [which, reads, said, open, keeper] as const),
  );

  it.each(cases)(
    "the %s line is not placed: half a reply is neither sent nor offered to who reads %s, until it is",
    async (which, _reads, said, open, keeper) => {
      const s = await scene(`${which}_${keeper.toLowerCase()}`, keeper);
      for (const text of said) await s.says(text);
      await s.place(PRICED, "list");
      expect((await s.sides()).toSorted()).toEqual(["list", "unclear"]);
      expect(await s.seen(), "the line is hidden from them").toEqual([PRICED]);
      const answer = await s.open();
      expect.soft(sent(), "half a reply was sent").toEqual([]);
      expect.soft(answer, "offered from half a reply").toEqual(NOTHING);
      fake.requests.length = 0;
      await s.place(open, "list");
      expect.soft(offersIn((await s.open()).body.suggestion)).toHaveLength(1);
      expect.soft(sent(), "the whole reply").toEqual([{ asked: null, said }]);
    },
  );

  it.each(ends)(
    "the %s line turns out to be the buyer's: the rest is the whole reply, and is offered",
    async (which, said, open) => {
      const s = await scene(`${which}_ra_khach`, D);
      for (const text of said) await s.says(text);
      await s.place(PRICED, "list");
      await s.place(open, "buyer");
      expect(offersIn((await s.open()).body.suggestion), "the rest is not offered").toHaveLength(1);
      expect(sent()).toEqual([{ asked: null, said: [PRICED] }]);
    },
  );

  it("a line nobody has placed comes after the suggestion: it is not shown, a press records nothing, and it is back once the line is the buyer's", async () => {
    const s = await scene("den_sau", D);
    await s.says(PRICED);
    await s.place(PRICED, "list");
    const { suggestion } = (await s.open()).body;
    expect(offersIn(suggestion)).toHaveLength(1);
    const was = await s.price();
    await s.says(LAST);
    expect(await s.sides()).toEqual(["list", "unclear"]);
    expect.soft(await s.open(), "still offered from half a reply").toEqual(NOTHING);
    const pressed = await s.door.record(s.talk, pressOf(suggestion));
    expect.soft(pressed.body, "recorded from half a reply").toHaveProperty("notRecorded");
    expect
      .soft(await rows(s.w, "select 1 from owner_reply_records"), "a record stands")
      .toEqual([]);
    expect.soft(await s.price(), "the unit was changed").toBe(was);
    await s.place(LAST, "buyer");
    expect.soft((await s.open()).body.suggestion, "it is back").toEqual(suggestion);
    expect.soft(sent(), "read again").toHaveLength(1);
  });

  it.each([
    ["after the company wrote", "Dạ em cảm ơn anh", 0],
    ["thirty hours later", null, 30],
  ] as const)(
    "a line nobody has placed comes %s: the reply before it is not offered, as with a line of the owner",
    async (_when, told, hours) => {
      const s = await scene(`sau_${hours}`, D);
      await s.says(PRICED);
      await s.place(PRICED, "list");
      if (told) {
        await s.told(told);
        await s.place(told, "list");
      }
      const { id } = await s.lineOf(PRICED);
      await rows(
        s.w,
        "update conversation_entries set wrote_at = wrote_at - make_interval(hours => $2) where id = $1",
        [id, hours],
      );
      const { suggestion } = (await s.open()).body;
      expect(offersIn(suggestion), "offered before that").toHaveLength(1);
      await s.says(LAST);
      expect((await s.sides()).at(-1)).toBe("unclear");
      expect.soft(await s.open(), "still offered though they wrote again").toEqual(NOTHING);
      await s.place(LAST, "list");
      fake.requests.length = 0;
      answers(fake, "none");
      expect.soft((await s.open()).body.suggestion, "a line of the owner ends it too").toBeNull();
    },
  );

  it("a word of courtesy nobody has placed holds the suggestion back, and it is there again once the word is the owner's", async () => {
    const s = await scene("ok_em", D);
    await s.says(PRICED);
    await s.place(PRICED, "list");
    const { suggestion } = (await s.open()).body;
    expect(offersIn(suggestion)).toHaveLength(1);
    await s.says("ok em");
    expect.soft(await s.open(), "the database weighs no words").toEqual(NOTHING);
    await s.place("ok em", "list");
    expect.soft((await s.open()).body.suggestion).toEqual(suggestion);
    expect.soft(sent(), "read again").toHaveLength(1);
  });

  it("a line of the company nobody has placed comes after the reply: it is still offered", async () => {
    const s = await scene("san_nhan_sau", D);
    await s.says(PRICED);
    await s.place(PRICED, "list");
    const { suggestion } = (await s.open()).body;
    expect(offersIn(suggestion)).toHaveLength(1);
    await s.told("Dạ em cảm ơn anh");
    expect(await s.sides()).toEqual(["list", "unclear"]);
    expect.soft((await s.open()).body.suggestion, "no longer offered").toEqual(suggestion);
  });

  it("what never left lies within a reply: the reply is whole, and is offered", async () => {
    const s = await scene("khong_di_xen_giua", D);
    await s.says(PRICED);
    await s.told("Dạ em nghe ạ");
    await rows(
      s.w,
      "update conversation_entries set delivery = 'not-sent' where conversation_id = $1 and kind = 'out'",
      [s.talk],
    );
    await s.says(AFTER[0]);
    for (const text of [PRICED, AFTER[0]]) await s.place(text, "list");
    expect(await s.sides()).toEqual(["list", "unclear", "list"]);
    expect.soft(offersIn((await s.open()).body.suggestion), "not offered").toHaveLength(1);
    expect.soft(sent()).toEqual([{ asked: null, said: [PRICED, AFTER[0]] }]);
  });

  it("a line nobody has placed that belongs to no part of the reply holds nothing: before the company's question, or a day older", async () => {
    const s = await scene("khong_lien_quan", D);
    await s.says(FIRST);
    await s.told(ASKED);
    await s.place(ASKED, "list");
    await s.says(PRICED);
    await s.place(PRICED, "list");
    expect(await s.sides()).toEqual(["unclear", "list", "list"]);
    expect.soft(offersIn((await s.open()).body.suggestion), "before the question").toHaveLength(1);
    expect.soft(sent()).toEqual([{ asked: ASKED, said: [PRICED] }]);

    fake.requests.length = 0;
    const old = await scene("hom_kia", D);
    await old.says(FIRST);
    await old.says(PRICED);
    await old.place(PRICED, "list");
    const { id } = await old.lineOf(FIRST);
    await rows(
      old.w,
      "update conversation_entries set wrote_at = wrote_at - interval '25 hours' where id = $1",
      [id],
    );
    expect.soft(offersIn((await old.open()).body.suggestion), "a day older").toHaveLength(1);
    expect.soft(sent()).toEqual([{ asked: null, said: [PRICED] }]);
  });
});

// The company's own line may be hidden from who keeps the unit too. A short yes answers it, and without it nobody knows to what.
describe("cau hoi chua ro phia", () => {
  const OFFER = "4 tỷ được không anh?";

  it("the owner says yes to a question nobody has placed: nothing is sent or offered, before it is placed and after", async () => {
    const s = await scene("duoc_em", D);
    answers(fake, "PriceKept");
    await s.told(OFFER);
    await s.says("được em");
    await s.place("được em", "list");
    expect(await s.sides()).toEqual(["unclear", "list"]);
    expect(await s.seen(), "the question is hidden from them").toEqual(["được em"]);
    expect.soft(await s.open(), "offered from a yes to nobody knows what").toEqual(NOTHING);
    expect.soft(sent(), "a yes was sent without its question").toEqual([]);
    await s.place(OFFER, "list");
    expect.soft((await s.open()).body.suggestion, "the old price is not kept").toBeNull();
    expect.soft(sent().at(-1)).toEqual({ asked: OFFER, said: ["được em"] });
  });

  it("the owner names a price, then says ok to a question nobody has placed: the price before it is not offered", async () => {
    const s = await scene("ok_cau_hoi", D);
    const higher = "Anh để 4 tỷ 1 nhé";
    answers(fake, "PriceLowered", "4 tỷ 1");
    await s.says(higher);
    await s.told(OFFER);
    await s.says("ok em");
    for (const text of [higher, "ok em"]) await s.place(text, "list");
    expect(await s.sides()).toEqual(["list", "unclear", "list"]);
    expect.soft(await s.open(), "the price before the question is offered").toEqual(NOTHING);
  });

  it("the owner puts off a question nobody has placed, and says yes a day later: nothing is sent or offered", async () => {
    const s = await scene("duoc_em_muon", D);
    const later = "Để anh hỏi vợ đã";
    answers(fake, "PriceKept");
    await s.told(OFFER);
    await s.says(later);
    await s.says("được em");
    for (const text of [later, "được em"]) await s.place(text, "list");
    for (const text of [OFFER, later]) await s.older(text, 30);
    expect(await s.sides()).toEqual(["unclear", "list", "list"]);
    expect.soft(await s.open(), "offered from a late yes to nobody knows what").toEqual(NOTHING);
    expect.soft(sent(), "a yes was sent without its question").toEqual([]);
  });

  it.each([
    ["the same day, after a word of the owner about something else", 0, ["Anh đang bận chút"]],
    ["a day before, with no word of the owner between", 30, []],
  ] as const)(
    "the company asks the owner to look after a question nobody has placed, %s: a yes is neither sent nor offered",
    async (_which, hours, between) => {
      const s = await scene(`duoc_em_nhac_${hours}`, D);
      const look = "Anh xem giúp em nhé";
      answers(fake, "PriceKept");
      await s.told(OFFER);
      for (const text of between) await s.says(text);
      await s.told(look);
      for (const text of [OFFER, ...between, look]) await s.older(text, hours);
      await s.says("được em");
      for (const text of [...between, look, "được em"]) await s.place(text, "list");
      expect((await s.sides())[0], "the question was placed").toBe("unclear");
      expect.soft(await s.open(), "the reminder let the question go").toEqual(NOTHING);
      expect.soft(sent(), "a yes was sent without its question").toEqual([]);
    },
  );

  it("a question that is placed with the owner changes nothing: a price is offered, and an ok is read with its question", async () => {
    const s = await scene("cau_hoi_ro", D);
    await s.told(OFFER);
    await s.says(PRICED);
    for (const text of [OFFER, PRICED]) await s.place(text, "list");
    const { suggestion } = (await s.open()).body;
    expect.soft(offersIn(suggestion), "a placed question holds it back").toHaveLength(1);
    expect.soft(sent()).toEqual([{ asked: OFFER, said: [PRICED] }]);

    const thanks = "Dạ em cảm ơn anh";
    await s.told(thanks);
    await s.says("ok em");
    for (const text of [thanks, "ok em"]) await s.place(text, "list");
    expect.soft((await s.open()).body.suggestion, "an ok to a thank you").toEqual(suggestion);
    expect.soft(sent(), "read again").toHaveLength(1);

    fake.requests.length = 0;
    answers(fake, "PriceKept");
    const other = await scene("cau_hoi_ro_ok", D);
    await other.told(OFFER);
    await other.says("ok em");
    for (const text of [OFFER, "ok em"]) await other.place(text, "list");
    expect.soft((await other.open()).body.suggestion, "the old price is not kept").toBeNull();
    expect.soft(sent()).toEqual([{ asked: OFFER, said: ["ok em"] }]);
  });

  it.each([
    ["is the buyer's", "buyer"],
    ["never left", "not-sent"],
    ["of the day before the company has since followed with another", "answered"],
  ] as const)("a question that %s holds nothing: the price is offered", async (_which, how) => {
    const s = await scene(`cau_hoi_${how.replace("-", "_")}`, D);
    await s.told(OFFER);
    if (how === "buyer") await s.place(OFFER, "buyer");
    if (how === "not-sent")
      await rows(
        s.w,
        "update conversation_entries set delivery = 'not-sent' where conversation_id = $1 and kind = 'out'",
        [s.talk],
      );
    if (how === "answered") {
      for (const text of ["Để anh nghĩ đã", ASKED]) {
        await (text === ASKED ? s.told(text) : s.says(text));
        await s.place(text, "list");
      }
      for (const text of [OFFER, "Để anh nghĩ đã"]) await s.older(text, 30);
    }
    await s.says(PRICED);
    await s.place(PRICED, "list");
    expect.soft(offersIn((await s.open()).body.suggestion), "held back").toHaveLength(1);
    expect.soft(sent()).toEqual([{ asked: how === "answered" ? ASKED : null, said: [PRICED] }]);
  });
});

// Of somebody who buys and sells every line that comes is placed by a person. Once they are no buyer any more the machine places
// it by itself, and right after talk of the buying it cannot tell a price of the owner from a bid.
describe("may tu ghi phia ban", () => {
  const BUYING = "Căn hai phòng ngủ ấy để anh xem đã";
  const AGAIN = "Căn của anh giờ mình để giá bao nhiêu ạ?";
  const ANSWER = "Thôi anh bớt còn 4 tỷ nhé";
  /** Talk of the buying, then a price the machine placed with the owner by itself. */
  async function bid(suffix: string, asked: boolean, hours: number) {
    const s = await scene(suffix, D);
    if (asked) {
      await s.told(ASKED);
      await s.place(ASKED, "list");
    }
    await s.says(BUYING);
    await s.place(BUYING, "buyer");
    await s.older(BUYING, hours);
    await s.stopsBuying();
    await s.says(PRICED);
    expect((await s.sides()).slice(-2), "the machine placed it by itself").toEqual([
      "buyer",
      "list",
    ]);
    return s;
  }

  it.each([
    ["after a question to the owner", true, 0],
    ["after a question to the owner, a day after the talk of the buying", true, 30],
    ["with no question", false, 0],
  ] as const)(
    "a price %s is neither sent nor offered, until the company writes again and is answered",
    async (_which, asked, hours) => {
      const s = await bid(`tu_ghi_${asked}_${hours}`, asked, hours);
      expect(await s.open(), "a bid was offered as the price of the owner").toEqual(NOTHING);
      expect(sent(), "a bid was sent").toEqual([]);
      await s.writes(AGAIN);
      await s.says(ANSWER);
      expect((await s.sides()).slice(-2)).toEqual(["list", "list"]);
      const { suggestion } = (await s.open()).body;
      expect(offersIn(suggestion), "silent for good").toHaveLength(1);
      expect(sent()).toEqual([{ asked: AGAIN, said: [ANSWER] }]);
      expect((await s.door.record(s.talk, pressOf(suggestion))).body).toHaveProperty("recorded");
    },
  );

  it("one line of the reply was placed by a person and the next by the machine: nothing is sent or offered", async () => {
    const s = await scene("tu_ghi_mot_nua", D);
    for (const text of [BUYING, AFTER[0]]) await s.says(text);
    await s.place(BUYING, "buyer");
    await s.place(AFTER[0], "list");
    await s.stopsBuying();
    await s.says(PRICED);
    expect(await s.sides()).toEqual(["buyer", "list", "list"]);
    expect.soft(await s.open(), "offered though the machine placed a part of it").toEqual(NOTHING);
    expect.soft(sent()).toEqual([]);
  });

  it("the talk of the buying is a day old and there is no question: the price is offered", async () => {
    const s = await bid("tu_ghi_hom_qua", false, 30);
    expect(offersIn((await s.open()).body.suggestion), "held by talk of long ago").toHaveLength(1);
    expect(sent()).toEqual([{ asked: null, said: [PRICED] }]);
  });

  it("while the machine is silent, who keeps the unit records the price by hand", async () => {
    const s = await bid("tu_ghi_ghi_tay", false, 0);
    expect(await s.open()).toEqual(NOTHING);
    const { version } = await one<{ version: number }>(
      s.w,
      "select version::int as version from listings where id = $1",
      [s.unit.id],
    );
    const saved = await as(s.w, D, (c) =>
      saveChange(
        c,
        { ctx: { userId: s.w.id[D] }, scope: "own" },
        {
          id: s.unit.id,
          version,
          change: { field: "call", outcome: "PriceLowered", listPrice: 4_100_000_000 },
        },
      ),
    );
    expect(saved.kind).toBe("saved");
    expect(await s.price()).toBe("4100000000");
  });
});

describe("doc hong roi doc lai", () => {
  it.each([
    ["the owner's side alone", D],
    ["every side", T],
  ] as const)(
    "the question joined at the second reading, then went to the buyer: gone for who reads %s",
    async (_reads, keeper) => {
      const s = await scene(`doc_lai_${keeper.toLowerCase()}`, keeper);
      await s.told(ASKED);
      await s.says(PRICED);
      await s.place(PRICED, "list");
      await s.place(ASKED, "buyer");
      expect(await s.sides()).toEqual(["buyer", "list"]);
      fake.answer({ as: "status", status: 400 });
      expect(await s.open()).toEqual(NOTHING);
      expect(sent(), "the first reading is without the question").toEqual([
        { asked: null, said: [PRICED] },
      ]);
      fake.requests.length = 0;
      answers(fake, "PriceLowered", "4 tỷ");
      await s.place(ASKED, "list");
      const { suggestion } = (await s.open()).body;
      expect(sent(), "the second reading took the question along").toEqual([
        { asked: ASKED, said: [PRICED] },
      ]);
      expect(offersIn(suggestion), "the second reading was not kept as it was read").toHaveLength(
        1,
      );
      await s.place(ASKED, "buyer");
      await isOver(s, suggestion);
    },
  );
});

// Both ends of the reply stay where they were, so only the lines themselves tell that it is longer than what was read.
describe("sua cho gan nham", () => {
  const FIRST = "Anh chưa chốt đâu nhé";
  const wrong = [
    ["the first line of the reply", FIRST, { asked: null, said: [FIRST, PRICED] }],
    ["the question before the reply", ASKED, { asked: ASKED, said: [PRICED] }],
  ] as const;
  /** The reply, with one line of it with the buyer by mistake. */
  async function misplaced(suffix: string, line: string) {
    const s = await scene(suffix, D);
    await (line === ASKED ? s.told(line) : s.says(line));
    await s.says(PRICED);
    await s.place(line, "buyer");
    await s.place(PRICED, "list");
    return s;
  }

  it.each(wrong)(
    "%s comes back: what was read without it is not recorded, and the whole is read",
    async (_which, line, whole) => {
      const s = await misplaced(`nham_${line === ASKED ? "hoi" : "dau"}`, line);
      const { suggestion } = (await s.open()).body;
      expect(sent()).toEqual([{ asked: null, said: [PRICED] }]);
      expect(offersIn(suggestion)).toHaveLength(1);
      const was = await s.price();
      await s.place(line, "list");
      const pressed = await s.door.record(s.talk, pressOf(suggestion));
      expect.soft(pressed.body, "recorded from half a reply").toEqual({ notRecorded: "moved" });
      expect
        .soft(await rows(s.w, "select 1 from owner_reply_records"), "a record stands")
        .toEqual([]);
      expect.soft(await s.price(), "the unit was changed").toBe(was);
      fake.requests.length = 0;
      answers(fake, "none");
      expect.soft(await s.open(), "still offered from half a reply").toEqual(NOTHING);
      expect.soft(sent(), "the whole reply was not read").toEqual([whole]);
    },
  );

  it("nothing was found in the half: the whole is read once the line comes back, and is offered", async () => {
    const s = await misplaced("nham_khong_ra", FIRST);
    answers(fake, "none");
    expect(await s.open()).toEqual(NOTHING);
    expect(sent()).toEqual([{ asked: null, said: [PRICED] }]);
    await s.place(FIRST, "list");
    fake.requests.length = 0;
    answers(fake, "PriceLowered", "4 tỷ");
    expect.soft(offersIn((await s.open()).body.suggestion), "silent for good").toHaveLength(1);
    expect.soft(sent()).toEqual([{ asked: null, said: [FIRST, PRICED] }]);
  });

  it("the line comes back while the machine reads the rest: what it finds is not offered, and the whole is read next", async () => {
    const s = await misplaced("nham_dang_doc", FIRST);
    fake.answer({
      as: "wait",
      ms: 1500,
      then: { as: "json", value: { outcome: "PriceLowered", priceWords: "4 tỷ" } },
    });
    const opening = s.open();
    await vi.waitFor(() => expect(sent()).toEqual([{ asked: null, said: [PRICED] }]), {
      timeout: 5000,
    });
    await s.place(FIRST, "list");
    expect.soft((await opening).body.suggestion, "offered from half a reply").toBeNull();
    fake.requests.length = 0;
    answers(fake, "PriceLowered", "4 tỷ");
    expect.soft(offersIn((await s.open()).body.suggestion)).toHaveLength(1);
    expect
      .soft(sent(), "the whole reply was not read")
      .toEqual([{ asked: null, said: [FIRST, PRICED] }]);
  });
});

describe("doc lai co han", () => {
  const FIRST = "Anh chưa chốt đâu nhé";

  it("a reading of before the lines were kept is not recorded, and is read once more", async () => {
    const s = await scene("doc_truoc_086", D);
    await s.says(PRICED);
    await s.place(PRICED, "list");
    const { suggestion } = (await s.open()).body;
    expect(offersIn(suggestion)).toHaveLength(1);
    await rows(
      s.w,
      "update owner_reply_suggestions set read_lines = null where conversation_id = $1",
      [s.talk],
    );
    const pressed = await s.door.record(s.talk, pressOf(suggestion));
    expect.soft(pressed.body).toEqual({ notRecorded: "moved" });
    fake.requests.length = 0;
    expect.soft(offersIn((await s.open()).body.suggestion)).toHaveLength(1);
    expect.soft(sent()).toEqual([{ asked: null, said: [PRICED] }]);
  });

  it("a reply is read twice at most: made longer once more it is silent, and the next reply is read", async () => {
    const s = await scene("doc_hai_lan", D);
    await s.told(ASKED);
    await s.says(FIRST);
    await s.says(PRICED);
    for (const text of [ASKED, FIRST]) await s.place(text, "buyer");
    await s.place(PRICED, "list");
    await s.open();
    await s.place(FIRST, "list");
    await s.open();
    expect(sent()).toEqual([
      { asked: null, said: [PRICED] },
      { asked: null, said: [FIRST, PRICED] },
    ]);
    await s.place(ASKED, "list");
    expect.soft(await s.open(), "offered from a part of it").toEqual(NOTHING);
    expect.soft(sent(), "read a third time").toHaveLength(2);
    fake.requests.length = 0;
    const next = "Thôi anh bớt còn 4 tỷ nhé";
    await s.told("Dạ vậy anh chốt giá nào ạ?");
    await s.place("Dạ vậy anh chốt giá nào ạ?", "list");
    await s.says(next);
    await s.place(next, "list");
    expect.soft(offersIn((await s.open()).body.suggestion), "silent for good").toHaveLength(1);
    expect.soft(sent()).toEqual([{ asked: "Dạ vậy anh chốt giá nào ạ?", said: [next] }]);
  });
});

// What a person recorded is theirs: no later placing of a line takes it back, and none writes over it.
describe("da ghi roi moi doi phia", () => {
  it("a line that was read goes to the buyer after one of two units was recorded: that one stands with its history, the other is not recorded", async () => {
    const s = await scene("da_ghi_doi_phia", D);
    const other = await coded(s.w, D, s.contact, { price: 4_500_000_000 });
    for (const text of [PRICED, AFTER[0]]) {
      await s.says(text);
      await s.place(text, "list");
    }
    const { suggestion } = (await s.open()).body;
    expect(offersIn(suggestion)).toHaveLength(2);
    const press = pressOf(suggestion, s.unit.id);
    expect((await s.door.record(s.talk, press)).body).toHaveProperty("recorded");
    const was = {
      ...{ one: await book(s.w, s.unit.id), two: await book(s.w, other.id) },
      records: await recordsOf(s.w, s.talk),
    };
    expect(await s.price()).toBe("4000000000");
    expect(was.one.calls).toHaveLength(1);
    expect(was.records).toHaveLength(1);

    await s.place(PRICED, "buyer");
    expect.soft(await s.open(), "the other is still offered").toEqual(NOTHING);
    const late = await s.door.record(s.talk, pressOf(suggestion, other.id));
    expect.soft(late.body, "the other was recorded").toEqual({ notRecorded: "moved" });
    // The button of before, pressed once more: told what is recorded, and nothing is written.
    const twice = await s.door.record(s.talk, { ...press, requestId: crypto.randomUUID() });
    expect.soft(twice.body).toHaveProperty("recorded");
    expect.soft(await book(s.w, s.unit.id), "what was recorded was changed").toEqual(was.one);
    expect.soft(await book(s.w, other.id), "the other unit was changed").toEqual(was.two);
    expect.soft(await recordsOf(s.w, s.talk), "the record was changed").toEqual(was.records);
    const { recorded } = (await s.door.thread(s.contact)).body;
    expect
      .soft(
        recorded.map((line) => line.listingId),
        "no trace is left",
      )
      .toEqual([s.unit.id]);
  });

  it("a line joins the reply after the unit was recorded: the price, its history and the record stay as they were", async () => {
    const s = await scene("da_ghi_them_dong", D);
    await s.says(AFTER[0]);
    await s.says(PRICED);
    await s.place(AFTER[0], "buyer");
    await s.place(PRICED, "list");
    const { suggestion } = (await s.open()).body;
    const press = pressOf(suggestion);
    expect((await s.door.record(s.talk, press)).body).toHaveProperty("recorded");
    const was = [await book(s.w, s.unit.id), await recordsOf(s.w, s.talk)];
    await s.place(AFTER[0], "list");
    await s.open();
    // Another press on the suggestion of before, with another price.
    const again = { ...press, requestId: crypto.randomUUID(), price: 3_900_000_000 };
    const { body } = await s.door.record(s.talk, again);
    expect.soft(body, "not told what is recorded").toHaveProperty("recordedBefore");
    expect(await s.price()).toBe("4000000000");
    expect([await book(s.w, s.unit.id), await recordsOf(s.w, s.talk)]).toEqual(was);
  });
});

describe("bo qua roi doc lai", () => {
  it("who set the suggestion aside does not see it again when the whole reply is read, and sees the next one", async () => {
    const s = await scene("bo_qua_doc_lai", D);
    await coded(s.w, F, s.contact, { price: 4_500_000_000 });
    const second = doors(s.w, F, fake);
    for (const text of [AFTER[0], PRICED]) await s.says(text);
    await s.place(AFTER[0], "buyer");
    await s.place(PRICED, "list");
    const { suggestion } = (await s.open()).body;
    expect(offersIn(suggestion).length).toBeGreaterThan(0);
    await s.door.dismiss(s.talk, suggestion!.id);
    await s.place(AFTER[0], "list");
    expect.soft(await s.open(), "set aside, and there again").toEqual(NOTHING);
    expect.soft(sent(), "read again for who set it aside").toHaveLength(1);
    const theirs = (await second.open(s.talk)).body.suggestion;
    expect.soft(offersIn(theirs).length, "hidden from who set nothing aside").toBeGreaterThan(0);
    expect.soft(sent().at(-1)).toEqual({ asked: null, said: [AFTER[0], PRICED] });
    expect.soft(await s.open(), "set aside, and there again").toEqual(NOTHING);

    const next = "Thôi anh bớt còn 4 tỷ nhé";
    await s.told(ASKED);
    await s.place(ASKED, "list");
    await s.says(next);
    await s.place(next, "list");
    const shown = offersIn((await s.open()).body.suggestion);
    expect.soft(shown.length, "silent for good").toBeGreaterThan(0);
  });
});

describe("viec mua xen giua hoi va dap", () => {
  const BUYING = "Anh đang tìm thêm căn hai phòng ngủ";
  const ABOUT_IT = "Dạ em gửi anh vài căn nhé";
  const EARLIER = "Để anh nghĩ đã";
  const older = async (s: Scene, text: string) => {
    const { id } = await s.lineOf(text);
    await rows(
      s.w,
      "update conversation_entries set wrote_at = wrote_at - interval '30 hours' where id = $1",
      [id],
    );
  };

  it.each([
    ["not answered yet", false],
    ["answered days before", true],
  ] as const)(
    "a question %s, then talk of the buying, then a price: the price is offered and recorded",
    async (_which, answered) => {
      const s = await scene(`xen_mua_${answered}`, D);
      await s.told(ASKED);
      await s.place(ASKED, "list");
      if (answered) {
        await s.says(EARLIER);
        await s.place(EARLIER, "list");
        await older(s, EARLIER);
      }
      await s.says(BUYING);
      await s.told(ABOUT_IT);
      for (const text of [BUYING, ABOUT_IT]) await s.place(text, "buyer");
      await s.says(PRICED);
      await s.place(PRICED, "list");
      expect((await s.sides()).slice(-3)).toEqual(["buyer", "buyer", "list"]);
      const { suggestion } = (await s.open()).body;
      expect(suggestion, "the talk of the buying holds it back for good").not.toBeNull();
      expect(sent(), "a word of the buying was sent").toEqual([{ asked: ASKED, said: [PRICED] }]);
      const pressed = await s.door.record(s.talk, pressOf(suggestion));
      expect(pressed.body).toHaveProperty("recorded");
    },
  );

  it("a line nobody has placed between the question and the reply holds it back, however old it is", async () => {
    const s = await scene("xen_chua_ro", D);
    await s.told(ASKED);
    await s.place(ASKED, "list");
    await s.says(EARLIER);
    await older(s, EARLIER);
    await s.says(PRICED);
    await s.place(PRICED, "list");
    expect(await s.sides()).toEqual(["list", "unclear", "list"]);
    expect.soft(await s.open(), "offered past a line nobody has placed").toEqual(NOTHING);
    expect.soft(sent()).toEqual([]);
  });
});

/** Until exactly one session waits for a lock: the two really met, or the case proves nothing. */
const oneWaits = (w: BuyerWorld) =>
  vi
    .waitFor(
      async () =>
        expect(
          await rows(
            w,
            "select 1 from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'",
          ),
        ).toHaveLength(1),
      { timeout: 5000, interval: 50 },
    )
    .then(
      () => true,
      () => false,
    );

describe("dung luc bam", () => {
  it("a line is being placed with the buyer: the press of who keeps the unit waits, then sees it, and records nothing", async () => {
    const s = await scene("dua", D);
    const said = [PRICED, ...AFTER];
    for (const text of said) {
      await s.says(text);
      await s.place(text, "list");
    }
    const press = pressOf((await s.open()).body.suggestion);
    const was = await s.price();
    const { id: line } = await s.lineOf(PRICED);
    let placed = () => {};
    let letGo = () => {};
    const isPlaced = new Promise<void>((resolve) => (placed = resolve));
    const go = new Promise<void>((resolve) => (letGo = resolve));
    const placing = as(s.w, T, async (c) => {
      const { rows: how } = await c.query(
        "select app.messaging_set_entry_side($1, 'buyer') as said",
        [line],
      );
      expect(how).toEqual([{ said: "set" }]);
      placed();
      await go;
    });
    await isPlaced;
    const pressing = s.door.record(s.talk, press);
    const waited = await oneWaits(s.w);
    letGo();
    await placing;
    expect
      .soft((await pressing).body, "recorded from the words of a buyer")
      .toEqual({ notRecorded: "moved" });
    expect
      .soft(await rows(s.w, "select 1 from owner_reply_records"), "a record stands")
      .toEqual([]);
    expect.soft(await s.price(), "the unit was changed").toBe(was);
    expect.soft(waited, "the press did not wait").toBe(true);
  });
});

describe("cau hoi cua co so du lieu", () => {
  /** What the database answers this person, in the brokerage they are in. */
  const asked = (
    s: Scene,
    who: Person,
    from: number,
    to: number,
    talk = s.talk,
    question: number | null = null,
  ) => as(s.w, who, answered(from, to, talk, question));
  const answered =
    (from: number, to: number, talk: string, question: number | null = null) =>
    async (c: DbClient) => {
      const { rows: said } = await c.query("select app.reply_all_owners($1, $2, $3, $4) as yes", [
        talk,
        from,
        to,
        question,
      ]);
      return (said[0] as { yes: boolean | null }).yes;
    };
  /** Three lines of the owner, with the numbers of the first and the last. */
  async function three(suffix: string, keeper: Person = D) {
    const s = await scene(suffix, keeper);
    for (const text of [PRICED, ...AFTER]) {
      await s.says(text);
      await s.place(text, "list");
    }
    const [first, , last] = (
      await rows<{ seq: string }>(
        s.w,
        "select seq::text as seq from conversation_entries where conversation_id = $1 and kind = 'in' order by seq",
        [s.talk],
      )
    ).map((line) => Number(line.seq));
    return { s, first: first!, last: last! };
  }

  it("says yes to who keeps a unit of this owner, and no to everybody else", async () => {
    const { s, first, last } = await three("ai_hoi");
    expect(await asked(s, D, first, last), "who keeps the unit").toBe(true);
    for (const [who, why] of [
      [H, "an agent of both sides who looks after the person, and keeps no unit"],
      [K, "a buyer's agent"],
      [F, "another listing agent"],
      [T, "the team lead, who reads every line"],
      [CA, "the admin of the brokerage"],
      [KB, "somebody of another brokerage, in a session of this one"],
    ] as const)
      expect.soft(await asked(s, who, first, last), why).toBe(false);
    const abroad = await as(s.w, KB, answered(first, last, s.talk), "B");
    expect.soft(abroad, "somebody of another brokerage, in a session of their own").toBe(false);
  });

  it("says no to a team lead in whose name a unit stands, who is no listing agent", async () => {
    const { s, first, last } = await three("truong_nhom_giu");
    expect(await asked(s, D, first, last)).toBe(true);
    await rows(s.w, "update listings set list_agent_user_id = $2 where id = $1", [
      s.unit.id,
      s.w.id[T],
    ]);
    expect(await asked(s, T, first, last), "a team lead who is no listing agent").toBe(false);
    expect(await asked(s, D, first, last), "who kept it before").toBe(false);
  });

  it("says no to who kept the unit, once it is removed", async () => {
    const { s, first, last } = await three("can_da_xoa");
    expect(await asked(s, D, first, last)).toBe(true);
    await removeUnit(s.w, s.unit.id);
    expect(await asked(s, D, first, last)).toBe(false);
  });

  it("asks of the question by itself: it must be the owner's, though what lies between it and the reply may be the buyer's", async () => {
    const { s, first, last } = await three("cau_hoi_rieng");
    const middle = Number(
      (
        await one<{ seq: string }>(
          s.w,
          "select seq::text as seq from conversation_entries where conversation_id = $1 and text = $2",
          [s.talk, AFTER[0]],
        )
      ).seq,
    );
    expect(await asked(s, D, last, last, s.talk, first)).toBe(true);
    await s.place(AFTER[0], "buyer");
    expect.soft(await asked(s, D, last, last, s.talk, first), "the buyer's in between").toBe(true);
    expect
      .soft(await asked(s, D, last, last, s.talk, middle), "the buyer's as the question")
      .toBe(false);
    expect.soft(await asked(s, D, first, last), "the buyer's within the reply").toBe(false);
  });

  it("says no when there is no line: past the last, the wrong way round, in no conversation", async () => {
    const { s, first, last } = await three("doan_rong");
    expect(await asked(s, D, first, last)).toBe(true);
    expect.soft(await asked(s, D, last + 1, last + 9), "past the last").toBe(false);
    expect.soft(await asked(s, D, last, first), "the wrong way round").toBe(false);
    expect
      .soft(await asked(s, D, first, last, crypto.randomUUID()), "of no conversation")
      .toBe(false);
  });

  it("asks of what was said alone, and of every side by its name", async () => {
    const { s, first } = await three("tung_phia");
    await s.told("Dạ em nghe ạ");
    await rows(
      s.w,
      "update conversation_entries set delivery = 'not-sent' where conversation_id = $1 and kind = 'out'",
      [s.talk],
    );
    await rows(
      s.w,
      `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
       select company_id, id, 'note', $2, '[Tên]', 'ghi chú', gen_random_uuid() from conversations where id = $1`,
      [s.talk, s.w.id[D]],
    );
    await s.says("Vâng em");
    await s.place("Vâng em", "list");
    const last = first + 9;
    expect(await s.sides(), "the message that did not leave is of no side yet").toContain(
      "unclear",
    );
    expect(await asked(s, D, first, last), "a note and what did not leave lie in between").toBe(
      true,
    );
    // Later code may write a side this code has never heard of: the rules that would refuse it today are set aside.
    await rows(s.w, "alter table conversation_entries drop constraint conversation_entries_side");
    await rows(s.w, "alter table conversation_entries alter transaction_side drop not null");
    await rows(s.w, "alter table conversation_entries disable trigger user");
    const { id: line } = await s.lineOf(AFTER[0]);
    const set = (column: string, value: string | null) =>
      rows(s.w, `update conversation_entries set ${column} = $2 where id = $1`, [line, value]);
    for (const side of [null, "", "none", "unclear", "buyer", "LIST", "lease", "list"]) {
      await set("transaction_side", side);
      expect
        .soft(await asked(s, D, first, last), `a line in between as «${side}»`)
        .toBe(side === "list");
    }
  });
});
