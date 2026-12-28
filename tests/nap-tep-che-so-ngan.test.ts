// E1 to E8 of row nap-tep-che-so-ngan: a cell or a column name of seven digits or more leaves the machine only in one of
// the six named shapes of the contract. Every case reads the call a fake client receives, never the rule alone, save the
// comparison with the rule of before (E7), which asks both rules for the same input.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { matchColumns, NO_CHOICES } from "@/modules/imports";
import * as now from "@/modules/imports/send-rule";

import { EMPTY_LAYER } from "../evals/nap-tep-ai/ban-lam";
import * as before from "./fixtures/che-so-ngan/luat-truoc";
import { callsFor, sentFor } from "./support/ask-call";
import { readYaml } from "./support/siet-bai";
import {
  callOf,
  columnsOfTests,
  seededCells,
  seededColumns,
  tables,
  textsOfTests,
  type Table,
} from "./support/so-ngan";

const ROOT = join(import.meta.dirname, "..");
const TEXT = "[chữ]";
const FILLER = "căn góc";
const isMark = (v: string) => /^\[(?:chữ|SĐT|STK|email)\]$/.test(v);

/** The cells that go out as typed, seven to a call: a call sends eight values, and none of them is a round price. */
async function goingOut(cells: readonly string[]): Promise<Set<string>> {
  const all = [...new Set(cells)];
  const out = new Set<string>();
  for (let i = 0; i < all.length; i += 7)
    for (const v of (await sentFor([...all.slice(i, i + 7), FILLER])).values)
      if (!isMark(v)) out.add(v);
  return out;
}
const aloneOut = async (cell: string) => [...(await goingOut([cell]))];

/** Every way to cut a number into one to four groups, and the same cuts with each separator. */
function cuts(digits: string, groups: number): string[][] {
  if (groups === 1) return [[digits]];
  return Array.from({ length: digits.length - groups + 1 }, (_, i) => i + 1).flatMap((at) =>
    cuts(digits.slice(at), groups - 1).map((rest) => [digits.slice(0, at), ...rest]),
  );
}
const ASCII_SIGNS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).filter(
  (c) => !/[A-Za-z0-9]/.test(c),
);
const UNICODE_SIGNS = [
  ..."\u00a0\u2002\u2003\u2009\u202f\u3000\u2010\u2011\u2012\u2013\u2014\u2212",
].concat([..."\u00b7\u2022\u2024\u2027\uff0e\u3002\u066b\u066c"]);
const SIGNS = [...ASCII_SIGNS, ...UNICODE_SIGNS];

/** A number typed with O for every 0 and I for every 1, or in one group only, cut every way into one to five groups. */
function lettersForDigits(digits: string): string[] {
  const typed = (g: string) => g.replaceAll("0", "O").replaceAll("1", "I");
  return [1, 2, 3, 4, 5].flatMap((n) =>
    cuts(digits, n).flatMap((groups) => {
      const swaps = [
        groups.map(typed),
        ...groups.map((_, i) => groups.map((g, j) => (i === j ? typed(g) : g))),
      ];
      return swaps
        .filter((s) => s.join("") !== digits)
        .flatMap((s) => [" ", ".", "-", "/", ", "].map((sign) => s.join(sign)));
    }),
  );
}
const LETTERED = ["38250012", "3810012", "8250011", "19001090", "00382512", "0900000012"];

const within = (n: string, low: number, high: number) => +n >= low && +n <= high;
/** The test's own table of dates and year pairs (D1, D2 of the contract), read off the groups a case was built from. */
function isDatedShape(groups: readonly string[], sign: string): boolean {
  const year = (g: string) => g.length === 4 && within(g, 1900, 2099);
  const small = (g: string, high: number) => g.length <= 2 && within(g, 1, high);
  if (groups.length === 2)
    return "-/".includes(sign) && groups.every(year) && +groups[1]! === +groups[0]! + 1;
  if (groups.length !== 3 || !"-/.".includes(sign)) return false;
  const [a, b, c] = groups as [string, string, string];
  return (
    (year(a) && small(b, 12) && small(c, 31)) ||
    (year(c) && ((small(a, 31) && small(b, 12)) || (small(a, 12) && small(b, 31))))
  );
}

/** The quoted examples of a row of the contract's table «Dạng được đi»: what goes out, what is masked. */
function examplesOf(shape: string): [string[], string[]] {
  const contract = readFileSync(
    join(ROOT, "_acceptance", "nap-tep-che-so-ngan", "contract.md"),
    "utf8",
  );
  const row = contract.split("\n").find((l) => l.startsWith(`| ${shape}. `));
  const cells = row?.split("|").slice(2, 4) ?? [];
  const [goes, masked] = cells.map((c) => [...c.matchAll(/«([^»]+)»/g)].map((m) => m[1]!));
  if (!goes?.length || !masked?.length) throw new Error(`no examples for ${shape} in the contract`);
  return [goes, masked];
}

describe("a cell on its own", () => {
  it("E1 · so-dai: a number of 7 or 8 digits is masked however it is cut and signed", async () => {
    const cells = ["38250012", "3825012", "20101205", "2010125"].flatMap((digits) =>
      [1, 2, 3, 4].flatMap((n) =>
        cuts(digits, n).flatMap((groups) =>
          (n === 1 ? [""] : SIGNS).map((sign) => ({
            cell: groups.join(sign),
            goes: isDatedShape(groups, sign),
          })),
        ),
      ),
    );
    const out = await goingOut(cells.map((c) => c.cell));
    const leaked = cells.filter((c) => !c.goes && out.has(c.cell)).map((c) => c.cell);
    const kept = cells.filter((c) => c.goes && out.has(c.cell)).length;
    console.log(`E1: ${cells.length - leaked.length - kept} ô bị che, ${kept} ô được đi`);
    expect(leaked, "so-dai: ô đi nguyên").toEqual([]);
    expect(kept, "không ô nào được đi: bài không phân biệt").toBe(9);
  });

  it("E1 · tu-chi-truong: a word, a unit or a letter beside the number does not let it out", async () => {
    const cells = [
      ...["DT 38250012", "Tầng 38250012", "PN: 38250012", "Giá chào 38250012"],
      ...["38250012 m2", "38250012m²", "3825012 tháng", "38250012%"],
      ...["B1234567", "19001234", "1800-1090", "1900 1234"],
      ...["３８２５００１２", "٣٨٢٥٠٠١٢", "3825.0012 "],
    ];
    expect([...(await goingOut(cells))], "tu-chi-truong: ô đi nguyên").toEqual([]);
  });

  it("E1 · m2: the 2 of «m2» is no digit of the number", async () => {
    for (const cell of ["DT 100.000 m2", "DT 100.000m²"])
      expect(await aloneOut(cell), `dang-duoc-di: ${cell} bị che`).toHaveLength(1);
  });

  for (const shape of ["D1", "D2", "D3", "D4", "D5"])
    it(`E1 · dang-duoc-di: the examples of ${shape} in the contract come out as it says`, async () => {
      const [goes, masked] = examplesOf(shape);
      for (const cell of goes)
        expect(await aloneOut(cell), `dang-duoc-di: ${cell} bị che`).toEqual([cell]);
      for (const cell of masked)
        expect(await aloneOut(cell), `dang-duoc-di: ${cell} đi nguyên`).toEqual([]);
    });

  it("E2 · ngay: a date goes out only with a real year, month and day", async () => {
    const days = ["0", "1", "31", "32"];
    const months = ["0", "1", "12", "13"];
    const years = ["1899", "1900", "2099", "2100", "3825"];
    const named = ["3825-00-12", "38.25.2012", "38.25.0012", "28.12.3825", "31.02.2012"];
    const cells = days.flatMap((d) =>
      months.flatMap((m) =>
        years.flatMap((y) =>
          ["-", "/", "."].flatMap((sign) =>
            [
              [y, m, d],
              [d, m, y],
              [m, d, y],
            ].map((g) => ({ cell: g.join(sign), goes: isDatedShape(g, sign) })),
          ),
        ),
      ),
    );
    const long = cells.filter((c) => c.cell.replace(/\D/g, "").length >= 7);
    const out = await goingOut([...long.map((c) => c.cell), ...named]);
    for (const cell of named.slice(0, 4))
      expect(out.has(cell), `ngay-gia: ${cell} đi nguyên`).toBe(false);
    expect(await aloneOut("09/10/2026"), "ngay-that: 09/10/2026 bị che").toEqual(["09/10/2026"]);
    expect(out.has("31.02.2012"), "ngay-that: 31.02.2012 bị che").toBe(true);
    for (const c of long)
      expect(
        out.has(c.cell),
        c.goes ? `ngay-that: ${c.cell} bị che` : `ngay-gia: ${c.cell} đi nguyên`,
      ).toBe(c.goes);
    expect(long.filter((c) => c.goes).length).toBeGreaterThan(20);
  });

  it("E2 · hai-nam: two years go out only one after the other", async () => {
    const goes = ["2025-2026", "2025/2026", "1900-1901", "2098-2099"];
    const masked = ["3825-0012", "1500-2000", "2025-2025", "2025-2027", "2026-2025", "2099-2100"];
    const out = await goingOut([...goes, ...masked]);
    for (const c of masked) expect(out.has(c), `hai-nam: ${c} đi nguyên`).toBe(false);
    for (const c of goes) expect(out.has(c), `hai-nam: ${c} bị che`).toBe(true);
  });

  it("E3 · chu-thay-so: letters O and I typed for digits do not let a number out", async () => {
    const named = [
      ...[
        "B1234567",
        "C12345678",
        "O243825OO12",
        "O9I2345678",
        "3825OO12",
        "38250OO",
        "82500OI",
        "3825oo12",
      ],
      ...["Mẫu 38250OO", "O1.02.1205", "SO1.02.1205"],
    ];
    const swapped = ["38250012", "3810012", "0900000012"].flatMap((digits) => {
      const at = [...digits].flatMap((d, i) => (d === "0" || d === "1" ? [i] : []));
      return Array.from({ length: 2 ** at.length }, (_, bits) =>
        [...digits]
          .map((d, i) =>
            at.includes(i) && bits & (1 << at.indexOf(i)) ? (d === "0" ? "O" : "I") : d,
          )
          .join(""),
      );
    });
    const out = await goingOut([...named, ...swapped, ...swapped.map((s) => s.toLowerCase())]);
    for (const c of [...named, ...swapped])
      expect(out.has(c), `chu-thay-so: ${c} đi nguyên`).toBe(false);
    expect([...out], "chu-thay-so: ô đi nguyên").toEqual([]);
  });

  it("E3 · nhom-toan-chu: a group of nothing but O and I is a group of the number", async () => {
    for (const cell of ["OO-382512", "OI.38.25.12", "O-382512"])
      expect(await aloneOut(cell), `nhom-toan-chu: ${cell} đi nguyên`).toEqual([]);
    const cells = LETTERED.flatMap(lettersForDigits);
    expect(cells.length).toBeGreaterThan(2000);
    expect([...(await goingOut(cells))], "nhom-toan-chu: ô đi nguyên").toEqual([]);
  });

  it("E3 · nhan-so-may: a number right behind the short for «phone» or «contact» is no unit code", async () => {
    const bodies = ["38.25.0012", "38-25-0012", "38/25/0012", "3.82.50.012", "38.25.0012A"];
    for (const word of ["ĐT", "DT", "DĐ", "LH"])
      for (const cell of ["", "-", "."].flatMap((sign) => bodies.map((b) => word + sign + b)))
        expect(await aloneOut(cell), `nhan-so-may: ${cell} đi nguyên`).toEqual([]);
    // The first letters of a longer word are no building either, and the word may stand behind another one.
    const longer = ["SĐT", "SDT", "TEL", "ĐTDĐ", "S-ĐT", "S.ĐT", "CC-LH"].map(
      (w) => `${w}38.25.0012`,
    );
    for (const cell of longer) {
      expect(await aloneOut(cell), `nhan-so-may: ${cell} đi nguyên`).toEqual([]);
      const { values } = await sentFor(["22000000", "25000000", "31000000", cell]);
      expect(
        values.filter((v) => !isMark(v)),
        `nhan-so-may: cột có ${cell} còn đi`,
      ).toEqual([]);
    }
    for (const code of ["DA5-12.0812", "LA5-12.0812", "DT2-12.08", "LH1.05-12"])
      expect(await aloneOut(code), `nhan-so-may: ${code} bị che`).toEqual([code]);
  });

  it("E3 · ma-can: a unit code goes out, in the list and in the files", async () => {
    const codes = [
      ...["S1.01-0905", "S1.02.1205", "SH-S2.05-1208", "S12.05-1208", "A1.02.1205", "B2-10.0308"],
      ...["GS1-12.1408", "R1.03-1512A", "V2.11.0906", "P10-21.0708", "BS8.05-1203", "T2.15-0810"],
    ];
    const out = await goingOut(codes);
    for (const c of codes) expect(out.has(c), `ma-can: ${c} bị che`).toBe(true);
    const typed = (await tables()).flatMap((t) => codeColumn(t));
    const alone = (rule: typeof now, cell: string) => rule.valuesToSend(0, [[cell]])[0];
    const long = typed.filter((c) => c.replace(/\D/g, "").length >= 7);
    console.log(`E3: ${new Set(typed).size} mã của tệp mẫu, ${new Set(long).size} mã từ 7 chữ số`);
    expect(new Set(typed).size).toBeGreaterThan(100);
    expect(
      [...new Set(typed)].filter((c) => alone(now, c) !== alone(before, c)),
      "ma-can: mã của tệp mẫu bị che",
      // One odd code of gia-tri/tao.ts: its last group has six digits, and D5 of the contract takes at most four.
    ).toEqual(["S1.010501"]);
  });
});

/** The cells of a table's unit code column, found as the import finds it or as its key says. */
function codeColumn(t: Table): string[] {
  const at = t.columns.find(
    (c) => c.target && "standard" in c.target && c.target.standard === "unitCode",
  );
  return at ? t.rows.map((r) => (r[at.index] ?? "").trim()).filter(Boolean) : [];
}

const ROUND = ["22000000", "25.000.000", "28 000 000", "31,500,000"];
const NEUTRAL = Array.from({ length: 200 }, (_, i) => `${3 + (i % 5)} tỷ`);

describe("a whole column", () => {
  it("E4 · gia: round prices of a column go out as typed, however they are grouped", async () => {
    expect((await sentFor(ROUND)).values, "gia: ô bị che").toEqual(ROUND);
    for (const same of [
      ["22000000", "25000000", "28000000"],
      ["22.000.000", "25.000.000", "28.000.000"],
      ["22,000,000", "25,000,000", "28,000,000"],
      ["22 000 000", "25 000 000", "28 000 000"],
    ])
      expect((await sentFor(same)).values, "gia: ô bị che").toEqual(same);
  });

  it("E4 · gia-ty: a price of nine digits or more stays masked and does not hold the others", async () => {
    const { values } = await sentFor(["3.200.000.000", "950.000.000", "22.000.000", "25.000.000"]);
    expect(values, "gia-ty: ô bị che").toEqual(["[STK]", "22.000.000", "25.000.000"]);
  });

  for (const beside of [
    "22.000.000 đ",
    "09/10/2026",
    "2025-2026",
    "S1.01-0905",
    "120,5 m2 4,65 tỷ",
  ])
    it(`E4 · gia-kem-don-vi: «${beside}» in the column does not hold the prices`, async () => {
      const cells = [...ROUND, beside];
      expect((await sentFor(cells)).values, "gia-kem-don-vi: ô bị che").toEqual(cells);
    });

  // «VNĐ» and «đồng» say money as «đ» does, and a rent names its month. The cell itself stays masked, as before.
  const IN_WORDS = ["VNĐ", "vnđ", "đồng", "đ/tháng", "VNĐ/tháng", "đồng / tháng"].map(
    (unit) => `28.000.000 ${unit}`,
  );
  it("E4 · tien-viet-du: an amount with its currency in full does not hold the prices", async () => {
    for (const beside of [...IN_WORDS, "28.000.000đồng", "Giá chào 28.000.000 VNĐ"])
      expect(
        (await sentFor([...ROUND, beside])).values,
        `tien-viet-du: «${beside}» giữ cột giá`,
      ).toEqual([...ROUND, TEXT]);
  });

  it("E5 · tien-lan-so: such an amount does not let a phone in the column pass for a price", async () => {
    for (const phone of ["38250012", "LH 38250012", "0900 000 012", "38250012/tháng"])
      for (const beside of IN_WORDS) {
        const { values } = await sentFor([...ROUND, beside, phone]);
        expect(
          values.filter((v) => !isMark(v)),
          `tien-lan-so: cột có «${phone}» còn đi`,
        ).toEqual([]);
      }
  });

  const phoneAt = (line: number) => {
    const cells = NEUTRAL.slice();
    ROUND.forEach((p, i) => (cells[i + 1] = p));
    cells[line] = "38250012";
    return cells;
  };
  const MIXED: Record<string, string[]> = {
    "dong-dau": phoneAt(0),
    "dong-giua": phoneAt(100),
    "dong-200": phoneAt(199),
    "di-dong": [...ROUND, "0900 000 012"],
    "di-dong-gach": [...ROUND, "0900-000-012"],
    "di-dong-ngoac": [...ROUND, "(090) 000 0012"],
    "kem-chu": [...ROUND, "LH 38250012"],
    "kem-chu-di-dong": [...ROUND, "Mẫu 0900 000 012"],
    "kem-chu-dai": [...ROUND, `${"ghi chú ".repeat(200)}38250012`],
    "chu-thay-so": [...ROUND, "O9I2345678"],
    "nhom-toan-chu": [...ROUND, "38 25 OO 12"],
    "nhom-toan-chu-kem-chu": [...ROUND, "LH 38 25 OO I2"],
    "chu-l": [...ROUND, "3825l0l2"],
    "nhom-bon-lan": [...ROUND, "3825 0000"],
    "nhom-bon": ["3825 0000", "3826 0000", "3827 0000"],
    "nhom-bon-gach": ["3825-0000", "3826-0000", "3827-0000"],
    "dau-khong": ["0825000", "0826000", "0827000"],
    lap: Array.from({ length: 50 }, () => "19001000"),
    "hai-gia-tri": ["22000000", "25000000", "22000000"],
    "ba-cach-viet": ["22000000", "22.000.000", "22 000 000"],
    "khong-tron": [...ROUND, "38250500"],
    "gia-tri-le": ["22000000,5", "25000000,5", "28000000,5"],
  };
  for (const [name, cells] of Object.entries(MIXED))
    it(`E5 · ${name}: the long numbers of the column are masked`, async () => {
      const { values } = await sentFor(cells);
      const long = values.filter((v) => v.replace(/\D/g, "").length >= 7);
      expect(long, `${name}: cột còn đi`).toEqual([]);
      expect(values.some(isMark)).toBe(true);
    });
});

const NOTE = ["view hồ", FILLER];
const headerOf = async (typed: string) => (await sentFor(NOTE, typed)).header;
describe("a column name", () => {
  it("E6 · ten-cot: a long number in a column name is masked, its words stay", async () => {
    const want: Record<string, string> = {
      "Sđt 38250012": "Sđt [STK]",
      "LH 3825 0012": "LH [STK]",
      "Hotline 1900 1234": "Hotline [STK]",
      "Giá 22000000": "Giá [STK]",
      "Hộ chiếu B1234567": "Hộ chiếu B[STK]",
      "Sđt 3825 / 0012 (tổ)": "Sđt [STK] (tổ)",
      "38250012": "[STK]",
      "Khu Thoi 3825001": "Khu Thoi [STK]",
      "Giá/m2 3825001": "Giá/m2 [STK]",
      "3825 - 0012 hoặc 3826 - 0013": "[STK] hoặc [STK]",
    };
    for (const [typed, header] of Object.entries(want))
      expect(await headerOf(typed), "ten-cot: số còn nguyên").toBe(header);
  });

  it("E6 · ten-cot-dai: letters typed for digits, and numbers of more than 8 digits", async () => {
    for (const number of [
      ...["O9I2345678", "090O00O012", "O243825OO12", "3825OO12", "3825oo12", "38250ＯＯ"],
    ])
      expect(await headerOf(`Sđt ${number}`), `ten-cot-dai: ${number} còn nguyên`).toBe(
        "Sđt [STK]",
      );
  });

  it("E6 · nhom-toan-chu: a group of nothing but O and I does not cut the number in two", async () => {
    for (const number of [
      "38 25 OO 12",
      "O9O OOO OO12",
      "3825 OO OO",
      "OO 38 25 12",
      "38-25-OO-I2",
    ])
      expect(await headerOf(`Sđt ${number}`), `nhom-toan-chu: ${number} còn nguyên`).toBe(
        "Sđt [STK]",
      );
    const left = LETTERED.flatMap(lettersForDigits).filter((n) =>
      /[0-9]/.test(now.headerToSend(`Sđt ${n}`)),
    );
    expect(left, "nhom-toan-chu: tên cột còn chữ số").toEqual([]);
  });

  it("E6 · chu-l: the letter l typed for 1 is a digit of the number, not of a word", async () => {
    for (const number of ["3825l0012", "38 25 ll 12", "O9l2345678", "l9OO l234", "3825ｌ0012"])
      expect(await headerOf(`Sđt ${number}`), `chu-l: ${number} còn nguyên`).toBe("Sđt [STK]");
    for (const typed of ["Tel 382501", "Sl 2025-2026", "Tổng lô 382501", "Vol 1 2026"])
      expect(now.headerToSend(typed), `chu-l: ${typed} bị che`).toBe(typed);
  });

  it("E6 · so-la-ma: a Roman numeral before a number is no digit of it, nor the end of a word", () => {
    for (const typed of [
      ...["Quý I, II 2026", "Giai đoạn II 2025-2026", "Đợt I 09/10/2026", "Block I tầng 2"],
      ...["Loại I 382501", "Khu nội 382501", "Mã lô ô I/II 2026"],
    ])
      expect(now.headerToSend(typed), `so-la-ma: ${typed} bị che`).toBe(typed);
  });

  it("E6 · ghi-chu: the mark is not read as a name after a word such as «chu»", async () => {
    expect(await headerOf("Ghi chu 38250012"), "ghi-chu: thành tên người").toBe("Ghi chu [STK]");
  });

  it("E6 · cho-cat: a number across the cut goes whole, and no letter past the cut shows", async () => {
    const words = "Cot ghi so may cua to quan ly toa nha phan khu phia dong ben";
    for (let lead = 30; lead <= 60; lead += 1) {
      const typed = `${words.slice(0, lead - 1)} 38250012 va phan sau cho cat khong ai duoc doc`;
      const sent = await headerOf(typed);
      const old = before.headerToSend(typed);
      expect(sent.match(/\d+/)?.[0] ?? "", "cho-cat: còn đầu số").toBe("");
      expect(sent.length).toBeLessThanOrEqual(60);
      const last = sent.replace("[STK]", "").trim().split(" ").at(-1)!;
      expect(old, "cho-cat: chữ sau chỗ cắt lộ ra").toContain(last);
    }
    const middle = `${words.slice(0, 20)} 38250012 ${words}`;
    const kept = (await headerOf(middle)).split("[STK]");
    expect(kept).toHaveLength(2);
    expect(before.headerToSend(middle), "cho-cat: chữ sau chỗ cắt lộ ra").toBe(
      `${kept[0]}38250012${kept[1]}`,
    );
  });

  it("E6 · giu: a date, a pair of years and every name of the files go out as before", async () => {
    const kept = [
      ...["Cập nhật 09/10/2026", "Tháng 10/2026", "2027-01-10", "Phí QL 2025-2026"],
      ...["Giá/m2 382501", "Tầng 1-5 2026"],
    ];
    for (const typed of kept) expect(now.headerToSend(typed), `giu: ${typed} bị che`).toBe(typed);
    expect(await headerOf("Cập nhật 09/10/2026")).toBe("Cập nhật 09/10/2026");
    const names = (await tables()).flatMap((t) => t.headers);
    console.log(`E6: ${names.length} tên cột của tệp mẫu`);
    expect(names.length).toBeGreaterThan(1000);
    expect(
      names.filter((h) => now.headerToSend(h) !== before.headerToSend(h)),
      "giu: tên cột của tệp mẫu bị đổi",
    ).toEqual([]);
  });

  it("E6 · khong-tieu-de: a file whose first row is data makes no call", async () => {
    const rows = Array.from({ length: 5 }, (_, i) => [
      `38250${100 + i}`,
      `A1-1${i}`,
      `${60 + i}m2`,
    ]);
    const headers = ["38250012", "A1-10", "75m2"];
    const columns = matchColumns(headers, EMPTY_LAYER, NO_CHOICES, rows);
    expect(await callsFor(columns, rows)).toEqual([]);
  });

  it("E6 · nhanh: a cell or a name of a thousand signs is read in no time", () => {
    for (const part of [
      "1",
      "O",
      "O1",
      "O ",
      "1 O ",
      "1.",
      "1 ",
      "A1-",
      "1m2 ",
      ".,;",
      " O",
      "22.000.",
    ]) {
      const text = `${part.repeat(1000).slice(0, 999)}x`;
      const started = performance.now();
      for (let i = 0; i < 20; i += 1) {
        now.valuesToSend(0, [[text]]);
        now.headerToSend(text);
      }
      const old = performance.now();
      for (let i = 0; i < 20; i += 1) {
        before.valuesToSend(0, [[text]]);
        before.headerToSend(text);
      }
      const extra = old - started - (performance.now() - old);
      expect(extra / 20, `nhanh: «${part}»`).toBeLessThan(50);
    }
  });
});

/** What is left of a text once its marks are out: is it a subsequence of what the rule of before sent? */
const isWithin = (sent: string, old: string) => {
  let at = 0;
  for (const ch of old) if (ch === sent[at]) at += 1;
  return at === sent.length;
};
const bareOf = (s: string) => s.replace(/\[(?:STK|SĐT|Tên|email|chữ)\]/g, "");

describe("against the rule of before", () => {
  /** Each cell of each column alone in its place: what the column's rule makes of it, seen through the call's eyes. */
  function loosened(columns: readonly (readonly string[])[]) {
    const looser: string[] = [];
    let pairs = 0;
    let differ = 0;
    for (const cells of columns) {
      const rows = cells.map((c) => [c]);
      const sent = new Set(now.valuesToSend(0, rows));
      const all = new Set<string>();
      // The rule of before judges a cell by its column only for closed value sets: a window of 7 cells keeps the limit
      // of eight values out of the comparison, the whole column is asked once more for those sets.
      for (const v of before.valuesToSend(0, rows)) all.add(v);
      for (const c of cells) for (const v of before.valuesToSend(0, [[c]])) all.add(v);
      pairs += 1;
      if ([...before.valuesToSend(0, rows)].join("\n") !== [...sent].join("\n")) differ += 1;
      for (const v of sent)
        if (v !== TEXT && !all.has(v)) looser.push(`${v} | ${cells.slice(0, 4).join(" · ")}`);
    }
    return { looser, pairs, differ };
  }

  it("E7 · o: no cell goes out that was masked before", async () => {
    const texts = [
      ...(await tables()).flatMap((t) => t.rows.flat()),
      ...textsOfTests(),
      ...seededCells(20_000),
    ].map((c) => c.trim());
    const cells = [...new Set(texts)].filter(Boolean);
    const alone = (rule: { valuesToSend: typeof now.valuesToSend }, c: string) =>
      rule.valuesToSend(0, [[c]])[0];
    const changed = cells
      .map((c) => ({ c, old: alone(before, c), sent: alone(now, c) }))
      .filter((x) => x.old !== x.sent);
    console.log(`E7: ${cells.length} ô, ${changed.length} ô khác luật cũ`);
    expect(changed.length, "không ô nào khác: bài không phân biệt").toBeGreaterThan(100);
    expect(
      changed.filter((x) => x.sent !== TEXT),
      "noi-long: ô đang che thành gửi",
    ).toEqual([]);
  });

  it("E7 · cot: no column sends what was masked before", async () => {
    const columns = [
      ...(await tables()).flatMap((t) => t.headers.map((_, i) => t.rows.map((r) => r[i] ?? ""))),
      ...columnsOfTests(),
      ...seededColumns(2_000),
    ];
    const { looser, pairs, differ } = loosened(columns);
    console.log(`E7: ${pairs} cột, ${differ} cột khác luật cũ`);
    expect(differ, "không cột nào khác: bài không phân biệt").toBeGreaterThan(100);
    expect(looser, "noi-long: cột đang che thành gửi").toEqual([]);
  });

  it("E7 · ten-cot: no column name shows more than before", async () => {
    const names = [
      ...new Set([
        ...(await tables()).flatMap((t) => t.headers),
        ...textsOfTests(),
        ...seededCells(20_000),
      ]),
    ];
    const pairs = names.map((h) => ({ h, old: before.headerToSend(h), sent: now.headerToSend(h) }));
    const differ = pairs.filter((p) => p.old !== p.sent);
    console.log(`E7: ${names.length} tên cột, ${differ.length} tên khác luật cũ`);
    expect(differ.length, "không tên cột nào khác: bài không phân biệt").toBeGreaterThan(100);
    expect(
      differ.filter((p) => !isWithin(bareOf(p.sent), p.old)),
      "noi-long: tên cột đang che thành gửi",
    ).toEqual([]);
  });

  it("E8 · cai-gia: the same columns are asked, and two of them send fewer examples", async () => {
    const all = await tables();
    const old = await Promise.all(all.map((t) => callOf(t, before)));
    const sent = await Promise.all(all.map((t) => callOf(t, now)));
    const asked = old.flat().length;
    console.log(`E8: ${all.length} tệp, ${asked} cột được hỏi`);
    expect(all.length).toBeGreaterThanOrEqual(141);
    expect(asked, "ít cột được hỏi hơn lúc đo").toBeGreaterThanOrEqual(547);
    const names = (calls: typeof old) => calls.map((f) => f.map((c) => `${c.index} ${c.header}`));
    expect(names(sent), "cai-gia: danh sách cột được hỏi đổi").toEqual(names(old));
    const changed = all.flatMap((t, i) =>
      old[i]!.flatMap((c, k) => {
        const after = sent[i]![k]!.values;
        return JSON.stringify(c.values) === JSON.stringify(after)
          ? []
          : [{ file: t.file, header: c.header, before: c.values, after }];
      }),
    );
    const want = JSON.parse(
      readFileSync(join(ROOT, "tests", "fixtures", "che-so-ngan", "cot-doi.json"), "utf8"),
    ) as typeof changed;
    const key = (c: (typeof changed)[number]) => `${c.file} «${c.header}»`;
    const wanted = want.map(key);
    expect(
      changed.map(key).filter((k) => !wanted.includes(k)),
      "cai-gia: cột đổi ngoài danh sách",
    ).toEqual([]);
    expect(
      wanted.filter((k) => !changed.map(key).includes(k)),
      "cai-gia: danh sách thừa cột",
    ).toEqual([]);
    expect(changed, "cai-gia: ô mẫu khác danh sách").toEqual(want);
  });
});

/** What the ontology's rule of the import leaves unsaid of the row: each shape, the count, and the column name. */
function unsaid(rule: string): string[] {
  const parts = [
    ...["A cell of 7 digits or more", "one of six shapes", "in a column name is masked"],
    ...["(D1) a date", "(D2) two years", "(D3) one amount", "(D4) numbers", "(D5) a unit code"],
    "(D6) a round price",
  ];
  return parts.filter((p) => !rule.includes(p));
}

describe("the ontology", () => {
  it("E9 · ontology: the rule of what may leave names the six shapes and the column name", () => {
    const { rules } = readYaml("ontology/entities/ImportRun.yaml") as {
      rules: { id: string; description: string }[];
    };
    const rule = rules.find((r) => r.id === "ai-send-allow-list")!.description.replace(/\s+/g, " ");
    expect(unsaid(rule), "ontology: thiếu luật số ngắn").toEqual([]);
    // The check itself: a rule with one shape less, or without the sentence, is told apart.
    expect(unsaid(rule.replace("(D4)", ""))).toEqual(["(D4) numbers"]);
    expect(unsaid(rule.split("A cell of 7 digits")[0]!)).toHaveLength(9);
  });
});
