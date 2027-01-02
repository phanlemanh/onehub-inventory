// E1 of row NT-E (nap-tep-ai-de-xuat, AC-3, AC-4): what a press of «Đúng» would write into a new field of the company.
// Claude sees at most eight masked examples, so its list of choices is never the list of the field: the choices are
// read from the whole column of the file. Every case goes from a fake answer to the marked table, as the import does.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { LLMClient } from "@/ai/llm";
import { matchColumns, NO_CHOICES } from "@/modules/imports";
import { createImportsHandlers, type ImportsDeps } from "@/modules/imports/imports-http";
import { suggestFrom } from "@/modules/imports/suggest";
import { targetOf } from "@/modules/imports/suggestion";
import { markTable } from "@/modules/imports/table";

import { EMPTY_LAYER } from "../evals/nap-tep-ai/ban-lam";

const AT = 3;
const single = (name: string, options?: string[]) => ({
  custom: { name, kind: "single_select", ...(options ? { options } : {}) },
});

/** The guess the screen gets for a column of these cells, and what the model was shown of it. */
async function guessOf(header: string, cells: string[], meaning: unknown) {
  const headers = ["Mã căn", "Giá chào", "Diện tích", header];
  const rows = cells.map((c, i) => [`A-${1000 + i}`, `${2 + (i % 5)},5 tỷ`, `${68 + (i % 9)}`, c]);
  const columns = matchColumns(headers, EMPTY_LAYER, NO_CHOICES, rows);
  let shown = "";
  const client = {
    messages: {
      parse: async (params: unknown) => {
        shown = JSON.stringify(params);
        return {
          stop_reason: "end_turn",
          usage: { input_tokens: 1, output_tokens: 1 },
          parsed_output: { columns: [{ index: AT, meaning, reason: "Có căn cứ." }] },
        };
      },
    },
  } as unknown as LLMClient;
  const out = await suggestFrom({ columns, layer: EMPTY_LAYER }, rows, {
    client: () => client,
    log: () => undefined,
    timeoutMs: 1000,
  });
  expect(shown, "the column was not sent: the case proves nothing").toContain(header);
  return { suggestion: out[0], headers, rows };
}

/** The answer of the real door to a request that carries the pressed choice: every door of an import reads it alike. */
async function doorAnswer(headers: string[], rows: string[][], target: unknown) {
  const deps = {
    door: async () => ({ pool: {}, ctx: {} }),
    withCompany: async () => ({ columns: [], layer: EMPTY_LAYER }),
  } as unknown as ImportsDeps;
  const body = JSON.stringify({ headers, rows, choices: { columns: { [AT]: { target } } } });
  const req = new Request("http://localhost/api/v1/imports/suggest", { method: "POST", body });
  return (await createImportsHandlers(deps).suggest(req)).status;
}

/** The choices the new field gets, and how many cells of the column the person must still answer, after «Đúng». */
async function pressed(header: string, cells: string[], meaning: unknown) {
  const { suggestion, headers, rows } = await guessOf(header, cells, meaning);
  if (!suggestion) return null;
  const target = targetOf(suggestion.meaning);
  expect(await doorAnswer(headers, rows, target), "the door refuses the pressed choice").toBe(200);
  const table = markTable(
    { headers, rows },
    { layer: EMPTY_LAYER, today: "2026-12-16", units: new Map(), listed: new Set() },
    { ...NO_CHOICES, columns: { [AT]: { target } } },
  );
  return {
    options: "newField" in target ? target.newField.options : null,
    asked: table.cells.filter((row) => row[AT]!.mark === "ask").length,
  };
}

const cycle = (values: string[], count: number) =>
  Array.from({ length: count }, (_, i) => values[i % values.length]!);
const lots = (n: number) => Array.from({ length: n }, (_, i) => `L${i + 1}`);

describe("the choices of a suggested field come from the file", () => {
  it("fourteen values: all are choices though the model saw eight", async () =>
    expect(await pressed("Mã lô", cycle(lots(14), 42), single("Lô đất", lots(8)))).toEqual({
      options: lots(14),
      asked: 0,
    }));

  it("a column the model saw only as «[chữ]» gets its own words, never the mark", async () => {
    const views = ["nhìn ra hồ", "nhìn ra phố", "nhìn ra sông"];
    expect(await pressed("Loại view", cycle(views, 42), single("Hướng nhìn", ["[chữ]"]))).toEqual({
      options: views,
      asked: 0,
    });
  });

  it("a list that was already whole stays as the file writes it", async () =>
    expect(
      await pressed("Mã lô", cycle(["L1", "L2"], 12), single("Lô đất", ["L2", "L1", "L9"])),
    ).toEqual({ options: ["L1", "L2"], asked: 0 }));

  it("numbers are sorted as the three tiers sort them, and one spelling stands for its folds", async () => {
    expect(
      (await pressed("Loại x", cycle(["10", "9", "2"], 12), single("Hạng", ["10"])))?.options,
    ).toEqual(["2", "9", "10"]);
    expect(
      await pressed(
        "Loại x",
        cycle(["Loại hai", "loại HAI", " ", "#REF!", "L3"], 20),
        single("Hạng", ["L3"]),
      ),
    ).toEqual({ options: ["Loại hai", "L3"], asked: 0 });
  });
});

describe("the door takes every choice a press can make", () => {
  const words = (n: number) => "nhìn ra hồ lớn ".repeat(10).slice(0, n - 1) + "x";
  // Row nap-tep-cot-la-cho-bam-giu, AC-2: what the block offers goes in, so the door takes an option as long as a cell.
  it("control: the door refuses an option longer than a cell and takes one as long", async () => {
    const choice = (o: string) => ({
      newField: { name: "Hạng", kind: "single_select", options: [o] },
    });
    const at = (o: string) => doorAnswer(["Mã căn"], [["A-1"]], choice(o));
    const long = (n: number) => "nhìn ra hồ lớn ".repeat(200).slice(0, n - 1) + "x";
    expect([await at(long(2001)), await at(long(2000)), await at(words(41))]).toEqual([
      400, 200, 200,
    ]);
  });
  it("a value longer than the door takes drops the guess; at the limit it is kept", async () => {
    const of = (n: number) =>
      pressed("Loại x", cycle([words(n), "L1"], 12), single("Hạng", ["L1"]));
    expect(await of(41)).toBeNull();
    expect(await of(40)).toEqual({ options: [words(40), "L1"], asked: 0 });
  });
  it("a value that only its spaces make longer is kept, trimmed", async () =>
    expect(
      await pressed("Loại x", cycle([` ${words(40)}  `, "L1"], 12), single("Hạng", ["L1"])),
    ).toEqual({ options: [words(40), "L1"], asked: 0 }));
});

describe("a single choice that cannot be read from the file is dropped, so the three tiers keep the column", () => {
  const dropped: [string, string, string[], string[]][] = [
    ["thirty-one values", "Mã lô", cycle(lots(31), 62), cycle(lots(30), 62)],
    [
      "a phone number among the values",
      "Loại x",
      cycle(["L1", "0900 000 012"], 12),
      cycle(["L1", "L2"], 12),
    ],
    ["an account number", "Loại x", cycle(["L1", "1900 0000 0012"], 12), cycle(["L1", "L2"], 12)],
    ["a mail address", "Loại x", cycle(["L1", "mau@example.com"], 12), cycle(["L1", "L2"], 12)],
    ["a name after its title", "Loại x", cycle(["L1", "anh Mẫu"], 12), cycle(["L1", "L2"], 12)],
  ];
  for (const [what, header, bad, good] of dropped)
    it(`${what}; put right, it is kept`, async () => {
      expect(await pressed(header, bad, single("Hạng", ["L1"])), what).toBeNull();
      expect(await pressed(header, good, single("Hạng", ["L1"]))).not.toBeNull();
    });

  it("a value with personal data is found past the first spelling of its fold", async () =>
    expect(
      await pressed("Loại x", cycle(["L1", "anh mẫu", "anh Mẫu"], 12), single("Hạng", ["L1"])),
    ).toBeNull());

  // Names written without a capital are past the redaction rule, so notes must never become a list every member reads.
  it("a column of notes, where the values do not repeat as the three tiers ask of a list", async () => {
    const notes = [
      "hỏi chị mẫu sau",
      "bác mẫu ở tầng 5",
      "vợ anh mẫu bận",
      "gọi lại chiều",
      "giữ sổ",
      "đã xem",
    ];
    const meaning = single("Trạng thái xem", ["[chữ]"]);
    expect(await pressed("Ghi chú", notes, meaning)).toBeNull();
    expect(await pressed("Ghi chú", cycle(notes, 2 * notes.length - 1), meaning)).toBeNull();
    const words = ["đã xem", "chưa xem", "giữ chỗ"];
    expect(await pressed("Ghi chú", cycle(words, 5), meaning)).toBeNull();
    expect(await pressed("Ghi chú", cycle(words, 6), meaning)).toEqual({
      options: words,
      asked: 0,
    });
  });

  it("a column with no value, or nothing but formula errors", async () => {
    expect(await pressed("Hướng BC", cycle(["", " "], 12), single("Hạng", ["L1"]))).toBeNull();
    expect(await pressed("Loại x", cycle(["#REF!"], 12), single("Hạng", ["L1"]))).toBeNull();
    expect(
      await pressed("Loại x", cycle(["#REF!", "L1"], 12), single("Hạng", ["L1"])),
    ).not.toBeNull();
  });

  it("a column about a person, whatever it holds", async () => {
    expect(await pressed("Khách nào", cycle(["L1", "L2"], 12), single("Hạng", ["L1"]))).toBeNull();
    expect(
      await pressed("Loại nào", cycle(["L1", "L2"], 12), single("Hạng", ["L1"])),
    ).not.toBeNull();
  });

  it("an answer without a list, as before the list was read from the file", async () => {
    for (const none of [single("Hạng"), single("Hạng", []), single("Hạng", ["L1", "l1"])])
      expect(await pressed("Mã lô", cycle(lots(14), 42), none)).toBeNull();
  });
});

describe("the name of a suggested field", () => {
  const cells = cycle(["L1", "L2"], 12);
  const named = async (name: string, kind: string) =>
    (
      await guessOf("Loại x", cells, {
        custom: { name, kind, options: kind === "text" ? [] : ["L1"] },
      })
    ).suggestion;
  for (const mark of ["[chữ]", "[Tên]", "[SĐT]", "[STK]", "[email]", "[TÊN]"])
    it(`never holds ${mark}`, async () => {
      expect(await named(`Ghi chú ${mark}`, "text")).toBeUndefined();
      expect(await named(`Ghi chú ${mark}`, "single_select")).toBeUndefined();
    });
  it("control: the same name without a mark is kept", async () =>
    expect((await named("Ghi chú riêng", "text"))?.meaning).toEqual({
      custom: { name: "Ghi chú riêng", kind: "text", options: [] },
    }));
});
