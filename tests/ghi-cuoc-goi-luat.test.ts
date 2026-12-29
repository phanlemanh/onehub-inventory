// decision:record-call-width
// Row 14a (ghi-cuoc-goi), AC-1 and AC-3, pure rules of the call mode: how wide the record gets, when the four results
// stand in one row, the five facts at the head and the line of the last call. Run under TZ=America/Los_Angeles too: the
// day counts follow the Vietnam calendar, never the machine's time zone.
// Pinned red messages: «do-rong-15-o: …», «ket-qua-tu-672: …», «dau-ngan-10-o: …», «goi-lan-truoc-3-o: …».
import { describe, expect, it } from "vitest";

import {
  CALL_GRID_FLOOR,
  CALL_MAX_WIDTH,
  callAvailable,
  callWidth,
  PIN_MAX_SHARE,
  PIN_MIN_WIDTH,
  clampPinWidth,
  recordWidth,
  widestPin,
} from "@/components/candidate/record-pin";
import {
  callHead,
  lastCallLine,
  RESULT_ROW_MIN,
  resultColumns,
  type CallHeadFacts,
  type CallHeadListing,
} from "@/modules/listings/ui/record-parts/call-mode-rules";

describe("do-rong-15-o", () => {
  // The record before the call: floating, pinned at the default width, pinned at its widest. The call width depends on
  // the area only, so the three give the same width. Below an area of 800 no record is pinned, and the call mode opens all
  // the same (row hom-nay-dung-khung-chung, decision 0024: one frame), at its floor of 320 over the rows.
  const before = ["floating", "pinned", "pinned-widest"] as const;
  const wide = [800, 976, 1184, 1392].flatMap((area) =>
    before.map((from) => ({ area, from, rows: CALL_GRID_FLOOR })),
  );
  // What is left of the rows beside the record: less than 480 there, and written out so that no width gives way unseen.
  const narrow = (
    [
      [688, 368],
      [700, 380],
      [799, 479],
    ] as const
  ).map(([area, rows]) => ({
    ...{ area, rows },
    from: "floating" as const,
  }));
  const cells = [...wide, ...narrow];

  it("has 15 cells", () => expect(cells).toHaveLength(15));

  // The column before the call, as the record panel builds it: the float's width (400 here), pinned at that width, or
  // pinned at its widest.
  const FLOAT = 400;
  const beforeOf = (from: (typeof before)[number], area: number) => ({
    held: false,
    pinned: from !== "floating",
    pinnedWidth: from === "pinned-widest" ? widestPin(area) : clampPinWidth(FLOAT, area),
    floatingWidth: FLOAT,
    area,
    room: area,
  });

  // The narrowest window with a record beside its rows, and one of each width of the approved design.
  const WINDOWS = [768, 1024, 1280, 1440] as const;

  it.each(cells)("area $area, from $from", ({ area, from, rows }) => {
    for (const window of WINDOWS)
      expect(callAvailable(window, area), `do-rong-15-o: Gọi không mở ở vùng ${area}`).toBe(true);
    const state = beforeOf(from, area);
    const w = recordWidth({ ...state, held: true });
    expect(w, `do-rong-15-o: độ rộng Gọi phụ thuộc trạng thái trước (${from})`).toBe(
      callWidth(area),
    );
    expect(w, "do-rong-15-o: ngăn rộng quá 768").toBeLessThanOrEqual(CALL_MAX_WIDTH);
    expect(w, "do-rong-15-o: ngăn rộng quá 3/5 vùng làm việc").toBeLessThanOrEqual(
      Math.round(area * PIN_MAX_SHARE),
    );
    expect(w, "do-rong-15-o: ngăn hẹp hơn 320").toBeGreaterThanOrEqual(PIN_MIN_WIDTH);
    expect(area - w, `do-rong-15-o: bảng còn dưới ${rows}`).toBeGreaterThanOrEqual(rows);
    if (area < 800) expect(w, "do-rong-15-o: vùng dưới 800 không ở sàn 320").toBe(PIN_MIN_WIDTH);
    // «Rời Gọi trả độ rộng cũ» is the panel's rule, not this pure function's: tests/e2e/ghi-cuoc-goi.spec.ts measures it
    // on the page (roi-goi-tra-do-rong). Compared here it would be a value against itself.
  });

  it("a phone records the call in its sheet: at 767 the call mode is not offered, at 768 it is", () => {
    for (const { area } of cells) {
      expect(callAvailable(767, area), `do-rong-15-o: Gọi mở ở cửa sổ 767, vùng ${area}`).toBe(
        false,
      );
      expect(callAvailable(360, area)).toBe(false);
      expect(callAvailable(768, area)).toBe(true);
    }
    // A record drawn without its frame has no rows beside it.
    expect(callAvailable(1440, 0)).toBe(false);
  });

  it("gives the widths of the approved design", () => {
    expect([800, 976, 1184, 1392].map((a) => callWidth(a))).toEqual([320, 496, 704, 768]);
    // Between 1200 and 1280 the three fifths are the smallest bound: 1240 → 744, not 760 (−480) nor 768.
    expect(callWidth(1240), "do-rong-15-o: vế 3/5 vùng làm việc không giữ").toBe(744);
  });
});

describe("ket-qua-tu-672", () => {
  it("puts the four results in one row from 672 on, two rows below", () => {
    expect(RESULT_ROW_MIN).toBe(672);
    for (const [w, cols] of [
      [464, 2],
      [671, 2],
      [672, 4],
      [768, 4],
    ] as const)
      expect(resultColumns(w), "ket-qua-tu-672: bốn nút một hàng ở ngăn hẹp hơn 672").toBe(cols);
  });
});

const NOW = new Date("2026-12-12T10:00:00Z"); // 17:00 in Vietnam

const full: CallHeadListing = {
  listPrice: 4_650_000_000,
  feeInclusion: "Included",
  originalEntryTimestamp: "2026-11-19T09:00:00+07:00",
  priceSetAt: "2026-11-30T09:00:00+07:00",
  lastConfirmedAt: "2026-12-09T09:00:00+07:00",
  furnished: "Furnished",
  legalStatus: "PinkBook",
  occupantType: "Owner",
};

const bare: CallHeadListing = { listPrice: undefined, feeInclusion: undefined };
const HEAD_FACTS = [
  {
    fact: "asking price",
    read: (h: CallHeadFacts) => [h.askingPrice, h.feeInclusion],
    have: [4_650_000_000, "Included"],
    none: [null, null],
  },
  { fact: "days on board", read: (h: CallHeadFacts) => h.daysOnBoard, have: 23, none: null },
  { fact: "price set", read: (h: CallHeadFacts) => h.priceChangedDays, have: 12, none: null },
  { fact: "confirmed", read: (h: CallHeadFacts) => h.confirmedDays, have: 3, none: null },
  {
    fact: "completeness",
    read: (h: CallHeadFacts) => h.completeness,
    have: { done: 4, need: 6, missing: ["propertySubType", "financing"] },
    none: {
      done: 0,
      need: 6,
      missing: [
        "propertySubType",
        "listPrice",
        "furnished",
        "legalStatus",
        "financing",
        "occupantType",
      ],
    },
  },
] as const;

describe("dau-ngan-10-o", () => {
  const cells = HEAD_FACTS.flatMap((f) => [
    { ...f, dates: "có mốc", listing: full, want: f.have },
    { ...f, dates: "không có mốc", listing: bare, want: f.none },
  ]);

  it("has 10 cells", () => expect(cells).toHaveLength(10));

  it.each(cells)("$fact, $dates", ({ fact, listing, read, want }) => {
    expect(read(callHead(listing, NOW)), `dau-ngan-10-o: ${fact} sai`).toEqual(want);
  });
});

describe("ranh-gioi-17-gio-utc", () => {
  it("counts a day at 17:00 UTC, the Vietnam midnight, not at the machine's midnight", () => {
    const confirmedAt = "2026-12-11T16:59:00Z"; // 23:59 on the 11th in Vietnam
    const head = (now: string) =>
      callHead({ ...full, lastConfirmedAt: confirmedAt }, new Date(now)).confirmedDays;
    expect(head("2026-12-11T16:59:30Z"), "dau-ngan-10-o: ngày đếm theo múi giờ của máy").toBe(0);
    expect(head("2026-12-11T17:00:00Z"), "dau-ngan-10-o: ngày đếm theo múi giờ của máy").toBe(1);
  });
});

describe("goi-lan-truoc-3-o", () => {
  it("says no call when there is none", () => {
    expect(lastCallLine(null, NOW)).toEqual({ kind: "none" });
  });

  it("gives the days, the outcome and the note of the last call", () => {
    expect(
      lastCallLine(
        { calledAt: "2026-12-09T08:00:00+07:00", outcome: "PriceKept", note: "Chủ hẹn cuối tháng" },
        NOW,
      ),
      "goi-lan-truoc-3-o: dòng gọi lần trước sai",
    ).toEqual({ kind: "call", days: 3, outcome: "PriceKept", note: "Chủ hẹn cuối tháng" });
  });

  it("gives no note when the reader may not see it", () => {
    expect(
      lastCallLine({ calledAt: "2026-12-12T08:00:00+07:00", outcome: "NoAnswer", note: null }, NOW),
    ).toEqual({ kind: "call", days: 0, outcome: "NoAnswer", note: null });
  });
});
