// E1 (b11) of row NT-E (nap-tep-ai-de-xuat, AC-10): a column of bare numbers is a price or an area only when its whole
// name says so. Read from matchColumns, which the screen and the server share, on the 54 files of E6 with the
// answer key written by hand, and on small tables.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { matchColumns, NO_CHOICES, readTable } from "@/modules/imports";

import { asPersonMeetsIt, EMPTY_LAYER, type FileKey } from "../evals/nap-tep-ai/ban-lam";
import { tierEnd } from "../evals/nap-tep-ai/cham";

const DIR = join(import.meta.dirname, "..", "evals", "nap-tep-ai");
const KEYS = JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as Record<string, FileKey>;
const MEASURES = ["Listing.listPrice", "Unit.livingArea"];

/** What the tiers make of one column, beside a unit code column, and why. */
function read(header: string, cells: readonly string[]): [string, string] {
  const rows = cells.map((c, i) => [`A1-${10 + i}`, c]);
  const c = matchColumns(["Mã căn", header], EMPTY_LAYER, NO_CHOICES, rows)[1]!;
  return [tierEnd(c), c.why];
}

describe("a price or an area read from numbers", () => {
  it("(b11) on the 54 files the tiers give no column of numbers a price or an area it is not", async () => {
    const wrong: string[] = [];
    let right = 0;
    const files = readdirSync(DIR).filter((f) => f.endsWith(".csv"));
    for (const f of files) {
      const t = await readTable(new File([readFileSync(join(DIR, f))], f), f);
      if (!t.ok) throw new Error(`cannot read ${f}`);
      for (const c of asPersonMeetsIt(t.headers, t.rows, KEYS[f]!).columns) {
        if (c.why !== "value-guess" || !MEASURES.includes(tierEnd(c))) continue;
        if ([KEYS[f]![String(c.index)]].flat().includes(tierEnd(c))) right += 1;
        else wrong.push(`${f} ${c.header} → ${tierEnd(c)}`);
      }
    }
    expect(files).toHaveLength(54);
    expect(wrong).toEqual([]);
    // The right ones stay: a rule that reads nothing would pass the line above.
    expect(right).toBeGreaterThanOrEqual(25);
  });

  const FRONT = ["5", "4.5", "5", "6.5", "5"];
  const WIDE = ["64", "64.5", "88", "101.5", "72"];
  for (const header of ["Mặt tiền", "Frontage m", "Floor height", "Hệ thống", "Đợt 2"])
    it(`«${header}» over small numbers is a number of its own`, () =>
      expect(read(header, FRONT)).toEqual(["new:number", "new-field"]));
  for (const header of ["Điểm", "Mật độ (%)", "Asking Price USD"])
    it(`«${header}» over numbers the size of an area is no area`, () =>
      expect(read(header, WIDE)).toEqual(["new:number", "new-field"]));

  for (const [header, cells, want] of [
    ["GIA BAN (TY)", FRONT, "Listing.listPrice"],
    ["Price (VND bn)", FRONT, "Listing.listPrice"],
    ["Asking (bn)", FRONT, "Listing.listPrice"],
    ["Giá thuê/tháng", ["12tr", "8,5tr", "15 triệu"], "Listing.listPrice"],
    ["DTSD", WIDE, "Unit.livingArea"],
    ["DT (m²)", WIDE, "Unit.livingArea"],
    ["Net Area (sqm)", WIDE, "Unit.livingArea"],
    ["GFA", WIDE, "Unit.livingArea"],
    ["Thông thuỷ", ["72,4 m2", "80,1 m2", "110 m2"], "Unit.livingArea"],
  ] as const)
    it(`«${header}» says what it is: ${want}`, () =>
      expect(read(header, cells)).toEqual([want, "value-guess"]));

  it("a name that says both, a price per square metre, is neither, and is not asked as the price", () => {
    for (const header of ["Price/sqm", "Đơn giá (triệu/m²)", "Giá/m2"])
      expect(read(header, WIDE), header).toEqual(["new:number", "new-field"]);
    const rows = WIDE.map((per, i) => [`A1-${10 + i}`, per, `${3.1 + i / 10}`]);
    const headers = ["Mã căn", "Đơn giá (triệu/m²)", "Tổng giá (tỷ)"];
    expect(matchColumns(headers, EMPTY_LAYER, NO_CHOICES, rows).map(tierEnd)).toEqual([
      "unitCode",
      "new:number",
      "Listing.listPrice",
    ]);
  });

  for (const header of [
    "Giá cọc",
    "Giá vốn",
    "Giá gốc (HĐMB)",
    "Hoa hồng/giá",
    "Giá 2023",
    "Đơn giá",
  ])
    it(`«${header}» holds a word that is not known to keep the price: one question, no silent price`, () =>
      expect(read(header, FRONT)).toEqual(["none", "header-hint"]));

  it("money in the cells does not make a price of a column whose name says nothing of it", () => {
    for (const header of ["Đặt cọc", "Phải thu", "Chốt"])
      expect(read(header, ["4,65 tỷ", "3,9 tỷ", "5,2 tỷ"])[0], header).toBe("new:number");
  });

  it("numbers that fit both under a name that says one are still one question, as before", () =>
    expect(read("DT thông thuỷ", ["55.2", "59.8", "40.5", "48"])).toEqual(["none", "value-tie"]));

  it("the first area column keeps its question; the second does not take the field and leave it dropped", () => {
    const rows = WIDE.map((n, i) => [`A1-${10 + i}`, String(i + 1), n]);
    const headers = ["Mã căn", "Diện tích thông thuỷ", "Diện tích tim tường"];
    const found = matchColumns(headers, EMPTY_LAYER, NO_CHOICES, rows);
    expect(found.slice(1).map((c) => [tierEnd(c), c.why])).toEqual([
      ["none", "header-hint"],
      ["new:number", "new-field"],
    ]);
  });

  it("a question about another price does not hold the field of the column that is the price", () => {
    const rows = FRONT.map((n, i) => [`A1-${10 + i}`, n, `${3.1 + i / 10}`]);
    const found = matchColumns(
      ["Mã căn", "Giá cọc", "Giá bán (tỷ)"],
      EMPTY_LAYER,
      NO_CHOICES,
      rows,
    );
    expect(tierEnd(found[2]!)).toBe("Listing.listPrice");
    expect(tierEnd(found[1]!)).toBe("new:number");
  });

  it("a column with no name of its own is still read by its numbers", () => {
    for (const header of ["", "11.5", "Column3"])
      expect(read(header, FRONT), header).toEqual(["Listing.listPrice", "value-guess"]);
  });

  it("a column before the price no longer takes the price from it", () => {
    const rows = FRONT.map((front, i) => [`A1-${10 + i}`, front, `${3.1 + i / 10}`]);
    const found = matchColumns(["Mã căn", "Mặt tiền", "Price (bn)"], EMPTY_LAYER, NO_CHOICES, rows);
    expect(found.map(tierEnd)).toEqual(["unitCode", "new:number", "Listing.listPrice"]);
  });
});
