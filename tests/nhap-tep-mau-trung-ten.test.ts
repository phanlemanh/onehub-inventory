// Row NT-B, GH6 (AC-6): a template matches columns by header name, wherever they stand. Two columns of the file with
// the same name («Giá» twice) are never answered by the template alone: the first takes the template's target, the
// second reads its header too, and both into one target are blocked until a person picks (same-target). Asked by the
// supervisor G-1212-43 (a), when the owner weighs name over position for row 11's swapped-columns case.
import { describe, expect, it } from "vitest";

import { templateSignature } from "@/modules/company-config";
import { matchColumns, NO_CHOICES, type LayerView } from "@/modules/imports";

const rows = Array.from({ length: 12 }, (_, k) => [
  `A0${(k % 3) + 1}-1${k % 9}-0${(k % 8) + 1}`,
  String(9 + (k % 3)),
  String(8 + (k % 3)),
  `ghi ${k}`,
]);
const layer = (withTemplate: boolean): LayerView => ({
  labels: [],
  fields: [],
  aliases: [],
  templates: withTemplate
    ? [
        {
          id: "t1",
          signature: templateSignature(["Mã căn", "Giá", "Ghi chú"]),
          columns: [
            { standard: "Unit.unitNumber" },
            { standard: "Listing.listPrice" },
            { skip: true },
          ],
        },
      ]
    : [],
});

describe("two columns of one name under a template (GH6)", () => {
  it("both «Giá» are blocked as one target, with or without a template: a person picks, the machine does not", () => {
    for (const withTemplate of [false, true]) {
      const cols = matchColumns(
        ["Mã căn", "Giá", "Giá", "Ghi chú"],
        layer(withTemplate),
        NO_CHOICES,
        rows,
      );
      expect(
        [cols[1]!, cols[2]!].map((c) => [c.mark, c.why]),
        `template chose one «Giá» (template: ${withTemplate})`,
      ).toEqual([
        ["block", "same-target"],
        ["block", "same-target"],
      ]);
    }
  });

  it("control: the same columns in another order still take the template's targets by name", () => {
    const cols = matchColumns(
      ["Giá", "Ghi chú", "Mã căn"],
      layer(true),
      NO_CHOICES,
      rows.map((r) => [r[1]!, r[3]!, r[0]!]),
    );
    expect(cols.map((c) => [c.why, c.target])).toEqual([
      ["template", { standard: "Listing.listPrice" }],
      ["template", { skip: true }],
      ["template", { standard: "unitCode" }],
    ]);
  });
});
