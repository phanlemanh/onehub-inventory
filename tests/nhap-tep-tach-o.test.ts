// E1 and E2 of NT-C3 (nap-tep-tach-o-nhieu-nghia): how a cell splits into parts, which part is a sale or a deposit, and
// (the table part, Task 3) what a split cell gives its column, the row's note and the row's signal, written before the
// code. E2's counter reads a cell token by token and never calls splitCell: every
// character that is not a separator lands in exactly one part, in order, for every cell of the matrix and of the fixture
// tests/fixtures/nhap-excel/o-nhieu-nghia/, whose hand answers (dap-an.json) the parts are also held to.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { fold } from "@/modules/company-config";
import {
  depositCount,
  factsAt,
  markTable,
  NO_CHOICES,
  readTable,
  type CellMark,
  type Choices,
  type LayerView,
  type MarkedTable,
} from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import { depositOf, saleSignalOf, splitCell, type SplitPart } from "@/modules/imports/split-cell";

const texts = (raw: string) => splitCell(raw).map((p) => p.text);

// ---------------------------------------------------------------------------------------------------------------------
// The independent counter (E2). It knows the separators from the plan and the S3 ledger line d-20261220T091049Z-12, not
// from the code: «,» «;» anywhere, «/» unless it sits between two digits, a line break, a «-», «–» or «—» with a space on
// both sides, the word «và» standing alone. Spaces are not counted on either side.

const SPACE = /\s/;
const DIGIT = /^\d$/;
const DASHES = new Set(["-", "–", "—"]);

/** The characters of a cell that are not separators, in order, read token by token between spaces. */
function contentOf(raw: string): string[] {
  const out: string[] = [];
  for (const m of raw.matchAll(/\S+/g)) {
    const token = m[0];
    const at = m.index;
    if (token.normalize("NFC").toLowerCase() === "và") continue;
    if (DASHES.has(token) && at > 0 && at + token.length < raw.length) continue;
    const chars = [...token];
    chars.forEach((ch, k) => {
      const inDate = ch === "/" && DIGIT.test(chars[k - 1] ?? "") && DIGIT.test(chars[k + 1] ?? "");
      if (inDate || !",;/".includes(ch)) out.push(ch);
    });
  }
  return out;
}

/** What went wrong when the parts are laid against the cell; an empty list when every character is in one place. */
function misplaced(raw: string, parts: readonly { text: string }[]): string[] {
  const want = contentOf(raw);
  const got = parts.flatMap((p) => [...p.text].filter((ch) => !SPACE.test(ch)));
  const count = (list: readonly string[]) => {
    const n = new Map<string, number>();
    for (const ch of list) n.set(ch, (n.get(ch) ?? 0) + 1);
    return n;
  };
  const w = count(want);
  const g = count(got);
  const out: string[] = [];
  for (const [ch, n] of w) if ((g.get(ch) ?? 0) < n) out.push(`char lost: ${raw} ${ch}`);
  for (const [ch, n] of g)
    if (n > (w.get(ch) ?? 0))
      out.push(w.has(ch) ? `char twice: ${raw}` : `separator in a part: ${raw} ${ch}`);
  if (out.length === 0 && want.join("") !== got.join("")) out.push(`char out of order: ${raw}`);
  return out;
}

/** Every part is the cell's own text at its place, trimmed, not empty, in order and apart. */
function badPlaces(raw: string, parts: readonly SplitPart[]): string[] {
  const out: string[] = [];
  let after = 0;
  for (const p of parts) {
    if (raw.slice(p.start, p.end) !== p.text) out.push(`part not at its place: ${raw} ${p.text}`);
    if (p.text === "" || p.text !== p.text.trim()) out.push(`part not trimmed: ${raw} «${p.text}»`);
    if (p.start < after) out.push(`parts overlap: ${raw}`);
    after = p.end;
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------------
// The matrix (E1, function part): separator × position, and the cells that must not split.

const SEPARATORS = [
  { name: "comma", sep: ", " },
  { name: "comma tight", sep: "," },
  { name: "semicolon", sep: "; " },
  { name: "slash", sep: " / " },
  { name: "slash tight", sep: "/" },
  { name: "dash spaced", sep: " - " },
  { name: "en dash spaced", sep: " – " },
  { name: "em dash spaced", sep: " — " },
  { name: "line break", sep: "\n" },
  { name: "CRLF", sep: "\r\n" },
  { name: "và", sep: " và " },
] as const;

const POSITIONS = [
  { name: "between", cell: (s: string) => `Sổ hồng${s}đã bán`, parts: ["Sổ hồng", "đã bán"] },
  {
    name: "three parts",
    cell: (s: string) => `Sổ hồng${s}chủ k nghe máy${s}đã bán`,
    parts: ["Sổ hồng", "chủ k nghe máy", "đã bán"],
  },
  { name: "leading", cell: (s: string) => `${s}đã bán`, parts: ["đã bán"] },
  { name: "trailing", cell: (s: string) => `Sổ hồng${s}`, parts: ["Sổ hồng"] },
  { name: "doubled", cell: (s: string) => `Sổ hồng${s}${s}đã bán`, parts: ["Sổ hồng", "đã bán"] },
] as const;

const MATRIX = SEPARATORS.flatMap((s) =>
  POSITIONS.map((p) => ({ name: `${s.name} ${p.name}`, raw: p.cell(s.sep), parts: p.parts })),
);

/** Cells that stay one part, each with the name of the wrong turn that would split it. */
const NO_SPLIT = [
  { raw: "2+1 PN", why: "split on +" },
  { raw: "Sổ-hồng", why: "split inside Sổ-hồng" },
  { raw: "Sổ hồng-đã bán", why: "split on a dash touching letters" },
  { raw: "Sổ hồng -đã bán", why: "split on a dash touching letters" },
  { raw: "Sổ hồng- đã bán", why: "split on a dash touching letters" },
  { raw: "LK-XK", why: "split inside LK-XK" },
  { raw: "> 2 tỷ", why: "split > 2 tỷ" },
  { raw: "-", why: "a lone dash is a value, not a separator" },
  { raw: "Sổ hồng -", why: "a dash at the end is not spaced on both sides" },
  { raw: "chủ vào Nam", why: "split inside vào" },
  { raw: "Vạn Phúc", why: "split on a word that is not và" },
  { raw: "Sổ hồng (riêng)", why: "split on brackets" },
  { raw: "Đang làm sổ T12/24", why: "split inside a date T12/24" },
  { raw: "đã bán 11/2024", why: "split inside a date 11/2024" },
  { raw: "bàn giao 1/1/2025", why: "split inside a date 1/1/2025" },
  { raw: "Sổ hồng–đã bán", why: "split on a long dash touching letters" },
  { raw: "Sổ hồng —đã bán", why: "split on a long dash touching letters" },
  { raw: "chủ [Tên] 0900 000 001", why: "split on spaces" },
] as const;

describe("splitCell: separator × position (AC-1)", () => {
  it.each(MATRIX)("$name", ({ name, raw, parts }) => {
    expect(texts(raw), `split ${name}: ${JSON.stringify(raw)}`).toEqual(parts);
  });

  it.each(NO_SPLIT)("no split: $raw", ({ raw, why }) => {
    expect(texts(raw), why).toEqual([raw.trim()]);
  });

  it.each([
    { raw: "Sổ hồng, đã bán T11/2024", parts: ["Sổ hồng", "đã bán T11/2024"] },
    { raw: "HĐMB / bàn giao 12/2025", parts: ["HĐMB", "bàn giao 12/2025"] },
    { raw: "T12/ 24", parts: ["T12", "24"] },
    { raw: "Căn hộ/2PN", parts: ["Căn hộ", "2PN"] },
  ])("a slash cuts unless it sits between two digits: $raw", ({ raw, parts }) => {
    expect(texts(raw), `date cut or slash kept: ${raw}`).toEqual(parts);
  });

  it.each(["", "   ", ", ;", " / ", "\n"])("nothing but separators gives no part: %j", (raw) => {
    expect(texts(raw), `a part from nothing: ${JSON.stringify(raw)}`).toEqual([]);
  });

  it("a cell decomposed by its writer (NFD) splits on «và» the same", () => {
    const raw = "HĐMB và chủ đi vắng".normalize("NFD");
    expect(texts(raw), "split on và written in NFD").toEqual([
      "HĐMB".normalize("NFD"),
      "chủ đi vắng".normalize("NFD"),
    ]);
  });

  it.each([...MATRIX, ...NO_SPLIT.map((c) => ({ raw: c.raw }))])(
    "every part sits at its place: $raw",
    ({ raw }) => {
      expect(badPlaces(raw, splitCell(raw))).toEqual([]);
    },
  );
});

describe("the sale and deposit words (AC-3, Cổng 1.5)", () => {
  const SOLD = [
    "đã bán",
    "Đã bán",
    "ĐÃ BÁN",
    "da ban",
    "Đã  bán",
    " đã bán ",
    "bán rồi",
    "Bán rồi",
    "ban roi",
    "đã bán T11",
    "đã bán t3",
    "Đã bán T 12",
    "đã bán tháng 5",
    "đã bán.",
    "Đã bán!",
    "(đã bán)",
    "bán rồi.",
    "sold.",
    "đã bán T11/2024",
    "đã bán T11/24",
    "sold",
    "SOLD",
    "Sold",
  ];
  const NOT_SOLD = [
    "đã cọc",
    "cọc rồi",
    "chủ cần bán gấp",
    "bán",
    "đang bán",
    "Đang bán",
    "chưa bán",
    "đã bán?",
    "bán rồi?",
    "đã bán T13",
    "đã bán T0",
    "Sổ hồng",
    "sold out",
    "",
  ];
  const DEPOSIT = [
    "đã cọc",
    "Đã cọc",
    "ĐÃ CỌC",
    "da coc",
    "cọc rồi",
    "Cọc rồi",
    "coc roi",
    "đã cọc.",
  ];
  const NOT_DEPOSIT = ["đã bán", "cọc", "chưa cọc", "Sổ hồng", "đã cọc?", ""];

  it.each(SOLD)("sold: %j", (part) => {
    expect(saleSignalOf(part), `sale word missed: ${part}`).toBe("sold");
  });
  it.each(NOT_SOLD)("not a sale: %j", (part) => {
    expect(saleSignalOf(part), `not a sale read as one: ${part}`).toBeNull();
  });
  it.each(DEPOSIT)("deposit, never a sale: %j", (part) => {
    expect([depositOf(part), saleSignalOf(part)], `deposit proposed or missed: ${part}`).toEqual([
      true,
      null,
    ]);
  });
  it.each(NOT_DEPOSIT)("not a deposit: %j", (part) => {
    expect(depositOf(part), `not a deposit read as one: ${part}`).toBe(false);
  });
});

describe("no character lost (AC-2, E2)", () => {
  it.each([...MATRIX, ...NO_SPLIT.map((c) => ({ raw: c.raw }))])("matrix cell: $raw", ({ raw }) => {
    expect(misplaced(raw, splitCell(raw))).toEqual([]);
  });

  it("the counter sees a lost and a doubled character (its own red directions)", () => {
    const raw = "Sổ hồng, chủ k nghe máy, đã bán";
    const parts = [{ text: "Sổ hồng" }, { text: "chủ k nghe máy" }, { text: "đã bán" }];
    expect(misplaced(raw, parts)).toEqual([]);
    expect(misplaced(raw, parts.slice(0, 2))).toContain(`char lost: ${raw} đ`);
    expect(misplaced(raw, [...parts, parts[2]!])).toContain(`char twice: ${raw}`);
    expect(misplaced(raw, [{ text: raw }])).toContain(`separator in a part: ${raw} ,`);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// The fixture and its hand answers.

const DIR = join(import.meta.dirname, "fixtures", "nhap-excel", "o-nhieu-nghia");

type HandPart = { text: string; to: "value" | "note" | "signal"; deposit?: boolean };
type HandCell = {
  row: number;
  code: string;
  column: string;
  raw: string;
  split: boolean;
  why?: string;
  parts?: HandPart[];
  /** null: the rest of the cell asks as today (two parts read and a sale word, d-20261220T094128Z-16). */
  value?: string | null;
  note?: string[];
  signal?: "sold" | null;
  /** A cell of an own field that keeps «đã cọc» in its value and is still counted (d-20261220T091049Z-13). */
  deposit?: boolean;
  twinOf?: number;
};
type HandAnswers = {
  cells: HandCell[];
  counts: { rows: number; cells: number; split: number; notSplit: number; deposit: number };
};

const HAND = JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as HandAnswers;
const SPLIT = HAND.cells.filter((c) => c.split);
const where = (c: HandCell) => `row ${c.row} ${c.code} ${c.column}`;

describe("the fixture o-nhieu-nghia.xlsx (AC-2, AC-8)", () => {
  let headers: string[] = [];
  let rows: string[][] = [];
  beforeAll(async () => {
    const name = "o-nhieu-nghia.xlsx";
    const t = await readTable(new File([readFileSync(join(DIR, name))], name), name);
    if (!t.ok) throw new Error(`the fixture does not read: ${t.problem}`);
    headers = t.headers;
    rows = t.rows;
  });

  it("every cell of the file loses no character", () => {
    const cells = [headers, ...rows].flat();
    const chars = cells.reduce((n, raw) => n + contentOf(raw).length, 0);
    console.info(`E2 fixture: ${cells.length} cells, ${chars} characters counted`);
    expect(rows).toHaveLength(HAND.counts.rows);
    expect(cells.flatMap((raw) => misplaced(raw, splitCell(raw)))).toEqual([]);
  });

  it("the hand answers name the file's own cells", () => {
    const got = HAND.cells.map((c) => [where(c), rows[c.row - 1]?.[headers.indexOf(c.column)]]);
    const want = HAND.cells.map((c) => [where(c), c.raw.trim()]);
    expect(got).toEqual(want);
    expect(HAND.cells.map((c) => rows[c.row - 1]?.[0])).toEqual(HAND.cells.map((c) => c.code));
  });

  it("the hand answers lose no character and agree with themselves", () => {
    expect(SPLIT.flatMap((c) => misplaced(c.raw, c.parts ?? []))).toEqual([]);
    const off = SPLIT.flatMap((c) => {
      const parts = c.parts ?? [];
      const notes = parts.filter((p) => p.to === "note").map((p) => p.text);
      const signal = parts.some((p) => p.to === "signal") ? "sold" : null;
      const values = parts.filter((p) => p.to === "value").length;
      const valued = values === 1 || (values > 1 && c.value === null);
      return valued && JSON.stringify(notes) === JSON.stringify(c.note) && signal === c.signal
        ? []
        : [where(c)];
    });
    expect(off).toEqual([]);
    expect([HAND.cells.length, SPLIT.length, HAND.cells.length - SPLIT.length]).toEqual([
      HAND.counts.cells,
      HAND.counts.split,
      HAND.counts.notSplit,
    ]);
  });

  it.each(SPLIT.map((c) => ({ ...c, at: where(c) })))(
    "a split cell splits into its hand parts: $at",
    (c) => {
      expect(texts(c.raw), `parts of ${c.at}`).toEqual((c.parts ?? []).map((p) => p.text));
    },
  );

  it.each(SPLIT.map((c) => ({ ...c, at: where(c) })))(
    "each hand part reads as its hand signal: $at",
    (c) => {
      const got = (c.parts ?? []).map((p) => [p.text, saleSignalOf(p.text), depositOf(p.text)]);
      const want = (c.parts ?? []).map((p) => [
        p.text,
        p.to === "signal" ? "sold" : null,
        p.deposit === true,
      ]);
      expect(got, `signals of ${c.at}`).toEqual(want);
    },
  );

  it("the deposit cells are the ones the preview counts", () => {
    const deposits = HAND.cells.filter(
      (c) => c.deposit === true || (c.parts ?? []).some((p) => p.deposit),
    ).length;
    expect(deposits).toBe(HAND.counts.deposit);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// The table part of E1 (Task 3): markTable as the preview and every batch call it. A split cell carries `split` (the
// text its column read, the note, the signal); a cell that stays whole carries none.

const TODAY = "2026-12-20";
/**
 * The company has its note field (Task 5, route d′): a sheet with no note column of its own still has a home for the
 * notes, so the cells split as the rule says. A company without one keeps them whole (tests/nhap-tep-tach-o-ghi.test.ts).
 */
const BASE: LayerView = {
  labels: [],
  fields: [{ code: "ghi_chu", name: NOTE_HEADER, kind: "text", options: [] }],
  aliases: [],
  templates: [],
};
const CATALOG = { kind: "catalog" as const, via: "catalog" as const };

const ctxOf = (rows: readonly (readonly string[])[], layer: LayerView = BASE) => ({
  layer,
  today: TODAY,
  units: new Map(rows.map((r) => [fold(r[0]!), { ...CATALOG, unitKeys: [`k-${fold(r[0]!)}`] }])),
  listed: new Set<string>(),
});

/** What a cell gave: its column's value, the note and the signal when it split; «whole» when it did not. */
const gaveOf = (c: CellMark | undefined) =>
  c?.split ? { value: c.value, note: c.split.note, signal: c.split.signal } : ("whole" as const);

type Kind = "closed" | "free" | "field" | "building" | "code-part" | "unit code";
type PartKind = "read+note" | "read+signal" | "read+deposit" | "no read+signal" | "two reads";
type Gave = ReturnType<typeof gaveOf>;

/** One column of each kind, its other rows (the whole cells a free column reads by) and the choice that makes it. */
function tableOf(
  kind: Kind,
  cell: string,
): { headers: string[]; rows: string[][]; choices: Choices } {
  const other = (cells: string[]) => cells.map((c, i) => [`TO-${i + 2}`, c]);
  switch (kind) {
    case "closed":
      return { headers: ["Mã căn", "Loại căn"], rows: [["TO-1", cell]], choices: NO_CHOICES };
    case "free":
      return {
        headers: ["Mã căn", "Pháp lý"],
        rows: [["TO-1", cell], ...other(["Sổ hồng", "HĐMB"])],
        choices: NO_CHOICES,
      };
    case "field":
      return {
        headers: ["Mã căn", "Tình trạng căn"],
        rows: [["TO-1", cell], ...other(["Hoàn thiện", "Thô"])],
        choices: {
          ...NO_CHOICES,
          columns: {
            1: { target: { newField: { name: "Tình trạng căn", kind: "text", options: [] } } },
          },
        },
      };
    case "building":
      return { headers: ["Mã căn", "Toà"], rows: [["TO-1", cell]], choices: NO_CHOICES };
    case "code-part": {
      // A column whose cells begin the row's unit code is guessed a part of the code (guess.ts «code-part»).
      const codes = ["S1.01", "S1.02", "S1.03", "S1.04", "S1.05"];
      return {
        headers: ["Mã căn", "Dãy"],
        rows: [["S1.06", cell], ...codes.map((c) => [c, "S1"])],
        choices: NO_CHOICES,
      };
    }
    case "unit code":
      return { headers: ["Mã căn", "Pháp lý"], rows: [[cell, "Sổ hồng"]], choices: NO_CHOICES };
  }
}

/** The cell each kind is tried with, for a part kind and a separator. */
const CELLS: Record<
  "closed" | "free" | "field" | "name",
  Record<PartKind, (s: string) => string>
> = {
  closed: {
    "read+note": (s) => `Căn hộ${s}view sông`,
    "read+signal": (s) => `Căn hộ${s}đã bán`,
    "read+deposit": (s) => `Căn hộ${s}đã cọc`,
    "no read+signal": (s) => `view sông${s}đã bán`,
    "two reads": (s) => `Căn hộ${s}Nhà phố`,
  },
  free: {
    "read+note": (s) => `Sổ hồng${s}chủ k nghe máy`,
    "read+signal": (s) => `Sổ hồng${s}đã bán`,
    "read+deposit": (s) => `Sổ hồng${s}đã cọc`,
    "no read+signal": (s) => `chủ k nghe máy${s}đã bán`,
    "two reads": (s) => `Sổ hồng${s}HĐMB`,
  },
  field: {
    "read+note": (s) => `Hoàn thiện${s}nội thất cơ bản`,
    "read+signal": (s) => `Hoàn thiện${s}đã bán`,
    "read+deposit": (s) => `Hoàn thiện${s}đã cọc`,
    "no read+signal": (s) => `chủ k nghe máy${s}đã bán`,
    "two reads": (s) => `Hoàn thiện${s}Thô`,
  },
  name: {
    "read+note": (s) => `Ocean Park 2${s}The Empire`,
    "read+signal": (s) => `The Empire${s}đã bán`,
    "read+deposit": (s) => `Toà A${s}đã cọc`,
    "no read+signal": (s) => `Toà A${s}Khu B${s}đã bán`,
    "two reads": (s) => `Ocean Park 3${s}The Crown`,
  },
};

/** What each split kind gives (Hỏi-4, d-20261220T091049Z-13); the kinds of the allow-list's outside give nothing. */
const GIVES: Record<"closed" | "free" | "field", Record<PartKind, Gave>> = {
  closed: {
    "read+note": { value: "Condominium", note: ["view sông"], signal: null },
    "read+signal": { value: "Condominium", note: [], signal: "sold" },
    "read+deposit": { value: "Condominium", note: ["đã cọc"], signal: null },
    "no read+signal": { value: null, note: [], signal: "sold" },
    "two reads": "whole",
  },
  free: {
    "read+note": { value: "Sổ hồng", note: ["chủ k nghe máy"], signal: null },
    "read+signal": { value: "Sổ hồng", note: [], signal: "sold" },
    "read+deposit": { value: "Sổ hồng", note: ["đã cọc"], signal: null },
    "no read+signal": { value: "chủ k nghe máy", note: [], signal: "sold" },
    "two reads": "whole",
  },
  field: {
    "read+note": "whole",
    "read+signal": { value: "Hoàn thiện", note: [], signal: "sold" },
    "read+deposit": "whole",
    "no read+signal": { value: "chủ k nghe máy", note: [], signal: "sold" },
    "two reads": "whole",
  },
};

const KINDS: Kind[] = ["closed", "free", "field", "building", "code-part", "unit code"];
const PART_KINDS: PartKind[] = [
  "read+note",
  "read+signal",
  "read+deposit",
  "no read+signal",
  "two reads",
];
const TABLE_MATRIX = KINDS.flatMap((kind) =>
  SEPARATORS.flatMap((s) =>
    PART_KINDS.map((part) => {
      const cells =
        kind === "closed" || kind === "free" || kind === "field" ? CELLS[kind] : CELLS.name;
      const want =
        kind === "closed" || kind === "free" || kind === "field" ? GIVES[kind][part] : "whole";
      return { name: `${kind} × ${s.name} × ${part}`, kind, raw: cells[part](s.sep), want };
    }),
  ),
);

/** The pinned message of a wrong turn: a name cut at a dash, a column outside the allow-list split, a part misread. */
function wrongTurn(kind: Kind, raw: string, name: string): string {
  if (kind === "building") return `name cut at a dash: ${raw}`;
  if (kind === "code-part" || kind === "unit code") return `column split: ${kind}: ${raw}`;
  return name;
}

describe("a split cell gives its column one value, a note and a signal (E1, table part)", () => {
  it("the code-part case is guessed a part of the unit code", () => {
    const { headers, rows, choices } = tableOf("code-part", "S1 - đã bán");
    expect(markTable({ headers, rows }, ctxOf(rows), choices).columns[1]!.why).toBe("code-part");
  });

  it.each(TABLE_MATRIX)("$name", ({ name, kind, raw, want }) => {
    const { headers, rows, choices } = tableOf(kind, raw);
    const t = markTable({ headers, rows }, ctxOf(rows), choices);
    const at = kind === "unit code" ? 0 : 1;
    expect(gaveOf(t.cells[0]![at]), wrongTurn(kind, raw, name)).toEqual(want);
  });
});

describe("cells that stay whole (Global Constraints, AC-1)", () => {
  const one = (headers: string[], rows: string[][], choices: Choices = NO_CHOICES) =>
    markTable({ headers, rows }, ctxOf(rows), choices);

  it.each([
    { column: "Loại căn", raw: "Căn hộ / gọi 0900 000 002" },
    { column: "Pháp lý", raw: "Sổ hồng, chủ [Tên] 0900 000 001, đã bán" },
    { column: "Pháp lý", raw: "Sổ hồng, gọi 0900 000 003" },
    { column: "Pháp lý", raw: "Nguyễn Văn Mẫu, đã bán" },
  ])("a cell holding a phone or a name stays whole: $raw", ({ column, raw }) => {
    const rows = [
      ["TO-1", raw],
      ["TO-2", "Sổ hồng"],
    ];
    const t = one(["Mã căn", column], rows);
    expect(t.cells[0]![1]!.split, `a phone reached the note: ${raw}`).toBeUndefined();
    expect(t.rows[0]!.note, `a phone reached the note: ${raw}`).toBeUndefined();
  });

  const numberField: Choices = {
    ...NO_CHOICES,
    columns: { 1: { target: { newField: { name: "Số tầng cao", kind: "number", options: [] } } } },
  };
  it.each([
    { raw: "5/11/2024, đã bán", why: "a day where a number is due" },
    { raw: "1.234, đã bán", why: "a number read two ways" },
  ])("a doubt cell stays whole: $why", ({ raw }) => {
    const rows = [
      ["TO-1", raw],
      ["TO-2", "12"],
    ];
    const t = one(["Mã căn", "Số tầng cao"], rows, numberField);
    expect(t.cells[0]![1]!.split, `a doubt cell was split: ${raw}`).toBeUndefined();
    // NT-C's question for the cell stays as NT-C asks it (S4 round 2, t7): the cell asks, by its whole text.
    expect(t.cells[0]![1]!.mark, `NT-C's question is gone: ${raw}`).toBe("ask");
    expect(
      t.questions.flatMap((q) =>
        q.kind === "value" && q.column === 1 && q.raw === raw ? [q.kind] : [],
      ),
      `NT-C's question is gone: ${raw}`,
    ).toEqual(["value"]);
  });

  it("the positive control: in the same field a cell that is no doubt splits off its sale word", () => {
    const rows = [
      ["TO-1", "12, đã bán"],
      ["TO-2", "12"],
    ];
    const t = one(["Mã căn", "Số tầng cao"], rows, numberField);
    expect(t.cells[0]![1]!.split?.read, "a number field never splits").toBe("12");
    expect(t.rows[0]!.proposal).toBe("sold");
  });

  it("a free text groups by the text its column read, after the split", () => {
    const rows = [
      ["TO-1", "Sổ hồng - đã bán"],
      ["TO-2", "Sổ hồng-đã bán"],
      ["TO-3", "Sổ hồng"],
      ["TO-4", "Sổ hồng"],
    ];
    const t = one(["Mã căn", "Pháp lý"], rows);
    const got = t.cells.map((r) => r[1]!.value);
    expect(got, "split after grouping").toEqual([
      "Sổ hồng",
      "Sổ hồng-đã bán",
      "Sổ hồng",
      "Sổ hồng",
    ]);
  });

  it("a closed column asks a split cell by the text it read, apart from the whole cell's group", () => {
    const rows = [
      ["TO-1", "view sông - đã bán"],
      ["TO-2", "view sông-đã bán"],
    ];
    const t = one(["Mã căn", "Loại căn"], rows);
    const asked = t.questions.flatMap((q) => (q.kind === "value" ? [[q.raw, q.cells]] : []));
    expect(asked, "split after grouping").toEqual([
      ["view sông", 1],
      ["view sông-đã bán", 1],
    ]);
  });

  it("a row whose note would pass the field's length keeps its cells whole, read as before the split", () => {
    const long = `view ${"x".repeat(300)}`;
    const rows = [
      ["TO-1", `Căn hộ, ${long}`, `Sổ hồng, ${long}`],
      ["TO-2", "Căn hộ", "Sổ hồng"],
    ];
    const t = one(["Mã căn", "Loại căn", "Pháp lý"], rows);
    const got = [t.cells[0]![1]!, t.cells[0]![2]!].map((c) => [c.split, c.mark, c.why, c.value]);
    // S4 round 1: the closed cell asks by its whole text; the free cell keeps its whole text — no part is lost.
    expect(got).toEqual([
      [undefined, "ask", "unknown-value", null],
      [undefined, "keep", "text", `Sổ hồng, ${long}`],
    ]);
    expect(t.rows[0]!.note).toBeUndefined();
  });
});

/** The masked-twin axis (d-20261220T084447Z-10): a cell one of whose parts spells a masked cell of its column. */
const TWINS = [
  { variant: "lowercase", masked: "Nguyễn Văn Mẫu", twin: "nguyễn văn mẫu, đã bán" },
  { variant: "no marks", masked: "Nguyễn Văn Mẫu", twin: "nguyen van mau, đã bán" },
  {
    variant: "đ written d",
    masked: "Nguyễn Văn Mẫu đi vắng",
    twin: "nguyễn văn mẫu di vắng, đã bán",
  },
  { variant: "spaces", masked: "Nguyễn Văn Mẫu", twin: "  nguyễn   văn  mẫu ,  đã bán" },
  { variant: "whole twin", masked: "Nguyễn Văn Mẫu, đã bán", twin: "nguyễn văn mẫu, đã bán" },
  { variant: "after the sale word", masked: "Nguyễn Văn Mẫu", twin: "đã bán - nguyễn văn mẫu" },
  // d-20261220T094128Z-15: a part whose words hold a masked key as whole words is a twin too.
  {
    variant: "inside a longer part",
    masked: "Nguyễn Văn Mẫu",
    twin: "Sổ hồng, nguyễn văn mẫu gọi lại, đã bán",
  },
  { variant: "inside, no marks", masked: "Nguyễn Văn Mẫu", twin: "chủ nguyen van mau, đã bán" },
];

describe("a twin of a masked cell stays whole (E1, masked-twin axis)", () => {
  const free = (masked: string, twin: string, left = false) => {
    const rows = left
      ? [
          ["TO-1", "Sổ hồng"],
          ["TO-1", masked],
          ["TO-2", twin],
          ["TO-3", "Sổ hồng"],
        ]
      : [
          ["TO-1", masked],
          ["TO-2", twin],
          ["TO-3", "Sổ hồng"],
        ];
    const t = markTable({ headers: ["Mã căn", "Pháp lý"], rows }, ctxOf(rows), NO_CHOICES);
    return t.cells[left ? 2 : 1]![1];
  };

  it.each(TWINS)("$variant", ({ variant, masked, twin }) => {
    expect(free(masked, twin)?.split, `masked twin split: ${variant}`).toBeUndefined();
  });

  it("the masked cell on a row left out for its repeated unit", () => {
    const cell = free("Nguyễn Văn Mẫu", "nguyễn văn mẫu, đã bán", true);
    expect(cell?.split, "masked twin split: masked cell on a row left out").toBeUndefined();
  });

  it("a twin in a closed column", () => {
    const rows = [
      ["TO-1", "Nguyễn Văn Mẫu"],
      ["TO-2", "Căn hộ, nguyễn văn mẫu"],
    ];
    const t = markTable({ headers: ["Mã căn", "Loại căn"], rows }, ctxOf(rows), NO_CHOICES);
    expect(t.cells[1]![1]!.split, "masked twin split: closed column").toBeUndefined();
  });

  it("a twin inside a longer part of a closed column", () => {
    const rows = [
      ["TO-1", "Nguyễn Văn Mẫu"],
      ["TO-2", "Căn hộ, nguyễn văn mẫu đi vắng"],
    ];
    const t = markTable({ headers: ["Mã căn", "Loại căn"], rows }, ctxOf(rows), NO_CHOICES);
    expect(t.cells[1]![1]!.split, "masked twin split: inside a closed part").toBeUndefined();
  });

  it("positive control: a part sharing one word with the masked name still splits", () => {
    expect(gaveOf(free("Nguyễn Văn Mẫu", "Sổ hồng, văn phòng cũ, đã bán"))).toEqual({
      value: "Sổ hồng",
      note: ["văn phòng cũ"],
      signal: "sold",
    });
  });

  it("a twin in an own field", () => {
    const rows = [
      ["TO-1", "Nguyễn Văn Mẫu"],
      ["TO-2", "nguyễn văn mẫu, đã bán"],
      ["TO-3", "Thô"],
    ];
    const choices: Choices = {
      ...NO_CHOICES,
      columns: {
        1: { target: { newField: { name: "Tình trạng căn", kind: "text", options: [] } } },
      },
    };
    const t = markTable({ headers: ["Mã căn", "Tình trạng căn"], rows }, ctxOf(rows), choices);
    expect(t.cells[1]![1]!.split, "masked twin split: own field").toBeUndefined();
  });

  it("positive control: a cell that spells no masked cell still splits", () => {
    expect(gaveOf(free("Nguyễn Văn Mẫu", "Sổ hồng, đã bán"))).toEqual({
      value: "Sổ hồng",
      note: [],
      signal: "sold",
    });
  });
});

describe("a batch splits as the whole file does (Lô và cả tệp, Review Focus 4)", () => {
  it("batch 3 of a 1 500-row file splits like the preview, with the same pinned columns", () => {
    const cycle = [
      "Sổ hồng",
      "Sổ hồng, chủ k nghe máy, đã bán",
      "HĐMB; sold",
      "chủ k nghe máy, đã bán",
      "Sổ đỏ - cọc rồi",
      "HĐMB",
    ];
    const rows = Array.from({ length: 1500 }, (_, i) => [`TO-${i + 1}`, cycle[i % cycle.length]!]);
    rows[4] = ["TO-5", "Nguyễn Văn Mẫu"];
    rows[1204] = ["TO-1205", "nguyễn văn mẫu, đã bán"];
    const headers = ["Mã căn", "Pháp lý"];
    const whole = markTable({ headers, rows }, ctxOf(rows), NO_CHOICES);
    const slice = rows.slice(1000, 1500);
    const columns = factsAt(whole.columns, 1000, slice.length);
    const batch = markTable({ headers, rows: slice }, { ...ctxOf(slice), columns }, NO_CHOICES);
    const read = (t: MarkedTable, from: number) =>
      t.cells.map((r, i) => [from + i, gaveOf(r[1]), t.rows[i]!.note, t.rows[i]!.proposal]);
    expect(read(batch, 1000)).toEqual(read(whole, 0).slice(1000));
    expect(batch.cells[204]![1]!.split, "masked twin split: in batch 3").toBeUndefined();
  });
});

describe("the fixture through markTable (E1, AC-1, AC-3)", () => {
  let table: MarkedTable;
  let headers: string[] = [];
  beforeAll(async () => {
    const name = "o-nhieu-nghia.xlsx";
    const t = await readTable(new File([readFileSync(join(DIR, name))], name), name);
    if (!t.ok) throw new Error(`the fixture does not read: ${t.problem}`);
    headers = t.headers;
    table = markTable({ headers, rows: t.rows }, ctxOf(t.rows), NO_CHOICES);
  });

  const message = (c: HandCell) => {
    if (c.column === "Toà") return `name cut at a dash: ${c.raw}`;
    if (c.why === "masked-twin") return `masked twin split: row ${c.row} twin of row ${c.twinOf}`;
    if (c.why === "personal-data") return `a phone reached the note: row ${c.row}`;
    return where(c);
  };

  it.each(HAND.cells.map((c) => ({ ...c, at: where(c) })))("$at", (c) => {
    const want = c.split ? { value: c.value, note: c.note, signal: c.signal } : "whole";
    const cell = table.cells[c.row - 1]![headers.indexOf(c.column)];
    const got = gaveOf(cell);
    // The value of a closed column is its standard value; a free or own column keeps the part as written.
    expect(got, message(c)).toEqual(want);
  });

  it("each row's note and signal are its split cells', in column order", () => {
    const want = Array.from({ length: HAND.counts.rows }, (_, r) => {
      const split = SPLIT.filter((c) => c.row === r + 1);
      const note = split.flatMap((c) => c.note ?? []).join(", ");
      const sold = split.some((c) => c.signal === "sold");
      return [r + 1, note === "" ? undefined : note, sold ? "sold" : undefined];
    });
    const got = table.rows.map((row, r) => [r + 1, row.note, row.proposal]);
    expect(got).toEqual(want);
  });

  it("no note holds a phone or a masked name", () => {
    const notes = table.rows.flatMap((r) => (r.note ? [r.note] : []));
    const leaks = notes.filter((n) => /0900|\[Tên\]/.test(n) || fold(n).includes("nguyen van mau"));
    expect(leaks, "a phone reached the note").toEqual([]);
  });

  it("the preview counts the deposit cells of the hand answers", () => {
    expect(depositCount(table)).toBe(HAND.counts.deposit);
  });
});
