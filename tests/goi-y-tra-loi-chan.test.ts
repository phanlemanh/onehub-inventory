// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-2): what code stops, whatever the machine answers. The table was written
// before the code; every case hands over a machine that answers wrongly on purpose.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import type { RawReply } from "@/ai/owner-reply";
import {
  OUTCOME_TARGET,
  OWNER_CALL_OUTCOMES,
  outcomeFits,
  type UnitFacts,
} from "@/modules/listings";
import type { BurstWords } from "@/modules/messaging/reply/burst";
import { offersOf, readingOf, SUGGESTED_BY_STATUS } from "@/modules/messaging/reply/judge";

const TY = (n: number) => Math.round(n * 1_000_000_000);
const TR = (n: number) => Math.round(n * 1_000_000);
const WROTE = new Date("2026-12-25T02:00:00Z");
const ONLY = { elsewhere: false, askedLast: null };

const sale = (more: Partial<UnitFacts> = {}): UnitFacts => ({
  listingId: "l-1",
  unitCode: "S1.01-0905",
  version: 3,
  status: "Active",
  transaction: "sale",
  listPrice: TY(4.2),
  changedAt: null,
  ...more,
});
const lease = (more: Partial<UnitFacts> = {}) =>
  sale({ transaction: "lease", listPrice: TR(12), ...more });
const burst = (said: string | string[], before: string[] = []): BurstWords => ({
  above: [],
  asked: before.at(-1) ?? null,
  before,
  said: [said].flat(),
  wroteAt: WROTE,
});
function offered(raw: RawReply, b: BurstWords, unit: UnitFacts = sale()) {
  const reading = readingOf(raw, b);
  const got = reading && offersOf(reading, b, [unit], ONLY);
  return got === null ? null : got.kind === "one" ? got.offer : got.offers;
}
const to = (outcome: RawReply["outcome"], priceWords: string | null = null): RawReply => ({
  outcome,
  priceWords,
});
const KEPT = to("PriceKept");

const CLEAN = [
  ["thôi đăng 4 tỷ 1 đi e", to("PriceLowered", "4 tỷ 1"), sale(), "PriceLowered", TY(4.1), "save"],
  ["để 4.1 nhé", to("PriceLowered", "4.1"), sale(), "PriceLowered", TY(4.1), "save"],
  ["lên 4 tỷ rưỡi nhé", to("PriceRaised", "4 tỷ rưỡi"), sale(), "PriceRaised", TY(4.5), "save"],
  ["giá mới 4 tỷ 1", to("PriceNew", "4 tỷ 1"), sale(), "PriceLowered", TY(4.1), "save"],
  ["giá mới 4 tỷ 3", to("PriceNew", "4 tỷ 3"), sale(), "PriceRaised", TY(4.3), "save"],
  ["bỏ 4 tỷ 2, để 4 tỷ", to("PriceLowered", "4 tỷ"), sale(), "PriceLowered", TY(4), "save"],
  ["giảm còn 11tr5 nhé", to("PriceLowered", "11tr5"), lease(), "PriceLowered", TR(11.5), "save"],
  ["lên 13 đi em", to("PriceRaised", "13"), lease(), "PriceRaised", TR(13), "save"],
  ["vẫn 4 tỷ 2 nhé", KEPT, sale(), "PriceKept", null, "save"],
  ["còn nha", KEPT, sale(), "PriceKept", null, "save"],
  ["nhận cọc 200tr rồi", to("Deposited"), sale(), "Deposited", null, "review"],
  ["cho thuê được rồi em", to("SoldElsewhere"), lease(), "SoldElsewhere", null, "review"],
  ["giữ giá, thứ hai tới xem nhà", KEPT, sale(), "PriceKept", null, "save"],
  ["bên chị vẫn bán đúng giá cũ nha", KEPT, sale(), "PriceKept", null, "save"],
  ["không giảm giữ giá nhé", KEPT, sale(), "PriceKept", null, "save"],
  ["không được em, giữ giá nhé", KEPT, sale(), "PriceKept", null, "save"],
  ["ba năm nữa mới bán, giữ giá", KEPT, sale(), "PriceKept", null, "save"],
  ["năm sau vẫn giữ giá", KEPT, sale(), "PriceKept", null, "save"],
  ["giữ giá, 9 giờ sáng qua nhé", KEPT, sale(), "PriceKept", null, "save"],
  ["để 4 tỷ nữa thôi", to("PriceLowered", "4 tỷ"), sale(), "PriceLowered", TY(4), "save"],
  ["để 4 tỷ, 9h anh gọi", to("PriceLowered", "4 tỷ"), sale(), "PriceLowered", TY(4), "save"],
  ["năm tới vẫn giữ giá", KEPT, sale(), "PriceKept", null, "save"],
  ["giữ giá, 8 tối anh gọi", KEPT, sale(), "PriceKept", null, "save"],
  ["giữ giá, một tí anh gửi sổ", KEPT, sale(), "PriceKept", null, "save"],
  ["căn 75m2 vẫn giữ giá", KEPT, sale(), "PriceKept", null, "save"],
  ["còn 11tr 1 tháng nhé", to("PriceLowered", "11tr"), lease(), "PriceLowered", TR(11), "save"],
  ["S1.01 0905 4,1 tỷ nhé", to("PriceLowered", "4,1 tỷ"), sale(), "PriceLowered", TY(4.1), "save"],
  ["để 4 tỷ từ hôm nay", to("PriceLowered", "4 tỷ"), sale(), "PriceLowered", TY(4), "save"],
] as const;

describe("a clean sentence becomes an offer", () => {
  it.each(CLEAN)("«%s»", (text, raw, unit, outcome, price, press) => {
    expect(offered(raw, burst(text), unit)).toMatchObject({
      outcome,
      from: unit.listPrice,
      to: price,
      press,
    });
  });

  it("asks for a look past twenty percent, and not at twenty", () => {
    const five = sale({ listPrice: TY(5) });
    expect(offered(to("PriceLowered", "4 tỷ"), burst("để 4 tỷ nhé"), five)).toMatchObject({
      press: "save",
    });
    expect(offered(to("PriceLowered", "3 tỷ 995"), burst("để 3 tỷ 995 nhé"), five)).toMatchObject({
      press: "review",
    });
    expect(offered(to("PriceRaised", "6 tỷ"), burst("để 6 tỷ nhé"), five)).toMatchObject({
      press: "save",
    });
    expect(offered(to("PriceRaised", "6 tỷ 005"), burst("để 6 tỷ 005 nhé"), five)).toMatchObject({
      press: "review",
    });
  });
});

/** kind → [the owner's words, what the wrong machine says, the company's words before]. */
const STOPPED: Record<string, [string, RawReply, string[]?][]> = {
  "a price that is not in the words": [
    ["giảm chút đi em", to("PriceLowered", "4 tỷ")],
    ["để giá cũ", to("PriceLowered", "3 tỷ 9")],
    ["ok em", to("PriceLowered", "4 tỷ"), ["4 tỷ được không chị?"]],
    ["để 4 tỷ 1", to("PriceLowered", null)],
  ],
  "price cut short": [
    ["để 4 tỷ 1 nhé", to("PriceLowered", "4 tỷ")],
    ["4ty1 di em", to("PriceLowered", "4ty")],
    ["từ nay để 4 tỉ mốt", to("PriceLowered", "4 tỉ")],
    ["để 3 tỷ chín nhé", to("PriceLowered", "3 tỷ")],
    ["để 4 tỷ rươi", to("PriceLowered", "4 tỷ")],
    ["để 4 tỷ rưõi", to("PriceLowered", "4 tỷ")],
    ["để 4 tỷ rữơi", to("PriceLowered", "4 tỷ")],
    ["để 4 tỷ rười", to("PriceLowered", "4 tỷ")],
    ["để 4 tỷ môt", to("PriceLowered", "4 tỷ")],
    ["để 4 tỷ 1 sáng mai đăng", to("PriceLowered", "4 tỷ")],
    ["để 4 tỷ 1 chiều nay", to("PriceLowered", "4 tỷ")],
    ["để 4 tỷ 1 tối nay", to("PriceLowered", "4 tỷ")],
    ["để 4 tỷ 1 giờ luôn", to("PriceLowered", "4 tỷ")],
    ["4 tỷ 1% hoa hồng", to("PriceLowered", "4 tỷ 1")],
    ["để 4 tỷ  1 nhé", to("PriceLowered", "4 tỷ")],
    ["4 tỷ,1", to("PriceLowered", "4 tỷ")],
    ["4ty.1", to("PriceLowered", "4ty")],
    ["3 tỷ-9", to("PriceLowered", "3 tỷ")],
    ["4ty1xx", to("PriceLowered", "4ty")],
    ["4 tỷ, một trăm", to("PriceLowered", "4 tỷ")],
    ["để 4 rưỡi nhé", to("PriceLowered", "4")],
    ["4 tỷ 1 rưỡi", to("PriceLowered", "4 tỷ 1")],
    ["4 phẩy 1", to("PriceLowered", "4")],
    ["để 3 950 triệu nhé", to("PriceLowered", "950 triệu")],
    ["để 4 tỷ\n1 nhé", to("PriceLowered", "4 tỷ")],
    ["3.950.000.000 nhé", to("PriceLowered", "3.950")],
  ],
  "two new prices": [
    ["4 tỷ, khách nhanh 3.9 ngày mai ký", to("PriceLowered", "4 tỷ")],
    ["để 4 tỷ, à còn3.9 thôi", to("PriceLowered", "4 tỷ")],
    ["để 4 tỷ à không, ba chín", to("PriceLowered", "4 tỷ")],
    ["để 3,9-4 tỷ nhé", to("PriceLowered", "4 tỷ")],
    ["3,9/4 tỷ", to("PriceLowered", "4 tỷ")],
    ["để 4 tỷ 1, à ba tỷ chín", to("PriceLowered", "4 tỷ 1")],
    ["để 4 tỷ hay 4 tỷ 1", to("PriceLowered", "4 tỷ")],
    ["giá mới 3t9, 3t8", to("PriceLowered", "3t8")],
    ["đăng 4 tỷ 1", to("PriceLowered", "4 tỷ 1 4 tỷ")],
    ["đăng 4t1 còn 4 tỷ là anh chốt", to("PriceLowered", "4t1")],
  ],
  "a word that makes it a floor or a condition": [
    ["thấp nhứt 4 tỷ", to("PriceLowered", "4 tỷ")],
    ["tối đa 4 tỷ", to("PriceLowered", "4 tỷ")],
    ["tối đa là 4 tỷ", to("PriceLowered", "4 tỷ")],
    ["cọc 4,3 tỷ", to("PriceRaised", "4,3 tỷ")],
    ["thấp nhất 4 tỷ em", to("PriceLowered", "4 tỷ")],
    ["4 tỷ trở xuống", to("PriceLowered", "4 tỷ")],
    ["4 tỷ gì đó em", to("PriceLowered", "4 tỷ")],
    ["4 tỷ đổ lại", to("PriceLowered", "4 tỷ")],
    ["ít  nhất 4 tỷ", to("PriceLowered", "4 tỷ")],
    ["tối\nthiểu 4 tỷ", to("PriceLowered", "4 tỷ")],
    ["gần 4 tỷ em", to("PriceLowered", "4 tỷ")],
    ["trên 4 tỷ nhé", to("PriceLowered", "4 tỷ")],
    ["cỡ 4 tỷ", to("PriceLowered", "4 tỷ")],
    ["dưới 4.2 không bán", KEPT],
    ["dưới 4 tỷ anh không bán", to("PriceLowered", "4 tỷ")],
    ["ít nhất 4 tỷ nhé", to("PriceLowered", "4 tỷ")],
    ["toi thieu 4 ty", to("PriceLowered", "4 ty")],
    ["nếu khách nhanh thì 4 tỷ", to("PriceLowered", "4 tỷ")],
    ["tầm 4 tỷ gì đó", to("PriceLowered", "4 tỷ")],
    ["chung 4 ty em", to("PriceLowered", "4 ty")],
    ["4 mấy thôi em", to("PriceLowered", "4")],
    ["4 tỷ hoặc hơn", to("PriceLowered", "4 tỷ")],
    ["khoảng 4 tỷ em", to("PriceLowered", "4 tỷ")],
    ["4 tỷ trở lên nhé", to("PriceLowered", "4 tỷ")],
    ["trên 4 tỷ 2, dưới 4 tỷ 2 không bán", KEPT],
  ],
  "kept, while another price is said": [
    ["hạ 4.1 ngày mai đăng", KEPT],
    ["để 4.1 căn 0905", KEPT],
    ["giá4.1 nhé", KEPT],
    ["để bốn rưỡi nhé", KEPT],
    ["để ba nhé", KEPT],
    ["vẫn vậy, 4 tỉ mốt nhé", KEPT],
    ["giữ như cũ, năm tỷ hai", KEPT],
    ["để tỷ hai nhé", KEPT],
    ["để 3 950 000 000", KEPT],
    ["4 tỷ 2 rưỡi", KEPT],
    ["giữ giá, 7 nhé", KEPT],
    ["ừ, 4 tỷ nhé", KEPT],
    ["vẫn vậy, bớt 100tr thôi", KEPT],
    ["giữ nhé, 4.1", KEPT],
  ],
  "kept, in answer to a price the company offered": [
    ["ok em", KEPT, ["4 tỷ được không chị?"]],
    ["ừ em", KEPT, ["Khách trả 4 tỷ ạ", "dạ em cảm ơn"]],
    ["đc em", KEPT, ["để 4 tỉ mốt nhé anh"]],
    ["thôi ko giữ giá nữa em", KEPT, ["Khách trả 4 tỷ được không chị?"]],
    ["ko giữ giá nữa em", KEPT],
    ["bỏ giá cũ đi em", KEPT, ["Khách trả 4 tỷ được không chị?"]],
    ["chị ok, giữ giá nhé", KEPT, ["Khách trả 4 tỷ được không chị?"]],
    ["thôi cũng được, giữ giá nhé em", KEPT, ["Khách trả 4 tỷ được không chị?"]],
    ["ok giữ giá đó nhé", KEPT, ["4 tỷ được không chị?"]],
    ["giữ giá này đi em", KEPT, ["Khách trả bốn tỷ chị ạ"]],
  ],
  "the wrong way": [
    ["hạ xuống 4 tỷ 5", to("PriceLowered", "4 tỷ 5")],
    ["tăng lên 4 tỷ", to("PriceRaised", "4 tỷ")],
    ["đổi thành 4 tỷ 2", to("PriceNew", "4 tỷ 2")],
  ],
  "a unit code that is not this owner's here": [
    ["căn 1508 vẫn vậy nhé", KEPT],
    ["S2.05-1010 giữ giá", KEPT],
    ["A1205 bán rồi em", to("SoldElsewhere")],
    ["1203 nhận cọc rồi", to("Deposited")],
    ["S1.02 0905 giữ giá", KEPT],
    ["tòa S1.02 căn 0905 giữ giá", KEPT],
    ["0905 toà S1.02 giữ giá", KEPT],
    ["S1.02 - 0905 giữ giá", KEPT],
    ["căn B2 0905 giữ giá", KEPT],
    ["căn 0905 toà số 5 giữ giá", KEPT],
    ["căn 0905 tòa T5 giữ giá", KEPT],
    ["tòa B căn 0905 giữ giá", KEPT],
    ["tòa 5 căn 0905 giữ giá", KEPT],
    ["S1.02 giữ giá nhé", KEPT],
    ["còn nha", KEPT, ["Căn S2.05-1010 còn không ạ?"]],
  ],
};

describe("what code stops, whatever the machine answers", () => {
  const cases = Object.entries(STOPPED).flatMap(([kind, all]) =>
    all.map(([text, raw, before]) => ({ kind, text, raw, before })),
  );
  it.each(cases)("$kind: «$text»", ({ kind, text, raw, before }) => {
    expect(offered(raw, burst(text, before)), kind).toBeNull();
  });

  it("holds at least three sentences of each kind", () => {
    for (const [kind, cases] of Object.entries(STOPPED))
      expect(cases.length, kind).toBeGreaterThanOrEqual(3);
  });

  it("offers nothing on a unit touched after the owner wrote", () => {
    const at = (ms: number) => sale({ changedAt: new Date(WROTE.getTime() + ms) });
    expect(offered(KEPT, burst("còn nha"), at(-1))).not.toBeNull();
    expect(
      offered(KEPT, burst("còn nha"), at(1)),
      "suggested on a listing changed since",
    ).toBeNull();
  });

  it("takes the owner's own words for the old price, whatever was offered", () => {
    const asked = ["Khách trả 4 tỷ được không chị?"];
    for (const said of ["ko em, vẫn giữ giá nhé", "giá cũ thôi em", "4 tỷ 2 nhé em"])
      expect(offered(KEPT, burst(said, asked)), said).toMatchObject({ outcome: "PriceKept" });
  });

  it("does not take a sum to take off for a new price", () => {
    expect(offered(to("PriceLowered", "2 triệu"), burst("giảm 2 triệu nhé"), lease())).toBeNull();
  });

  it("takes a bare number for a price only beside the price of the unit", () => {
    const bare = to("PriceLowered", "4.1");
    expect(offered(bare, burst("để 4.1 nhé"), sale())).toMatchObject({ to: TY(4.1) });
    expect(
      offered(bare, burst("để 4.1 nhé"), sale({ listPrice: TY(9) })),
      "a bare number far from the price was offered",
    ).toBeNull();
  });

  // The same words with what they do say: it is the wrong answer that was stopped above, not the sentence.
  it.each<[string, RawReply, string, number | null, string[]?]>([
    ["để 4 tỷ 1", to("PriceLowered", "4 tỷ 1"), "PriceLowered", TY(4.1)],
    ["để giá cũ", KEPT, "PriceKept", null],
    ["hạ xuống 4 tỷ 5", to("PriceRaised", "4 tỷ 5"), "PriceRaised", TY(4.5)],
    ["tăng lên 4 tỷ", to("PriceLowered", "4 tỷ"), "PriceLowered", TY(4)],
  ])("offers «%s» once the machine reads it right", (text, raw, outcome, price, before) => {
    expect(Object.values(STOPPED).flatMap((all) => all.map(([words]) => words))).toContain(text);
    expect(offered(raw, burst(text, before))).toMatchObject({ outcome, to: price });
  });

  it("offers no price on a unit without one", () => {
    const bare = sale({ listPrice: null });
    expect(offered(KEPT, burst("còn nha"), bare)).toBeNull();
    expect(offered(to("PriceLowered", "4 tỷ"), burst("để 4 tỷ"), bare)).toBeNull();
    expect(offered(to("Deposited"), burst("cọc rồi em"), bare)).not.toBeNull();
  });
});

describe("which outcome fits which status", () => {
  const STATUSES = ["Incomplete", "Active", "Pending", "Hold", "Closed", "Withdrawn"] as const;
  const FIT = new Set(
    [
      [
        "Active",
        "PriceKept PriceLowered PriceRaised Deposited SoldElsewhere OwnerPaused OwnerChangedMind",
      ],
      ["Pending", "DepositFell SoldElsewhere OwnerChangedMind"],
      ["Hold", "OwnerResumed StillPaused OwnerChangedMind"],
    ].flatMap(([status, outcomes]) => outcomes!.split(" ").map((o) => `${status} ${o}`)),
  );
  const cells = OWNER_CALL_OUTCOMES.flatMap((outcome) =>
    STATUSES.map((status) => [status, outcome] as const),
  );

  it("answers all ninety cells as the design's table does", () => {
    expect(cells).toHaveLength(90);
    expect(FIT.size).toBe(13);
    for (const [status, outcome] of cells) {
      const price =
        outcome === "PriceLowered" ? "4 tỷ" : outcome === "PriceRaised" ? "4 tỷ 5" : null;
      const raw = { outcome, priceWords: price } as RawReply;
      const got = offered(raw, burst(price ? `để ${price}` : "vậy nhé"), sale({ status }));
      expect(got !== null, `outcome not allowed for status: ${status} ${outcome}`).toBe(
        FIT.has(`${status} ${outcome}`),
      );
    }
  });

  it("opens the panel for every outcome that moves the unit, and for no other", () => {
    for (const [status, outcomes] of Object.entries(SUGGESTED_BY_STATUS))
      for (const outcome of outcomes) {
        const price =
          outcome === "PriceLowered" ? "4 tỷ" : outcome === "PriceRaised" ? "4 tỷ 5" : null;
        expect(
          offered(
            { outcome, priceWords: price },
            burst(price ? `để ${price}` : "vậy nhé"),
            sale({ status: status as UnitFacts["status"] }),
          ),
          outcome,
        ).toMatchObject({ press: outcome in OUTCOME_TARGET ? "review" : "save" });
      }
  });

  it("suggests nothing a call could not have, a raised price apart", () => {
    for (const [status, outcomes] of Object.entries(SUGGESTED_BY_STATUS))
      for (const outcome of outcomes)
        if (outcome !== "PriceRaised")
          expect(outcomeFits(status as UnitFacts["status"], outcome), `${status} ${outcome}`).toBe(
            true,
          );
  });
});

/**
 * «ok em» is the one case the approved words of E2 name, so it stays in the measure; and it stands in comments of two files the hash
 * of the reading covers, never in what the machine is told (_acceptance/tra-loi-thanh-ket-qua-goi/decisions.jsonl). Nothing else
 * may join it.
 */
const NAMED = ["ok em"];

describe("the product does not know the tests' sentences", () => {
  it("holds none of them in src/", () => {
    const root = resolve(import.meta.dirname, "../src");
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((f) => {
        const p = join(dir, f);
        if (statSync(p).isDirectory()) return files(p);
        return /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) ? [p] : [];
      });
    // Every line, the comments and the instruction to the machine with them.
    const source = files(root)
      .map((f) => readFileSync(f, "utf8").toLowerCase())
      .join("\n");
    expect(source, "the source was not read").toContain("export function offersof(");
    const samples = JSON.parse(
      readFileSync("_acceptance/tra-loi-thanh-ket-qua-goi/evidence/mau-tin.json", "utf8"),
    ) as { reply: string[] }[];
    const sentences = [
      ...samples.map((m) => m.reply.join(" ")),
      ...Object.values(STOPPED).flatMap((cases) => cases.map(([text]) => text)),
      ...CLEAN.map(([text]) => text),
    ];
    expect(sentences.length).toBeGreaterThan(250);
    const known = [...new Set(sentences.filter((s) => source.includes(s.toLowerCase())))];
    expect(known, "a sentence of the measure stands in the source").toEqual(NAMED);
  });
});
