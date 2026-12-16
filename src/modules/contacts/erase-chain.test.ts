// Row 18b, S4-r9 t7: how many numbers of merged contacts an erase must say nobody looked up. The query is measured on
// the database (tests/db/sua-go-xoa-du-lieu.db.test.ts); here the count alone, its reminder too many included.
import { describe, expect, it } from "vitest";

import { uncheckedOf, type MergedRow } from "./erase-chain";

const row = (phoneTail: string | null, phoneCount = 1, covered = false): MergedRow => ({
  phoneTail,
  phoneCount,
  covered,
});

describe("chuỗi gộp: the numbers of merged contacts nobody looked up", () => {
  const known = new Set(["012"]);
  it.each([
    ["no merged contact", [], 0],
    ["the contact kept was not edited since: it has them all", [row("011", 3, true)], 0],
    ["one number, ending as one looked up", [row("012")], 0],
    ["one number, ending as none", [row("011")], 1],
    ["two rows with the same lost number count once", [row("011"), row("011")], 1],
    ["two rows with two lost numbers", [row("011"), row("013")], 2],
    ["several numbers, the first looked up: the others may not be", [row("012", 3)], 2],
    ["several numbers, the first lost", [row("011", 2)], 2],
  ])("%s", (_name, merged, count) => {
    expect(uncheckedOf(merged, known)).toBe(count);
  });
});
