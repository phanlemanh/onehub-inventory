// nap-tep-co-khong-doc-dung-nghia: a cell of an own yes-or-no field read by its meaning. The note never says the opposite of
// the cell, deal words at its head are no yes, and a way of writing «no data» is an empty cell (contract AC-1 to AC-5).
// Every answer below is written by hand, before the code.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import readXlsxFile from "read-excel-file/universal";
import { describe, expect, it } from "vitest";

import { fold, TEXT_VALUE_LIMIT } from "@/modules/company-config";
import { markTable, NO_CHOICES, type Choices, type LayerView } from "@/modules/imports";
import { readYesNoPart } from "@/modules/imports/guess";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import {
  depositOf,
  holdsPersonalPart,
  planSplit,
  saleSignalOf,
} from "@/modules/imports/split-cell";

const DEED = "Sổ hồng riêng";
const OWNER = "Chính chủ";
const LIFT = "Thang máy";

describe("readYesNoPart meaning", () => {
  it.each([
    { raw: "chưa có", field: DEED, value: false, read: "chưa có", rest: "" },
    { raw: "đã có rồi", field: DEED, value: true, read: "đã có rồi", rest: "" },
    { raw: "chưa có sổ", field: DEED, value: false, read: "chưa có sổ", rest: "" },
    { raw: "có rồi chủ vắng", field: OWNER, value: true, read: "có rồi", rest: "chủ vắng" },
    { raw: "có sổ rồi", field: OWNER, value: true, read: "có", rest: "sổ rồi" },
    { raw: "chưa cọc", field: OWNER, value: false, read: "chưa", rest: "chưa cọc" },
    { raw: "không có người ở", field: LIFT, value: false, read: "không", rest: "không có người ở" },
    { raw: "đã cọc", field: OWNER, value: null, read: "", rest: "đã cọc" },
    { raw: "đã cọc", field: "Đã cọc", value: true, read: "đã cọc", rest: "" },
    { raw: "có đã cọc", field: OWNER, value: true, read: "có", rest: "đã cọc" },
    { raw: "đã xác nhận", field: OWNER, value: true, read: "đã", rest: "xác nhận" },
    { raw: "N/A", field: LIFT, value: null, read: "", rest: "N/A" },
    { raw: "n.a. chờ sổ", field: LIFT, value: null, read: "", rest: "n.a. chờ sổ" },
    { raw: "n", field: LIFT, value: false, read: "n", rest: "" },
    { raw: "có ảnh/video", field: "Có ảnh/video", value: true, read: "có ảnh/video", rest: "" },
    // Handed over is no deal, though it folds to the letters of a sale word.
    { raw: "đã bàn giao", field: OWNER, value: true, read: "đã", rest: "bàn giao" },
    { raw: "da ban giao", field: OWNER, value: true, read: "da", rest: "ban giao" },
    { raw: "đã thuế", field: OWNER, value: true, read: "đã", rest: "thuế" },
    // A mark on the deal word changes nothing about what it says; in a field of that name the mark still goes to the note.
    { raw: "đã cọc?", field: OWNER, value: null, read: "", rest: "đã cọc?" },
    { raw: "đã (cọc)", field: OWNER, value: null, read: "", rest: "đã (cọc)" },
    { raw: "đã cọc?", field: "Đã cọc", value: true, read: "đã", rest: "cọc?" },
    { raw: "DA COC", field: OWNER, value: null, read: "", rest: "DA COC" },
  ])("$raw in field «$field» → $value, read «$read», rest «$rest»", ({ raw, field, ...want }) => {
    expect(readYesNoPart(raw, field)).toEqual(want);
  });

  it.each([
    ["Không, có", OWNER],
    ["Không, có", "Có sổ"],
    ["đã sang tên, chưa", "Đã sang tên chưa"],
  ])("«%s» in field «%s» holds a second answer: never read whole", (raw, field) => {
    expect(readYesNoPart(raw, field)?.rest).not.toBe("");
  });

  it.each(["Nam giữ chìa", "nã", "nã".normalize("NFD"), "nam"])(
    "«%s» only starts like a no-data spelling: null",
    (raw) => {
      expect(readYesNoPart(raw, LIFT)).toBeNull();
    },
  );
});

// ---------------------------------------------------------------------------------------------------------------------
// The table part: markTable as the preview and every batch call it, under each home a note can have.

const TODAY = "2026-12-22";
const CATALOG = { kind: "catalog" as const, via: "catalog" as const };
type Home = "field" | "column" | "none" | "too long";
type Own = "existing" | "new";
const HOMES: readonly Home[] = ["field", "column", "none", "too long"];
const OWNS: readonly Own[] = ["existing", "new"];
const NOTE_CODE = "ghi_chu";
const FIELD_CODE = "co_khong";

/** One row: the unit code, the yes-or-no cell and, for the column home, the file's own note column. */
function outcomeOf(cell: string, fieldName: string, home: Home, own: Own) {
  const withColumn = home === "column" || home === "too long";
  const headers = ["Mã căn", fieldName, ...(withColumn ? [NOTE_HEADER] : [])];
  const written = home === "too long" ? "x".repeat(TEXT_VALUE_LIMIT - 1) : "";
  const rows = [["TO-1", cell, ...(withColumn ? [written] : [])]];
  const text = { kind: "text" as const, options: [] };
  const yesNo = { name: fieldName, kind: "boolean" as const, options: [] };
  const layer: LayerView = {
    labels: [],
    fields: [
      ...(home === "field" ? [{ code: NOTE_CODE, name: NOTE_HEADER, ...text }] : []),
      ...(own === "existing" ? [{ code: FIELD_CODE, ...yesNo }] : []),
    ],
    aliases: [],
    templates: [],
  };
  const target = own === "existing" ? { custom: FIELD_CODE } : { newField: yesNo };
  const columns: Choices["columns"] = withColumn
    ? { 1: { target }, 2: { target: { newField: { name: NOTE_HEADER, ...text } } } }
    : { 1: { target } };
  const units = new Map(rows.map((r) => [fold(r[0]!), { ...CATALOG, unitKeys: ["k-to-1"] }]));
  const ctx = { layer, today: TODAY, units, listed: new Set<string>() };
  const t = markTable({ headers, rows }, ctx, { ...NO_CHOICES, columns });
  return { mark: t.cells[0]![1]!, row: t.rows[0]! };
}

describe("a cell that gives no answer leaves the field empty", () => {
  it("«đã cọc» in «Chính chủ», the note in the file's own column", () => {
    const { mark, row } = outcomeOf("đã cọc", OWNER, "column", "existing");
    expect([mark.value, mark.mark === "ask", row.note]).toEqual([null, false, "đã cọc"]);
  });
});

const HEADS = ["có", "không", "đã", "rồi", "N/A"] as const;
const TAILS = ["nothing", "same", "name", "deal", "other", "sale", "opposite"] as const;
const JOINS = ["space", "mark"] as const;
type At = `${(typeof HEADS)[number]} × ${(typeof TAILS)[number]} × ${(typeof JOINS)[number]}`;

interface Row {
  cell: string;
  /** The field, «Chính chủ» when not said. */
  field?: string;
  /** Its place in the product of the contract's axes, when it stands for one. */
  at?: At;
  /** What the field gets; null leaves it empty with no question. */
  value: boolean | null;
  note?: string;
  sold?: true;
}

const NO_DATA = ["N/A", "n/a", "N.A.", "n.a.", "NA", "na"];
const DEALS = ["cọc", "đặt cọc", "thuê", "cho thuê", "giao dịch"];

const MATRIX: readonly Row[] = [
  // The product of the contract's axes, one row each; the pairs that cannot exist are in NOT_THERE.
  { at: "có × nothing × space", cell: "có", value: true },
  { at: "có × same × space", cell: "có rồi", value: true },
  { at: "có × same × mark", cell: "có, rồi", value: true, note: "rồi" },
  { at: "có × name × space", cell: "có chính chủ", value: true },
  { at: "có × name × mark", cell: "có, chính chủ", value: true },
  { at: "có × deal × space", cell: "có đã cọc", value: true, note: "đã cọc" },
  { at: "có × deal × mark", cell: "có, đã cọc", value: true, note: "đã cọc" },
  { at: "có × other × space", cell: "có người ở", value: true, note: "người ở" },
  { at: "có × other × mark", cell: "có, chủ đi vắng", value: true, note: "chủ đi vắng" },
  { at: "có × sale × space", cell: "có đã bán", value: true, sold: true },
  { at: "có × sale × mark", cell: "có, đã bán", value: true, sold: true },
  { at: "có × opposite × space", cell: "có không", value: true, note: "không" },
  { at: "có × opposite × mark", cell: "có/không", value: true, note: "không" },
  { at: "không × nothing × space", cell: "không", value: false },
  { at: "không × same × space", cell: "không có", value: false },
  { at: "không × name × space", cell: "không chính chủ", value: false },
  { at: "không × name × mark", cell: "không, chính chủ", value: false },
  { at: "không × deal × space", cell: "chưa cọc", value: false, note: "chưa cọc" },
  { at: "không × deal × mark", cell: "không, đã cọc", value: false, note: "đã cọc" },
  { at: "không × other × space", cell: "không có người ở", value: false, note: "không có người ở" },
  { at: "không × other × mark", cell: "Không, chủ đi vắng", value: false, note: "chủ đi vắng" },
  { at: "không × sale × space", cell: "chưa sold", value: false, note: "chưa sold" },
  { at: "không × sale × mark", cell: "không, đã bán", value: false, sold: true },
  { at: "không × opposite × space", cell: "không rồi", value: false, note: "không rồi" },
  { at: "không × opposite × mark", cell: "Không, có", value: false, note: "có" },
  { at: "đã × nothing × space", cell: "đã", value: true },
  { at: "đã × same × space", cell: "đã có", value: true },
  { at: "đã × same × mark", cell: "đã, có", value: true, note: "có" },
  { at: "đã × name × space", cell: "đã chính chủ", value: true },
  { at: "đã × name × mark", cell: "đã, chính chủ", value: true },
  { at: "đã × deal × space", cell: "đã cọc", value: null, note: "đã cọc" },
  { at: "đã × deal × mark", cell: "đã, cọc", value: null, note: "đã, cọc" },
  { at: "đã × other × space", cell: "đã xác nhận", value: true, note: "xác nhận" },
  { at: "đã × other × mark", cell: "đã, chủ đi vắng", value: true, note: "chủ đi vắng" },
  { at: "đã × sale × mark", cell: "đã, đã bán", value: true, sold: true },
  { at: "đã × opposite × space", cell: "đã không", value: true, note: "không" },
  { at: "đã × opposite × mark", cell: "đã, chưa", value: true, note: "chưa" },
  { at: "rồi × nothing × space", cell: "rồi", value: true },
  { at: "rồi × same × space", cell: "rồi có", value: true },
  { at: "rồi × same × mark", cell: "rồi, có", value: true, note: "có" },
  { at: "rồi × name × space", cell: "rồi chính chủ", value: true },
  { at: "rồi × name × mark", cell: "rồi, chính chủ", value: true },
  { at: "rồi × deal × space", cell: "rồi đã cọc", value: true, note: "đã cọc" },
  { at: "rồi × deal × mark", cell: "rồi, đã cọc", value: true, note: "đã cọc" },
  { at: "rồi × other × space", cell: "rồi đấy", value: true, note: "đấy" },
  { at: "rồi × other × mark", cell: "rồi, chủ đi vắng", value: true, note: "chủ đi vắng" },
  { at: "rồi × sale × space", cell: "rồi đã bán", value: true, sold: true },
  { at: "rồi × sale × mark", cell: "rồi, đã bán", value: true, sold: true },
  { at: "rồi × opposite × space", cell: "rồi chưa", value: true, note: "chưa" },
  { at: "rồi × opposite × mark", cell: "rồi, chưa", value: true, note: "chưa" },
  { at: "N/A × nothing × space", cell: "N/A", value: null },
  { at: "N/A × same × space", cell: "N/A rồi", value: null, note: "N/A rồi" },
  { at: "N/A × same × mark", cell: "N/A, có", value: null, note: "N/A, có" },
  { at: "N/A × name × space", cell: "N/A chính chủ", value: null, note: "N/A chính chủ" },
  { at: "N/A × name × mark", cell: "N/A, chính chủ", value: null, note: "N/A, chính chủ" },
  { at: "N/A × deal × space", cell: "N/A đã cọc", value: null, note: "N/A đã cọc" },
  { at: "N/A × deal × mark", cell: "N/A, đã cọc", value: null, note: "N/A, đã cọc" },
  { at: "N/A × other × space", cell: "N/A chờ sổ", value: null, note: "N/A chờ sổ" },
  { at: "N/A × other × mark", cell: "N/A, chưa đo", value: null, note: "N/A, chưa đo" },
  { at: "N/A × sale × space", cell: "N/A đã bán", value: null, note: "N/A đã bán" },
  { at: "N/A × sale × mark", cell: "N/A, đã bán", value: null, sold: true },

  // AC-1, on a field whose name has no «có».
  ...["Chưa có", "Không có", "k có", "chưa có sổ", "Không có sổ hồng"].map((cell) => ({
    cell,
    field: DEED,
    value: false,
  })),
  ...["Đã có", "Có rồi", "đã có rồi", "đã có sổ hồng"].map((cell) => ({
    cell,
    field: DEED,
    value: true,
  })),
  { cell: "có rồi chủ vắng", value: true, note: "chủ vắng" },
  { cell: "có sổ rồi", value: true, note: "sổ rồi" },

  // AC-2: a no keeps its whole phrase.
  ...["chưa bán", "chưa cho thuê", "chưa có người ở", "k rõ"].map((cell) => ({
    cell,
    field: LIFT,
    value: false,
    note: cell,
  })),
  { cell: "chưa cọc, chủ đi vắng", value: false, note: "chưa cọc, chủ đi vắng" },

  // AC-3: every deal word, by where it stands.
  ...DEALS.flatMap((deal): Row[] => [
    { cell: `đã ${deal}`, value: null, note: `đã ${deal}` },
    { cell: `đã ${deal} chủ vắng`, value: null, note: `đã ${deal} chủ vắng` },
    { cell: `đã ${deal}, không`, value: null, note: `đã ${deal}, không` },
    { cell: `có đã ${deal}`, value: true, note: `đã ${deal}` },
    { cell: `rồi đã ${deal}`, value: true, note: `đã ${deal}` },
    { cell: `có, đã ${deal}`, value: true, note: `đã ${deal}` },
    { cell: `không, đã ${deal}`, value: false, note: `đã ${deal}` },
    { cell: `đã ${deal}`, field: `Đã ${deal}`, value: true },
  ]),
  { cell: "đã bán cho khách quen", value: null, note: "đã bán cho khách quen" },
  { cell: "đã cọc!", value: null, note: "đã cọc!" },
  { cell: "có đã cọc!", value: true, note: "đã cọc!" },
  { cell: "đã cọc, đã bán", value: null, note: "đã cọc", sold: true },
  { cell: "đã bán, đã cọc", value: null, note: "đã cọc", sold: true },
  { cell: "đã bán, có sổ", value: true, note: "sổ", sold: true },
  { cell: "đã bàn giao", value: true, note: "bàn giao" },

  // AC-4: every spelling, alone and at the head.
  ...NO_DATA.flatMap((na): Row[] => [
    { cell: na, field: LIFT, value: null },
    { cell: `${na} chờ sổ`, field: LIFT, value: null, note: `${na} chờ sổ` },
    { cell: `${na}, chưa đo`, field: LIFT, value: null, note: `${na}, chưa đo` },
    { cell: `đã bán, ${na}`, field: LIFT, value: null, sold: true },
  ]),
  ...["n", "no", "No"].map((cell) => ({ cell, field: LIFT, value: false })),

  // AC-5: a field whose name has a separator of its own.
  { cell: "có ảnh/video", field: "Có ảnh/video", value: true },
  { cell: "chưa có ảnh/video", field: "Có ảnh/video", value: false },
  { cell: "có ảnh", field: "Có ảnh/video", value: true },
  { cell: "có ảnh/video, đã bán", field: "Có ảnh/video", value: true, sold: true },
  { cell: "có điện và nước", field: "Điện và nước", value: true },
  { cell: "không điện và nước", field: "Điện và nước", value: false },
  { cell: "có điện, nước", field: "Điện, nước", value: true },
  { cell: "có điện, chưa nước", field: "Điện và nước", value: true, note: "chưa nước" },
  { cell: "có điện, chưa nước", field: "Điện, nước", value: true, note: "chưa nước" },
  // The no word of the field's own name, past a mark, is an answer of its own.
  { cell: "đã sang tên, chưa", field: "Đã sang tên chưa", value: true, note: "chưa" },
];

/** The places of the product with no row, each with why. */
const NOT_THERE: Readonly<Partial<Record<At, string>>> = {
  "có × nothing × mark": "nothing follows, so nothing is joined",
  "không × nothing × mark": "nothing follows, so nothing is joined",
  "đã × nothing × mark": "nothing follows, so nothing is joined",
  "rồi × nothing × mark": "nothing follows, so nothing is joined",
  "N/A × nothing × mark": "nothing follows, so nothing is joined",
  "không × same × mark": "past a mark «có» is the opposite answer, and that place has its row",
  "đã × sale × space": "«đã bán» is the sale phrase itself and asks, as signed in the row before",
  "N/A × opposite × space": "«N/A» gives no answer to be the opposite of",
  "N/A × opposite × mark": "«N/A» gives no answer to be the opposite of",
};

const isNoData = ({ cell }: Row) => /(^|, )(n\/a|n\.a\.|na)(?=$|[ ,])/i.test(cell);
const hasDeal = ({ cell }: Row) => DEALS.some((d) => cell.includes(`đã ${d}`));

/** What a wrong value says, by the rule the row stands for (the messages pinned in evals E1 to E1e). */
const valueMessage = (row: Row): string => {
  if (isNoData(row)) return `no-data read as no: ${row.cell}`;
  if (row.value === null) return `deal words read as yes: ${row.cell}`;
  return `value: ${row.cell}`;
};
/** What a wrong note says. */
const noteMessage = (row: Row): string => {
  if (isNoData(row)) return `no-data read as no: ${row.cell}`;
  if (hasDeal(row)) return `deal words cut: ${row.cell}`;
  if (row.value === false && row.note) return `note says the opposite: ${row.cell}`;
  if (row.note) return `yes-no rest lost: ${row.cell}`;
  return /[,/]| và /.test(row.cell)
    ? `field-name words noted: ${row.cell}`
    : `yes-no word noted: ${row.cell}`;
};

describe("markTable yes-no meaning matrix (E1)", () => {
  it("answers every place of the contract's axes, once", () => {
    const answered = MATRIX.flatMap(({ at }) => (at ? [at] : []));
    expect(new Set(answered).size, "a place answered twice").toBe(answered.length);
    for (const head of HEADS)
      for (const tail of TAILS)
        for (const join of JOINS) {
          const at: At = `${head} × ${tail} × ${join}`;
          expect
            .soft(
              answered.includes(at) !== (NOT_THERE[at] !== undefined),
              `cell of the matrix without an answer: ${at}`,
            )
            .toBe(true);
        }
  });

  for (const row of MATRIX)
    for (const home of HOMES)
      for (const own of OWNS) {
        const { cell, field = OWNER, value, note = "", sold } = row;
        it(`«${cell}» in «${field}», note home ${home}, ${own} field`, () => {
          const { mark, row: out } = outcomeOf(cell, field, home, own);
          const homeless = home === "none" || home === "too long";
          if (note !== "" && homeless) {
            expect.soft(mark.mark, `read without a question: ${cell}`).toBe("ask");
            expect.soft(mark.value, `value next to a question: ${cell}`).toBeNull();
            expect.soft(out.note ?? "", `note with no home: ${cell}`).toBe("");
            return;
          }
          expect.soft(mark.mark, `asked: ${cell}`).not.toBe("ask");
          expect.soft(mark.value, valueMessage(row)).toBe(value);
          expect.soft(out.note ?? "", noteMessage(row)).toBe(note);
          expect.soft(out.proposal ?? null, `proposal: ${cell}`).toBe(sold ? "sold" : null);
          expect.soft(out.statusTaken, "status changed without a person").toBeUndefined();
        });
      }

  it("counts as many deposit cells as hold the deposit phrase as a part of their own", () => {
    const held = ["đã cọc", "có đã cọc", "có, đã cọc", "không, đã cọc", "rồi, đã cọc"];
    const not = ["chưa cọc", "có", "N/A", "đã thuê"];
    const counted = [...held, ...not].filter(
      (cell) => outcomeOf(cell, OWNER, "field", "existing").mark.deposit,
    );
    expect(counted).toEqual(held);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// E2: every word of a cell, in the cell's order, in a place of the outcome. The counter is its own: it asks the outcome
// where the words went and never calls the split to know where they should go. Its word lists are typed here.

/** The least each source must give, so an empty list cannot pass. */
const SIGNED_CELLS = 38;
const WORKBOOKS = 13;
/** Workbooks that no reader opens, on purpose: a broken file and a locked one. */
const UNREADABLE = ["hong.xlsx", "khoa.xlsx"];
const WORKBOOK_CELLS = 28;

const WORDS = /[^\s,.;:/\-–—]+/g;
/** A yes or no word as a sheet writes it, by its folded text. */
const ANSWERS = [
  "co",
  "c",
  "x",
  "yes",
  "y",
  "roi",
  "da",
  "true",
  "1",
  "khong",
  "k",
  "ko",
  "chua",
  "no",
  "n",
  "false",
  "0",
];
/** AC-7, first exception: a cell that holds only one of these gives its text to nothing, on purpose. */
const NOTHING = ["n/a", "n.a.", "na"];
/** AC-7, second exception: these right behind the first word say the same again and are part of the value. */
const AGAIN: Readonly<Record<"yes" | "no", readonly string[]>> = {
  yes: ["có", "co", "rồi", "roi", "đã", "da"],
  no: ["có", "co"],
};
/** A sale phrase as the contract writes it: its words live in the proposal, and only when there is one. */
const SALE = /(đã bán rồi|đã sold|đã bán|bán rồi|sold)( (t ?|tháng )\d{1,2}(\/\d{2,4})?)?/giu;

/** The words of a text as spelled, in small letters, less the «và» that cuts a cell. */
const wordsIn = (text: string): string[] =>
  [...text.normalize("NFC").matchAll(WORDS)]
    .map((m) => m[0].toLowerCase())
    .filter((w) => w !== "và");

interface Outcome {
  asked: boolean;
  /** The text the field read, the whole cell when it did not split; its value, null for an empty field. */
  read: string;
  value: unknown;
  note: string;
  sold: boolean;
}

/** What went wrong with the words of a cell, or null: «char lost» or «order changed». */
function wordsWrong(cell: string, field: string, out: Outcome): string | null {
  if (out.asked) return null;
  const left = wordsIn(out.sold ? cell.replace(SALE, " , ") : cell);
  if (out.value === null && out.note === "")
    return NOTHING.includes(
      cell
        .replace(SALE, "")
        .replace(/^[\s,]+|[\s,]+$/g, "")
        .toLowerCase(),
    )
      ? null
      : `char lost: ${cell}`;
  const read = out.value === null ? [] : wordsIn(out.read);
  // The marks of a field's name («Có ảnh?») belong to the heading, not to its words.
  const name = [...wordsIn(field), ...wordsIn(field.replace(/\p{P}/gu, " "))].map(fold);
  const again = AGAIN[out.value === false ? "no" : "yes"];
  // What the field may hold: an answer, words that say it again, and words of its own name.
  let tail = read.slice(1);
  while (tail.length > 0 && again.includes(tail[0]!)) tail = tail.slice(1);
  if (tail.some((w) => !name.includes(fold(w)))) return `char lost: ${cell}`;
  const note = wordsIn(out.note);
  // A no stands in the field and again at the head of the note that keeps its whole phrase (AC-2).
  const twice = out.value === false && read.length === 1 && note[0] === read[0];
  const got = [...(twice ? [] : read), ...note];
  if ([...got].sort().join(" ") !== [...left].sort().join(" ")) return `char lost: ${cell}`;
  return got.join(" ") === left.join(" ") ? null : `order changed: ${cell}`;
}

function outcomeWords(cell: string, field: string): Outcome {
  const { mark, row } = outcomeOf(cell, field, "field", "existing");
  return {
    asked: mark.mark === "ask",
    read: mark.split ? mark.split.read : cell,
    value: mark.value,
    note: row.note ?? "",
    sold: row.proposal === "sold",
  };
}

// Round 1 of the grading: two ways one word was taken for another. Each class is swept, not only the cells it named.
describe("readYesNoPart meaning: every mark that joins two words", () => {
  const JOINS = [
    " ",
    ", ",
    "/",
    "; ",
    " - ",
    " – ",
    " — ",
    " và ",
    ` ${"và".normalize("NFD")} `,
    "\n",
  ];
  const PAIRS = [
    ["điện", "nước"],
    ["ảnh", "video"],
  ] as const;
  const NAME_JOINS = ["/", ", ", " và ", " – ", " "];
  const HEADS = [
    ["có", true],
    ["không", false],
    ["chưa có", false],
  ] as const;

  it.each(
    PAIRS.flatMap(([a, b]) =>
      NAME_JOINS.flatMap((n) =>
        HEADS.map(([head, value]) => [head, `${a}${n}${b}`, a, b, value] as const),
      ),
    ),
  )(
    "«%s …» in «%s»: the name's own words leave no note, whatever joins them",
    (head, field, a, b, value) => {
      for (const join of JOINS) {
        const cell = `${head} ${a}${join}${b}`;
        expect
          .soft(readYesNoPart(cell, field), `field-name words noted: ${cell}`)
          .toEqual({ value, read: cell, rest: "" });
        const out = outcomeWords(cell, field);
        expect.soft([out.value, out.note], `field-name words noted: ${cell}`).toEqual([value, ""]);
      }
    },
  );

  it.each(["cọc", "đặt cọc", "bán", "thuê", "cho thuê", "giao dịch"])(
    "«đã» joined to «%s» by any mark gives no answer and keeps the whole cell",
    (deal) => {
      for (const join of JOINS) {
        const cell = `đã${join}${deal}`;
        expect
          .soft(readYesNoPart(cell, OWNER), `deal words read as yes: ${cell}`)
          .toEqual({ value: null, read: "", rest: cell });
      }
    },
  );

  it.each(["Không – có", "Không và có", "Có — không"])(
    "«%s» still holds a second answer",
    (cell) => {
      expect(readYesNoPart(cell, "Có không")?.rest).not.toBe("");
    },
  );
});

describe("readYesNoPart meaning: a word is read as it is written, accents included", () => {
  it.each([
    ["có đá", "Mặt bếp", "có", "đá"],
    ["có cỏ", "Sân vườn", "có", "cỏ"],
    ["có cô giữ chìa", OWNER, "có", "cô giữ chìa"],
    ["có rơi vữa", OWNER, "có", "rơi vữa"],
    ["có dạ", OWNER, "có", "dạ"],
    ["có da", "Ghế", "có", "da"],
    ["không cổ", OWNER, "không", "không cổ"],
    ["không cò", OWNER, "không", "không cò"],
  ])("«%s» in «%s»: the word after the answer is kept", (cell, field, read, rest) => {
    expect(readYesNoPart(cell, field), `word lost: ${cell}`).toEqual({
      value: read === "có",
      read,
      rest,
    });
    expect(outcomeWords(cell, field).note, `word lost: ${cell}`).toBe(rest);
  });

  it.each([
    "đá granite",
    "cỏ nhân tạo",
    "cô chủ đi vắng",
    "cổ kính",
    "cò giữ chìa",
    "cờ",
    "dạ",
    "rơi vữa",
    "chùa",
  ])("«%s» only folds to a yes or no word: null, the person is asked", (cell) => {
    expect(readYesNoPart(cell, OWNER), `another word read as an answer: ${cell}`).toBeNull();
  });

  it.each([
    ["Có", true],
    ["CÓ", true],
    ["có".normalize("NFD"), true],
    ["co", true],
    ["Đã", true],
    ["da", true],
    ["rồi", true],
    ["roi", true],
    ["x", true],
    ["Không", false],
    ["khong", false],
    ["KO", false],
    ["Chưa", false],
    ["chua", false],
  ])("«%s» is still the answer %s", (cell, value) => {
    expect(readYesNoPart(cell, OWNER)).toEqual({ value, read: cell, rest: "" });
  });

  it.each([
    ["đã bán cho khách quen", "Ban công"],
    ["đã bán cho khách quen", "Đã bàn giao"],
    ["đã thuê", "Đã đóng thuế"],
    ["đã thuê đến T12", "Đã đóng thuế"],
  ])("«%s» in «%s»: the name has another word, so the field stays empty", (cell, field) => {
    expect(readYesNoPart(cell, field), `deal words read as yes: ${cell}`).toEqual({
      value: null,
      read: "",
      rest: cell,
    });
  });

  it.each([
    ["đã bẩn", "bẩn"],
    ["đã bận", "bận"],
    ["đã đạt chuẩn", "đạt chuẩn"],
    ["đã bàn giao", "bàn giao"],
  ])("«%s» is no deal: a yes, and the rest in the note", (cell, rest) => {
    expect(readYesNoPart(cell, OWNER)).toEqual({ value: true, read: "đã", rest });
  });

  it.each([
    ["đã bán", "Đã bán"],
    ["da ban", "Đã bán"],
    ["đã bán", "da ban"],
    ["có hòa lưới", "Hoà lưới"],
    ["co dien nuoc", "Điện/nước"],
    ["có điện nước", "dien nuoc"],
  ])(
    "«%s» in «%s»: the same words, one of the two written without accents or with the mark elsewhere",
    (cell, field) => {
      expect(readYesNoPart(cell, field), `field-name words noted: ${cell}`).toEqual({
        value: true,
        read: cell,
        rest: "",
      });
    },
  );
});

// The sweep of the class: every way the letters of a word can carry accents is made here, not typed, so no word that
// shares its bare letters with an answer, a deal word or a sale word is left out.
const TONED = ["", "\u0300", "\u0301", "\u0303", "\u0309", "\u0323"];
const SHAPES: Readonly<Record<string, readonly string[]>> = {
  a: ["a", "ă", "â"],
  e: ["e", "ê"],
  o: ["o", "ô", "ơ"],
  u: ["u", "ư"],
  d: ["d", "đ"],
};
/** Every spelling of bare letters: each letter in each of its shapes, and one tone at most, on any vowel. */
function spellingsOf(bare: string): string[] {
  const shaped = [...bare].reduce<string[]>(
    (all, ch) => all.flatMap((head) => (SHAPES[ch] ?? [ch]).map((c) => head + c)),
    [""],
  );
  return [
    ...new Set(
      shaped.flatMap((word) =>
        [...word].flatMap((ch, i) =>
          /[aăâeêioôơuưy]/.test(ch)
            ? TONED.map((t) => (word.slice(0, i + 1) + t + word.slice(i + 1)).normalize("NFC"))
            : [],
        ),
      ),
    ),
  ];
}
/** The letters and the tone of a word, wherever the tone sits: «rồi» with its tone on the last letter is still «rồi». */
const lettersOf = (word: string) => [...word.normalize("NFD")].sort().join("");
const others = (written: string) =>
  spellingsOf(fold(written)).filter(
    (w) => lettersOf(w) !== lettersOf(written) && w !== fold(written),
  );

describe("readYesNoPart meaning: every spelling of the bare letters", () => {
  it("control: the sweep makes the words the grading named, and many more", () => {
    expect(others("đã")).toEqual(expect.arrayContaining(["đá", "dạ", "đa", "dã"]));
    expect(others("có")).toEqual(expect.arrayContaining(["cỏ", "cổ", "cô", "cờ", "cò"]));
    expect(others("bán")).toEqual(expect.arrayContaining(["bàn", "bẩn", "bận", "bản", "bạn"]));
    expect(others("thuê")).toEqual(expect.arrayContaining(["thuế"]));
    expect(others("đã").length).toBeGreaterThanOrEqual(30);
  });

  it.each(["có", "đã", "rồi", "không", "chưa"])("«%s» alone is the answer", (answer) => {
    for (const word of others(answer))
      expect
        .soft(readYesNoPart(`${word} đẹp`, OWNER), `another word read as an answer: ${word}`)
        .toBeNull();
  });

  it.each([
    ["có", "có"],
    ["có", "rồi"],
    ["có", "đã"],
    ["không", "có"],
  ])("after «%s», only «%s» itself says it again", (head, again) => {
    for (const word of others(again))
      expect
        .soft(readYesNoPart(`${head} ${word}`, OWNER)?.rest, `word lost: ${head} ${word}`)
        .toBe(head === "có" ? word : `${head} ${word}`);
  });

  it.each(["cọc", "bán", "thuê"])("behind «đã», only «%s» itself is a deal", (deal) => {
    for (const word of others(deal)) {
      const cell = `đã ${word}`;
      expect
        .soft(readYesNoPart(cell, OWNER), `another word read as a deal: ${cell}`)
        .toEqual({ value: true, read: "đã", rest: word });
      const field = `Có ${word}`;
      expect
        .soft(readYesNoPart(`đã ${deal}`, field), `deal words read as yes in «${field}»`)
        .toEqual({ value: null, read: "", rest: `đã ${deal}` });
    }
  });

  it("only the sale words themselves propose a sale, and only the deposit words count", () => {
    for (const word of others("bán")) {
      expect.soft(saleSignalOf(`đã ${word}`), `proposed as sold: đã ${word}`).toBeNull();
      expect.soft(saleSignalOf(`${word} rồi`), `proposed as sold: ${word} rồi`).toBeNull();
      expect.soft(outcomeWords(`có, đã ${word}`, OWNER).sold, `có, đã ${word}`).toBe(false);
      expect.soft(outcomeWords(`có đã ${word} rồi`, OWNER).sold, `có đã ${word} rồi`).toBe(false);
    }
    for (const word of others("rồi"))
      expect.soft(saleSignalOf(`bán ${word}`), `proposed as sold: bán ${word}`).toBeNull();
    for (const word of others("cọc"))
      expect.soft(depositOf(`đã ${word}`), `counted as a deposit: đã ${word}`).toBe(false);
    for (const text of [
      "đã bán",
      "Đã Bán.",
      "da ban",
      "đã ban",
      "bán rồi",
      "ban roi",
      "sold",
      "đã bán T11/2024",
    ])
      expect(saleSignalOf(text), text).toBe("sold");
    for (const text of ["đã cọc", "da coc", "cọc rồi"]) expect(depositOf(text), text).toBe(true);
  });

  // Every column that splits shares the sale words (NT-C3): the right ones, however they are typed, still propose.
  it.each([
    "đã bán",
    "ĐÃ BÁN",
    "đã bán.",
    "da ban",
    "đã ban",
    "da bán",
    "bán rồi",
    "ban roi",
    "bán roi",
    "ban rồi",
    "sold",
    "đã bán T11/2024",
    "da ban thang 5",
    "đã bán thang 5",
  ])("«%s» still proposes a sale in every column that splits, composed or not", (sale) => {
    for (const text of [sale.normalize("NFC"), sale.normalize("NFD")]) {
      expect.soft(saleSignalOf(text), `sale not proposed: ${text}`).toBe("sold");
      for (const kind of ["closed", "free", "field"] as const) {
        const out = planSplit(`Đông Nam, ${text}`, kind, (part) => part === "Đông Nam");
        expect.soft(out, `sale not proposed in ${kind}: ${text}`).toMatchObject({ signal: "sold" });
      }
      const own = outcomeWords(`có, ${text}`, OWNER);
      expect
        .soft(own, `sale not proposed in yes-no: ${text}`)
        .toMatchObject({ value: true, sold: true });
    }
  });

  it.each(["đã bẩn", "bạn rồi", "bán rời", "đã bàn", "đã bận"])(
    "«%s» proposes no sale in any column that splits, composed or not",
    (other) => {
      for (const text of [other.normalize("NFC"), other.normalize("NFD")]) {
        for (const kind of ["closed", "free", "field"] as const) {
          const out = planSplit(`Đông Nam, ${text}`, kind, (part) => part === "Đông Nam");
          expect
            .soft("signal" in out ? out.signal : null, `proposed as sold in ${kind}: ${text}`)
            .toBeNull();
        }
        expect.soft(outcomeWords(`có, ${text}`, OWNER), `proposed as sold: ${text}`).toMatchObject({
          sold: false,
          note: text,
        });
      }
    },
  );

  it.each([
    ["có đá", "Mặt bếp", { value: true, read: "có", rest: "đá" }],
    ["đã có rồi", OWNER, { value: true, read: "đã có rồi", rest: "" }],
    ["chưa có điện và nước", "Điện/nước", { value: false, read: "chưa có điện và nước", rest: "" }],
    ["đã cọc", OWNER, { value: null, read: "", rest: "đã cọc" }],
    ["da cọc", OWNER, { value: null, read: "", rest: "da cọc" }],
    ["đã coc", OWNER, { value: null, read: "", rest: "đã coc" }],
    ["đã bán", "Ban công", { value: null, read: "", rest: "đã bán" }],
  ])("«%s» in «%s» reads the same composed and not", (cell, field, want) => {
    for (const form of ["NFC", "NFD"] as const) {
      const inForm = { ...want, read: want.read.normalize(form), rest: want.rest.normalize(form) };
      expect(readYesNoPart(cell.normalize(form), field), `${form} ${cell}`).toEqual(inForm);
      expect(readYesNoPart(cell, field.normalize(form)), `field ${form} ${field}`).toEqual({
        ...want,
      });
    }
  });

  it("a person's name or number in decomposed letters still keeps its cell whole", () => {
    for (const cell of ["đã cọc, anh Mẫu", "có, chị Nguyễn Thị Mẫu", "chưa cọc 0900 000 001"])
      for (const form of ["NFC", "NFD"] as const) {
        const text = cell.normalize(form);
        expect(holdsPersonalPart(text), `personal data not seen: ${form} ${cell}`).toBe(true);
        expect(outcomeWords(text, OWNER), `cell split: ${form} ${cell}`).toMatchObject({
          read: text,
          note: "",
        });
      }
    expect(holdsPersonalPart("đã cọc, chủ vắng".normalize("NFD"))).toBe(false);
  });

  it.each(["80 m², đã bán", "đã bán, 80 m²", "80 m²; đã bán"])(
    "«%s»: the sign of an area is no personal data, so the sale is proposed",
    (cell) => {
      expect(holdsPersonalPart(cell), `area read as personal data: ${cell}`).toBe(false);
      for (const kind of ["closed", "free", "field"] as const)
        expect
          .soft(
            planSplit(cell, kind, (part) => part === "80 m²"),
            `sale lost in ${kind}: ${cell}`,
          )
          .toMatchObject({ split: true, signal: "sold" });
      expect(outcomeWords(`có, ${cell}`, OWNER), `sale lost: có, ${cell}`).toMatchObject({
        value: true,
        note: "80 m²",
        sold: true,
      });
    },
  );

  it.each([
    "80 m², 0900 000 001",
    "80 m² anh Mẫu",
    "80 m², chị Nguyễn Thị Mẫu, đã bán",
    "09000000²1",
    "80 m², 0900 000 0²1",
  ])(
    "«%s»: a name or a number next to an area, or written with its sign, keeps the cell whole",
    (cell) => {
      for (const text of [cell, cell.normalize("NFD")]) {
        expect(holdsPersonalPart(text), `personal data not seen: ${text}`).toBe(true);
        const own = `có, ${text}`;
        expect(outcomeWords(own, OWNER), `cell split: ${own}`).toMatchObject({
          read: own,
          note: "",
          sold: false,
        });
      }
    },
  );

  it.each(["da bò", "co giãn tốt", "chua chát", "roi mây"])(
    "«%s»: a word that is whole without accents, in a cell that has them, is no answer",
    (cell) => {
      expect(readYesNoPart(cell, OWNER), `another word read as an answer: ${cell}`).toBeNull();
    },
  );

  it.each([
    ["đã ban hành sổ", true, "đã", "ban hành sổ"],
    ["có da bò", true, "có", "da bò"],
    ["khong có sổ", false, "khong", "khong có sổ"],
    ["da co so", true, "da co", "so"],
  ])("«%s» → %s, read «%s», rest «%s»", (cell, value, read, rest) => {
    expect(readYesNoPart(cell, OWNER)).toEqual({ value, read, rest });
  });

  it.each(["có–đã bán", "có—đã bán", "có - đã bán", "có/đã bán", "có: đã bán"])(
    "«%s»: a sale behind any mark is proposed",
    (cell) => {
      expect(outcomeWords(cell, OWNER)).toMatchObject({ value: true, note: "", sold: true });
    },
  );
});

describe("word order (E2)", () => {
  it.each(MATRIX.map(({ cell, field = OWNER }) => [cell, field] as const))(
    "«%s» in «%s»",
    (cell, field) => {
      expect(wordsWrong(cell, field, outcomeWords(cell, field))).toBeNull();
    },
  );

  it("every cell of the signed matrix of nap-tep-co-khong-giu-chu", () => {
    const signed = readFileSync(
      join(import.meta.dirname, "nhap-tep-co-khong-giu-chu.test.ts"),
      "utf8",
    );
    const rows = [...signed.matchAll(/\bcell: "([^"]+)",(?:\s*field: "([^"]+)",)?\s*want:/g)];
    expect(rows.length, "cells of the signed matrix").toBeGreaterThanOrEqual(SIGNED_CELLS);
    for (const [, cell, field = "Có sổ"] of rows)
      expect.soft(wordsWrong(cell!, field, outcomeWords(cell!, field))).toBeNull();
  });

  it("every cell of the repository's workbooks that starts with a yes or no word", async () => {
    const root = join(import.meta.dirname, "fixtures", "nhap-excel");
    const files = readdirSync(root, { recursive: true, encoding: "utf8" }).filter(
      (f) => f.endsWith(".xlsx") && !UNREADABLE.includes(f),
    );
    const cells = new Set<string>();
    for (const f of files) {
      const bytes = readFileSync(join(root, f));
      const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      for (const { data } of await readXlsxFile(buffer as ArrayBuffer))
        for (const value of data.flat())
          if (typeof value === "string" && ANSWERS.includes(fold(wordsIn(value)[0] ?? "")))
            cells.add(value.trim());
    }
    console.log(`files=${files.length} cells=${cells.size}`);
    expect(files.length, "workbooks read").toBeGreaterThanOrEqual(WORKBOOKS);
    expect(cells.size, "cells that start with a yes or no word").toBeGreaterThanOrEqual(
      WORKBOOK_CELLS,
    );
    for (const cell of cells) {
      const same = [...cell.matchAll(WORDS)]
        .slice(1)
        .map((m) => m[0])
        .join(" ");
      for (const field of [OWNER, ...(same === "" ? [] : [same])])
        expect.soft(wordsWrong(cell, field, outcomeWords(cell, field)), `in «${field}»`).toBeNull();
    }
  });

  it("control: a word dropped, a word moved and a value with a foreign word are each seen", () => {
    const cell = "có sổ rồi";
    const right = outcomeWords(cell, OWNER);
    expect(wordsWrong(cell, OWNER, right)).toBeNull();
    expect(wordsWrong(cell, OWNER, { ...right, note: "sổ" })).toBe(`char lost: ${cell}`);
    expect(wordsWrong(cell, OWNER, { ...right, note: "rồi sổ" })).toBe(`order changed: ${cell}`);
    expect(wordsWrong(cell, OWNER, { ...right, read: cell, note: "" })).toBe(`char lost: ${cell}`);
    expect(wordsWrong("đã cọc", OWNER, { ...right, value: null, note: "" })).toBe(
      "char lost: đã cọc",
    );
  });
});
