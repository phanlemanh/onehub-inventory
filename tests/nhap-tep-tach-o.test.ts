// E1 (the function part) and E2 of NT-C3 (nap-tep-tach-o-nhieu-nghia): how a cell splits into parts, and which part is a
// sale or a deposit, written before the code. E2's counter reads a cell token by token and never calls splitCell: every
// character that is not a separator lands in exactly one part, in order, for every cell of the matrix and of the fixture
// tests/fixtures/nhap-excel/o-nhieu-nghia/, whose hand answers (dap-an.json) the parts are also held to.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { readTable } from "@/modules/imports";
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
  value?: string;
  note?: string[];
  signal?: "sold" | null;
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
      return values === 1 && JSON.stringify(notes) === JSON.stringify(c.note) && signal === c.signal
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
    const deposits = SPLIT.filter((c) => (c.parts ?? []).some((p) => p.deposit)).length;
    expect(deposits).toBe(HAND.counts.deposit);
  });
});
