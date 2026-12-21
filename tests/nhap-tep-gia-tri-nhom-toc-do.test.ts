// NT-C2, S4-r5: reading a file costs the same per cell whatever the company keeps. The quick suite's 1200-world case went
// past its limit because each cell worked out the group key of every standard word, short spelling and company spelling
// again, and the redaction rule ran on every cell of the file. These cases count the calls, so the cost shows as a red
// case and not as a slow CI.
import { describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({ redact: 0, group: 0 }));
vi.mock("@/modules/imports/redact", async (original) => {
  const m = await original<typeof import("@/modules/imports/redact")>();
  return { ...m, redactCell: (raw: string) => ((calls.redact += 1), m.redactCell(raw)) };
});
vi.mock("@/modules/company-config", async (original) => {
  const m = await original<typeof import("@/modules/company-config")>();
  return { ...m, groupKey: (text: string) => ((calls.group += 1), m.groupKey(text)) };
});

import { label } from "@/modules/company-config";
import { markTable, NO_CHOICES, type LayerView } from "@/modules/imports";

const HEADERS = [
  "Mã căn",
  label("PropertySubType"),
  label("LegalStatus"),
  "Hoàn thiện",
  label("StandardStatus"),
];
// A known word, two spellings of it, the company's spelling, and one value nobody knows (it asks).
const KINDS = ["Căn hộ", "căn hộ.", "LK", "Biệt thự", "Kiểu lạ"];

const layerWith = (aliases: number): LayerView => ({
  labels: [],
  templates: [],
  fields: [
    {
      code: "hoan_thien",
      name: "Hoàn thiện",
      kind: "single_select",
      options: ["Thô", "Cơ bản", "Đầy đủ"],
    },
  ],
  aliases: Array.from({ length: aliases }, (_, i) => ({
    field: "Unit.propertySubType",
    raw: i === 0 ? "LK" : `kiểu ${i}`,
    value: "Townhouse",
  })),
});

const rowsOf = (n: number) =>
  Array.from({ length: n }, (_, i) => [
    `A-${i}`,
    KINDS[i % KINDS.length]!,
    i % 2 ? "Sổ hồng" : "sổ hồng.",
    i % 3 ? "Thô" : "thô",
    "Đang bán",
  ]);

/** The calls one reading of the file makes. */
function callsOf(rows: number, aliases: number) {
  const r = rowsOf(rows);
  const ctx = {
    layer: layerWith(aliases),
    today: "2026-12-18",
    listed: new Set<string>(),
    units: new Map(
      r.map((row) => [
        row[0]!.toLowerCase(),
        { kind: "catalog" as const, via: "catalog" as const, unitKeys: [`k-${row[0]}`] },
      ]),
    ),
  };
  calls.redact = 0;
  calls.group = 0;
  const table = markTable({ headers: HEADERS, rows: r }, ctx, NO_CHOICES);
  return { ...calls, table };
}

describe("reading a file costs the same per cell whatever the company keeps (S4-r5)", () => {
  it("the cells read as before: the company's spelling, the standard word and the question", () => {
    const { table } = callsOf(10, 40);
    expect(table.cells.slice(0, 5).map((row) => [row[1]!.mark, row[1]!.value])).toEqual([
      ["keep", "Condominium"],
      ["fixed", "Condominium"],
      ["fixed", "Townhouse"],
      ["keep", "Single Family Residence"],
      ["ask", null],
    ]);
    expect(table.questions.filter((q) => q.kind === "value")).toHaveLength(1);
  });

  it("the redaction rule runs once per spelling a question looks up, not once per cell", () => {
    const small = callsOf(500, 40).redact;
    const large = callsOf(2000, 40).redact;
    expect(large, "redaction runs on every cell of the file").toBe(small);
  });

  it("the company's spellings are read once per file, not once per cell", () => {
    const few = callsOf(2000, 1).group;
    const many = callsOf(2000, 201).group;
    // 200 more spellings are worth 200 more keys once; worked out again for each cell they cost 200 × 2000.
    expect(many - few, "group key worked out again for each entry").toBeLessThanOrEqual(200);
  });
});
