// Record ap-quyet-dinh-thiet-ke-0312, AC-10 (E19): design/decisions.yaml holds the row icon-sizes with the two sizes,
// the one exception the owner kept (the sort arrows of the ReUI grid's column header) and the owner's answer to Hỏi-2.
// The icons on the page are measured by tests/e2e-db/ap-0312.spec.ts («co bieu tuong»).
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

/** The text of one row of the design ledger, or "" when it is not there. */
export function ledgerRow(ledger: string, id: string): string {
  const start = ledger.indexOf(`  - id: ${id}\n`);
  if (start < 0) return "";
  const next = ledger.indexOf("\n  - id: ", start + 1);
  return ledger.slice(start, next < 0 ? undefined : next);
}

/** What the icon-sizes row fails to say, in words. */
export function iconRowProblems(row: string): string[] {
  if (!row) return ["design/decisions.yaml has no icon-sizes row"];
  return ["14 px", "16 px", "sort arrow", "d-20261203T030508Z-32"]
    .filter((w) => !row.includes(w))
    .map((w) => `icon-sizes row does not say ${w}`);
}

describe("the icon-sizes row (AC-10)", () => {
  it("says 14 px, 16 px, the sort arrow exception and the owner's answer", () => {
    expect(
      iconRowProblems(ledgerRow(readFileSync("design/decisions.yaml", "utf8"), "icon-sizes")),
    ).toEqual([]);
  });
  it("red direction: a ledger without the row, or a row without the exception, is named", () => {
    expect(iconRowProblems("")).toEqual(["design/decisions.yaml has no icon-sizes row"]);
    const row =
      '  - id: icon-sizes\n    source: "14 px and 16 px"\n    note: "d-20261203T030508Z-32"\n';
    expect(iconRowProblems(row)).toEqual(["icon-sizes row does not say sort arrow"]);
  });
});
