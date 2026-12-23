// Row NT-J (nap-tep-ai-gia-tri): the 46 words an import reads by itself in three columns, and the words it leaves to a
// person. Both lists are typed here by hand from the design, never read from the code; every case goes through markTable
// on a sheet with a note column, so a cell of several parts splits as it does for a person.
import { describe, expect, it } from "vitest";

import { fold, groupKey, label } from "@/modules/company-config";
import {
  markTable,
  NO_CHOICES,
  type Choices,
  type LayerView,
  type MarkedTable,
} from "@/modules/imports";
import { FORMULA_ERRORS } from "@/modules/imports/cell-readers";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import { SHARED_WORDS } from "@/modules/imports/shared-words";
import { VALUE_CONCEPTS } from "@/modules/imports/targets";
import { pasteTable, pasteVerdicts, skippedColumns } from "@/modules/imports/ui/paste-add-plan";

const LAYER: LayerView = {
  labels: [],
  fields: [{ code: "ghi_chu", name: NOTE_HEADER, kind: "text", options: [] }],
  aliases: [],
  templates: [],
};
const CODE = "Mã căn";
const FURNISHED = "Nội thất";
const KIND = "Loại căn";
const FACES = "Hướng";
const STATUS = "Trạng thái";
const LEGAL = "Pháp lý";

const TARGET = {
  [FURNISHED]: "Listing.furnished",
  [KIND]: "Unit.propertySubType",
  [FACES]: "Unit.directionFaces",
  [STATUS]: "Listing.standardStatus",
  [LEGAL]: "Listing.legalStatus",
  Phí: "Listing.feeInclusion",
} as const;

/** A sheet marked with each column on its field, as a person who matched the columns sees it. */
function mark(
  headers: string[],
  rows: string[][],
  choices: Partial<Choices> = {},
  layer = LAYER,
): MarkedTable {
  const named = [CODE, ...headers, NOTE_HEADER];
  const table = rows.map((r, i) => [`A-${i}`, ...r, ""]);
  const columns = Object.fromEntries(
    headers.flatMap((h, i) =>
      h in TARGET ? [[i + 1, { target: { standard: TARGET[h as keyof typeof TARGET] } }]] : [],
    ),
  );
  return markTable(
    { headers: named, rows: table },
    {
      layer,
      today: "2026-12-22",
      units: new Map(
        table.map((r) => [
          fold(r[0]!),
          { kind: "catalog" as const, via: "catalog" as const, unitKeys: [`k-${r[0]}`] },
        ]),
      ),
      listed: new Set(),
    },
    { ...NO_CHOICES, ...choices, columns: { ...columns, ...choices.columns } },
  );
}
const cell = (header: string, raw: string, layer = LAYER) =>
  mark([header], [[raw]], {}, layer).cells[0]![1]!;

const F = "Furnished";
const U = "Unfurnished";
const HOUSE = "Single Family Residence";
const CONDO = "Condominium";
const PLOT = "Unimproved Land";
/** The design's table, word by word: column, the word as a sheet writes it, the value it reads as. */
const WORDS: readonly (readonly [string, string, string])[] = [
  [FURNISHED, "Đầy đủ", F],
  [FURNISHED, "Full", F],
  [FURNISHED, "Fully", F],
  [FURNISHED, "Fully furnished", F],
  [FURNISHED, "Partly", "Partially"],
  [FURNISHED, "Part", "Partially"],
  [FURNISHED, "Không", U],
  [FURNISHED, "No", U],
  [FURNISHED, "None", U],
  [FURNISHED, "Bare", U],
  [FURNISHED, "Unfurnished", U],
  [FURNISHED, "Thô", U],
  [KIND, "Villa", HOUSE],
  [KIND, "Twin villa", HOUSE],
  [KIND, "Biệt thự đơn lập", HOUSE],
  [KIND, "Biệt thự song lập", HOUSE],
  [KIND, "Townhouse", "Townhouse"],
  [KIND, "Nhà phố liền kề", "Townhouse"],
  [KIND, "Apartment", CONDO],
  [KIND, "Apt", CONDO],
  [KIND, "Penthouse", CONDO],
  [KIND, "Studio", CONDO],
  [KIND, "Land", PLOT],
  [KIND, "Đất nền", PLOT],
  [FACES, "South", "Nam"],
  [FACES, "North", "Bắc"],
  [FACES, "East", "Đông"],
  [FACES, "West", "Tây"],
  [FACES, "South East", "Đông Nam"],
  [FACES, "North East", "Đông Bắc"],
  [FACES, "South West", "Tây Nam"],
  [FACES, "North West", "Tây Bắc"],
  [FACES, "SE", "Đông Nam"],
  [FACES, "NE", "Đông Bắc"],
  [FACES, "SW", "Tây Nam"],
  [FACES, "NW", "Tây Bắc"],
  [FACES, "E", "Đông"],
  [FACES, "W", "Tây"],
  [FACES, "S", "Nam"],
  [FACES, "ĐN", "Đông Nam"],
  [FACES, "ĐB", "Đông Bắc"],
  [FACES, "TN", "Tây Nam"],
  [FACES, "TB", "Tây Bắc"],
  [FACES, "Đ", "Đông"],
  [FACES, "T", "Tây"],
  [FACES, "B", "Bắc"],
];
/** The standard word of a value, as the product writes it: its label, or the direction itself. */
const standardOf = (header: string, value: string): string => {
  const concept = VALUE_CONCEPTS[TARGET[header as keyof typeof TARGET]]?.[value];
  return concept ? label(concept) : value;
};
const bare = (word: string) =>
  word.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D");

describe("AC-1 · a word of the table is read in its own column", () => {
  it("the table holds exactly the 46 words written here", () => {
    expect(WORDS).toHaveLength(46);
    expect(Object.values(SHARED_WORDS).flatMap((w) => Object.keys(w))).toHaveLength(WORDS.length);
  });

  it.each(WORDS)("%s: «%s» reads as %s, written four ways", (header, word, value) => {
    for (const raw of [word.toLowerCase(), word.toUpperCase(), bare(word), ` ${word}. `]) {
      const c = cell(header, raw);
      expect([raw, c.mark, c.value], `word of the table still asked: ${word}`).toEqual([
        raw,
        "fixed",
        value,
      ]);
    }
    expect(mark([header], [[word]]).questions.filter((q) => q.kind === "value")).toEqual([]);
  });

  it.each(WORDS)("%s: «%s» is not read in another closed column", (header, word) => {
    for (const other of [FURNISHED, KIND, FACES, STATUS].filter((h) => h !== header))
      expect([other, cell(other, word).mark], `word read in another column: ${word}`).toEqual([
        other,
        "ask",
      ]);
  });

  it("a cell of several parts ends as the same cell with the standard word", () => {
    const outcome = (raw: string) => {
      const t = mark([FURNISHED], [[raw]]);
      return [t.cells[0]![1]!.value, t.rows[0]!.note, t.rows[0]!.proposal];
    };
    expect(outcome("Full, view hồ")).toEqual(outcome("Đầy đủ nội thất, view hồ"));
    expect(outcome("Full, view hồ")).toEqual([F, "view hồ", undefined]);
    expect(outcome("Full - đã bán")).toEqual([F, undefined, "sold"]);
    expect(cell(FACES, "ĐN/TN").mark, "two directions were taken for one").toBe("ask");
  });

  it("a block pasted into the grid drops the kind and the direction, and the preview names both with their words", () => {
    const plan = pasteTable(
      [
        { field: "Listing.unitNumber", header: CODE },
        { field: "Unit.propertySubType", header: KIND },
        { field: "Unit.directionFaces", header: FACES },
      ],
      [["A-1", "Villa", "ĐN"]],
    );
    const t = markTable(
      plan,
      { layer: LAYER, today: "2026-12-22", units: new Map(), listed: new Set() },
      plan.choices,
    );
    expect(
      skippedColumns(plan, t.columns).map((c) => [c.header, c.samples]),
      "a pasted column was written, or dropped without a word",
    ).toEqual([
      [KIND, ["Villa"]],
      [FACES, ["ĐN"]],
    ]);
    expect(t.questions.filter((q) => q.kind === "value")).toEqual([]);
  });

  it("the company's own meaning stands over the table, however the cell writes the word", () => {
    const layer: LayerView = {
      ...LAYER,
      aliases: [{ field: "Listing.furnished", raw: "Full", value: "Partially" }],
    };
    for (const raw of ["Full", "FULL.", "full"]) {
      const c = cell(FURNISHED, raw, layer);
      expect([c.value, c.why], "shared word beat the company word").toEqual([
        "Partially",
        "company-alias",
      ]);
    }
  });

  it("the company's own field of the same name keeps its own options", () => {
    const layer: LayerView = {
      ...LAYER,
      fields: [
        ...LAYER.fields,
        {
          code: "huong_rieng",
          name: "Hướng riêng",
          kind: "single_select",
          options: ["Nam", "Bắc"],
        },
      ],
    };
    const t = mark(
      ["Hướng riêng"],
      [["South"]],
      {
        columns: { 1: { target: { custom: "huong_rieng" } } },
      },
      layer,
    );
    expect([t.cells[0]![1]!.mark, t.cells[0]![1]!.value]).toEqual(["ask", null]);
  });
});

describe("AC-4 · a word left out of the table is read as before", () => {
  it.each([
    [KIND, ["LK", "LK góc", "LK-XK", "NP", "SH", "SL", "TL", "House"]],
    ["Phí", ["Đã gồm", "Chưa gồm"]],
    [FACES, ["N"]],
    [FURNISHED, ["Cơ bản", "CB"]],
  ])("%s still asks %j", (header, words) => {
    for (const word of words)
      expect([word, cell(header, word).mark], `word outside the table was read: ${word}`).toEqual([
        word,
        "ask",
      ]);
  });

  // Typed by hand from design.md, «Để ngoài»: every word each of the three columns leaves to a person.
  const KEPT_OUT: Record<string, string[]> = {
    [FURNISHED]: ["Cơ bản", "Basic", "CB", "HTCB", "NTCB", "Cao cấp"],
    [KIND]: [
      "LK",
      "LK góc",
      "LK-XK",
      "NP",
      "SH",
      "SL",
      "TL",
      "House",
      "Nhà hẻm",
      "Biệt thự mini",
      "Phòng trọ",
    ],
    [FACES]: ["N"],
  };
  const outcome = (header: string, raw: string) => {
    const t = mark([header], [[raw]]);
    const { mark: m, value } = t.cells[0]![1]!;
    return [raw, m, value, t.rows[0]!.note, t.rows[0]!.proposal];
  };
  it.each(WORDS)("%s: «%s» beside a word left out is asked, never taken alone", (header, word) => {
    for (const out of KEPT_OUT[header]!)
      for (const cut of ["/", " - ", ", ", " "])
        for (const raw of [
          `${word}${cut}${out}`,
          `${out}${cut}${word}`,
          `${word}${cut}${out}`.toLowerCase(),
          `${out}${cut}${word}`.toUpperCase(),
        ]) {
          expect(outcome(header, raw), `a cell was read by one part: ${raw}`).toEqual([
            raw,
            "ask",
            null,
            undefined,
            undefined,
          ]);
          expect(outcome(header, `${raw} - đã bán`).slice(1)).toEqual([
            "ask",
            null,
            undefined,
            "sold",
          ]);
        }
  });

  /** The signs groupKey keeps on a word, each a doubt or a comparison; the sweep below holds this list to the code. */
  const KEPT_SIGNS = [..."?<>+~≤≥%=≠≮≯≰≱"];
  /** Every punctuation mark and symbol of the first plane. */
  const SIGNS = Array.from({ length: 0xffff }, (_, i) => String.fromCharCode(i + 1)).filter((ch) =>
    /[\p{P}\p{S}]/u.test(ch),
  );
  it("the signs written here are all the signs that stay on a word", () => {
    expect(SIGNS.length).toBeGreaterThan(1000);
    expect(SIGNS.filter((ch) => groupKey(`a${ch}`) !== "a").toSorted()).toEqual(
      KEPT_SIGNS.toSorted(),
    );
  });

  const SOME_SIGNS = [
    ...KEPT_SIGNS,
    "!",
    "*",
    "(",
    ")",
    ".",
    "'",
    "’",
    "…",
    "_",
    "#",
    "&",
    "•",
    "×",
  ];
  /** The ways a sheet writes a word: a sign before, after, on both sides or inside it, a number beside it, its letters apart. */
  const waysOf = (word: string): string[] => {
    const letters = [...word.replace(/ /g, "")];
    const inside = (by: string) => [
      word.replace(/ /g, by),
      ...(letters.length <= 3 ? [letters.join(by)] : []),
    ];
    return [
      ...SOME_SIGNS.flatMap((ch) => [
        `${word}${ch}`,
        `${ch}${word}`,
        `${ch}${word}${ch}`,
        `${word} ${ch}`,
        `${ch} ${word}`,
        `${word}${ch}${ch}`,
        `hướng ${word}${ch} đẹp`,
        ...inside(ch),
      ]),
      ...["2", "12", "2.5"].flatMap((n) => [
        `${word}${n}`,
        `${n}${word}`,
        `${word} ${n}`,
        `${n} ${word}`,
        `${word}${n}?`,
        `${word}-${n}`,
      ]),
      ...["", " ", ".", ". ", "\u200b", "\u00a0"].flatMap(inside),
      word.normalize("NFD"),
      word.replace(/[A-Z]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0xfee0)),
    ];
  };
  const rowsOf = (header: string, raws: readonly string[]) => {
    const t = mark(
      [header],
      raws.map((raw) => [raw]),
    );
    return raws.map((raw, i) => ({ raw, mark: t.cells[i]![1]!, note: t.rows[i]!.note }));
  };

  it.each(WORDS)(
    "%s: «%s» beside a word left out is asked, whatever is written on that word",
    (header, word) => {
      // Every way of writing the word stands beside a slash and beside one of the other separators, in both orders.
      const cuts = [" / ", " - ", ", ", "; ", "\n", " và "];
      const raws = [
        ...new Set(
          KEPT_OUT[header]!.flatMap((out) =>
            waysOf(out).flatMap((way, i) =>
              ["/", cuts[i % cuts.length]!].flatMap((cut) => [
                `${word}${cut}${way}`,
                `${way}${cut}${word}`,
              ]),
            ),
          ),
        ),
      ];
      expect(raws.length).toBeGreaterThan(500);
      const read = rowsOf(header, raws).filter(
        (r) => r.mark.mark !== "ask" || r.mark.value !== null || r.note,
      );
      expect(
        read.map((r) => `${r.raw} → ${r.mark.value}`).slice(0, 40),
        `something written on a word left out hid it: ${read.length} of ${raws.length}`,
      ).toEqual([]);
    },
  );

  it.each(WORDS)(
    "%s: «%s» with a sign on it ends as the standard word with that sign",
    (header, word, value) => {
      const standard = standardOf(header, value);
      const ends = (w: string) =>
        rowsOf(
          header,
          SOME_SIGNS.flatMap((ch) =>
            [`${w}${ch}`, `${ch}${w}`, ` ${ch} ${w} ${ch} `].flatMap((x) => [x, `${x}, view hồ`]),
          ),
        ).map((r) => [r.mark.mark, r.mark.value, r.note]);
      const mine = ends(word);
      expect(mine, `a sign reads otherwise on «${word}» than on «${standard}»`).toEqual(
        ends(standard),
      );
      // A mark at the edge changes nothing (AC-1); a sign that says a doubt is asked, as on a standard word.
      const alone = Object.fromEntries(SOME_SIGNS.map((ch, i) => [ch, mine[i * 6]![0]]));
      for (const ch of SOME_SIGNS)
        expect([ch, alone[ch]]).toEqual([ch, KEPT_SIGNS.includes(ch) ? "ask" : "fixed"]);
    },
  );

  // Found by an independent reader before round 3, each a cell of its own kind.
  it.each([
    [FURNISHED, "Full, có ban công"],
    [FURNISHED, "Full, CÓ BAN CÔNG rộng"],
    [FURNISHED, "Full, có bàn ghế"],
    [FURNISHED, "Đầy đủ, có bàn ăn"],
    [FURNISHED, "Full, có bán kèm xe"],
    [FURNISHED, "Full, co ban cong"],
  ])("%s: «%s» holds no word left out: the word of the table is read", (header, raw) => {
    const note = raw.slice(raw.indexOf(",") + 2);
    expect(outcome(header, raw), "a balcony or a table was taken for «cơ bản»").toEqual([
      raw,
      "fixed",
      F,
      note,
      undefined,
    ]);
  });

  it.each([
    [FURNISHED, "Full, có bản"],
    [FURNISHED, "Full, cơ bàn"],
    [FURNISHED, "Full, co ban"],
    [FURNISHED, "Full/HTCB"],
    [FURNISHED, "Thô, NTCB"],
    [FURNISHED, "Full/CB™"],
    [FACES, "Đ/N™"],
    [FACES, "Đ/Ⓝ"],
    [FACES, "Đ Ⓝ"],
    [FACES, "Đ/Ⓝ™"],
    [FACES, "Đ/№Ｎ"],
    [FURNISHED, "Full/Ｃ™Ｂ"],
    [KIND, "Villa/№LK"],
  ])("%s: «%s» holds a word left out: it is asked", (header, raw) => {
    expect(outcome(header, raw), "something written on a word left out hid it").toEqual([
      raw,
      "ask",
      null,
      undefined,
      undefined,
    ]);
  });

  it("a part kept by the split is not read by the table when the cell holds a word left out", () => {
    const t = mark([FACES], [["TB, Ⓝ đã bán"], ["TB, đã bán"]]);
    expect(
      t.cells.map((r) => r[1]!.value),
      "the split took a cell the table may not read",
    ).toEqual([null, "Tây Bắc"]);
  });

  it.each([
    [FACES, "N", "Nam", "Đ/N", "Đông/N"],
    [FACES, "N", "Nam", "N - ĐN", "N - Đông Nam"],
    [FURNISHED, "Cơ bản", "Partially", "Full/Cơ bản", "Đầy đủ nội thất/Cơ bản"],
    [KIND, "SH", "Townhouse", "Villa/SH", "Căn hộ/SH"],
  ] as const)(
    "%s: a company that taught «%s» as %s has two words in «%s», as in «%s»",
    (header, raw, value, mine, standard) => {
      const layer = { ...LAYER, aliases: [{ field: TARGET[header], raw, value }] };
      const alone = (text: string, others: string[]) => {
        const t = mark([header], [[text], ...others.map((o) => [o])], {}, layer);
        return [t.cells[0]![1]!.mark, t.cells[0]![1]!.value, t.rows[0]!.note];
      };
      for (const others of [[], [`${raw}, view hồ`], [raw, "Full, view hồ"]]) {
        expect(alone(standard, others)).toEqual(["ask", null, undefined]);
        expect(alone(mine, others), `one of two words was taken: ${mine}`).toEqual([
          "ask",
          null,
          undefined,
        ]);
      }
      expect(alone(raw, [])).toEqual(["fixed", value, undefined]);
    },
  );

  it("a word left out inside a longer part is asked too, and a standard word reads as before", () => {
    expect(outcome(FACES, "T, hướng N").slice(1, 3)).toEqual(["ask", null]);
    expect(outcome(FURNISHED, "Full, hoàn thiện cơ bản").slice(1, 3)).toEqual(["ask", null]);
    expect(outcome(FACES, "Đông, N")).toEqual(["Đông, N", "fixed", "Đông", "N", undefined]);
  });

  it.each([FURNISHED, KIND, FACES, STATUS, "Phí"])(
    "%s: a word every object answers to is a word like any other",
    (header) => {
      for (const word of [
        "constructor",
        "CONSTRUCTOR",
        "toString",
        "valueOf",
        "__proto__",
        "hasOwnProperty",
      ])
        expect(outcome(header, word), `a cell read as code: ${word}`).toEqual([
          word,
          "ask",
          null,
          undefined,
          undefined,
        ]);
    },
  );

  const LEFT = ["Còn", "Còn hàng", "Available", "Active"];
  it.each(LEFT)(
    "«%s» never puts a listing on sale, alone, in a sold cell or in a sold row",
    (word) => {
      for (const sold of [undefined, true, false]) {
        const t = mark(
          [STATUS, LEGAL],
          [
            [word, "Sổ hồng"],
            [`${word} - đã bán`, "Sổ hồng"],
            [word, "Sổ hồng, đã bán"],
          ],
          sold === undefined ? {} : { proposals: { sold } },
        );
        expect(
          t.cells.map((r) => r[1]!.value),
          `a sold row went on sale: ${word}`,
        ).not.toContain("Active");
      }
    },
  );

  it.each(LEFT)("a pasted row with «%s» is still held", (word) => {
    const plan = pasteTable(
      [
        { field: "Listing.unitNumber", header: CODE },
        { field: "Listing.standardStatus", header: STATUS },
      ],
      [
        ["A-1", word],
        ["A-2", "Đang bán"],
      ],
    );
    const t = markTable(
      plan,
      { layer: LAYER, today: "2026-12-22", units: new Map(), listed: new Set() },
      plan.choices,
    );
    expect(pasteVerdicts(t).map((v) => v.kind)).toEqual(["blocked", "pending"]);
  });

  // Typed by hand: a case taken from the code's own list would leave with the word.
  const ERRORS = [
    "#REF!",
    "#N/A",
    "#VALUE!",
    "#DIV/0!",
    "#NAME?",
    "#NUM!",
    "#NULL!",
    "#SPILL!",
    "#CALC!",
    "#FIELD!",
    "#BLOCKED!",
    "#CONNECT!",
    "#UNKNOWN!",
    "#BUSY!",
    "#PYTHON!",
    "#GETTING_DATA",
    "#EXTERNAL!",
    "#TIMEOUT!",
    "#ERROR!",
  ];
  it("the errors written here are the nineteen the import knows", () => {
    expect([...FORMULA_ERRORS].toSorted()).toEqual(ERRORS.toSorted());
  });

  it.each(ERRORS)("a formula's error «%s» is no word and asks nothing, in any column", (error) => {
    const headers = [FURNISHED, KIND, FACES, STATUS, "Phí"];
    const t = mark(headers, [headers.map(() => error), headers.map(() => error.toLowerCase())]);
    for (const row of t.cells)
      expect(row.slice(1, 1 + headers.length), "a formula's error became a word").toEqual(
        headers.map(() => ({ mark: "keep", value: null, why: "formula-error" })),
      );
    expect(t.questions).toEqual([]);
  });

  it("positive control: the standard word puts it on sale", () => {
    expect(cell(STATUS, "Đang bán").value).toBe("Active");
  });
});
