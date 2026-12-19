// E1 of NT-C2 (nap-tep-gia-tri-theo-nhom): a cell reads by the group of its spelling, the spellings of one value make one
// question, and a free text of a standard field takes its group's spelling. Cases are written before the code.
import { describe, expect, it } from "vitest";

import { label } from "@/modules/company-config";
import { markTable, NO_CHOICES, type LayerView } from "@/modules/imports";

const TODAY = "2026-12-18";
const BASE: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const WITH_ALIAS: LayerView = {
  ...BASE,
  aliases: [{ field: "Unit.propertySubType", raw: "LK", value: "Townhouse" }],
};

const ctx = (rows: string[][], layer: LayerView = BASE) => ({
  layer,
  today: TODAY,
  units: new Map(
    rows.map((r) => [
      r[0]!.toLowerCase(),
      { kind: "catalog" as const, via: "catalog" as const, unitKeys: [`k-${r[0]}`] },
    ]),
  ),
  listed: new Set<string>(),
});

const subTypeHeader = label("PropertySubType");

describe("a cell reads by the group of its spelling (AC-1)", () => {
  it("the company's spelling with marks around it reads as the company's spelling", () => {
    const rows = [
      ["A-1", "LK."],
      ["A-2", "Lk-"],
      ["A-3", "LK GÓC"],
    ];
    const t = markTable(
      { headers: ["Mã căn", subTypeHeader], rows },
      ctx(rows, WITH_ALIAS),
      NO_CHOICES,
    );
    const got = t.cells.map((r) => [r[1]!.mark, r[1]!.value, r[1]!.why]);
    expect(got).toEqual([
      ["fixed", "Townhouse", "company-alias"],
      ["fixed", "Townhouse", "company-alias"],
      ["ask", null, "unknown-value"],
    ]);
  });

  it("a standard word written with marks reads as the standard word", () => {
    const word = label("SubTypeTownhouse");
    const rows = [["A-1", `${word.replace(" ", "-")}.`]];
    const t = markTable({ headers: ["Mã căn", subTypeHeader], rows }, ctx(rows), NO_CHOICES);
    expect([t.cells[0]![1]!.mark, t.cells[0]![1]!.value, t.cells[0]![1]!.why]).toEqual([
      "fixed",
      "Townhouse",
      "standard-folded",
    ]);
  });
});

const SELECT_LAYER: LayerView = {
  ...BASE,
  fields: [
    {
      code: "hoan_thien",
      name: "Hoàn thiện",
      kind: "single_select",
      options: ["Thô", "Cơ bản", "Đầy đủ", "Cao cấp"],
    },
  ],
};

const valueQuestions = (headers: string[], rows: string[][], layer: LayerView = BASE) =>
  markTable({ headers, rows }, ctx(rows, layer), NO_CHOICES).questions.flatMap((q) =>
    q.kind === "value" ? [q] : [],
  );

const column = (cells: string[]) => cells.map((c, i) => [`A-${i}`, c]);
const times = (raw: string, n: number) => Array.from({ length: n }, () => raw);

describe("one question for each group of spellings (AC-2)", () => {
  // Matrix: spelling shapes × kinds of closed column (standard set, own single choice).
  const shapes: [string, string[], string, number, number][] = [
    [
      "case, marks and spaces",
      ["Sổ hồng", "Sổ hồng", "Sổ hồng", "SỔ HỒNG", "sổ hồng.", "Sổ-hồng", "Sổ-hồng"],
      "Sổ hồng",
      7,
      3, // «SỔ HỒNG» shares the answer key of «Sổ hồng»
    ],
    ["a tie keeps the first spelling met", ["Lk-góc", "LK GÓC"], "Lk-góc", 2, 2],
    ["a trailing space is the same spelling", ["LK ", "LK"], "LK", 2, 1],
  ];
  const kinds: [string, string, LayerView][] = [
    ["standard set", subTypeHeader, BASE],
    ["own single choice", "Hoàn thiện", SELECT_LAYER],
  ];
  for (const [kindName, header, layer] of kinds)
    for (const [shapeName, cells, lead, total, spellings] of shapes)
      it(`${kindName}: ${shapeName}`, () => {
        const qs = valueQuestions(["Mã căn", header], column(cells), layer);
        expect(qs).toHaveLength(1);
        expect(qs[0]).toMatchObject({ raw: lead, cells: total });
        expect(qs[0]!.spellings ?? []).toHaveLength(spellings);
        expect(qs[0]!.spellings![0]!.raw).toBe(lead);
        expect(new Set(qs[0]!.spellings!.map((s) => s.raw)).size).toBe(spellings);
        expect(qs[0]!.options!.length).toBeGreaterThan(0);
      });

  it("no word is dropped: a longer spelling and a doubt stay their own questions", () => {
    const qs = valueQuestions(
      ["Mã căn", "Hoàn thiện"],
      column(["Thô ráp", "Bàn giao thô ráp", "LK", "LK GÓC", "Cơ bản?"]),
      SELECT_LAYER,
    );
    expect(qs.map((q) => q.raw)).toEqual([
      "Thô ráp",
      "Bàn giao thô ráp",
      "LK",
      "LK GÓC",
      "Cơ bản?",
    ]);
  });

  it("the same spelling in two columns makes two questions", () => {
    const rows = [["A-1", "LK", "LK"]];
    const qs = valueQuestions(["Mã căn", subTypeHeader, "Hoàn thiện"], rows, SELECT_LAYER);
    expect(qs.map((q) => q.column)).toEqual([1, 2]);
  });

  it("the options of a standard set are its words, in the set's order", () => {
    const qs = valueQuestions(["Mã căn", subTypeHeader], column(["LK"]));
    expect(qs[0]!.options).toEqual([
      { value: "Condominium", label: label("SubTypeCondominium") },
      { value: "Townhouse", label: label("SubTypeTownhouse") },
      { value: "Single Family Residence", label: label("SubTypeSingleFamily") },
      { value: "Unimproved Land", label: label("SubTypeLand") },
    ]);
  });

  it("each spelling answers by its own key", () => {
    const qs = valueQuestions(["Mã căn", subTypeHeader], column(["LK", "lk.", "L-K"]));
    expect(qs).toHaveLength(2);
    const lk = qs.find((q) => q.raw === "LK")!;
    expect(lk.spellings!.map((s) => s.key)).toEqual(["1|lk", "1|lk."]);
    expect(lk.key).toBe("1|lk");
  });

  it("six spellings of a group are all carried", () => {
    const cells = [...times("LK", 3), "Lk", "lk.", "LK-", "-LK", "(LK)"];
    const qs = valueQuestions(["Mã căn", subTypeHeader], column(cells));
    expect(qs).toHaveLength(1);
    expect(qs[0]!.spellings!.map((s) => s.cells)).toEqual([4, 1, 1, 1, 1]);
  });

  it("a doubt keeps its own question with no options", () => {
    const rows = [
      ["A-1", "45000"],
      ["A-2", "45.000"],
    ];
    const qs = valueQuestions(["Mã căn", "Giá"], rows);
    expect(qs.length).toBeGreaterThan(0);
    for (const q of qs) {
      expect(q.spellings).toBeUndefined();
      expect(q.options).toBeUndefined();
    }
  });
});

describe("a choice field made from the file takes one option per group (AC-4)", () => {
  const groupsWritten: [string, string[]][] = [
    ["Ráp", ["Ráp", "Ráp", "Ráp", "RÁP", "ráp.", "Ráp-"]],
    ["Cơ sở", ["Cơ sở", "Cơ sở", "cơ-sở", "CƠ SỞ.", "(Cơ sở)"]],
    ["Đủ món", ["Đủ món", "Đủ món", "đủ-món", "ĐỦ MÓN!"]],
    ["Sang", ["Sang", "Sang", "Sang", "sang.", "SANG-", "-sang"]],
  ];
  const cells = groupsWritten.flatMap(([, spellings]) => [...spellings, ...spellings]);

  it("has four options, each the spelling on most cells, and every cell reads its group's option", () => {
    const rows = column(cells);
    const t = markTable({ headers: ["Mã căn", "Mức giao"], rows }, ctx(rows), NO_CHOICES);
    const target = t.columns[1]!.target;
    expect(target && "newField" in target ? target.newField : null).toMatchObject({
      kind: "single_select",
      options: groupsWritten.map(([lead]) => lead),
    });
    const lead = (raw: string) => groupsWritten.find(([, s]) => s.includes(raw))![0];
    expect(t.cells.map((r) => r[1]!.value)).toEqual(cells.map(lead));
    expect(t.cells.every((r) => r[1]!.mark !== "ask")).toBe(true);
    expect(t.questions.filter((q) => q.kind === "value")).toHaveLength(0);
  });
});

describe("a free text of a standard field takes its group's spelling (AC-6, Hỏi-2)", () => {
  it("writes the spelling on most cells, keeps a doubt and another value as written, and asks nothing", () => {
    const cells = [...times("Sổ hồng", 5), "sổ hồng.", "Sổ-hồng", "Sổ hồng?", "HĐMB"];
    const rows = column(cells);
    const t = markTable({ headers: ["Mã căn", label("LegalStatus")], rows }, ctx(rows), NO_CHOICES);
    expect(t.cells.map((r) => [r[1]!.mark, r[1]!.value, r[1]!.why])).toEqual([
      ...times("x", 5).map(() => ["keep", "Sổ hồng", "text"]),
      ["fixed", "Sổ hồng", "group-spelling"],
      ["fixed", "Sổ hồng", "group-spelling"],
      ["keep", "Sổ hồng?", "text"],
      ["keep", "HĐMB", "text"],
    ]);
    expect(t.questions.filter((q) => q.kind === "value")).toHaveLength(0);
  });

  it("a column whose groups have one spelling each reads exactly as before", () => {
    const rows = column(["Sổ hồng", "Sổ hồng", "HĐMB"]);
    const t = markTable({ headers: ["Mã căn", label("LegalStatus")], rows }, ctx(rows), NO_CHOICES);
    expect(t.columns[1]!.facts).toBeUndefined();
  });
});

describe("the edges of a group (E1, red directions named)", () => {
  const raws = (cells: string[], header = subTypeHeader) =>
    valueQuestions(["Mã căn", header], column(cells)).map((q) => q.raw);

  it("a spelling with marks joins its group", () => {
    expect(raws(["Sổ hồng", "sổ hồng.", "Sổ-hồng"]), "variant asked apart").toEqual(["Sổ hồng"]);
  });

  it("a sign that changes meaning keeps its own group, while a full stop does not", () => {
    expect(raws(["Sổ hồng", "Sổ hồng?"]), "meaningful mark dropped").toEqual([
      "Sổ hồng",
      "Sổ hồng?",
    ]);
    expect(raws(["Sổ hồng", "Sổ hồng."]), "meaningful mark dropped").toEqual(["Sổ hồng"]);
    expect(raws(["> 2 tỷ", "< 2 tỷ"]), "meaningful mark dropped").toHaveLength(2);
  });

  it("a doubt about one cell never joins a group", () => {
    const rows = [
      ["A-1", "08/05/2026"],
      ["A-2", "08/05/2026."],
    ];
    const qs = valueQuestions(["Mã căn", "Diện tích"], rows);
    expect(qs.length).toBeGreaterThan(0);
    expect(
      qs.every((q) => q.spellings === undefined),
      "personal cell grouped",
    ).toBe(true);
  });
});
