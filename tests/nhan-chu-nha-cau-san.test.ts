import { describe, expect, test } from "vitest";

import type { Listing } from "@/generated/ontology";
import type { TodayItem, TodayReminder } from "@/modules/listings";
import { askSentence, askSentenceFor, type AskFacts } from "@/modules/workspace/ask-sentences";

// Row ZL-5 (nhan-chu-nha-tu-hom-nay), AC-3 / E3: the question already written when a list agent presses «Nhắn». Every
// sentence is typed out here from the table the owner chose (design.md, «Câu điền sẵn»), never built from parts.

const COMPANY = "[Tên sàn]";
const UNIT = "S1.01-0905";
const PRICE = { sale: 5_710_000_000, lease: 15_000_000 } as const;

const HELLO = "Chào anh chị, em ở sàn [Tên sàn].";
const PENDING = `${HELLO} Căn S1.01-0905 mình giao dịch tới đâu rồi ạ?`;
const HOLD_SALE = `${HELLO} Căn S1.01-0905 mình đang tạm ngừng bán. Giờ anh chị muốn bán lại chưa ạ?`;
const HOLD_LEASE = `${HELLO} Căn S1.01-0905 mình đang tạm ngừng cho thuê. Giờ anh chị muốn cho thuê lại chưa ạ?`;
const SALE = `${HELLO} Căn S1.01-0905 mình còn bán giá 5,71 tỷ không ạ? Có đổi gì anh chị nhắn em với ạ.`;
const SALE_BARE = `${HELLO} Căn S1.01-0905 mình còn bán không ạ? Có đổi gì anh chị nhắn em với ạ.`;
const LEASE = `${HELLO} Căn S1.01-0905 mình còn cho thuê giá 15 triệu/tháng không ạ? Có đổi gì anh chị nhắn em với ạ.`;
const LEASE_BARE = `${HELLO} Căn S1.01-0905 mình còn cho thuê không ạ? Có đổi gì anh chị nhắn em với ạ.`;

type Reason = "price-held" | "never-confirmed" | "Pending" | "Hold";
type Row = TodayItem | TodayReminder;

/** What must never reach the owner: each value of the sample unit that is not one of the four things is a marker. */
const MARKERS = {
  closePrice: 7_777_000_000,
  legalStatus: "MARK-LEGAL",
  financing: "MARK-FINANCING",
  listAgentFullName: "MARK-KEEPER",
  customFields: { note: "MARK-NOTE", owner: "MARK-OWNER", floorPrice: "MARK-FLOOR" },
} as const;
const HELD_DAYS = 4321;
const MARKED = /MARK-|7,77|7\.777|4321|4\.321|agent-a|l-001/u;

function listing(price: number | undefined, over: Partial<Listing> = {}): Listing {
  return {
    id: "l-001",
    companyId: "co-a",
    buildingName: "S1.01",
    unitNumber: UNIT,
    standardStatus: "Active",
    listAgentKey: "agent-a",
    version: 1,
    ...MARKERS,
    ...(price === undefined ? {} : { listPrice: price }),
    ...over,
  };
}

function row(reason: Reason, price: number | undefined, over: Partial<Listing> = {}): Row {
  if (reason === "Pending" || reason === "Hold") {
    const unit = listing(price, { standardStatus: reason, ...over });
    return { listing: unit, status: reason, days: HELD_DAYS, revealedAt: null };
  }
  const heldDays = reason === "price-held" ? HELD_DAYS : null;
  return { listing: listing(price, over), heldDays, reason, revealedAt: null };
}

const TABLE: readonly (readonly [Reason, "sale" | "lease", "priced" | "no price", string])[] = [
  ["price-held", "sale", "priced", SALE],
  ["price-held", "sale", "no price", SALE_BARE],
  ["price-held", "lease", "priced", LEASE],
  ["price-held", "lease", "no price", LEASE_BARE],
  ["never-confirmed", "sale", "priced", SALE],
  ["never-confirmed", "sale", "no price", SALE_BARE],
  ["never-confirmed", "lease", "priced", LEASE],
  ["never-confirmed", "lease", "no price", LEASE_BARE],
  ["Pending", "sale", "priced", PENDING],
  ["Pending", "sale", "no price", PENDING],
  ["Pending", "lease", "priced", PENDING],
  ["Pending", "lease", "no price", PENDING],
  ["Hold", "sale", "priced", HOLD_SALE],
  ["Hold", "sale", "no price", HOLD_SALE],
  ["Hold", "lease", "priced", HOLD_LEASE],
  ["Hold", "lease", "no price", HOLD_LEASE],
];

describe("the question already written for a row of Today", () => {
  test.each(TABLE)("%s, %s, %s", (reason, transaction, priced, sentence) => {
    const price = priced === "priced" ? PRICE[transaction] : undefined;
    const said = askSentenceFor(row(reason, price), COMPANY, transaction);
    expect(said, `${reason}, ${transaction}, ${priced}`).toBe(sentence);
  });

  test("nothing of the unit but its code and list price is in any sentence", () => {
    const seen = TABLE.map(([reason, transaction, priced]) => {
      const price = priced === "priced" ? PRICE[transaction] : undefined;
      return askSentenceFor(row(reason, price), COMPANY, transaction);
    }).filter((sentence) => MARKED.test(sentence));
    expect(seen).toEqual([]);
  });

  test("the markers are found when they are there", () => {
    expect(MARKED.test(JSON.stringify(row("price-held", PRICE.sale)))).toBe(true);
    expect(MARKED.test(`${SALE} ${MARKERS.listAgentFullName}`)).toBe(true);
  });

  test("a unit with no number gets no sentence, so the box opens empty and never asks with a gap", () => {
    const nameless = row("price-held", PRICE.sale, { unitNumber: undefined });
    expect(askSentenceFor(nameless, COMPANY, "sale")).toBe("");
    expect(askSentenceFor(row("Hold", undefined, { unitNumber: "  " }), COMPANY, "sale")).toBe("");
  });

  test("the price is written as Today writes it", () => {
    const facts: AskFacts = {
      company: COMPANY,
      unitCode: UNIT,
      transaction: "sale",
      listPrice: 850_000_000,
      task: "price",
    };
    expect(askSentence(facts)).toContain("còn bán giá 850 triệu không ạ?");
  });
});
