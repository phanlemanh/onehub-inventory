// Row 3i, AC-1 and AC-11: the property type, floor and direction columns take the company's own words like the other
// standard columns, and a field of the company never takes their names. The doors and the database are measured in
// tests/db/bang-hang-du-cot-ten-cot.db.test.ts; here are the lists every door reads and the rule itself.
import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";
import { checkFieldDraft } from "@/modules/company-config";
import { LABELABLE_CONCEPTS } from "@/modules/company-config/layer-types";
import { STANDARD_HEADER_CONCEPTS } from "@/modules/imports/targets";

/** The standard columns a company may give its own words, written here from the contract: eight of row 7e, three of 3i. */
const OWN_WORDS = [
  "Unit",
  "Building",
  "Subdivision",
  "StandardStatus",
  "ListPrice",
  "LivingArea",
  "BedroomsTotal",
  "PropertySubType",
  "UnitFloorLocation",
  "DirectionFaces",
  "LastConfirmedAt",
] as const;
const NEW = ["PropertySubType", "UnitFloorLocation", "DirectionFaces"] as const;

/** Says which column a list leaves out, by the name a person reads. */
function sameColumns(where: string, got: readonly string[]) {
  const missing = OWN_WORDS.filter((c) => !got.includes(c)).map((c) => label(c));
  if (missing.length > 0) throw new Error(`ten-cot-chuan: ${where} thiếu ${missing.join(", ")}`);
  expect([...got].sort(), where).toEqual([...OWN_WORDS].sort());
}

describe("ten-cot-chuan", () => {
  it("ten-cot-chuan: the words a company may change and the names a field may not take are the same eleven columns", () => {
    sameColumns("danh sách được đổi chữ", LABELABLE_CONCEPTS);
    sameColumns("tên cấm khi nạp tệp", STANDARD_HEADER_CONCEPTS);
    // Red twin: a list without the direction is named.
    expect(() =>
      sameColumns(
        "bản phá",
        OWN_WORDS.filter((c) => c !== "DirectionFaces"),
      ),
    ).toThrow("ten-cot-chuan: bản phá thiếu Hướng");
  });
});

describe("ten-truong-rieng", () => {
  const ctx = {
    liveFields: [
      { code: "huong", name: "Hướng" },
      { code: "ghi_chu", name: "Ghi chú" },
    ],
    labels: [],
    standardHeaders: OWN_WORDS.map((c) => label(c)),
  };
  const field = (name: string) => ({ name, kind: "text" as const, options: [] });

  it("ten-truong-rieng: refuses the three names in any case and spacing, and takes a name that only starts like one", () => {
    const spellings = NEW.flatMap((c) => {
      const name = label(c);
      return [name, name.toUpperCase(), `  ${name.toLowerCase().replace(" ", "   ")} `];
    });
    expect(spellings).toHaveLength(9);
    for (const name of spellings)
      expect(checkFieldDraft(field(name), ctx), `«${name}»`).toEqual(["name-taken"]);
    expect(checkFieldDraft(field("Tầng hầm"), ctx)).toEqual([]);
  });

  it("ten-truong-rieng: a field that had the name before keeps it, and no other field may take it", () => {
    expect(checkFieldDraft(field("Hướng"), ctx, "huong"), "giữ tên").toEqual([]);
    expect(checkFieldDraft(field("Hướng view"), ctx, "huong"), "đổi sang tên khác").toEqual([]);
    expect(checkFieldDraft(field("Tầng"), ctx, "huong"), "đổi sang tên cột khác").toEqual([
      "name-taken",
    ]);
    expect(checkFieldDraft(field("Hướng"), ctx, "ghi_chu"), "trường khác").toEqual(["name-taken"]);
  });
});
