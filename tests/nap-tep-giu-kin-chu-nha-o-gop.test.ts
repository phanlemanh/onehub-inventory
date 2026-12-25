// Row nap-tep-giu-kin-chu-nha, eval E4: a merged heading over a standard column. A price, a code or an area holds
// nobody's name, so the heading over it is read by the rule of before the row and by nothing more: a project «Montela»
// or a sheet title «BẢNG HÀNG HOMETEL» once took every column under it, the unit code among them, out of the import.
// The project names are public ones, typed without marks; no name here is a person's.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { fold, label } from "@/modules/company-config";
import {
  headerRowOf,
  headersAt,
  isOwnerHeader,
  matchColumns,
  NO_CHOICES,
  type LayerView,
} from "@/modules/imports";
import { isPersonHeader } from "@/modules/imports/redact";
import { isStandardColumnName, STANDARD_COLUMN_NAMES } from "@/modules/imports/standard-columns";
import { HEADER_DICTIONARY, STANDARD_TARGETS, TARGET_CONCEPT } from "@/modules/imports/targets";

import { inParts, slicePart } from "./fixtures/giu-kin-chu-nha/chia-phan";
import { oldPersonRule, oldRule } from "./fixtures/giu-kin-chu-nha/phep-cu";

const FIXTURES = join(import.meta.dirname, "fixtures", "giu-kin-chu-nha");
const read = <T>(name: string) => JSON.parse(readFileSync(join(FIXTURES, name), "utf8")) as T;
const LISTS = read<
  Record<"cotChuan" | "donVi" | "khongDau" | "tenNguoi" | "duAn" | "tieuDeBang", string[][]> & {
    cotNguoi: string[];
  }
>("o-gop.json");
const HEADERS = read<string[]>("tieu-de.json");
const WRITTEN =
  read<Record<"phienSoat" | "la" | "tangTrenChu" | "nguoiKhac", string[]>>("cach-viet.json");

/** The closed list as sheets write it: with its marks, in capitals, with a unit, and without marks where that is nobody. */
const STANDARD = [
  ...LISTS.cotChuan.flat().flatMap((c) => [c, c.toUpperCase()]),
  ...LISTS.donVi.flat(),
  ...LISTS.khongDau.flat(),
];
/** Names of people, and short names of two meanings, that read as a standard column once their marks are gone. */
const PEOPLES_NAMES = LISTS.tenNguoi.flat();
const PROJECTS = LISTS.duAn.flat();
const TITLES = LISTS.tieuDeBang.flat();
/** Headings that name the owner or another person, with their spaces, without, beside an ordinary word and in capitals. */
const PERSONS = [
  ...[...HEADERS, ...WRITTEN.phienSoat, ...WRITTEN.la],
  ...[...WRITTEN.tangTrenChu, ...WRITTEN.nguoiKhac],
].flatMap((h) => [h, h.replaceAll(" ", ""), `Hotel ${h}`, h.toUpperCase()]);

const EMPTY: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const under = (heading: string, column: string) => `${heading} · ${column}`;
const pairs = (headings: readonly string[], columns: readonly string[]) =>
  headings.flatMap((h) => columns.map((c) => under(h, c)));

describe("nap-tep-giu-kin-chu-nha · a merged heading over a standard column", () => {
  it("E4 · the closed list is written here word by word and leaves out no name the import knows but «DT» and «TT»", () => {
    const written = LISTS.cotChuan.flat().map((c) => c.toLowerCase());
    expect(written).toHaveLength(52);
    // The code keeps one spelling of a mark's place; the contract's list and the case below hold both.
    const oneSpelling = written.filter((c) => !/[òóỏõọ][ae](?!\p{L})|[ùúủũụ]y(?!\p{L})/u.test(c));
    expect([...STANDARD_COLUMN_NAMES].toSorted()).toEqual(oneSpelling.toSorted());
    expect(written.filter((c) => !isStandardColumnName(c))).toEqual([]);
    const known = new Set([...STANDARD_COLUMN_NAMES].map(fold));
    const own = [
      ...Object.keys(HEADER_DICTIONARY),
      ...STANDARD_TARGETS.map((target) => fold(label(TARGET_CONCEPT[target]))),
    ];
    expect(own.filter((name) => !known.has(name))).toEqual(["dt", "dt (m2)", "tt"]);
  });

  it("E4 · no standard column is lost under a project's name or a sheet's title", () => {
    const all = pairs([...PROJECTS, ...TITLES], STANDARD);
    expect(all.length).toBeGreaterThan(1_000);
    expect(all.filter((h) => isOwnerHeader(h) !== oldRule(h))).toEqual([]);
    expect(pairs([...PROJECTS, "Montela"], STANDARD).filter(isOwnerHeader)).toEqual([]);
  });

  const HEADING_PARTS = 8;
  const persons = inParts(HEADING_PARTS, (k) => {
    const all = pairs(slicePart(PERSONS, k, HEADING_PARTS), STANDARD);
    const each = [...new Set(all)];
    return {
      asked: all.length,
      moved: each.filter((h) => isOwnerHeader(h) !== oldRule(h)),
      // What sent no value to Claude before still sends none.
      sends: each.filter((h) => oldPersonRule(h) && !isPersonHeader(h)),
    };
  });
  it.each(persons.each)(
    "E4 · a standard column under headings about a person, part %i of %i",
    (_n, _of, k) => {
      expect(persons.part(k).moved.slice(0, 20)).toEqual([]);
      expect(persons.part(k).sends.slice(0, 20)).toEqual([]);
    },
  );
  it("E4 · under a heading about a person a standard column goes the way it went before the row", () => {
    const parts = persons.all();
    expect(parts.reduce((n, part) => n + part.asked, 0)).toBeGreaterThan(100_000);
    expect(parts.flatMap((part) => [...part.moved, ...part.sends]).slice(0, 20)).toEqual([]);
  });

  it("E4 · a person's name that reads as a standard column without its marks is held, and sends no value", () => {
    const over = ["SĐTchủnhà", "Tênchủnhà", "SốTel", "Telbán", "Sốđiệnthoại", "Hotel anh Nam"];
    const all = pairs(over, PEOPLES_NAMES);
    expect(all.filter((h) => !isOwnerHeader(h))).toEqual([]);
    expect(all.filter((h) => !isPersonHeader(h))).toEqual([]);
  });

  it("E4 · any other column under a heading glued to the owner's words is held", () => {
    const over = ["SĐTchủnhà", "Tênchủnhà", "SốTel", "Zalochủ", "Liên hệchủ"];
    expect(pairs(over, LISTS.cotNguoi).filter((h) => !isOwnerHeader(h))).toEqual([]);
  });

  it("E4 · a table under one merged title can be imported: its unit code and price wait for a person", () => {
    const names = ["Mã căn", "Toà", "Tầng", "Diện tích", "Giá bán", "Hướng", "SĐT chủ nhà"];
    const sheet = {
      rows: [
        ["BẢNG HÀNG DỰ ÁN MONTELA"],
        names,
        ["A1-0801", "A1", "8", "70", "5", "Đông", "0900 000 001"],
      ],
      merges: [{ r0: 0, c0: 0, r1: 0, c1: names.length - 1 }],
    };
    const headers = headersAt(sheet, headerRowOf(sheet.rows, sheet.merges));
    expect(headers[0]).toBe("BẢNG HÀNG DỰ ÁN MONTELA · Mã căn");
    const why = matchColumns(headers, EMPTY, NO_CHOICES).map((c) => c.why === "owner-column");
    expect(why).toEqual([false, false, false, false, false, false, true]);
    const chosen = matchColumns(headers, EMPTY, {
      ...NO_CHOICES,
      columns: {
        0: { target: { standard: "unitCode" } },
        4: { target: { standard: "Listing.listPrice" } },
      },
    });
    expect([chosen[0]!.mark, chosen[4]!.mark]).toEqual(["fixed", "fixed"]);
  });

  it("E4 · a header of any length is answered in time, and a run of units is no column's name", () => {
    for (const n of [100, 2_000, 16_000]) {
      const at = performance.now();
      expect(isOwnerHeader(`Montela · Giá${" đ".repeat(n)}`), String(n)).toBe(true);
      expect(performance.now() - at, String(n)).toBeLessThan(1_000);
    }
  });

  it("E4 · red: read by the heading alone, a strange name and a sheet's title take the price with them", () => {
    // The rule without the exception: the heading decides for every column under it.
    const byHeading = (h: string) => isOwnerHeader(h.slice(0, h.lastIndexOf(" · ")));
    expect(pairs(TITLES, ["Giá bán"]).filter(byHeading).length).toBeGreaterThan(5);
    expect(pairs(PROJECTS, ["Giá bán"]).filter(byHeading)).toEqual([
      "Stelia Beach Resort · Giá bán",
      "The 9 Stellars Thu Duc · Giá bán",
      "Viettel Complex · Giá bán",
    ]);
  });
});

// The contract's closed list of units, written here and not read from the code.
const MONEY = "tỷ|triệu|trđ|tr.đ|tr|nghìn|ngàn|đồng|đô|đ|VNĐ|VND|USD|USDT|%".split("|");
const AFTER = ["", " đồng", " đ", " VNĐ", " VND"];
const PER = ["", "/m2", "/căn", "/tháng", "/năm"];
const UNITS = ["m2", ...MONEY.flatMap((m) => AFTER.flatMap((a) => PER.map((p) => m + a + p)))];
const held = (columns: readonly string[]) => columns.filter((c) => isOwnerHeader(`Montela · ${c}`));

describe("nap-tep-giu-kin-chu-nha · the closed list of units", () => {
  it("E4 · every unit of the closed list, in brackets after any name and bare after a price, keeps its column", () => {
    expect(UNITS).toHaveLength(376);
    expect(held(UNITS.map((u) => `Hướng (${u})`))).toEqual([]);
    expect(held(UNITS.map((u) => `Giá bán ${u}`))).toEqual([]);
    expect(held(["m2", "căn", "tháng", "năm"].map((p) => `Giá bán/${p}`))).toEqual([]);
  });

  it("E4 · nothing else is a unit, and only the last level is the column", () => {
    const others = ["củ", "cây", "chỉ", "lượng", "euro", "k", "tầng", "ngày", "Nam", "Hoa"];
    expect(held(others.map((u) => `Giá bán (${u})`))).toHaveLength(others.length);
    const per = ["ngày", "tầng", "lô", "khách"].map((u) => `Giá bán/${u}`);
    expect(held(per)).toEqual(per);
    expect(isOwnerHeader("Khu A · Montela · Giá bán")).toBe(false);
  });

  it("E4 · two units go with a name, three do not", () => {
    const two = [
      "Giá bán/m2 (triệu)",
      "Giá bán (tỷ)/căn",
      "Giá thuê USD/m2/tháng",
      "Giá bán (tỷ) (m2)",
    ];
    expect(held(two)).toEqual([]);
    const three = [
      "Giá bán/m2/căn (tỷ)",
      "Giá bán (tỷ) (tỷ) (tỷ)",
      "Giá bán (tỷ)/m2/căn",
      "Giá bán/m2 (tỷ)/căn (đ)",
    ];
    expect(held(three)).toEqual(three);
  });
});
