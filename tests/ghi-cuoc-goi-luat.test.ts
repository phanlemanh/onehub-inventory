// Row 14a (ghi-cuoc-goi), AC-1 and AC-3, pure rules of the call mode: how wide the record gets, when the four results
// stand in one row, the five facts at the head and the line of the last call. Run under TZ=America/Los_Angeles too: the
// day counts follow the Vietnam calendar, never the machine's time zone.
// Pinned red messages: «do-rong-12-o: …», «ket-qua-tu-672: …», «dau-ngan-10-o: …», «goi-lan-truoc-3-o: …».
import { describe, expect, it } from "vitest";

import {
  CALL_GRID_FLOOR,
  CALL_MAX_WIDTH,
  callAvailable,
  callWidth,
  PIN_MIN_WIDTH,
} from "@/components/candidate/record-pin";
import {
  callHead,
  lastCallLine,
  RESULT_ROW_MIN,
  resultColumns,
  type CallHeadListing,
} from "@/modules/listings/ui/record-parts/call-mode-rules";

describe("do-rong-12-o", () => {
  // The record before the call: floating, pinned at the default width, pinned at its widest. The call width depends on
  // the area only, so the three give the same width.
  const before = ["floating", "pinned", "pinned-widest"] as const;
  const cells = [800, 976, 1184, 1392].flatMap((area) => before.map((from) => ({ area, from })));

  it("has 12 cells", () => expect(cells).toHaveLength(12));

  it.each(cells)("area $area, from $from", ({ area }) => {
    const w = callWidth(area);
    expect(w, "do-rong-12-o: ngăn rộng quá 768").toBeLessThanOrEqual(CALL_MAX_WIDTH);
    expect(w, "do-rong-12-o: ngăn hẹp hơn 320").toBeGreaterThanOrEqual(PIN_MIN_WIDTH);
    expect(area - w, "do-rong-12-o: bảng còn dưới 480").toBeGreaterThanOrEqual(CALL_GRID_FLOOR);
    expect(callAvailable(area)).toBe(true);
  });

  it("gives the widths of the approved design", () => {
    expect([800, 976, 1184, 1392].map((a) => callWidth(a))).toEqual([320, 496, 704, 768]);
  });

  it("is not offered under an area of 800", () => {
    for (const area of [688, 700, 799])
      expect(callAvailable(area), `do-rong-12-o: Gọi mở ở vùng ${area}`).toBe(false);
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

describe("dau-ngan-10-o", () => {
  it("reads the five facts of a listing that has every date", () => {
    expect(callHead(full, NOW), "dau-ngan-10-o: năm dữ kiện sai").toEqual({
      askingPrice: 4_650_000_000,
      feeInclusion: "Included",
      daysOnBoard: 23,
      priceChangedDays: 12,
      confirmedDays: 3,
      completeness: { done: 4, missing: ["financing"] },
    });
  });

  it("says null for every date the listing does not have", () => {
    const bare: CallHeadListing = { listPrice: undefined, feeInclusion: undefined };
    expect(callHead(bare, NOW), "dau-ngan-10-o: mốc trống ra số").toEqual({
      askingPrice: null,
      feeInclusion: null,
      daysOnBoard: null,
      priceChangedDays: null,
      confirmedDays: null,
      completeness: {
        done: 0,
        missing: ["listPrice", "furnished", "legalStatus", "financing", "occupantType"],
      },
    });
  });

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
