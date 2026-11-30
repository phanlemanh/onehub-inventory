// Row 3c (lich-su-cua-can): on a sample grid the record's slots get no words table, so the history part reads no
// server and draws nothing (tests/e2e/ho-so-du-thong-tin.spec.ts, E8 «the record only reads»); live data keeps it.
import { describe, expect, it } from "vitest";

import type { FullRecordInput } from "./listing-record";
import { recordInputFor } from "./sample-record";

const FULL = {
  records: {},
  labels: {},
  words: { ListingHistory: "x" },
  keepers: {},
} as unknown as FullRecordInput;

describe("mau-khong-doc-may-chu", () => {
  it("a sample grid hands its record no words table, and keeps the rest", () => {
    const got = recordInputFor(FULL, false);
    expect(got && "words" in got, "mau-khong-doc-may-chu: còn bảng chữ").toBe(false);
    expect(got?.keepers).toBe(FULL.keepers);
    expect(got?.records).toBe(FULL.records);
  });
  it("live data keeps the words table as given", () => {
    expect(recordInputFor(FULL, true), "mau-khong-doc-may-chu: dữ liệu thật").toBe(FULL);
    expect(recordInputFor(undefined, false)).toBeUndefined();
  });
});
