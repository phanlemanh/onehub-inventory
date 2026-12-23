// NT-C2, S4-r5: reading a file costs the same per cell whatever the company keeps. The quick suite's 1200-world case went
// past its limit because each cell worked out the group key of every standard word, short spelling and company spelling
// again, and the redaction rule ran on every cell of the file. These cases count the calls, so the cost shows as a red
// case and not as a slow CI. Row do-che-du-lieu-khi-nap: the count must also be above nothing, and a cell with a phone
// number must keep its own question, so the file goes red when the rule no longer runs. `calls.off` stands for that.
import { describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({ redact: 0, group: 0, off: false }));
vi.mock("@/modules/imports/redact", async (original) => {
  const m = await original<typeof import("@/modules/imports/redact")>();
  return {
    ...m,
    redactCell: (raw: string) => (calls.off ? raw : ((calls.redact += 1), m.redactCell(raw))),
  };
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

const PHONE = "0900 000 012";

const rowsOf = (n: number) =>
  Array.from({ length: n }, (_, i) => [
    `A-${i}`,
    KINDS[i % KINDS.length]!,
    i % 2 ? "Sổ hồng" : "sổ hồng.",
    i % 3 ? "Thô" : "thô",
    "Đang bán",
  ]);

/** The same file with a phone number typed as the kind of its second unit. */
const rowsWithPhone = (n: number) =>
  rowsOf(n).map((row, i) => (i === 1 ? [row[0]!, PHONE, ...row.slice(2)] : row));

/** The calls one reading of the file makes. */
function callsOf(rows: number, aliases: number, file = rowsOf) {
  const r = file(rows);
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

type Table = ReturnType<typeof callsOf>["table"];

/** What is wrong with the redaction counts of a small and a large file, or nothing. */
function redactionCostFault(small: number, large: number): string | undefined {
  if (small === 0 || large === 0) return "redaction never ran";
  return large === small ? undefined : "redaction runs on every cell of the file";
}

/** What is wrong with the question of the cell that holds a phone number, or nothing. */
function phoneFault({ questions }: Pick<Table, "questions">): string | undefined {
  const values = questions.filter((q) => q.kind === "value");
  if (values.some((q) => q.spellings?.some((s) => s.raw === PHONE))) return "personal cell grouped";
  const own = values.find((q) => q.raw === PHONE);
  if (!own) return "personal cell not asked";
  return own.spellings || own.options ? "personal cell grouped" : undefined;
}

/** The same reading with the redaction rule switched off, as if the file reading never called it. */
function withoutRule<T>(read: () => T): T {
  calls.off = true;
  try {
    return read();
  } finally {
    calls.off = false;
  }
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
    expect(redactionCostFault(small, large)).toBeUndefined();
  });

  it("the company's spellings are read once per file, not once per cell", () => {
    const few = callsOf(2000, 1).group;
    const many = callsOf(2000, 201).group;
    // 200 more spellings are worth 200 more keys once; worked out again for each cell they cost 200 × 2000.
    expect(many - few, "group key worked out again for each entry").toBeLessThanOrEqual(200);
  });

  it("a phone number in a closed column keeps its own question at both sizes", () => {
    const small = callsOf(500, 40, rowsWithPhone);
    const large = callsOf(2000, 40, rowsWithPhone);
    for (const { table } of [small, large]) expect(phoneFault(table)).toBeUndefined();
    expect(redactionCostFault(small.redact, large.redact)).toBeUndefined();
  });

  it("with the rule switched off, the cost check says redaction never ran", () => {
    const count = () => [callsOf(500, 40).redact, callsOf(2000, 40).redact] as const;
    expect(redactionCostFault(...withoutRule(count))).toBe("redaction never ran");
    const [small, large] = count();
    expect(redactionCostFault(small, large)).toBeUndefined();
    expect(redactionCostFault(small, small * 4)).toBe("redaction runs on every cell of the file");
  });

  it("with the rule switched off, the phone check says the cell was grouped", () => {
    const read = () => callsOf(500, 40, rowsWithPhone).table;
    expect(phoneFault(withoutRule(read))).toBe("personal cell grouped");
    const table = read();
    expect(phoneFault(table)).toBeUndefined();
    const questions = table.questions.filter((q) => q.kind !== "value" || q.raw !== PHONE);
    expect(questions).toHaveLength(table.questions.length - 1);
    expect(phoneFault({ questions })).toBe("personal cell not asked");
  });
});
