// Row nap-tep-cot-la-cho-bam-giu (AC-2, AC-11): the kind of field a column nobody knows goes into, for every spelling of a
// cell below, against what main answered before the row. The kind of a field cannot be changed once it is made, so the
// rule is held both ways: a column asked about for its cells is a field of text, and any other has main's kind, but for
// the reasons below. A reason that changes nothing is red too, and so is a doubt about a spelling that is not listed.
//
// The fixture is main's own answer. To take it again: put this file into a checkout of main from before the row and run
// it with SO_MAIN_GHI=1. Nothing here may depend on code of the row, or main could not answer.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { markTable, NO_CHOICES, type LayerView } from "@/modules/imports";

const FIXTURE = join(__dirname, "fixtures/nhap-excel/cot-la-kieu-main.json");
const isRecording = process.env.SO_MAIN_GHI === "1";

/**
 * What a form is · person: its cells hold a person's data, so its column must be asked about · digits: a number would
 * not give them back.
 */
type Is = "person" | "digits";
type Cell = (i: number) => string;
interface Form {
  name: string;
  cell: Cell;
  is?: Is;
}

const ROWS = 14;
const two = (n: number) => String(n).padStart(2, "0");
const grouped = (digits: string, sign: string) => digits.replace(/\B(?=(\d{3})+$)/g, sign);
/** The i-th number of n digits: a round one, or one that looks typed. */
const round = (n: number, i: number) =>
  n === 1 ? String(i + 1) : String((10 + i) * 10 ** (n - 2));
const typed = (n: number, i: number) => {
  const least = 10 ** (n - 1);
  return String(least + (((i + 1) * 918273645546 + 123456789013) % (9 * least)));
};
const day = (i: number) => [two(1 + i), two(1 + (i % 12)), String(2024 + (i % 3))] as const;

const forms: Form[] = [];
const add = (name: string, cell: Cell, is?: Is) =>
  forms.push({ name, cell, ...(is ? { is } : {}) });
const list = (name: string, cells: readonly string[], is?: Is) =>
  add(name, (i) => cells[i % cells.length]!, is);

for (let n = 1; n <= 12; n += 1)
  for (const [kind, number] of [
    ["round", round],
    ["typed", typed],
  ] as const)
    for (const sign of n < 4 ? [""] : ["", ".", ",", " "])
      for (const unit of n < 4 ? [""] : ["", "đ", " VNĐ"]) {
        add(
          `${n} digits, ${kind}, «${sign}», «${unit}»`,
          (i) => grouped(number(n, i), sign) + unit,
        );
      }
for (const unit of [" tr", "tr", " triệu", " tỷ", " tỉ", " k", " m2", "%"])
  for (const n of [1, 2, 3, 4]) add(`${n} digits and «${unit}»`, (i) => typed(n, i) + unit);
/** A price over an area as a sheet holds it, whole or rounded. */
const AREAS = [28.5, 35, 43.3, 47, 54.6, 59, 63.7, 68.2, 71, 75.4, 83, 92.1, 105, 120.5];
for (const from of [3, 35, 85, 320, 150])
  for (const digits of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, null])
    for (const mark of [".", ","])
      for (const unit of ["", " m2"]) {
        const quotient = (i: number) =>
          Math.round(from * AREAS[i]! * (1 + ((i * 37) % 23) / 100)) / AREAS[i]!;
        add(
          `a quotient from ${from}, ${digits ?? "all"} decimals, «${mark}», «${unit}»`,
          (i) =>
            (digits === null ? String(quotient(i)) : quotient(i).toFixed(digits)).replace(
              ".",
              mark,
            ) + unit,
        );
      }
add("nineteen decimals", (i) => `1.${"3".repeat(17)}${two(11 + i)}`, "digits");
add("a zero before, two digits", (i) => `0${1 + (i % 9)}`, "digits");
add("a zero before, four digits", (i) => `0${501 + i}`, "digits");
add("sixteen digits", (i) => `12345678901234${two(11 + i)}`);
add("a negative sum", (i) => `-${grouped(String((10 + i) * 1e7), ".")}`);
add("a half", (i) => `${i},5`);
add("a day", (i) => day(i).join("/"));
add("a day with dashes", (i) => day(i).join("-"));
add("a day, the year first", (i) => [...day(i)].reverse().join("-"));
add("a day and an hour", (i) => `${day(i).join("/")} 08:30`);
add("two days", (i) => `${day(i).join("/")} - 20/12/2027`);
add("a month", (i) => day(i).slice(1).join("/"));
add("a day as Excel counts it", (i) => String(46000 + i));
add("a unit code", (i) => `S1.02-0${501 + i}`);
add("a lot", (i) => `TT-${two(i + 1)}`);
add("a contract", (i) => `HD-2026-00${two(i + 1)}`);
add("a contract of nine digits", (i) => `HD1000000${two(11 + i)}`);
add("a size", (i) => `${4 + i}x20`);
add("a range of prices", (i) => `${i + 2}-${i + 3} tỷ`);
add("a sum in words", (i) => `cọc ${100 + 10 * i}.000.000`);
add("two sums", (i) => `${100 + i}.000.000/${200 + i}.000.000`);
add(
  "words",
  (i) =>
    [
      "thô",
      "hoàn thiện",
      "cơ bản",
      "để trống",
      "gỗ",
      "kính",
      "đá",
      "sơn",
      "gạch",
      "thép",
      "nhôm",
      "tre",
      "mây",
      "sứ",
    ][i]!,
);
add("yes and no", (i) => ["có", "không"][i % 2]!);
// What readers who did not write the rule found on 1 January 2027.
list("billions not round", ["2.350.125.500", "2.415.750.500", "2.560.250.500 đ"]);
list("billions for each", ["3.350.125.500/căn", "4.200.750.000/căn", "5.100.250.000/căn"]);
list("billions and a note", ["3.350.125.500 (đã VAT)", "Từ 3.350.125.500", "2.350.125.500 đ/căn"]);
list("sums of accounting", ["3,250,000.00", "5,500,000.00", "25,000,000.00"]);
list("sums of accounting, in Vietnamese", ["3.250.000,00", "5.500.000,00", "25.000.000,00"]);
list("a sum and its share", ["50.000.000 (5%)", "30.000.000 (5%)", "20.000.000 (10%)"]);
list("a sum and its days", ["25.000.000/30 ngày", "50.000.000/7 ngày", "10.000.000/15 ngày"]);
list("payments", ["30/20/20/15/15", "20/20/20/20/20", "25/25/20/15/15"]);
list("payments in percents", ["30% - 20% - 20% - 15% - 15%", "20% - 20% - 20% - 20% - 20%"]);
list("payments by month", ["20% 10/2026, 50% 03/2027", "30% 12/2026, 40% 06/2027"]);
list("a short day and an hour", ["05/08/26 14:30", "20/08/26 09:00", "15-08-26 14:30"]);
list("a day of another program", ["2026-08-15 14:30:00.000", "2026-08-16T07:30:00.000Z"]);
list("an American day", ["8/15/2026 2:30 PM", "8/16/2026 9:00 AM"]);
list("two days, an arrow", ["15/08/2026 → 30/08/2026", "01/09/2026 → 15/09/2026"]);
list("hours", ["08:00:00 - 17:00:00", "09:00:00 - 18:00:00"]);
list("two areas", ["105,25/98,50", "112,40/104,15", "105,25 - 98,50"]);
list("floors", ["12, 15, 18, 20, 22", "10-11-12-13-14", "Tầng 5-10, 12-18, 20-25"]);
list("units", ["1205, 1206, 1207", "Căn 01, 02, 03, 05, 06"]);
list("papers", ["HĐ-2026-00125", "01/2026/0125", "PT.2026.08.015"]);
list("a place on the map", ["10.7769, 106.7009", "10.8012, 106.6523"]);
list("a size and its price", ["65m2@3.5tỷ", "75m2@4.2tỷ"]);
list("views", ["Hồ Bơi", "Nội Khu", "VIEW HỒ TÂY", "Hồ Cảnh Quan"]);
list("places", ["Quận Hoàng Mai", "TP. Hồ Chí Minh", "Phan Thiết", "Bà Rịa"]);
list("streets", ["Đường Lê Văn Lương", "Phố Trần Duy Hưng", "Đường Láng"]);
list("words with no marks", ["PHAN KHU A", "DUONG LON", "DANG BAN"]);
list("blocks with a dot", ["C.T1", "C.T2", "A.T3"]);

/** Every way of writing a phone, a mail, a citizen's card and an account the readers tried. */
const last = (i: number) => two(11 + i);
for (const [name, cell] of [
  ["4-3-3 with dashes", (i) => `0900-000-0${last(i)}`],
  ["3-3-4 with spaces", (i) => `090 000 00${last(i)}`],
  ["3-3-4 with dots", (i) => `090.000.00${last(i)}`],
  ["4-2-2-2 with spaces", (i) => `0900 00 00 ${last(i)}`],
  ["4-2-2-2 with dots", (i) => `0900.00.00.${last(i)}`],
  ["3-3-2-2", (i) => `090 000 00 ${last(i)}`],
  ["four digits in brackets", (i) => `(0900) 000 0${last(i)}`],
  ["three digits in brackets", (i) => `(090) 000 00${last(i)}`],
  ["+84 and spaces", (i) => `+84 900 000 0${last(i)}`],
  ["(+84)", (i) => `(+84) 900 000 0${last(i)}`],
  ["+84 (0)", (i) => `+84 (0) 900 000 0${last(i)}`],
  ["84 and no space", (i) => `849000000${last(i)}`],
  ["84 and spaces", (i) => `84 900 000 0${last(i)}`],
  ["84 and dots", (i) => `84.900.000.0${last(i)}`],
  ["0084", (i) => `00849000000${last(i)}`],
  ["0084 and spaces", (i) => `0084 900 000 0${last(i)}`],
  ["two with a dash", (i) => `0900 000 0${last(i)} - 0900 000 0${last(i + 20)}`],
  ["two with a comma", (i) => `0900.000.0${last(i)}, 0900.000.0${last(i + 20)}`],
  ["after a name", (i) => `Mẫu 0900 000 0${last(i)}`],
  ["after «anh»", (i) => `anh Mẫu 0900.000.0${last(i)}`],
  ["after «chị»", (i) => `chị 09000000${last(i)}`],
  ["after «zalo»", (i) => `zalo 0900 000 0${last(i)}`],
  ["after «SĐT»", (i) => `SĐT: 0900-000-0${last(i)}`],
  ["a landline with spaces", (i) => `024 0000 00${last(i)}`],
  ["a landline with dots", (i) => `024.0000.00${last(i)}`],
  ["a landline in brackets", (i) => `(024) 0000 00${last(i)}`],
  ["a landline of four digits", (i) => `0240 000 00${last(i)}`],
  ["a landline of eleven", (i) => `02200 000 0${last(i)}`],
  ["a landline with +84", (i) => `+84 24 0000 00${last(i)}`],
  ["no zero, spaces", (i) => `900 000 0${last(i)}`],
  ["no zero, spaces, a round end", (i) => `912 3${last(i)} 000`],
  ["no zero, dashes", (i) => `900-000-0${last(i)}`],
  ["no zero, in words", (i) => `gọi 900 000 0${last(i)}`],
  ["no zero, after a name", (i) => `anh Mẫu 900 000 0${last(i)}`],
  ["no zero, two", (i) => `900 000 0${last(i)} / 900 000 0${last(i + 20)}`],
  ["a mail in capitals", (i) => `MAU${i}@EXAMPLE.COM`],
  ["a mail of Vietnam", (i) => `mau.thu${i}@example.com.vn`],
  ["a mail after a name", (i) => `Mẫu <mau${i}@example.com>`],
  ["a mail in words", (i) => `gửi mau${i}@example.vn nhé`],
  ["a mail as a link", (i) => `mailto:mau${i}@example.com`],
  ["a card 3-3-3-3", (i) => `001 000 000 0${last(i)}`],
  ["a card 3-3-3-3 with dots", (i) => `001.000.000.0${last(i)}`],
  ["a card 4-4-4", (i) => `0010 0000 00${last(i)}`],
  ["a card with its day", (i) => `0010000000${last(i)} cấp 01/02/2021`],
  ["an old card", (i) => `1000000${last(i)}`],
  ["an old card with spaces", (i) => `100 000 0${last(i)}`],
  ["an old card in words", (i) => `CMND 1000000${last(i)}`],
  ["an account of ten", (i) => `10000000${last(i)}`],
  ["an account 4-4-4-2", (i) => `1900 0000 0000 ${last(i)}`],
  ["an account 3-3-3-3", (i) => `190 000 000 0${last(i)}`],
  ["an account after «STK»", (i) => `STK 1234${last(i)}`],
  ["an account after «TK»", (i) => `TK: 123 45${last(i)}`],
  ["no zero, as a tool writes it", (i) => `9000000${last(i)}.0`],
  ["no zero, with two decimals", (i) => `9000000${last(i)},00`],
  ["84, as a tool writes it", (i) => `849000000${last(i)}.0`],
  ["a card, as a tool writes it", (i) => `12000000${last(i)}.0`],
  ["an account, as a tool writes it", (i) => `190000000000${last(i)}.0`],
  ["an account in powers of ten", (i) => `1.0100000000${last(i)}E+12`],
  ["no zero, and a sum after it", (i) => `900.000.0${last(i)}, 50.000.000đ`],
  ["no zero, a space, and a sum after it", (i) => `9000000${last(i)} 50.000.000 đ`],
  ["a sum, then a phone, then the unit", (i) => `50.000.000 0900.000.0${last(i)} đ`],
  ["a sum, then an account, then the unit", (i) => `50.000.000, 190000000000${last(i)} đ`],
  ["an old card with dots, after its name", (i) => `CMND 100.000.0${last(i)}`],
  ["a phone that ends as money does, after «SĐT»", (i) => `SĐT 912.3${last(i)}.000`],
  ["a passport after its name", (i) => `Hộ chiếu B12345${last(i)}`],
  ["an account after «STK» and its bank", (i) => `STK VCB 10100${last(i)}`],
  ["an account after «STK ngân hàng»", (i) => `STK ngân hàng 10100${last(i)}`],
  ["a card with no zero, with dots", (i) => `79.090.000.0${last(i)}`],
  ["an account with dots", (i) => `101.000.000.0${last(i)}`],
  ["an old card with dots", (i) => `100.000.0${last(i)}`],
  ["an account with commas", (i) => `101,000,000,0${last(i)}`],
  ["an account with dots, after its bank", (i) => `VCB 101.000.000.0${last(i)}`],
  ["an account with dots, its bank after it", (i) => `101.000.000.0${last(i)} (VCB)`],
  ["a card with dots, its name after it", (i) => `79.090.000.0${last(i)} (CCCD)`],
  ["a card with dots, and its day", (i) => `100.000.0${last(i)} cấp 15/03/2021`],
  ["two cards with dots", (i) => `79.090.000.0${last(i)}, 79.090.000.0${last(i + 20)}`],
  ["a card with a dot at its end", (i) => `100.000.0${last(i)}.`],
  ["a card with commas and two decimals", (i) => `79,090,000,0${last(i)}.00`],
  ["an old card after «CMTND»", (i) => `CMTND 100.000.0${last(i)}`],
  ["an account after «STK» and its branch", (i) => `STK VCB chi nhánh Hà Nội 10100${last(i)}`],
  ["an old card after a few words", (i) => `CMND của chủ nhà là 100.000.0${last(i)}`],
  ["an account after its bank", (i) => `Ngân hàng Mẫu 12345678${last(i)}`],
] as [string, Cell][])
  add(name, cell, "person");
for (const [name, cell] of [
  ["a phone", (i) => `09000000${two(11 + i)}`],
  ["a phone with spaces", (i) => `0900 000 0${two(11 + i)}`],
  ["a phone with dots", (i) => `0900.000.0${two(11 + i)}`],
  ["a phone with one dot", (i) => `0900.0000${two(11 + i)}`],
  ["a phone with its country", (i) => `+849000000${two(11 + i)}`],
  ["a phone without its zero", (i) => `9000000${two(11 + i)}`],
  ["a phone without its zero, with dots", (i) => `900.000.0${two(11 + i)}`],
  ["a phone in a sentence", (i) => `gọi 0900 000 0${two(11 + i)}`],
  ["two phones", (i) => `09000000${two(11 + i)}/09000000${two(31 + i)}`],
  ["a landline", (i) => `02400000${two(11 + i)}`],
  ["a citizen's card", (i) => `0010000000${two(11 + i)}`],
  ["a citizen's card in a sentence", (i) => `CCCD 0010000000${two(11 + i)}`],
  ["an account", (i) => `19000000000${two(11 + i)}`],
  ["a mail", (i) => `mau${i}@example.com`],
  ["a name", (i) => `Nguyễn Văn Mẫu ${"ABCDEGHIKLMNOP"[i]}`],
  ["a name with the letter of an old keyboard", (i) => `\u00D0ặng Văn Mẫu ${"ABCDEGHIKLMNOP"[i]}`],
  ["a name with a sign of no width", (i) => `Nguyễn\u200B Văn Mẫu ${"ABCDEGHIKLMNOP"[i]}`],
] as [string, Cell][])
  add(name, cell, "person");

/** Numbers of a person read as money, for they end in 000 as money does, or stand in threes: a declared limit. */
const AS_MONEY: readonly [string, Cell][] = [
  ["read as money: a phone with no zero", (i) => `9123${last(i)}000`],
  ["read as money: the same with dots", (i) => `912.3${last(i)}.000`],
  ["read as money: the same with commas", (i) => `912,3${last(i)},000`],
  ["read as money: a phone with 84", (i) => `849123${last(i)}000`],
  ["read as money: the same with dots after 84", (i) => `84.912.3${last(i)}.000`],
  ["read as money: a card with no zeros", (i) => `79.090.0${last(i)}.000`],
  ["read as money: an account with dots that ends in 00", (i) => `101.000.0${last(i)}.100`],
  ["read as money: a phone with dots and «đ»", (i) => `900.000.0${last(i)} đ`],
];
for (const [name, cell] of AS_MONEY) add(name, cell);

const none: LayerView = { labels: [], aliases: [], templates: [], fields: [] };
interface Read {
  kind: string;
  options: readonly string[];
  isAlone: boolean;
  sign: string | undefined;
}
type Found =
  | { newField?: { kind: string; options: string[] }; standard?: string; skip?: true }
  | null
  | undefined;

function read(cells: readonly string[], layer: LayerView = none): Read {
  const { columns } = markTable(
    { headers: ["Mã căn", "Đặt cọc"], rows: cells.map((c, i) => [`S1.02-00${two(i + 1)}`, c]) },
    { layer, today: "2026-12-31", units: new Map(), listed: new Set() },
    NO_CHOICES,
  );
  const column = columns[1]! as { target: Found; proposed?: Found; sign?: string; why: string };
  const to = column.proposed ?? column.target;
  return {
    kind: to?.newField?.kind ?? to?.standard ?? (to?.skip ? "dropped" : column.why),
    options: to?.newField?.options ?? [],
    isAlone: column.sign === "cells",
    sign: column.sign,
  };
}
const column = (form: Form, distinct: number) =>
  Array.from({ length: ROWS }, (_, i) => form.cell(i % distinct));
const DISTINCT = [2, 3, ROWS];

/** Forms put into one column, two at a time: one cell, four or seven of the second among those of the first. */
const MIXED = [
  "2 digits, typed, «», «»",
  "8 digits, round, «.», «»",
  "9 digits, round, «», «»",
  "9 digits, round, «.», «»",
  "9 digits, round, «.», «đ»",
  "9 digits, typed, «.», «»",
  "10 digits, round, «», «»",
  "3 digits and « tr»",
  "a quotient from 320, 6 decimals, «,», «»",
  "a quotient from 35, all decimals, «.», «»",
  "a zero before, two digits",
  "a day",
  "a day and an hour",
  "a unit code",
  "a range of prices",
  "words",
  "yes and no",
  "a phone",
  "a phone with one dot",
  "a phone without its zero",
  "a citizen's card",
  "an account",
  "a mail",
  "a name",
].map((name) => forms.find((f) => f.name === name)!);
const pairs = MIXED.flatMap((a) =>
  MIXED.filter((b) => b !== a).flatMap((b) =>
    [1, 4, 7].flatMap((n) => [2, ROWS].map((k) => ({ a, b, n, k }))),
  ),
);
const mix = ({ a, b, n, k }: (typeof pairs)[number]) => {
  const at = new Set(Array.from({ length: n }, (_, j) => Math.floor((ROWS * (j + 0.5)) / n)));
  return Array.from({ length: ROWS }, (_, i) => (at.has(i) ? b : a).cell(i % k));
};
const pairName = ({ a, b, n, k }: (typeof pairs)[number]) => `${a.name} + ${n} of ${b.name} (${k})`;

interface Main {
  forms: Record<string, string[]>;
  pairs: string[];
}
if (isRecording) {
  const main: Main = {
    forms: Object.fromEntries(
      forms.map((f) => [f.name, DISTINCT.map((k) => read(column(f, k)).kind)]),
    ),
    pairs: pairs.map((p) => read(mix(p)).kind),
  };
  writeFileSync(FIXTURE, `${JSON.stringify(main)}\n`);
}
const main = JSON.parse(readFileSync(FIXTURE, "utf8")) as Main;

/** The exceptions of AC-2 to the kind main gave a column that is not asked about. */
const isException = (was: string, kind: string, of: readonly Form[]): boolean =>
  // A named column that counts up is no longer dropped (AC-9).
  was === "dropped" ||
  // Main read «1,9» as yes and lost the cell.
  (was === "boolean" && kind !== "boolean") ||
  (kind === "text" && of.some((f) => f.is === "digits"));

interface Column {
  name: string;
  cells: readonly string[];
  of: readonly Form[];
  was: string;
}
const columns: Column[] = [
  ...forms.flatMap((f) =>
    DISTINCT.map((k, at) => ({
      name: `${f.name} (${k})`,
      cells: column(f, k),
      of: [f],
      was: main.forms[f.name]?.[at] ?? "not recorded",
    })),
  ),
  ...pairs.map((p, i) => ({
    name: pairName(p),
    cells: mix(p),
    of: [p.a, p.b],
    was: main.pairs[i] ?? "not recorded",
  })),
];
const answers = columns.map((c) => ({ ...c, now: read(c.cells) }));
const nameOf = (c: (typeof answers)[number]) =>
  `${c.name} «${c.cells[0]}»: ${c.was} → ${c.now.kind}`;

/** The prices all of whose cells have the digits of a phone without its zero: «3.01754386». */
const ALL_LIKE_PHONES = [
  "a quotient from 3, 8 decimals, «.», «»",
  "a quotient from 3, 8 decimals, «,», «»",
];

/** The forms that hold nothing of a person and are asked about all the same: what the rule costs, and it may not grow. */
const DOUBTED: readonly string[] = [
  "9 digits, typed, «», «»",
  "9 digits, typed, «.», «»",
  "9 digits, typed, «,», «»",
  "9 digits, typed, « », «»",
  "10 digits, typed, «», «»",
  "10 digits, typed, «.», «»",
  "10 digits, typed, «,», «»",
  "10 digits, typed, « », «»",
  "11 digits, typed, «», «»",
  "11 digits, typed, «.», «»",
  "11 digits, typed, «,», «»",
  "11 digits, typed, « », «»",
  "12 digits, typed, «», «»",
  "12 digits, typed, «.», «»",
  "12 digits, typed, «,», «»",
  "12 digits, typed, « », «»",
  "a quotient from 3, 8 decimals, «.», «»",
  "a quotient from 3, 8 decimals, «,», «»",
  "a quotient from 35, 7 decimals, «.», «»",
  "a quotient from 35, 7 decimals, «,», «»",
  "a quotient from 85, 7 decimals, «.», «»",
  "a quotient from 85, 7 decimals, «,», «»",
  "sixteen digits",
  "a contract of nine digits",
  "billions for each",
  "billions and a note",
  "sums of accounting",
  "sums of accounting, in Vietnamese",
  "a sum and its share",
  "a sum and its days",
  "payments",
  "payments in percents",
  "payments by month",
  "a short day and an hour",
  "a day of another program",
  "two days, an arrow",
  "hours",
  "two areas",
  "floors",
  "units",
  "papers",
  "a place on the map",
  "a size and its price",
  "views",
  "places",
  "streets",
  "words with no marks",
  "blocks with a dot",
];

describe("the kind of a column nobody knows, against main (AC-2, AC-11)", () => {
  it("the list is the one main answered", () => {
    expect(Object.keys(main.forms)).toEqual(forms.map((f) => f.name));
    expect(main.pairs).toHaveLength(pairs.length);
  });

  it("a column asked about for its cells is a field of text with no choices, or still one of yes and no", () => {
    const asked = answers.filter((c) => c.now.isAlone);
    expect(asked.length).toBeGreaterThan(1000);
    const isKept = ({ was, now }: (typeof answers)[number]) =>
      now.options.length === 0 &&
      (now.kind === "text" || (now.kind === "boolean" && was === "boolean"));
    expect(
      asked.filter((c) => !isKept(c)).map(nameOf),
      "asked about for its cells, and no field of text",
    ).toEqual([]);
  });

  it("any other column has the kind main gave it, but for the exceptions of AC-2", () => {
    const others = answers.filter((c) => !c.now.isAlone);
    expect(others.length).toBeGreaterThan(1000);
    expect(
      others
        .filter((c) => c.now.kind !== c.was && !isException(c.was, c.now.kind, c.of))
        .map(nameOf),
      "a kind that main gave otherwise, and no doubt about the cells",
    ).toEqual([]);
    const lost = forms.filter((f) => f.is === "digits").map((f) => f.name);
    const changed = others.filter((c) => c.was !== c.now.kind).flatMap((c) => c.of);
    expect(
      lost.filter((name) => !changed.some((f) => f.name === name)),
      "an exception that changes nothing",
    ).toEqual([]);
  });

  it("every column with a cell of a person is asked about, and no such cell is a choice", () => {
    const theirs = answers.filter((c) => c.of.some((f) => f.is === "person"));
    expect(theirs.length).toBeGreaterThan(1000);
    expect(
      theirs.filter((c) => !c.now.isAlone).map(nameOf),
      "a person's cell nobody is asked about",
    ).toEqual([]);
    expect(
      theirs.filter((c) => c.now.options.length > 0).map(nameOf),
      "a person's cell offered as a choice",
    ).toEqual([]);
  });

  // A declared limit, measured: should one of them be asked about one day, the limit has to go from the contract too.
  it("a number of a person that reads as money is not asked about, and repeated it is a choice, as on main", () => {
    const readAs = AS_MONEY.flatMap(([name]) => {
      const twice = answers.find((c) => c.name === `${name} (2)`)!;
      return [[name, twice.now.isAlone, twice.now.kind, twice.was]];
    });
    expect(readAs, "a number read as money").toEqual(
      AS_MONEY.map(([name]) => [name, false, "single_select", "single_select"]),
    );
  });

  it("nothing else is doubted but the forms listed", () => {
    const doubted = answers
      .filter((c) => c.of.length === 1 && c.of[0]!.is !== "person" && c.now.isAlone)
      .map((c) => c.of[0]!.name);
    expect([...new Set(doubted)], "a form doubted").toEqual(DOUBTED);
  });

  /** Prices by the square metre: fourteen quotients, of which only some have the digits of a phone. */
  const prices = forms.filter(
    (f) => f.name.startsWith("a quotient") && !f.name.includes("from 150"),
  );

  it("a price by the square metre is not asked about as a person's, however it is rounded", () => {
    expect(prices.length).toBeGreaterThan(200);
    const asked = prices.filter((f) => read(column(f, ROWS)).isAlone).map((f) => f.name);
    // A declared limit: where every price has the nine digits of a phone without its zero, nothing tells them apart.
    expect(asked, "a price by the square metre asked about as a person's").toEqual(ALL_LIKE_PHONES);
  });

  it("a phone sent among the choices makes a field of text, though no cell holds one", () => {
    const newField = { name: "Đặt cọc", kind: "single_select", options: ["một", "0900 000 011"] };
    const { columns } = markTable(
      { headers: ["Mã căn", "Đặt cọc"], rows: [["S1.02-0001", "một"]] },
      { layer: none, today: "2026-12-31", units: new Map(), listed: new Set() },
      { ...NO_CHOICES, columns: { 1: { target: { newField } } } } as never,
    );
    const made = (columns[1]!.target as Exclude<Found, null | undefined>).newField;
    expect([made?.kind, made?.options], "a phone sent as a choice").toEqual(["text", []]);
  });

  // The owner's line between money and a number of a person, both sides of it, by dots and by commas.
  it.each([
    ["doubted", true, ["79.090.000.011", "101.000.000.011", "100.000.011", "2.050.300.450"]],
    ["no doubt", false, ["1.050.000.000", "101.000.011.100", "912.345.000", "2.050.345"]],
  ])("a long number in threes that is no round hundred is %s", (_, isAlone, cells) => {
    for (const cell of [...cells, ...cells.map((c) => c.replaceAll(".", ","))]) {
      const now = read(Array.from({ length: ROWS }, (_row, i) => (i % 2 ? cell : "500.000.000")));
      const kind = isAlone ? "text" : "single_select";
      expect([cell, now.isAlone, now.kind], "a number in threes").toEqual([cell, isAlone, kind]);
    }
  });

  it("«đ» after the number makes it money, whatever it ends in", () => {
    for (const cell of ["900.000.011 đ", "900,000,011đ", "2.050.300.450 đ"]) {
      const now = read(Array.from({ length: ROWS }, (_, i) => (i % 2 ? cell : "500.000.000 đ")));
      expect([cell, now.isAlone, now.kind]).toEqual([cell, false, "single_select"]);
    }
  });

  it("a day, an hour or a short number after «Zalo», «CCCD» or «TK» is no number of a person", () => {
    const cells = [
      ...["Zalo 15/03/2026", "SĐT: 15/03/2026", "CCCD cấp 15/03/2021", "TK hiện đại 15/03/2026"],
      ...["Hotline 8:00 - 17:30", "Hotline 1900 1234", "Zalo 50.000.000", "TK 3PN 2WC"],
      ...["Full TK nội thất giá 3.500.000", "3.250.125.513 ₫"],
    ];
    const asked = cells.filter((cell) => read([cell, "một", cell, "hai"]).isAlone);
    expect(asked, "a named day or hour is no number of a person").toEqual([]);
  });

  it("reads a cell as long as Excel holds in no time", () => {
    const started = performance.now();
    for (const cell of [
      `1${" ".repeat(32_000)}x`,
      "900.000.011đ ".repeat(2_500),
      "a".repeat(32_000),
    ])
      read([cell, "một"]);
    expect(read([`${"chữ ".repeat(5_000)}0900 000 011`, "một"]).isAlone, "a phone far in").toBe(
      true,
    );
    expect(performance.now() - started, "milliseconds").toBeLessThan(5_000);
  });

  it("phones cut by one mark are asked about: every one of them has the shape", () => {
    const cells = Array.from({ length: ROWS }, (_, i) => `900.0000${two(11 + i)}`);
    expect(read(cells).isAlone, "phones asked about").toBe(true);
    expect(
      read(["tốt", ...cells.slice(0, 1), ...Array(12).fill("đẹp")]).isAlone,
      "one among words",
    ).toBe(true);
  });

  it.each(["text", "number", "date", "single_select"] as const)(
    "into a field of the company of the kind %s: prices and sums with their unit are not asked about, a phone is",
    (kind) => {
      const layer = {
        ...none,
        fields: [
          { code: "f1", name: "Đặt cọc", kind, options: kind === "single_select" ? ["một"] : [] },
        ],
      } as unknown as LayerView;
      const sums = forms.filter((f) => /^(?:9|1[0-2]) digits, .*«(?:đ| VNĐ)»$/.test(f.name));
      expect(sums.length).toBeGreaterThan(50);
      const asks = (f: Form) => read(column(f, ROWS), layer).sign === "stray";
      const asked = [...prices, ...sums].filter(asks).map((f) => f.name);
      const isWords = kind === "text" || kind === "single_select";
      expect(asked, "a price or a sum asked about").toEqual(isWords ? ALL_LIKE_PHONES : []);
      const phones = forms.filter((f) => f.name.startsWith("a phone"));
      expect(
        phones.filter((f) => !asks(f)).map((f) => f.name),
        "a phone not asked about",
      ).toEqual([]);
    },
  );
});
