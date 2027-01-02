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
  NO_CHOICES,
  readTable,
  type CellMark,
  type Choices,
  type LayerView,
  type MarkedTable,
} from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import { depositOf, saleSignalOf, splitCell, type SplitPart } from "@/modules/imports/split-cell";

import { markKept as markTable } from "./cot-cho";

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

  // Shape 4 (S4 round 3, round 4 close): the guard above is only worth its green if it can go red.
  it("badPlaces sees a part off its place, untrimmed, empty or overlapping (its own red directions)", () => {
    const raw = "Sổ hồng, đã bán";
    const good = splitCell(raw);
    expect(
      good.map((p) => [p.text, p.start, p.end]),
      "the control parts",
    ).toEqual([
      ["Sổ hồng", 0, 7],
      ["đã bán", 9, 15],
    ]);
    expect(badPlaces(raw, good), "control: the cell's own parts").toEqual([]);
    const head = good[0]!;
    const tail = good[1]!;
    expect(badPlaces(raw, [{ ...head, start: 1, end: 8 }, tail])).toContain(
      `part not at its place: ${raw} Sổ hồng`,
    );
    expect(badPlaces(raw, [head, { text: " đã bán", start: 8, end: 15 }])).toContain(
      `part not trimmed: ${raw} « đã bán»`,
    );
    expect(badPlaces(raw, [head, { text: "", start: 7, end: 7 }, tail])).toContain(
      `part not trimmed: ${raw} «»`,
    );
    expect(badPlaces(raw, [head, head])).toContain(`parts overlap: ${raw}`);
  });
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
  // Hỏi-2 names the sale words «cùng cách viết hoa thường, có dấu hay không»: every word crossed with every writing.
  const SALE_FORMS = [
    "đã bán",
    "bán rồi",
    "đã bán T11",
    "đã bán tháng 5",
    "đã bán T11/2024",
    "sold",
  ];
  const noMarks = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D");
  const WRITINGS: { name: string; write: (s: string) => string }[] = [
    { name: "as written", write: (s) => s },
    { name: "upper", write: (s) => s.toUpperCase() },
    { name: "title", write: (s) => s.replace(/(^|\s)\p{L}/gu, (m) => m.toUpperCase()) },
    { name: "no marks", write: noMarks },
    { name: "no marks upper", write: (s) => noMarks(s).toUpperCase() },
  ];
  it.each(
    SALE_FORMS.flatMap((word) =>
      WRITINGS.map((w) => ({ name: `${word} × ${w.name}`, part: w.write(word) })),
    ),
  )("sold, every writing: $name", ({ part }) => {
    expect(saleSignalOf(part), `sale word missed: ${part}`).toBe("sold");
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

/** The split hand cells whose own parts do not give their own value, note and signal: the hand answers' self-check. */
function handOff(cells: readonly HandCell[]): string[] {
  return cells.flatMap((c) => {
    const parts = c.parts ?? [];
    const notes = parts.filter((p) => p.to === "note").map((p) => p.text);
    const signal = parts.some((p) => p.to === "signal") ? "sold" : null;
    const values = parts.filter((p) => p.to === "value").length;
    const valued = values === 1 || (values > 1 && c.value === null);
    return valued && JSON.stringify(notes) === JSON.stringify(c.note) && signal === c.signal
      ? []
      : [where(c)];
  });
}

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
    const off = handOff(SPLIT);
    expect(off).toEqual([]);
    expect([HAND.cells.length, SPLIT.length, HAND.cells.length - SPLIT.length]).toEqual([
      HAND.counts.cells,
      HAND.counts.split,
      HAND.counts.notSplit,
    ]);
  });

  it("the self-check sees a hand answer that disagrees with its parts (its own red directions)", () => {
    const noted = SPLIT.find((c) => (c.note ?? []).length > 0)!;
    const signalled = SPLIT.find((c) => c.signal === "sold")!;
    const twoValues = SPLIT.find(
      (c) => (c.parts ?? []).filter((p) => p.to === "value").length > 1,
    )!;
    const all = [noted, signalled, twoValues];
    expect(handOff(all), "control: as written they agree").toEqual([]);
    expect(handOff([{ ...noted, note: [...(noted.note ?? []), "thêm"] }])).toEqual([where(noted)]);
    expect(handOff([{ ...signalled, signal: null }])).toEqual([where(signalled)]);
    expect(handOff([{ ...twoValues, value: "x" }]), "two values read and a value given").toEqual([
      where(twoValues),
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

/**
 * The column kinds of E1's matrix (evals.yaml E1, contract «Trục loại cột»): the allow-list's three split kinds (a closed
 * set, a standard free text, an own field, of text and of number), the dropped column, and the kinds outside the
 * allow-list (the tower, a part of the unit code, the unit code itself).
 */
type Kind =
  "closed" | "free" | "field" | "number field" | "skip" | "building" | "code-part" | "unit code";
/**
 * The part kinds of E1's matrix (contract «Trục phần»). The rule each one is held to:
 * - read+note: the part the column reads goes to the field, the rest to the note (Hỏi-1); an own field only gives up its
 *   sale part, so with no sale part it stays whole.
 * - read+signal, no read+signal: the sale part always comes out as the row's proposal (Hỏi-2, d-20261220T091049Z-13).
 * - read+deposit: «đã cọc» goes to the note as written, never a proposal (Cổng 1.5, d-20261220T084447Z-9).
 * - two reads: two values read never split, in any kind.
 * - unknown only: no part reads and none is a sale: the cell stays whole and a closed column keeps NT-C2's question.
 * - lone unread: one unread part next to a separator is one part: it stays whole and keeps NT-C2's question.
 * - phone: a cell with a phone number never splits, in any kind, and no phone reaches the note (Global Constraints).
 * - doubt: a cell NT-C asks about (`isAskedReason`) never splits and keeps NT-C's question. Where the column asks no such
 *   question the same text is no doubt and splits by its kind's rule (see IMPOSSIBLE below).
 */
type PartKind =
  | "read+note"
  | "read+signal"
  | "read+deposit"
  | "no read+signal"
  | "two reads"
  | "unknown only"
  | "lone unread"
  | "phone"
  | "doubt: day"
  | "doubt: two ways";
type Gave = ReturnType<typeof gaveOf>;

const PHONE = "gọi 0900 000 002";
/** A number field of the company's own: the column where NT-C asks its doubts of a number (excel-date, two ways). */
const NUMBER_FIELD: Choices = {
  ...NO_CHOICES,
  columns: { 1: { target: { newField: { name: "Số tầng cao", kind: "number", options: [] } } } },
};
const isDoubt = (part: PartKind) => part === "doubt: day" || part === "doubt: two ways";

/**
 * One column of each kind, its other rows (the whole cells a free column reads by), the choice that makes it and the
 * cell the matrix reads. On the unit code the doubt is NT-C's own question of that column: the same code on two rows
 * (duplicate-unit), read on the row left out.
 */
function tableOf(
  kind: Kind,
  cell: string,
  part?: PartKind,
): { headers: string[]; rows: string[][]; choices: Choices; at: [number, number] } {
  const other = (cells: string[]) => cells.map((c, i) => [`TO-${i + 2}`, c]);
  switch (kind) {
    case "closed":
      return {
        headers: ["Mã căn", "Loại căn"],
        rows: [["TO-1", cell]],
        choices: NO_CHOICES,
        at: [0, 1],
      };
    case "free":
      return {
        headers: ["Mã căn", "Pháp lý"],
        rows: [["TO-1", cell], ...other(["Sổ hồng", "HĐMB"])],
        choices: NO_CHOICES,
        at: [0, 1],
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
        at: [0, 1],
      };
    case "number field":
      return {
        headers: ["Mã căn", "Số tầng cao"],
        rows: [["TO-1", cell], ...other(["12", "14"])],
        choices: NUMBER_FIELD,
        at: [0, 1],
      };
    case "skip":
      // The free column's own cells, dropped: the cells most ready to split, in a column that never reads them.
      return {
        headers: ["Mã căn", "Pháp lý"],
        rows: [["TO-1", cell], ...other(["Sổ hồng", "HĐMB"])],
        choices: { ...NO_CHOICES, columns: { 1: { target: { skip: true } } } },
        at: [0, 1],
      };
    case "building":
      return {
        headers: ["Mã căn", "Toà"],
        rows: [["TO-1", cell]],
        choices: NO_CHOICES,
        at: [0, 1],
      };
    case "code-part": {
      // A column whose cells begin the row's unit code is guessed a part of the code (guess.ts «code-part»).
      const codes = ["S1.01", "S1.02", "S1.03", "S1.04", "S1.05"];
      return {
        headers: ["Mã căn", "Dãy"],
        rows: [["S1.06", cell], ...codes.map((c) => [c, "S1"])],
        choices: NO_CHOICES,
        at: [0, 1],
      };
    }
    case "unit code":
      return part && isDoubt(part)
        ? {
            headers: ["Mã căn", "Pháp lý"],
            rows: [
              [cell, "Sổ hồng"],
              [cell, "HĐMB"],
            ],
            choices: NO_CHOICES,
            at: [1, 0],
          }
        : {
            headers: ["Mã căn", "Pháp lý"],
            rows: [[cell, "Sổ hồng"]],
            choices: NO_CHOICES,
            at: [0, 0],
          };
  }
}

/** The cell each kind is tried with, for a part kind and a separator. */
const CELLS: Record<
  "closed" | "free" | "field" | "number" | "name",
  Record<PartKind, (s: string) => string>
> = {
  closed: {
    "read+note": (s) => `Căn hộ${s}view sông`,
    "read+signal": (s) => `Căn hộ${s}đã bán`,
    "read+deposit": (s) => `Căn hộ${s}đã cọc`,
    "no read+signal": (s) => `view sông${s}đã bán`,
    "two reads": (s) => `Căn hộ${s}Nhà phố`,
    "unknown only": (s) => `view sông${s}nhìn hồ`,
    "lone unread": (s) => `${s}view sông`,
    phone: (s) => `Căn hộ${s}${PHONE}${s}đã bán`,
    "doubt: day": (s) => `5/11/2024${s}đã bán`,
    "doubt: two ways": (s) => `1.234${s}đã bán`,
  },
  free: {
    "read+note": (s) => `Sổ hồng${s}chủ k nghe máy`,
    "read+signal": (s) => `Sổ hồng${s}đã bán`,
    "read+deposit": (s) => `Sổ hồng${s}đã cọc`,
    "no read+signal": (s) => `chủ k nghe máy${s}đã bán`,
    "two reads": (s) => `Sổ hồng${s}HĐMB`,
    "unknown only": (s) => `chủ k nghe máy${s}view sông`,
    "lone unread": (s) => `${s}chủ k nghe máy`,
    phone: (s) => `Sổ hồng${s}${PHONE}${s}đã bán`,
    "doubt: day": (s) => `5/11/2024${s}đã bán`,
    "doubt: two ways": (s) => `1.234${s}đã bán`,
  },
  field: {
    "read+note": (s) => `Hoàn thiện${s}nội thất cơ bản`,
    "read+signal": (s) => `Hoàn thiện${s}đã bán`,
    "read+deposit": (s) => `Hoàn thiện${s}đã cọc`,
    "no read+signal": (s) => `chủ k nghe máy${s}đã bán`,
    "two reads": (s) => `Hoàn thiện${s}Thô`,
    "unknown only": (s) => `nội thất cơ bản${s}view sông`,
    "lone unread": (s) => `${s}nội thất cơ bản`,
    phone: (s) => `Hoàn thiện${s}${PHONE}${s}đã bán`,
    "doubt: day": (s) => `5/11/2024${s}đã bán`,
    "doubt: two ways": (s) => `1.234${s}đã bán`,
  },
  number: {
    "read+note": (s) => `12${s}view sông`,
    "read+signal": (s) => `12${s}đã bán`,
    "read+deposit": (s) => `12${s}đã cọc`,
    "no read+signal": (s) => `view sông${s}đã bán`,
    "two reads": (s) => `12${s}14`,
    "unknown only": (s) => `view sông${s}nhìn hồ`,
    "lone unread": (s) => `${s}view sông`,
    phone: (s) => `12${s}${PHONE}${s}đã bán`,
    "doubt: day": (s) => `5/11/2024${s}đã bán`,
    "doubt: two ways": (s) => `1.234${s}đã bán`,
  },
  name: {
    "read+note": (s) => `Ocean Park 2${s}The Empire`,
    "read+signal": (s) => `The Empire${s}đã bán`,
    "read+deposit": (s) => `Toà A${s}đã cọc`,
    "no read+signal": (s) => `Toà A${s}Khu B${s}đã bán`,
    "two reads": (s) => `Ocean Park 3${s}The Crown`,
    "unknown only": (s) => `Toà A${s}Khu B`,
    "lone unread": (s) => `${s}The Empire`,
    phone: (s) => `The Empire${s}${PHONE}${s}đã bán`,
    "doubt: day": (s) => `5/11/2024${s}đã bán`,
    "doubt: two ways": (s) => `1.234${s}đã bán`,
  },
};

const CELLS_OF: Record<Kind, keyof typeof CELLS> = {
  closed: "closed",
  free: "free",
  field: "field",
  "number field": "number",
  // The dropped column is tried with the free column's cells: every one of them splits where the column is read.
  skip: "free",
  building: "name",
  "code-part": "name",
  "unit code": "name",
};

/**
 * What a cell gives, and whether its cell asks (`ask` only where the rule says who asks: NT-C2's value question on a
 * closed column, NT-C's doubt). The row's note and proposal follow from `gave`: a split cell's note parts joined, its
 * signal; a whole cell gives the row neither.
 */
interface Want {
  gave: Gave;
  ask?: boolean;
}

const WHOLE: Want = { gave: "whole" };
const sold = (value: string | number | null, note: string[] = []): Want => ({
  gave: { value, note, signal: "sold" },
});

/** What each split kind gives (Hỏi-4, d-20261220T091049Z-13); the kinds of the allow-list's outside give nothing. */
const GIVES: Record<"closed" | "free" | "field" | "number field", Record<PartKind, Want>> = {
  closed: {
    "read+note": { gave: { value: "Condominium", note: ["view sông"], signal: null } },
    "read+signal": sold("Condominium"),
    "read+deposit": { gave: { value: "Condominium", note: ["đã cọc"], signal: null } },
    "no read+signal": sold(null),
    "two reads": WHOLE,
    "unknown only": { gave: "whole", ask: true },
    "lone unread": { gave: "whole", ask: true },
    phone: WHOLE,
    // A closed column asks no doubt of NT-C: «5/11/2024» and «1.234» are parts it does not read.
    "doubt: day": sold(null),
    "doubt: two ways": sold(null),
  },
  free: {
    "read+note": { gave: { value: "Sổ hồng", note: ["chủ k nghe máy"], signal: null } },
    "read+signal": sold("Sổ hồng"),
    "read+deposit": { gave: { value: "Sổ hồng", note: ["đã cọc"], signal: null } },
    "no read+signal": sold("chủ k nghe máy"),
    "two reads": WHOLE,
    "unknown only": WHOLE,
    "lone unread": WHOLE,
    phone: WHOLE,
    // A free text asks no doubt of NT-C: the part that is no sale is kept as written.
    "doubt: day": sold("5/11/2024"),
    "doubt: two ways": sold("1.234"),
  },
  field: {
    "read+note": WHOLE,
    "read+signal": sold("Hoàn thiện"),
    "read+deposit": WHOLE,
    "no read+signal": sold("chủ k nghe máy"),
    "two reads": WHOLE,
    "unknown only": WHOLE,
    "lone unread": WHOLE,
    phone: WHOLE,
    // An own field of text asks no doubt of NT-C: it gives up its sale part and keeps the rest as written.
    "doubt: day": sold("5/11/2024"),
    "doubt: two ways": sold("1.234"),
  },
  "number field": {
    "read+note": WHOLE,
    "read+signal": sold(12),
    "read+deposit": WHOLE,
    // The rest reads as today: «view sông» is no number, so the field has no value for it.
    "no read+signal": sold(null),
    "two reads": WHOLE,
    "unknown only": WHOLE,
    "lone unread": WHOLE,
    phone: WHOLE,
    "doubt: day": { gave: "whole", ask: true },
    "doubt: two ways": { gave: "whole", ask: true },
  },
};

/** The outside of the allow-list: never split; on the unit code a doubt is NT-C's duplicate-unit question. */
const outside = (kind: Kind, part: PartKind): Want =>
  kind === "unit code" && isDoubt(part) ? { gave: "whole", ask: true } : WHOLE;

const KINDS: Kind[] = [
  "closed",
  "free",
  "field",
  "number field",
  "skip",
  "building",
  "code-part",
  "unit code",
];
const PART_KINDS: PartKind[] = [
  "read+note",
  "read+signal",
  "read+deposit",
  "no read+signal",
  "two reads",
  "unknown only",
  "lone unread",
  "phone",
  "doubt: day",
  "doubt: two ways",
];

// Cells of kind × separator × part that cannot be written as the eval names them, and why. They still run (the same
// text, by the rule of the kind it lands in); this says what they do not prove.
// - closed, free, field, skip, building, code-part × every separator × doubt (22 × 6 kinds = 132 cells): NT-C asks a doubt
//   (excel-date, number-two-ways) only of a number or price column, price-far only of a standard price column (never in
//   the allow-list), duplicate-unit only of the unit code. There the doubt text is a plain part; the number field and the
//   unit code carry the doubt itself.
// - field, number field × every separator × the «read» of read+note, read+signal, two reads: an own field reads no part as
//   a value (planSplit, kind field), so «read» there is the field's own whole value and read+note, two reads stay whole.
// - every kind × lone unread written with no separator at all: off the separator axis by definition; the matrix puts the
//   separator at the cell's edge, which leaves one part (the cell of one part with no separator is NO_SPLIT's ground).
// - unit code × doubt: the text cannot make the doubt, the file does (the same code on two rows): the matrix reads the
//   row left out, where NT-C asks duplicate-unit.

const TABLE_MATRIX = KINDS.flatMap((kind) =>
  SEPARATORS.flatMap((s) =>
    PART_KINDS.map((part) => {
      const raw = CELLS[CELLS_OF[kind]][part](s.sep);
      const want = kind in GIVES ? GIVES[kind as keyof typeof GIVES][part] : outside(kind, part);
      return { name: `${kind} × ${s.name} × ${part}`, kind, part, raw, want };
    }),
  ),
);

/** The pinned message of a wrong turn: a name cut at a dash, a column outside the allow-list split, a part misread. */
function wrongTurn(kind: Kind, part: PartKind, raw: string, name: string): string {
  if (part === "phone") return `a phone reached the note: ${name}`;
  if (isDoubt(part) && (kind === "number field" || kind === "unit code"))
    return `a doubt cell was split: ${name}`;
  if (kind === "building") return `name cut at a dash: ${raw} (${name})`;
  if (kind === "code-part" || kind === "unit code" || kind === "skip")
    return `column split: ${kind}: ${raw} (${name})`;
  return name;
}

/** What the matrix reads of a cell: what it gave, the row's note and proposal, and whether it asks where `want` says. */
function seen(t: MarkedTable, at: readonly [number, number], want: Want) {
  const cell = t.cells[at[0]]![at[1]];
  const row = t.rows[at[0]]!;
  return {
    gave: gaveOf(cell),
    note: row.note,
    proposal: row.proposal,
    ...(want.ask === undefined ? {} : { ask: cell?.mark === "ask" }),
  };
}

function expected(want: Want) {
  const g = want.gave;
  const note = g === "whole" || g.note.length === 0 ? undefined : g.note.join(", ");
  const proposal = g === "whole" || g.signal === null ? undefined : g.signal;
  return {
    gave: g,
    note,
    proposal,
    ...(want.ask === undefined ? {} : { ask: want.ask }),
  };
}

describe("a split cell gives its column one value, a note and a signal (E1, table part)", () => {
  it("the code-part case is guessed a part of the unit code", () => {
    const { headers, rows, choices } = tableOf("code-part", "S1 - đã bán");
    expect(markTable({ headers, rows }, ctxOf(rows), choices).columns[1]!.why).toBe("code-part");
  });

  it("the matrix crosses every kind, separator and part kind", () => {
    const names = new Set(TABLE_MATRIX.map((c) => c.name));
    expect([names.size, TABLE_MATRIX.length]).toEqual([
      KINDS.length * SEPARATORS.length * PART_KINDS.length,
      KINDS.length * SEPARATORS.length * PART_KINDS.length,
    ]);
  });

  it.each(TABLE_MATRIX)("$name", ({ name, kind, part, raw, want }) => {
    const { headers, rows, choices, at } = tableOf(kind, raw, part);
    const t = markTable({ headers, rows }, ctxOf(rows), choices);
    expect(seen(t, at, want), wrongTurn(kind, part, raw, name)).toEqual(expected(want));
  });

  // The cells that must not split (E1 «đối chứng không tách») through markTable in every kind that splits: one part
  // gives the column nothing new, the row no note and no proposal.
  const SPLIT_KINDS: Kind[] = ["closed", "free", "field", "number field"];
  it.each(
    SPLIT_KINDS.flatMap((kind) =>
      NO_SPLIT.map((c) => ({ ...c, kind, name: `${kind} × ${c.raw}` })),
    ),
  )("no split in a column: $name", ({ kind, raw, why }) => {
    const { headers, rows, choices, at } = tableOf(kind, raw);
    const t = markTable({ headers, rows }, ctxOf(rows), choices);
    expect(seen(t, at, WHOLE), `${why} (${kind})`).toEqual(expected(WHOLE));
  });
});

// E2 over the table part of E1 (evals.yaml E2: «mọi ô của ma trận E1»): every cell the matrix splits, counted at the
// places markTable gave its characters — the text its column read, the note, and the sale word of the proposal. The sale
// word of every matrix cell is «đã bán», so the counter needs no split of its own to find it.
const SOLD_WORD = "đã bán";
describe("no character lost in the E1 table matrix (AC-2, E2)", () => {
  it.each(TABLE_MATRIX.filter((c) => c.want.gave !== "whole"))(
    "table cell: $name",
    ({ name, kind, part, raw }) => {
      const { headers, rows, choices, at } = tableOf(kind, raw, part);
      const split = markTable({ headers, rows }, ctxOf(rows), choices).cells[at[0]]![at[1]]?.split;
      const places = split
        ? [split.read, ...split.note, ...(split.signal === "sold" ? [SOLD_WORD] : [])]
        : [];
      expect(
        split
          ? misplaced(
              raw,
              places.map((text) => ({ text })),
            )
          : [`not split: ${raw}`],
        name,
      ).toEqual([]);
    },
  );
});

describe("cells that stay whole (Global Constraints, AC-1)", () => {
  const one = (headers: string[], rows: string[][], choices: Choices = NO_CHOICES) =>
    markTable({ headers, rows }, ctxOf(rows), choices);

  /** Each cell with a phone or a name, and its pair: the same cell with that part written as a plain note. */
  const PERSONAL = [
    {
      column: "Loại căn",
      raw: "Căn hộ / gọi 0900 000 002",
      pair: "Căn hộ / gọi lại sau",
      gives: { value: "Condominium", note: ["gọi lại sau"], signal: null },
    },
    {
      column: "Pháp lý",
      raw: "Sổ hồng, chủ [Tên] 0900 000 001, đã bán",
      pair: "Sổ hồng, chủ đi vắng, đã bán",
      gives: { value: "Sổ hồng", note: ["chủ đi vắng"], signal: "sold" },
    },
    {
      column: "Pháp lý",
      raw: "Sổ hồng, gọi 0900 000 003",
      pair: "Sổ hồng, gọi lại sau",
      gives: { value: "Sổ hồng", note: ["gọi lại sau"], signal: null },
    },
    {
      column: "Pháp lý",
      raw: "Nguyễn Văn Mẫu, đã bán",
      pair: "chủ đi vắng, đã bán",
      gives: { value: "chủ đi vắng", note: [], signal: "sold" },
    },
    // The name in a note part: the pair shows the note check of this cell can go red.
    {
      column: "Pháp lý",
      raw: "Sổ hồng, Nguyễn Văn Mẫu, đã bán",
      pair: "Sổ hồng, chủ đi vắng, đã bán",
      gives: { value: "Sổ hồng", note: ["chủ đi vắng"], signal: "sold" },
    },
  ];
  const personalRows = (raw: string) => [
    ["TO-1", raw],
    ["TO-2", "Sổ hồng"],
  ];

  it.each(PERSONAL)("a cell holding a phone or a name stays whole: $raw", ({ column, raw }) => {
    const rows = personalRows(raw);
    const t = one(["Mã căn", column], rows);
    expect(t.cells[0]![1]!.split, `a phone reached the note: ${raw}`).toBeUndefined();
    expect(t.rows[0]!.note, `a phone reached the note: ${raw}`).toBeUndefined();
  });

  it.each(PERSONAL)(
    "paired control: the same cell without the phone or name splits: $pair",
    ({ column, pair, gives }) => {
      const rows = personalRows(pair);
      const t = one(["Mã căn", column], rows);
      expect(gaveOf(t.cells[0]![1]), `the pair of a personal cell: ${pair}`).toEqual(gives);
      expect(t.rows[0]!.note).toBe(gives.note.length ? gives.note.join(", ") : undefined);
    },
  );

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

  it("paired control: the same row with a note the field can hold splits both cells and keeps the note", () => {
    const short = `view ${"x".repeat(10)}`;
    const rows = [
      ["TO-1", `Căn hộ, ${short}`, `Sổ hồng, ${short}`],
      ["TO-2", "Căn hộ", "Sổ hồng"],
    ];
    const t = one(["Mã căn", "Loại căn", "Pháp lý"], rows);
    expect([gaveOf(t.cells[0]![1]), gaveOf(t.cells[0]![2])]).toEqual([
      { value: "Condominium", note: [short], signal: null },
      { value: "Sổ hồng", note: [short], signal: null },
    ]);
    expect(t.rows[0]!.note).toBe(`${short}, ${short}`);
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

  it("paired control: on the same rows, a cell that spells no masked cell splits after the row left out", () => {
    expect(gaveOf(free("Nguyễn Văn Mẫu", "Sổ hồng, chủ đi vắng, đã bán", true))).toEqual({
      value: "Sổ hồng",
      note: ["chủ đi vắng"],
      signal: "sold",
    });
  });

  const closedTwin = (twin: string) => {
    const rows = [
      ["TO-1", "Nguyễn Văn Mẫu"],
      ["TO-2", twin],
    ];
    return markTable({ headers: ["Mã căn", "Loại căn"], rows }, ctxOf(rows), NO_CHOICES)
      .cells[1]![1];
  };

  it("a twin in a closed column", () => {
    expect(
      closedTwin("Căn hộ, nguyễn văn mẫu")!.split,
      "masked twin split: closed column",
    ).toBeUndefined();
  });

  it("a twin inside a longer part of a closed column", () => {
    expect(
      closedTwin("Căn hộ, nguyễn văn mẫu đi vắng")!.split,
      "masked twin split: inside a closed part",
    ).toBeUndefined();
  });

  it.each([
    { pair: "Căn hộ, chủ", note: "chủ" },
    { pair: "Căn hộ, chủ đi vắng", note: "chủ đi vắng" },
  ])("paired control: «$pair» in the same closed column splits", ({ pair, note }) => {
    expect(gaveOf(closedTwin(pair))).toEqual({
      value: "Condominium",
      note: [note],
      signal: null,
    });
  });

  it("positive control: a part sharing one word with the masked name still splits", () => {
    expect(gaveOf(free("Nguyễn Văn Mẫu", "Sổ hồng, văn phòng cũ, đã bán"))).toEqual({
      value: "Sổ hồng",
      note: ["văn phòng cũ"],
      signal: "sold",
    });
  });

  const ownTwin = (twin: string) => {
    const rows = [
      ["TO-1", "Nguyễn Văn Mẫu"],
      ["TO-2", twin],
      ["TO-3", "Thô"],
    ];
    const choices: Choices = {
      ...NO_CHOICES,
      columns: {
        1: { target: { newField: { name: "Tình trạng căn", kind: "text", options: [] } } },
      },
    };
    return markTable({ headers: ["Mã căn", "Tình trạng căn"], rows }, ctxOf(rows), choices)
      .cells[1]![1];
  };

  it("a twin in an own field", () => {
    expect(
      ownTwin("nguyễn văn mẫu, đã bán")!.split,
      "masked twin split: own field",
    ).toBeUndefined();
  });

  it("paired control: «chủ, đã bán» in the same own field splits off its sale word", () => {
    expect(gaveOf(ownTwin("chủ, đã bán"))).toEqual({ value: "chủ", note: [], signal: "sold" });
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

  /** The notes that hold a phone, a name placeholder or the fixture's masked name. */
  const leaksOf = (notes: readonly string[]) =>
    notes.filter((n) => /0900|\[Tên\]/.test(n) || fold(n).includes("nguyen van mau"));

  it("no note holds a phone or a masked name", () => {
    const notes = table.rows.flatMap((r) => (r.note ? [r.note] : []));
    expect(notes.length, "control: the fixture's rows carry notes").toBeGreaterThan(5);
    const leaks = leaksOf(notes);
    expect(leaks, "a phone reached the note").toEqual([]);
  });

  it("the leak filter sees a phone, a name placeholder and the masked name (its own red directions)", () => {
    const leaky = [
      "gọi 0900 000 002",
      "chủ [Tên]",
      "Nguyễn Văn Mẫu đi vắng",
      "nguyen van mau goi lai",
    ];
    expect(leaksOf([...leaky, "chủ đi vắng", "view sông"])).toEqual(leaky);
  });

  it("the preview counts the deposit cells of the hand answers", () => {
    expect(depositCount(table)).toBe(HAND.counts.deposit);
  });
});

// G 05:1xZ, ledger S4-r3 approach line: the NT-C doubt cell of a number field keeps the very question it asked before
// NT-C3. The pin is what main 847db93ac gives for the same cells (markValue probe, recorded in decisions.jsonl):
// «5/11/2024, đã bán» → ask, wrong-kind; «5/11/2024» → ask, excel-date. A split that changed either would show here.
describe("an NT-C doubt cell keeps NT-C's question (E1, AC-1)", () => {
  const MAIN_847DB93AC: readonly (readonly [string, string, null, string])[] = [
    ["5/11/2024, đã bán", "ask", null, "wrong-kind"],
    ["5/11/2024", "ask", null, "excel-date"],
  ];
  it.each(MAIN_847DB93AC)("«%s» asks as on main: %s, %s, %s", (raw, mark, value, why) => {
    const rows = [["TO-1", raw]];
    const t = markTable({ headers: ["Mã căn", "Số tầng cao"], rows }, ctxOf(rows), NUMBER_FIELD);
    const cell = t.cells[0]![1]!;
    expect([cell.mark, cell.value, cell.why]).toEqual([mark, value, why]);
    expect(cell.split, "a doubt cell never splits").toBeUndefined();
    expect(t.rows[0]!.proposal ?? null, "a doubt cell makes no proposal").toBeNull();
  });

  it("control: a plain number with a sale word in the same field splits and proposes", () => {
    const rows = [["TO-1", "12, đã bán"]];
    const t = markTable({ headers: ["Mã căn", "Số tầng cao"], rows }, ctxOf(rows), NUMBER_FIELD);
    expect(t.cells[0]![1]!.split?.signal).toBe("sold");
    expect(t.rows[0]!.proposal).toBe("sold");
  });
});
