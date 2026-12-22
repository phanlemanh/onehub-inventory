// Row NT-S (nap-tep-trang-thai-da-giao-dich): a status cell of a file that says the unit is already dealt with. The words
// come from the contract, typed here by hand, never read from the code.
import { describe, expect, it } from "vitest";

import { LABELS } from "@/generated/labels";
import { saysDealt } from "@/modules/imports/deal-words";
import { createListings, type NewListing } from "@/modules/listings/create";
import { detailOf, wordsOf } from "@/modules/listings/ui/record-parts/history";

describe("which status cells say the unit is dealt with (AC-4, AC-5)", () => {
  it.each([
    "đã cọc",
    "cọc rồi",
    "đặt cọc",
    "deposit",
    "đang giao dịch",
    "đang thuê",
    "đã cho thuê",
    "đã thuê",
    "off market",
    "đã bán",
    "bán rồi",
    "sold",
    "cọc",
    "thuê",
    "off",
  ])("%s, in any case, with or without marks and punctuation", (word) => {
    const bare = word.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
    for (const cell of [word, word.toUpperCase(), bare, ` ${word}. `, `(${word})`])
      expect([cell, saysDealt(cell)]).toEqual([cell, true]);
  });

  it.each([
    "Đã cọc - gọi lại sau",
    "Khách đang thuê tới tháng 6",
    "Đang bán, đã cọc",
    "Available / sold",
    "Đã bán T11/2024",
    "Deposit paid",
    "Chưa cọc, đã bán",
    "Đang bán; cọc",
    "Đang bán - off",
    "Bán/Thuê",
  ])("a whole phrase in the cell or in one part of it: %s", (cell) => {
    expect(saysDealt(cell)).toBe(true);
  });

  it.each([
    "",
    "-",
    "Chưa cọc",
    "Không đặt cọc",
    "Chưa bán",
    "Cho thuê",
    "Đang cho thuê",
    "Còn hàng",
    "Đang bán",
    "Tạm ngừng",
    "Giữ chỗ",
    "Official",
    "Unsold",
    "Cọc tre",
  ])("anything else is not: %s", (cell) => {
    expect(saysDealt(cell)).toBe(false);
  });

  it("break: a phrase matched as a string of letters takes «Unsold» for sold", () => {
    expect("unsold".includes("sold")).toBe(true);
    expect(saysDealt("Unsold")).toBe(false);
  });
});

describe("the history of a unit keeps the status the file wrote (AC-3)", () => {
  const listing = (over: Partial<NewListing>): NewListing => ({
    id: "l-1",
    unit: { upi: "u-1" },
    listAgentUserId: "m-1",
    listAgentFullName: "[Tên]",
    standardStatus: "Incomplete",
    listPrice: null,
    feeInclusion: null,
    furnished: null,
    occupantType: null,
    withdrawnReason: null,
    legalStatus: null,
    financing: null,
    customFields: {},
    lastConfirmedAt: null,
    ...over,
  });
  /** What createListings hands the database as the changes of the events it writes. */
  const changesOf = async (runId: string | null, item: NewListing): Promise<unknown[]> => {
    const sent: unknown[] = [];
    const client = {
      query: async (text: string, params: unknown[] = []) => {
        if (/insert into listing_events/.test(text)) sent.push(...params);
        return { rows: [], rowCount: 1 };
      },
    };
    await createListings(client, "c-1", runId, [item]);
    return sent;
  };

  it("the creation carries the written status to its event, and only for a file", async () => {
    const written = JSON.stringify(await changesOf("run-1", listing({ statusWritten: "Đã cọc" })));
    expect(written).toContain("statusWritten");
    expect(written).toContain("Đã cọc");
    for (const none of [undefined, null, ""])
      expect(
        JSON.stringify(await changesOf("run-1", listing({ statusWritten: none }))),
      ).not.toContain("statusWritten");
    expect(
      JSON.stringify(await changesOf(null, listing({ statusWritten: "Đã cọc" }))),
    ).not.toContain("Đã cọc");
  });

  it("the line of the creation says it word for word, and says nothing without it", () => {
    const w = wordsOf(Object.fromEntries(Object.entries(LABELS).map(([c, l]) => [c, l.pref])));
    const line = (change: Record<string, unknown>) =>
      detailOf(
        {
          kind: "Created",
          change,
          actorRoles: ["ListAgent"],
          isMe: false,
          occurredAt: "2026-12-22T09:00:00.000Z",
          listingNumber: 1,
        },
        w,
      );
    expect(line({ source: "File", statusWritten: "ĐÃ cọc - gọi lại" })).toBe(
      "Trạng thái gốc: «ĐÃ cọc - gọi lại»",
    );
    expect(line({ source: "File" })).toBeUndefined();
    expect(line({ source: "Typed" })).toBeUndefined();
    expect(line({ source: "File", statusWritten: 3 })).toBeUndefined();
  });
});
