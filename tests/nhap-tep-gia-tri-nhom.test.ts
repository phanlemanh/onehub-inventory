// E1 of NT-C2 (nap-tep-gia-tri-theo-nhom): a cell reads by the group of its spelling, the spellings of one value make one
// question, and a free text of a standard field takes its group's spelling. Cases are written before the code.
import { describe, expect, it } from "vitest";

import { fold, label } from "@/modules/company-config";
import { NO_CHOICES, type LayerView } from "@/modules/imports";

import { markKept as markTable } from "./cot-cho";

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
  // Matrix written before the code (S4-r1 t9): the seven shapes of the contract's spelling axis × every kind of closed
  // column AC-2 names. «Chưa sổ đỏ» is written twice first, so it leads its group.
  const BASE_WORD = "Chưa sổ đỏ";
  const shapes: [string, string, boolean][] = [
    ["case", "CHƯA SỔ ĐỎ", true],
    ["tone marks", "Chua so do", true],
    ["spaces", "Chưa  sổ   đỏ", true],
    ["marks at the edge", "(Chưa sổ đỏ.)", true],
    ["marks in the middle", "Chưa-sổ-đỏ", true],
    ["one more word", "Chưa có sổ đỏ", false],
    ["an abbreviation", "CSĐ", false],
  ];
  const kinds: [string, string, LayerView][] = [
    ["status", label("StandardStatus"), BASE],
    ["withdrawn reason", label("WithdrawnReason"), BASE],
    ["direction", label("DirectionFaces"), BASE],
    ["unit type", subTypeHeader, BASE],
    ["fee", label("FeeInclusion"), BASE],
    ["furnished", label("Furnished"), BASE],
    ["occupant", label("OccupantType"), BASE],
    ["own single choice", "Hoàn thiện", SELECT_LAYER],
  ];
  for (const [kindName, header, layer] of kinds)
    for (const [shapeName, variant, together] of shapes)
      it(`${kindName}: ${shapeName} ${together ? "joins" : "stays apart from"} the group`, () => {
        const qs = valueQuestions(
          ["Mã căn", header],
          column([BASE_WORD, BASE_WORD, variant]),
          layer,
        );
        expect(
          qs.map((q) => [q.raw, q.cells]),
          together ? "variant asked apart" : "different words joined",
        ).toEqual(
          together
            ? [[BASE_WORD, 3]]
            : [
                [BASE_WORD, 2],
                [variant, 1],
              ],
        );
        for (const q of qs) expect(q.options!.length, "group without buttons").toBeGreaterThan(0);
      });

  // The kinds of column the contract names that have no buttons: a free text of a standard field reads its group's
  // spelling, a text field of the company keeps the words, a skipped column reads nothing.
  const TEXT_LAYER: LayerView = {
    ...BASE,
    fields: [{ code: "ghi_chu", name: "Ghi chú riêng", kind: "text", options: [] }],
  };
  it.each([
    ["a free text of a standard field", label("LegalStatus"), BASE, NO_CHOICES],
    ["a text field of the company", "Ghi chú riêng", TEXT_LAYER, NO_CHOICES],
    [
      "a skipped column",
      subTypeHeader,
      BASE,
      { ...NO_CHOICES, columns: { 1: { target: { skip: true as const } } } },
    ],
  ])("%s asks no group with buttons", (_, header, layer, choices) => {
    const rows = column([BASE_WORD, BASE_WORD, ...shapes.map(([, v]) => v)]);
    const qs = markTable(
      { headers: ["Mã căn", header], rows },
      ctx(rows, layer),
      choices,
    ).questions;
    expect(
      qs.filter((q) => q.kind === "value" && q.options !== undefined),
      "group without a closed set",
    ).toEqual([]);
  });

  it("the leading spelling is the one with most cells, and a tie keeps the first met", () => {
    const most = valueQuestions(["Mã căn", subTypeHeader], column(["lk.", "LK", "LK", "Lk-"]));
    expect(most.map((q) => [q.raw, q.cells])).toEqual([["LK", 4]]);
    expect(most[0]!.spellings!.map((s) => s.raw)).toEqual(["LK", "lk.", "Lk-"]);
    const tie = valueQuestions(["Mã căn", subTypeHeader], column(["Lk-góc", "LK GÓC"]));
    expect(tie.map((q) => q.raw)).toEqual(["Lk-góc"]);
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

  // The axis bordering row NT-C (S4-r1 t6): each pair below would share a group key, yet every cell that may hold
  // personal data or a doubt of NT-C keeps its own question, with no buttons and NT-C's reason.
  it.each([
    [
      "a phone number",
      subTypeHeader,
      ["0900 000 012", "0900.000.012"],
      ["unknown-value", "unknown-value"],
    ],
    [
      "a name",
      subTypeHeader,
      ["Nguyễn Văn An", "Nguyễn Văn An."],
      ["unknown-value", "unknown-value"],
    ],
    [
      "a price far from the rest",
      label("ListPrice"),
      ["300 tỷ", "300 tỷ."],
      ["price-far", "price-unread"],
    ],
    [
      "a cell Excel made a day",
      label("LivingArea"),
      ["08/05/2026", "08/05/2026."],
      ["excel-date", "number-unread"],
    ],
    [
      "a number read two ways",
      label("LivingArea"),
      ["1.500", "1.500."],
      ["number-two-ways", "number-unread"],
    ],
  ])("%s never joins a group", (_, header, cells, whys) => {
    const usual = header === label("ListPrice") ? ["3 tỷ", "3,1 tỷ", "2,9 tỷ", "3 tỷ"] : [];
    const qs = valueQuestions(["Mã căn", header], column([...usual, ...cells]));
    expect(
      qs.map((q) => [q.raw, q.why, q.spellings, q.options]),
      "personal cell grouped",
    ).toEqual(cells.map((c, i) => [c, whys[i], undefined, undefined]));
  });

  it("on one status column, a doubt of the status keeps its own question while an unknown word is grouped", () => {
    const qs = valueQuestions(
      ["Mã căn", label("StandardStatus")],
      column(["Đã bán", "đã bán.", "Đã cọc", "đã cọc."]),
    );
    expect(
      qs.map((q) => [q.raw, q.why, q.spellings?.length, q.options?.length]),
      "personal cell grouped",
    ).toEqual([
      ["Đã bán", "status-not-reachable", undefined, undefined],
      ["đã bán.", "status-not-reachable", undefined, undefined],
      ["Đã cọc", "unknown-value", 2, 4],
    ]);
  });

  it("the buttons of a status column are the statuses an import can set (S4-r2 t4)", () => {
    const qs = valueQuestions(["Mã căn", label("StandardStatus")], column(["Đã cọc", "đã cọc."]));
    expect(
      qs[0]!.options!.map((o) => o.value),
      "a button of a status the import cannot set",
    ).toEqual(["Incomplete", "Active", "Hold", "Withdrawn"]);
  });

  it("a personal cell and a group whose key is its spelling stay two questions (S4-r2 t5)", () => {
    // «Nguyễn Văn An» may be a name: asked alone. «nguyễn văn an.» is not masked, and its group key is the folded words
    // of the first one: it must not land in the first one's question, nor take it into its group.
    const qs = valueQuestions(
      ["Mã căn", label("Furnished")],
      column(["Nguyễn Văn An", "nguyễn văn an."]),
    );
    expect(
      qs.map((q) => [q.raw, q.spellings?.map((x) => x.raw), q.options?.length ?? 0]),
      "personal cell grouped",
    ).toEqual([
      ["Nguyễn Văn An", undefined, 0],
      ["nguyễn văn an.", ["nguyễn văn an."], qs[1]?.options?.length],
    ]);
    expect(qs[1]!.options!.length, "group without buttons").toBeGreaterThan(0);
  });

  // Round 3 findings t1, t4: two cells of a closed column that differ only in case fold to one answer key. The one in
  // lower case is not masked, yet its answer is the masked one's answer: it must not be grouped, and their one question
  // leads with the masked spelling, so the spelling sent with the answer is never a name in lower case (AC-1, AC-3).
  it.each([
    ["the masked cell first", ["Nguyễn Văn Mẫu", "nguyễn văn mẫu"]],
    ["the lower-case cell first", ["nguyễn văn mẫu", "Nguyễn Văn Mẫu"]],
  ])(
    "a cell sharing a masked cell's answer key is asked with it, out of every group (S4-r3 t1, t4): %s",
    (_, cells) => {
      const qs = valueQuestions(
        ["Mã căn", label("Furnished")],
        column([...cells, "NT cb", "nt-cb."]),
      );
      expect(
        qs.map((q) => [q.raw, q.cells, q.spellings?.map((x) => x.raw), q.options?.length ?? 0]),
        "a name in lower case was grouped, or asked apart from its masked twin",
      ).toEqual([
        ["Nguyễn Văn Mẫu", 2, undefined, 0],
        ["NT cb", 2, ["NT cb", "nt-cb."], qs[1]?.options?.length ?? -1],
      ]);
      expect(qs[1]!.options!.length, "the control group lost its buttons").toBeGreaterThan(0);
      expect(new Set(qs.map((q) => q.key)).size, "two questions share an answer key").toBe(
        qs.length,
      );
    },
  );

  // Round 4 findings t1, t2 (L3, the whole class): every spelling that folds to a masked cell's spelling — case, tone
  // marks, «đ», spaces — shares its answer key, so it is asked with it, never grouped, under the masked spelling.
  const TWINS: [string, string, string][] = [
    ["lower case", "Nguyễn Văn Mẫu", "nguyễn văn mẫu"],
    ["no tone marks", "Nguyễn Văn Mẫu", "nguyen van mau"],
    ["«đ» written d", "Đỗ Văn Mẫu", "do van mau"],
    ["extra spaces", "Nguyễn Văn Mẫu", "nguyễn  văn   mẫu"],
  ];
  it.each(
    TWINS.flatMap(([shape, masked, twin]) => [
      [shape, "masked first", masked, [masked, twin]],
      [shape, "twin first", masked, [twin, masked]],
    ]),
  )(
    "a twin by %s (%s) is asked with the masked cell under its spelling (S4-r4 t1, t2)",
    (_, __, masked, cells) => {
      const qs = valueQuestions(
        ["Mã căn", label("Furnished")],
        column([...cells, "NT cb", "nt-cb."]),
      );
      expect(
        qs.map((q) => [q.raw, q.cells, q.spellings?.map((x) => x.raw), q.options?.length ?? 0]),
        "a twin of a name was grouped, asked apart, or asked under its own spelling",
      ).toEqual([
        [masked, 2, undefined, 0],
        ["NT cb", 2, ["NT cb", "nt-cb."], qs[1]?.options?.length ?? -1],
      ]);
      expect(qs[1]!.options!.length, "the control group lost its buttons").toBeGreaterThan(0);
    },
  );

  // Round 4 finding t1: the masked cell sits in a row the import leaves out, so it asks nothing; its twin still asks,
  // and must ask under the masked spelling, so the spelling sent with the answer is never remembered (AC-3).
  it.each([
    ["a row whose unit code is met twice", [] as string[], ["A-0", "A-0", "A-1", "A-2"]],
    ["a unit already listed", ["k-A-0"], ["A-0", "A-1", "A-2", "A-3"]],
  ])(
    "a twin of a masked cell in %s asks under the masked spelling (S4-r4 t1)",
    (_, listed, codes) => {
      const masked = "Nguyễn Văn Mẫu";
      const cells =
        listed.length > 0
          ? [masked, "nguyễn văn mẫu", "NT cb", "nt-cb."]
          : ["NT cb", masked, "nguyễn văn mẫu", "nt-cb."];
      const rows = codes.map((code, i) => [code, cells[i]!]);
      const qs = markTable(
        { headers: ["Mã căn", label("Furnished")], rows },
        { ...ctx(rows), listed: new Set(listed) },
        NO_CHOICES,
      ).questions.flatMap((q) => (q.kind === "value" ? [q] : []));
      const of = (folded: string) =>
        qs
          .filter((q) => fold(q.raw) === folded)
          .map((q) => [q.raw, q.cells, q.options?.length ?? 0]);
      expect(
        of(fold(masked)),
        "the twin of a left-out name was grouped or asked under its own spelling",
      ).toEqual([[masked, 1, 0]]);
      const control = qs.find((q) => q.raw === "NT cb");
      expect(of("nt cb"), "the control group was not grouped").toEqual([
        ["NT cb", 2, control?.options?.length ?? -1],
      ]);
      expect(control!.options!.length, "the control group lost its buttons").toBeGreaterThan(0);
    },
  );
});
