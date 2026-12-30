// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-3, AC-4, AC-5, AC-8, AC-9): the recording door. One press writes one call on the
// unit pressed, as a call saved by hand would, or it writes nothing and says why; it is never written twice, and what was
// written is never said not to be.
import { randomUUID } from "node:crypto";

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { ListingStandardStatus } from "@/generated/ontology";
import { OUTCOME_TARGET } from "@/modules/listings";
import type { SuggestedOutcome } from "@/modules/messaging/reply/judge";
import { withCompany, type DbClient } from "@/modules/identity/with-company";
import { saveChange } from "@/modules/listings/server";
import { recordPress } from "@/modules/messaging/reply/record";

import { startFakeClaude, type FakeClaude } from "../support/fake-claude-server";
import { dropWorld, type World } from "./bang-quyen-world";
import {
  answers,
  book,
  coded,
  doors,
  OF_A_REPLY,
  offersIn,
  owner,
  pressOf,
  recordsOf,
  replyWorld,
} from "./goi-y-tra-loi-world";
import { as, eraseContact, handOver, rows } from "./hop-thu-world";

let fake: FakeClaude;
beforeAll(async () => {
  fake = await startFakeClaude();
});
afterAll(() => fake.stop());
beforeEach(() => answers(fake, "PriceLowered", "4 tỷ"));

const worlds: World[] = [];
const make = async (suffix: string) => {
  const w = await replyWorld(`ghi_${suffix}`);
  worlds.push(w);
  return w;
};
afterEach(async () => {
  vi.restoreAllMocks();
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const LOWER = "Thôi anh bớt còn 4 tỷ nhé";
/** An owner of one unit who has written, and what LA is shown. */
async function scene(w: World, text = LOWER, keeps: Parameters<typeof owner>[1] = {}) {
  const a = await owner(w, keeps);
  await a.says(text);
  const la = doors(w, "LA", fake);
  const shown = (await la.open(a.talk)).body.suggestion;
  return { a, la, shown };
}
/** The press after «Sửa»: what the panel sends. */
const edited = (press: ReturnType<typeof pressOf>, change: object) => {
  const { suggestionId, listingId, version } = press;
  return {
    ...{ requestId: randomUUID(), suggestionId, listingId, version },
    as: "edited",
    change: { field: "call", ...change },
  };
};

describe("one press", () => {
  it("nothing pressed, nothing written; pressed, the unit is as after a call by hand and says it came from Zalo", async () => {
    const w = await make("mot_lan_bam");
    const { a, la, shown } = await scene(w);
    const before = await book(w, a.unit.id);
    await la.open(a.talk);
    expect(await book(w, a.unit.id), "recorded without a press").toEqual(before);
    expect(before.calls, "recorded without a press").toEqual([]);

    const { status, body } = await la.record(a.talk, pressOf(shown));
    expect(status).toBe(200);
    expect(body).toEqual({
      recorded: {
        listingId: a.unit.id,
        unitCode: a.unit.code,
        transaction: "sale",
        outcome: "PriceLowered",
        price: 4_000_000_000,
        by: "[Tên]",
        at: expect.any(String),
        under: shown!.under,
      },
    });
    const after = await book(w, a.unit.id);
    expect(after.row).toMatchObject({
      price: "4000000000",
      status: "Active",
      version: 2,
      confirmed: true,
    });
    expect(after.calls, "source lost").toEqual([
      { outcome: "PriceLowered", source: "ZaloMessage", note: null },
    ]);
    const [record] = await recordsOf(w, a.talk);
    const [call] = await rows<{ id: string }>(w, "select id from owner_calls");
    expect(record).toMatchObject({ call_id: call!.id, edited: false });
    // The line stands under the message for the keeper, and the suggestion is gone.
    expect((await la.thread(a.id)).body.recorded).toEqual([
      (body as { recorded: object }).recorded,
    ]);
    expect((await la.open(a.talk)).body).toEqual({ suggestion: null });
  });

  it.each<[SuggestedOutcome, ListingStandardStatus, string, string | null]>([
    ["PriceKept", "Active", "Vẫn giữ giá em nhé", null],
    ["PriceLowered", "Active", LOWER, "4 tỷ"],
    ["Deposited", "Active", "Anh nhận cọc rồi em", null],
    ["SoldElsewhere", "Active", "Anh bán được rồi em", null],
    ["OwnerPaused", "Active", "Tạm ngừng bán em nhé", null],
    ["OwnerChangedMind", "Active", "Anh thôi không bán nữa", null],
    ["DepositFell", "Pending", "Khách bỏ cọc rồi em", null],
    ["SoldElsewhere", "Pending", "Anh bán được rồi em", null],
    ["OwnerChangedMind", "Pending", "Anh thôi không bán nữa", null],
    ["OwnerResumed", "Hold", "Em chào bán lại giúp anh", null],
    ["StillPaused", "Hold", "Anh vẫn chưa bán lại đâu", null],
    ["OwnerChangedMind", "Hold", "Anh thôi không bán nữa", null],
  ])("%s on a unit that is %s: the same as by hand", async (outcome, status, text, words) => {
    const w = await make(`nhu_${outcome.toLowerCase()}_${status.toLowerCase()}`);
    answers(fake, outcome, words);
    const { a, la, shown } = await scene(w, text, { status });
    const press = pressOf(shown);
    const [offer] = offersIn(shown);
    expect(offer).toMatchObject({ outcome, listingId: a.unit.id });
    // What moves the unit to another status is looked at first; what does not is one press.
    expect(offer!.press).toBe(outcome in OUTCOME_TARGET ? "review" : "save");
    if (offer!.press === "review") {
      const untouched = await book(w, a.unit.id);
      expect((await la.record(a.talk, press)).status, "recorded without a look").toBe(400);
      expect(await book(w, a.unit.id), "recorded without a look").toEqual(untouched);
      expect(await recordsOf(w, a.talk), "recorded without a look").toEqual([]);
    }
    const change = {
      outcome,
      ...(offer!.to !== null && { listPrice: offer!.to }),
    };
    const { status: http, body } = await la.record(
      a.talk,
      offer!.press === "save" ? press : edited(press, change),
    );
    expect([http, body]).toEqual([200, { recorded: expect.objectContaining({ outcome }) }]);
    expect(await recordsOf(w, a.talk), "saved as suggested is not edited").toMatchObject([
      { edited: false },
    ]);

    // The same call saved by hand on a unit just like it.
    const twin = await coded(w, "LA", (await owner(w)).id, { status });
    const saved = await as(w, "LA", (c) =>
      saveChange(
        c,
        { ctx: { userId: w.id.LA }, scope: "own" },
        { id: twin.id, version: 1, change: { field: "call", ...change } as never },
      ),
    );
    expect(saved.kind).toBe("saved");
    const [here, byHand] = [await book(w, a.unit.id), await book(w, twin.id)];
    expect(byHand.calls).toEqual([{ outcome, source: "Call", note: null }]);
    // «Vẫn ngừng» changes nothing of the unit, so it leaves a call and no line of history, by hand as well.
    expect(byHand.events.length > 0, "nothing in the history to compare").toBe(
      outcome !== "StillPaused",
    );
    expect(here, "not confirmed like a call").toEqual({
      ...byHand,
      calls: [{ outcome, source: "ZaloMessage", note: null }],
    });
  });

  it("a change of status or a price far off is not taken by one press: the panel comes first", async () => {
    const w = await make("xem_lai");
    answers(fake, "PriceLowered", "3 tỷ");
    const { a, la, shown } = await scene(w, "Anh bớt còn 3 tỷ");
    expect(offersIn(shown)).toMatchObject([{ press: "review" }]);
    expect((await la.record(a.talk, pressOf(shown))).status).toBe(400);
    expect(await recordsOf(w, a.talk)).toEqual([]);
    expect((await book(w, a.unit.id)).calls).toEqual([]);
  });

  it("the result itself changed in the panel: what was saved is what stands, marked edited, from the message", async () => {
    const w = await make("doi_ket_qua");
    answers(fake, "PriceKept");
    const { a, la, shown } = await scene(w, "Vẫn giữ giá em nhé");
    const change = { outcome: "PriceLowered", listPrice: 4_100_000_000 };
    const got = await la.record(a.talk, edited(pressOf(shown), change));
    expect(got.body).toMatchObject({
      recorded: { outcome: "PriceLowered", price: 4_100_000_000 },
    });
    expect(await recordsOf(w, a.talk), "changed and not said so").toMatchObject([{ edited: true }]);
    expect(await book(w, a.unit.id)).toMatchObject({
      row: { price: "4100000000", status: "Active", version: 2, confirmed: true },
      calls: [{ outcome: "PriceLowered", source: "ZaloMessage", note: null }],
    });
  });

  it("«Tăng giá» from the message, and edited to another price: kept as raised, marked edited; the ordinary call refuses it", async () => {
    const w = await make("tang_gia");
    answers(fake, "PriceRaised", "4 tỷ 4");
    const { a, la, shown } = await scene(w, "Giờ anh tăng lên 4 tỷ 4 nhé");
    const press = pressOf(shown);
    expect(press).toMatchObject({ outcome: "PriceRaised", price: 4_400_000_000 });
    const got = await la.record(
      a.talk,
      edited(press, {
        outcome: "PriceRaised",
        listPrice: 4_450_000_000,
        note: "Chủ nhắn lúc trưa",
      }),
    );
    expect(got.body).toMatchObject({ recorded: { outcome: "PriceRaised", price: 4_450_000_000 } });
    expect(JSON.stringify(got.body), "call note leaked").not.toContain("trưa");
    expect(await recordsOf(w, a.talk)).toMatchObject([{ edited: true }]);
    expect((await book(w, a.unit.id)).calls).toEqual([
      { outcome: "PriceRaised", source: "ZaloMessage", note: "Chủ nhắn lúc trưa" },
    ]);
    // No call by hand raises a price, so the history is held to the one that lowers it: the same line, the other way.
    const twin = await coded(w, "LA", (await owner(w)).id, { price: 4_600_000_000 });
    await as(w, "LA", (c) =>
      saveChange(
        c,
        { ctx: { userId: w.id.LA }, scope: "own" },
        {
          ...{ id: twin.id, version: 1 },
          change: { field: "call", outcome: "PriceLowered", listPrice: 4_450_000_000 },
        },
      ),
    );
    const [raised, lowered] = [await book(w, a.unit.id), await book(w, twin.id)];
    expect(raised.row, "not confirmed like a call").toEqual(lowered.row);
    expect(
      JSON.parse(JSON.stringify(raised.events).replaceAll("4200000000", "4600000000")),
    ).toEqual(lowered.events);
    const byHand = await as(w, "LA", (c) =>
      saveChange(
        c,
        { ctx: { userId: w.id.LA }, scope: "own" },
        {
          ...{ id: a.unit.id, version: 2 },
          change: { field: "call", outcome: "PriceRaised", listPrice: 4_600_000_000 },
        },
      ),
    );
    expect(byHand.kind).toBe("invalid");
  });

  it("«Chủ bán lại» on a unit that is not complete says what is missing, and writes nothing", async () => {
    const w = await make("chua_du");
    answers(fake, "OwnerResumed");
    const { a, la, shown } = await scene(w, "Em chào bán lại giúp anh", {
      status: "Hold",
      bare: true,
    });
    const got = await la.record(a.talk, edited(pressOf(shown), { outcome: "OwnerResumed" }));
    expect(got.body).toEqual({ notReady: ["legalStatus"] });
    expect(await recordsOf(w, a.talk)).toEqual([]);
    expect((await book(w, a.unit.id)).calls).toEqual([]);
  });
});

describe("never twice", () => {
  it("twenty presses at once, of two screens: one call, and every answer says recorded", async () => {
    const w = await make("hai_muoi");
    const { a, la, shown } = await scene(w);
    const got = await Promise.all(
      Array.from({ length: 20 }, () => la.record(a.talk, pressOf(shown))),
    );
    expect((await book(w, a.unit.id)).calls, "recorded twice").toHaveLength(1);
    expect(
      got.map((g) => [g.status, Object.keys(g.body)]),
      "a press that did not write is told otherwise",
    ).toEqual(got.map(() => [200, ["recorded"]]));
    expect((await book(w, a.unit.id)).row).toMatchObject({ version: 2 });
  });

  it("sent again after the line dropped: recorded, whatever happened since", async () => {
    const w = await make("ghi_lai");
    const { a, la, shown } = await scene(w);
    const press = pressOf(shown);
    const first = await la.record(a.talk, press);
    await a.says("À mà khi nào em qua?");
    expect((await la.record(a.talk, press)).body, "said not recorded after recording").toEqual(
      first.body,
    );
    await handOver(w, a.unit.id, "X");
    // LA still finds what LA recorded only through the doors of a list agent of this owner: a second unit keeps them there.
    await coded(w, "LA", a.id);
    expect((await la.record(a.talk, press)).body).toEqual(first.body);
    expect((await la.thread(a.id)).body.recorded, "the line of a unit no longer kept").toEqual([]);
    expect((await doors(w, "X", fake).thread(a.id)).body.recorded).toHaveLength(1);
    expect((await book(w, a.unit.id)).calls).toHaveLength(1);
  });

  // The database keeps it, and the word of that is lost: the door may not say that it failed. The same press finds it.
  it("stored, and the answer of the database lost: the same press again says recorded, and there is one call", async () => {
    const w = await make("mat_luc_xong");
    const { a, shown } = await scene(w);
    let lost = 0;
    const la = doors(w, "LA", fake, {
      withCompany: async (pool, ctx, fn) => {
        const got = await withCompany(pool, ctx, fn);
        if (lost > 0) return got;
        lost += 1;
        throw new Error("Connection terminated unexpectedly");
      },
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const press = pressOf(shown);
    const lostOne = await la.record(a.talk, press);
    expect(lostOne.status).toBe(500);
    // By its fields: the name itself in a red line reads as a product that fell over (rang/sap.ts).
    expect(Object.keys(lostOne.body), "claims to know what became of it").toEqual(["error"]);
    expect((await book(w, a.unit.id)).calls, "the scene: it is stored").toHaveLength(1);
    const again = await la.record(a.talk, press);
    expect(again.status).toBe(200);
    expect(again.body, "said not recorded after recording").toHaveProperty("recorded");
    expect((await book(w, a.unit.id)).calls, "recorded twice").toHaveLength(1);
    expect(await recordsOf(w, a.talk)).toHaveLength(1);
    expect((await book(w, a.unit.id)).row).toMatchObject({ version: 2 });
  });

  it("the same edit saved from a second tab is recorded, not «not saved»; with a note of its own it is not", async () => {
    const w = await make("hai_the_cung_sua");
    const { a, la, shown } = await scene(w);
    const change = { outcome: "PriceLowered", listPrice: 4_100_000_000 };
    const press = pressOf(shown);
    const first = await la.record(a.talk, edited(press, change));
    expect(first.body).toHaveProperty("recorded");
    expect((await la.record(a.talk, edited(press, change))).body).toEqual(first.body);
    const { recorded } = first.body as { recorded: object };
    const noted = edited(press, { ...change, note: "ghi thêm" });
    expect((await la.record(a.talk, noted)).body).toEqual({ recordedBefore: recorded });
    expect((await book(w, a.unit.id)).calls).toHaveLength(1);
  });

  // A page loaded again while its save is on the way offers the reply once more: the two presses then say different prices.
  it.each([["the edit"], ["the offer"]])(
    "an edit still on the way and the offer pressed again, %s first: one call, and each hears what stands",
    async (first) => {
      const w = await make(`dang_gui_${first === "the edit" ? "sua" : "goi_y"}`);
      const { a, la, shown } = await scene(w);
      const offer = pressOf(shown);
      const edit = edited(offer, { outcome: "PriceLowered", listPrice: 4_150_000_000 });
      const pair = first === "the edit" ? [edit, offer] : [offer, edit];
      const got = await Promise.all(pair.map((press) => la.record(a.talk, press)));
      const { calls, row } = await book(w, a.unit.id);
      expect(calls, "recorded twice").toHaveLength(1);
      expect(row).toMatchObject({ version: 2 });
      const stands = Number((row as { price: string }).price);
      expect(
        got.map(({ status, body }) => [
          status,
          Object.keys(body),
          (Object.values(body)[0] as { price: number }).price,
        ]),
        "told something else than what stands",
      ).toEqual(
        pair.map((press) => [
          200,
          [
            (press === edit ? 4_150_000_000 : 4_000_000_000) === stands
              ? "recorded"
              : "recordedBefore",
          ],
          stands,
        ]),
      );
    },
  );

  it("an edit of what was recorded already is said not to be saved, and the price stays", async () => {
    const w = await make("sua_sau_khi_ghi");
    answers(fake, "PriceKept");
    const { a, la, shown } = await scene(w, "Vẫn giữ giá em nhé");
    const press = pressOf(shown);
    const first = await la.record(a.talk, press);
    const got = await la.record(
      a.talk,
      edited(press, { outcome: "PriceLowered", listPrice: 4_100_000_000 }),
    );
    expect(got.body).toEqual({ recordedBefore: (first.body as { recorded: object }).recorded });
    expect((await book(w, a.unit.id)).row).toMatchObject({ price: "4200000000" });
    expect((await book(w, a.unit.id)).calls).toHaveLength(1);
  });

  it.each([["ok em"], [null]])(
    "unit 1, then unit 2, with «%s» between: one call each",
    async (between) => {
      const w = await make(`hai_can_${between ? "ok" : "lien"}`);
      const a = await owner(w);
      const second = await coded(w, "LA", a.id, { price: 4_500_000_000 });
      const theirs = await coded(w, "X", a.id, { price: 4_800_000_000 });
      await a.says(LOWER);
      const la = doors(w, "LA", fake);
      const shown = (await la.open(a.talk)).body.suggestion;
      expect(offersIn(shown), "listing guessed").toMatchObject([
        { listingId: a.unit.id, outcome: "PriceLowered", from: 4_200_000_000, to: 4_000_000_000 },
        { listingId: second.id, outcome: "PriceLowered", from: 4_500_000_000, to: 4_000_000_000 },
      ]);
      expect((await la.record(a.talk, pressOf(shown, a.unit.id))).body).toHaveProperty("recorded");
      if (between) await a.says(between);
      const left = (await la.open(a.talk)).body.suggestion;
      expect(offersIn(left).map((o) => o.listingId)).toEqual([second.id]);
      expect((await la.record(a.talk, pressOf(left))).body).toHaveProperty("recorded");
      expect(await recordsOf(w, a.talk)).toHaveLength(2);
      for (const id of [a.unit.id, second.id])
        expect(await book(w, id)).toMatchObject({
          row: { price: "4000000000" },
          calls: [{ source: "ZaloMessage" }],
        });
      // What LA recorded takes nothing from who keeps the third.
      const x = doors(w, "X", fake);
      const rest = (await x.open(a.talk)).body.suggestion;
      expect(
        offersIn(rest).map((o) => o.listingId),
        "the other keeper's part went too",
      ).toEqual([theirs.id]);
      expect((await x.record(a.talk, pressOf(rest))).body).toHaveProperty("recorded");
    },
  );
});

describe("what changed between seeing and pressing", () => {
  const change: Record<
    string,
    (w: World, s: Awaited<ReturnType<typeof scene>>) => Promise<unknown>
  > = {
    newer: (_w, { a }) => a.says("Thôi để anh nghĩ lại"),
    changed: (w, { a }) =>
      as(w, "LA", (c) =>
        saveChange(
          c,
          { ctx: { userId: w.id.LA }, scope: "own" },
          {
            ...{ id: a.unit.id, version: 1 },
            change: { field: "call", outcome: "PriceLowered", listPrice: 4_100_000_000 },
          },
        ),
      ),
    "not-keeper": async (w, { a }) => {
      await coded(w, "LA", a.id);
      await handOver(w, a.unit.id, "X");
    },
    locked: (w, { a }) =>
      w.db.owner.query("update conversations set phone_changed_at = now() where id = $1", [a.talk]),
  };
  it.each(
    Object.keys(change).flatMap((why) => [
      [why, "as offered"],
      [why, "after «Sửa»"],
    ]),
  )("%s, pressed %s: said so, and nothing is written", async (why, how) => {
    const w = await make(
      `giua_${why.replace("-", "_")}_${how === "as offered" ? "nguyen" : "sua"}`,
    );
    const s = await scene(w);
    // The panel, or the record, was opened before the change: it sends the version it was opened with.
    const press =
      how === "as offered"
        ? pressOf(s.shown)
        : edited(pressOf(s.shown), { outcome: "PriceLowered", listPrice: 4_050_000_000 });
    await change[why]!(w, s);
    const before = await book(w, s.a.unit.id);
    const got = await s.la.record(s.a.talk, press);
    expect(got, "recorded on a changed listing").toEqual(
      why === "not-keeper"
        ? { status: 403, body: { error: "forbidden" } }
        : { status: 200, body: { notRecorded: why } },
    );
    expect(await book(w, s.a.unit.id)).toEqual(before);
    expect(await recordsOf(w, s.a.talk)).toEqual([]);
  });

  // Nothing the offer hangs on moved, so it is offered still, under the unit's new version: only the version tells the press is
  // of a unit the person has not seen.
  it.each(["as offered", "after «Sửa»"])(
    "the unit was edited in something else, pressed %s: an old version writes nothing over it",
    async (how) => {
      const w = await make(`giua_phien_ban_${how === "as offered" ? "nguyen" : "sua"}`);
      const { a, la, shown } = await scene(w);
      const pressed = (view: typeof shown) =>
        how === "as offered"
          ? pressOf(view)
          : edited(pressOf(view), { outcome: "PriceLowered", listPrice: 4_050_000_000 });
      const old = pressed(shown);
      const saved = await as(w, "LA", (c) =>
        saveChange(
          c,
          { ctx: { userId: w.id.LA }, scope: "own" },
          { id: a.unit.id, version: 1, change: { field: "details", furnished: "Unfurnished" } },
        ),
      );
      expect(saved.kind).toBe("saved");
      const before = await book(w, a.unit.id);
      const again = (await la.open(a.talk)).body.suggestion;
      expect(offersIn(again), "the scene: the offer stands").toMatchObject([
        { outcome: "PriceLowered", version: 2 },
      ]);
      expect((await la.record(a.talk, old)).body, "an old version was taken").toEqual({
        notRecorded: "changed",
      });
      expect(await book(w, a.unit.id)).toEqual(before);
      expect(await recordsOf(w, a.talk)).toEqual([]);
      expect((await la.record(a.talk, pressed(again))).body).toHaveProperty("recorded");
    },
  );

  // The innermost of the guards, asked by itself: were the two before it ever gone, the write still finds no row to change.
  it("a save that believes an old version changes no row", async () => {
    const w = await make("phien_ban_cau_ghi");
    const unit = await coded(w, "LA", (await owner(w)).id);
    const save = (c: DbClient) =>
      saveChange(
        c,
        { ctx: { userId: w.id.LA }, scope: "own" },
        {
          ...{ id: unit.id, version: 1 },
          change: { field: "call", outcome: "PriceLowered", listPrice: 4_050_000_000 },
        },
      );
    await as(w, "LA", (c) =>
      saveChange(
        c,
        { ctx: { userId: w.id.LA }, scope: "own" },
        { id: unit.id, version: 1, change: { field: "details", furnished: "Unfurnished" } },
      ),
    );
    const before = await book(w, unit.id);
    let told = 0;
    const got = await as(w, "LA", (c) =>
      save({
        query: async (sql: string, values?: unknown[]) => {
          const out = await c.query(sql, values);
          if (!/for update of l$/.test(sql.trim())) return out;
          told += 1;
          return { ...out, rows: out.rows.map((row) => ({ ...(row as object), version: 1 })) };
        },
      } as DbClient),
    );
    expect(told, "the scene: the read was told the old version").toBe(1);
    expect(got.kind, "an old version was written over").toBe("forbidden");
    expect(await book(w, unit.id)).toEqual(before);
  });

  it("the owner taken off the unit: nothing is written", async () => {
    const w = await make("go_chu");
    const { a, la, shown } = await scene(w);
    await coded(w, "LA", a.id);
    await w.db.owner.query(
      "update listing_owners set removed_at = now(), removed_by = $2 where listing_id = $1",
      [a.unit.id, w.id.TL],
    );
    expect((await la.record(a.talk, pressOf(shown))).body).toEqual({ notRecorded: "changed" });
    expect((await book(w, a.unit.id)).calls).toEqual([]);
  });
});

/** Until exactly one session waits for a lock: whoever is asked about next is that one, or the case proves nothing. */
const oneWaits = (w: World) =>
  vi.waitFor(
    async () => {
      // Inside one transaction the activity is read once and kept.
      await rows(w, "select pg_stat_clear_snapshot()");
      const waits =
        "select 1 from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'";
      expect(await rows(w, waits), "nobody waits").toHaveLength(1);
    },
    { timeout: 5000, interval: 50 },
  );

describe("what changes while the press runs", () => {
  it("the unit goes to somebody else in a transaction the press waits for: nothing is written", async () => {
    const w = await make("giua_luc_ghi");
    const { a, la, shown } = await scene(w);
    await coded(w, "LA", a.id);
    const before = await book(w, a.unit.id);
    await w.db.owner.query("begin");
    try {
      await handOver(w, a.unit.id, "X");
      const press = la.record(a.talk, pressOf(shown));
      await oneWaits(w);
      await w.db.owner.query("commit");
      const { status, body } = await press;
      expect([status, body], "recorded for who keeps it no more").toEqual([
        403,
        { error: "forbidden" },
      ]);
    } finally {
      // After a commit this does nothing but warn.
      await w.db.owner.query("rollback");
    }
    expect((await book(w, a.unit.id)).calls).toEqual(before.calls);
    expect(await recordsOf(w, a.talk)).toEqual([]);
  });
});

describe("the right unit, by the right person", () => {
  it("a press with another unit, another owner's, another suggestion or another price writes nothing", async () => {
    const w = await make("dung_can");
    const { a, la, shown } = await scene(w);
    const of = pressOf(shown);
    const colleagues = await coded(w, "X", a.id);
    const b = await scene(w);
    const foreign = await scene(w);
    const cases: [string, object, unknown][] = [
      ["a colleague's unit", { ...of, listingId: colleagues.id }, { error: "forbidden" }],
      ["another owner's unit", { ...of, listingId: b.a.unit.id }, { notRecorded: "changed" }],
      [
        "a suggestion of another conversation",
        { ...of, suggestionId: foreign.shown!.id },
        { error: "not-found" },
      ],
      ["no such suggestion", { ...of, suggestionId: randomUUID() }, { error: "not-found" }],
      ["another price", { ...of, price: 3_900_000_000 }, { notRecorded: "changed" }],
      ["another result", { ...of, outcome: "PriceKept", price: null }, { notRecorded: "changed" }],
      ["an old version", { ...of, version: 9 }, { notRecorded: "changed" }],
    ];
    for (const [what, press, answer] of cases) {
      const { status, body } = await la.record(a.talk, press);
      // What was written, then what was said: a wrong reason is not a record.
      for (const table of ["owner_reply_records", "owner_calls"])
        expect(
          await rows(w, `select 1 from ${table}`),
          `recorded on another listing: ${what}`,
        ).toEqual([]);
      expect(body, `another reason is told: ${what}`).toEqual(answer);
      if ("error" in (answer as object))
        expect(status, `refused with no refusal: ${what}`).toBeGreaterThanOrEqual(400);
    }
    // The press they were all made from, by the same person on the right unit.
    expect((await la.record(a.talk, of)).body, "the right press is refused").toHaveProperty(
      "recorded",
    );
  });

  // The hand-over of the two actions of this row, which tests/db/nhan-can-doi-nguoi-giu.db.test.ts leaves to this file.
  it("the unit goes to somebody else: the new keeper is shown the reply and records it, the old one neither", async () => {
    const w = await make("doi_nguoi_giu");
    const { a, la, shown } = await scene(w);
    const x = doors(w, "X", fake);
    const press = pressOf(shown);
    // Refused in so many words: a page that fell over shows nothing either, and is no refusal.
    const opened = async (who: typeof la) => {
      const { status, body } = await who.open(a.talk);
      if (status === 200) return offersIn(body.suggestion).length;
      return status === 403 || status === 404 ? "refused" : status;
    };
    expect(await opened(la), "the keeper is shown nothing").toBe(1);
    expect(await opened(x), "shown to who keeps no unit of the owner").toBe("refused");
    expect((await x.record(a.talk, press)).status, "recorded by who keeps none").toBe(403);

    await handOver(w, a.unit.id, "X");
    expect(await opened(la), "shown to who keeps the unit no more").toBe("refused");
    expect((await la.record(a.talk, press)).status, "recorded by who keeps it no more").toBe(403);
    expect(await recordsOf(w, a.talk), "a refused press wrote").toEqual([]);
    const now = (await x.open(a.talk)).body.suggestion;
    expect(offersIn(now), "the new keeper is shown nothing").toHaveLength(1);
    expect((await x.record(a.talk, pressOf(now))).body).toHaveProperty("recorded");
    expect(await recordsOf(w, a.talk)).toHaveLength(1);
  });

  it("each keeper records their own unit from one reply; who keeps none is refused, whatever their role", async () => {
    const w = await make("moi_nguoi");
    const a = await owner(w);
    const theirs = await coded(w, "X", a.id);
    await a.says(LOWER);
    const press: Record<string, ReturnType<typeof pressOf>> = {};
    for (const who of ["LA", "X"] as const)
      press[who] = pressOf((await doors(w, who, fake).open(a.talk)).body.suggestion);
    expect([press.LA!.listingId, press.X!.listingId]).toEqual([a.unit.id, theirs.id]);
    for (const who of ["TL", "CA", "BA"] as const)
      expect((await doors(w, who, fake).record(a.talk, press.LA!)).status, who).toBe(403);
    // Somebody of the brokerage beside, who may record there: tests/db/goi-y-tra-loi-doc.db.test.ts, «somebody of the brokerage beside».
    for (const who of ["X", "LA"] as const)
      expect((await doors(w, who, fake).record(a.talk, press[who]!)).body).toHaveProperty(
        "recorded",
      );
    // Each sees the line of the unit they keep, and no other.
    for (const who of ["X", "LA"] as const)
      expect(
        (await doors(w, who, fake).thread(a.id)).body.recorded.map((r) => r.listingId),
        "other keeper's listing leaked",
      ).toEqual([press[who]!.listingId]);
  });
});

describe("the owner erased at the same moment", () => {
  const gate = () => {
    let open = () => {};
    const wait = new Promise<void>((done) => (open = done));
    return { open, wait };
  };
  const erase = async (c: DbClient, id: string, version = 1) =>
    (await c.query("select code from app.erase_contact($1, $2, current_date - 1)", [id, version]))
      .rows;
  const settled = async (p: Promise<unknown>, ms = 400) =>
    Promise.race([p.then(() => true), new Promise((r) => setTimeout(() => r(false), ms))]);

  const OWNER = "Mẫu Thử Chủ";
  /** The scene, with an owner whose name is nobody else's, so that it can be looked for afterwards. */
  const named = async (w: World) => {
    const all = await scene(w);
    await as(w, "TL", (c) =>
      c.query(
        "update contacts set full_name = $2, updated_by = $3, version = version + 1 where id = $1",
        [all.a.id, OWNER, w.id.TL],
      ),
    );
    const [who] = await rows<{ version: number; phones: string }>(
      w,
      "select version, phones from contacts where id = $1",
      [all.a.id],
    );
    return { ...all, version: who!.version, phones: who!.phones };
  };
  /** Both sides are committed: nothing of the reply is left but the call on the unit, and it leads to nobody. */
  const onlyTheCallStays = async (
    w: World,
    { a, shown, phones }: Awaited<ReturnType<typeof named>>,
  ) => {
    for (const table of ["conversations", "conversation_entries", ...OF_A_REPLY])
      expect(await rows(w, `select 1 from ${table}`), `left behind: ${table}`).toEqual([]);
    const calls = await rows(w, "select * from owner_calls where listing_id = $1", [a.unit.id]);
    expect(calls).toHaveLength(1);
    const history = await rows(w, "select * from listing_events where listing_id = $1", [
      a.unit.id,
    ]);
    const left = JSON.stringify([calls, history]);
    for (const secret of [LOWER, "bớt còn", OWNER, phones, a.id, a.talk, a.user, shown!.id])
      expect(left, "still linked to a person").not.toContain(secret);
  };

  it("the press first: the erasure waits, then takes what was recorded; the call stays", async () => {
    const w = await make("xoa_sau");
    const all = await named(w);
    const { a, shown } = all;
    const [written, g] = [gate(), gate()];
    const pressing = recordPress(
      (fn) =>
        withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, async (c) => {
          const got = await fn(c);
          written.open();
          await g.wait;
          return got;
        }),
      { userId: w.id.LA },
      a.talk,
      pressOf(shown),
    );
    await Promise.race([written.wait, pressing]);
    const erasing = eraseContact(w, a.id);
    await oneWaits(w);
    expect(await settled(erasing), "the erasure did not wait").toBe(false);
    g.open();
    expect(await pressing).toHaveProperty("recorded");
    await erasing;
    await onlyTheCallStays(w, all);
  });

  it("the erasure first: the press waits, then finds no such conversation and writes nothing", async () => {
    const w = await make("xoa_truoc");
    const { a, la, shown } = await scene(w);
    const [gone, g] = [gate(), gate()];
    // The conversation goes with the owner when the erasure commits (a deferred trigger, migration 073). Asked for at once
    // here, so that the erasure can be held at the very moment the conversation is deleted and not committed yet.
    const erasing = as(w, "TL", async (c) => {
      const done = await erase(c, a.id);
      await c.query("set constraints all immediate");
      gone.open();
      await g.wait;
      return done;
    });
    await Promise.race([gone.wait, erasing]);
    const pressing = la.record(a.talk, pressOf(shown));
    await oneWaits(w);
    expect(await settled(pressing), "the press did not wait").toBe(false);
    g.open();
    expect(await erasing).toEqual([{ code: "ok" }]);
    expect((await pressing).status).toBe(404);
    expect(await rows(w, "select 1 from owner_reply_suggestions")).toEqual([]);
    expect((await book(w, a.unit.id)).calls).toEqual([]);
  });

  it("between the erasure and its commit: the press is recorded, and goes with the conversation at the commit; only the call stays", async () => {
    const w = await make("xoa_giua");
    const all = await named(w);
    const { a, la, shown } = all;
    const [asked, g] = [gate(), gate()];
    const erasing = as(w, "TL", async (c) => {
      const done = await erase(c, a.id, all.version);
      asked.open();
      await g.wait;
      return done;
    });
    await Promise.race([asked.wait, erasing]);
    expect((await la.record(a.talk, pressOf(shown))).body).toHaveProperty("recorded");
    expect((await la.dismiss(a.talk, shown!.id)).status).toBe(200);
    // A reading that somebody started in the same moment, of a later reply.
    await w.db.owner.query(
      `insert into owner_reply_suggestions (company_id, conversation_id, from_seq, to_seq)
       select company_id, conversation_id, to_seq + 1, to_seq + 1 from owner_reply_suggestions where id = $1`,
      [shown!.id],
    );
    const held = [];
    for (const table of OF_A_REPLY) held.push((await rows(w, `select 1 from ${table}`)).length);
    expect(held, "nothing to lose, so this proves nothing").toEqual([2, 1, 1]);
    g.open();
    expect(await erasing).toEqual([{ code: "ok" }]);
    await onlyTheCallStays(w, all);
  });
});
