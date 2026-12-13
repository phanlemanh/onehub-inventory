// Row 14a (ghi-cuoc-goi, AC-3): the head of the call mode reads the record the inventory page builds (recordsOf). The
// record carries the listing's raw fee condition and moments, and the head counts the days from them by the Vietnam
// calendar (UTC+7), whatever the machine's time zone.
import { describe, expect, it } from "vitest";

import { recordsOf } from "../src/app/(app)/inventory-view";
import { sampleInventoryData } from "../src/app/(app)/inventory-sample-data";
import { callHead } from "../src/modules/listings/ui/record-parts/call-mode-rules";

const VN_MIDNIGHT = "2026-12-11T17:00:00Z"; // 00:00 on the 12th in Vietnam
const BEFORE = "2026-12-11T16:59:00Z"; // 23:59 on the 11th in Vietnam

/** The sample company with its first current listing given these values, and that listing's id. */
function withListing(values: Record<string, unknown>) {
  const data = sampleInventoryData();
  const first = data.current[0]!;
  const changed = { ...first, ...values };
  return {
    id: first.id,
    data: { ...data, current: [changed, ...data.current.slice(1)] },
  };
}

/** The record's own entry for listing `id`. */
function entryOf(data: ReturnType<typeof sampleInventoryData>, id: string, now: Date) {
  const record = recordsOf(data, now)[id];
  expect(record, "dau-ngan: căn không có hồ sơ").toBeDefined();
  return record!.listings.find((l) => l.id === id)!;
}

describe("dau-ngan-tu-ho-so", () => {
  it("carries the listing's four raw values into the record", () => {
    const { id, data } = withListing({
      feeInclusion: "Included",
      originalEntryTimestamp: "2026-11-01T02:00:00Z",
      priceSetAt: "2026-12-01T02:00:00Z",
      lastConfirmedAt: BEFORE,
    });
    expect(entryOf(data, id, new Date(VN_MIDNIGHT))).toMatchObject({
      feeInclusion: "Included",
      originalEntryTimestamp: "2026-11-01T02:00:00Z",
      priceSetAt: "2026-12-01T02:00:00Z",
      lastConfirmedAt: BEFORE,
    });
  });

  it("counts the head's days by the Vietnam calendar from the record", () => {
    const { id, data } = withListing({
      originalEntryTimestamp: BEFORE,
      priceSetAt: BEFORE,
      lastConfirmedAt: BEFORE,
    });
    const at = (now: string) => callHead(entryOf(data, id, new Date(now)), new Date(now));
    for (const [now, days] of [
      ["2026-12-11T16:59:30Z", 0],
      [VN_MIDNIGHT, 1],
    ] as const) {
      const head = at(now);
      expect(
        [head.daysOnBoard, head.priceChangedDays, head.confirmedDays],
        `dau-ngan: ngày đếm theo múi giờ của máy lúc ${now}`,
      ).toEqual([days, days, days]);
    }
  });

  it("shows the fee condition the listing holds, and none when it has none", () => {
    for (const fee of ["Included", "Excluded"] as const) {
      const { id, data } = withListing({ feeInclusion: fee });
      const now = new Date(VN_MIDNIGHT);
      expect(callHead(entryOf(data, id, now), now).feeInclusion, `dau-ngan: phí ${fee}`).toBe(fee);
    }
    const { id, data } = withListing({ feeInclusion: undefined });
    const now = new Date(VN_MIDNIGHT);
    expect(callHead(entryOf(data, id, now), now).feeInclusion, "dau-ngan: phí khi không có").toBe(
      null,
    );
  });
});
