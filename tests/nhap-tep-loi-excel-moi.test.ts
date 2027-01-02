// E1 of row NT-H (nap-tep-loi-excel-moi): the new Excel 365 errors and Google Sheets' #ERROR! read as formula errors, and
// the real error behind a cell Excel 365 saved as #VALUE!. The packages are built here after the structure in Microsoft's
// specification and three public reports (design doc); no file saved by Excel 365 itself was at hand. The errors, their
// numbers and their meanings are copied from the design doc, never read from the code.
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { LLMClient } from "@/ai/llm";
import {
  cellKey,
  contextAt,
  formulaErrorsOf,
  guessContexts,
  keptCellsOf,
  matchColumns,
  NO_CHOICES,
  readTable,
  settledOf,
  type Choices,
  type ContextNames,
  type ImportContext,
  type LayerView,
  type UnitFound,
} from "@/modules/imports";
import { richErrors } from "@/modules/imports/rich-errors";
import { suggestFrom } from "@/modules/imports/suggest";
import { FILE_WORDS } from "@/modules/imports/ui/file-words";
import { pasteVerdicts } from "@/modules/imports/ui/paste-add-plan";

import { xlsxOf } from "./fixtures/nhap-excel/xlsx-sinh";

import { markKept as markTable, matchKept } from "./cot-cho";

const TABLE: [code: number, error: string][] = [
  [4, "#NAME?"],
  [8, "#SPILL!"],
  [9, "#CONNECT!"],
  [10, "#BLOCKED!"],
  [11, "#UNKNOWN!"],
  [12, "#FIELD!"],
  [13, "#CALC!"],
  [14, "#BUSY!"],
  [17, "#BUSY!"],
  [19, "#TIMEOUT!"],
];

const METADATA = "xl/metadata.xml";
const VALUES = "xl/richData/rdrichvalue.xml";
const STRUCTURES = "xl/richData/rdrichvaluestructure.xml";
const NS = 'xmlns="http://schemas.microsoft.com/office/spreadsheetml/2017/richdata"';

type Rich = { structure: number; cells: (string | number)[] };
/** One structure: errorType first, the way the reports show it. */
const ERROR_SHAPE = '<s t="_error"><k n="errorType" t="i"/><k n="propagated" t="b"/></s>';

/** The three parts for these rich values; a cell's vm="n" points at the n-th of them. */
function richParts(values: Rich[], shapes = ERROR_SHAPE): Record<string, string> {
  const n = values.length;
  const each = (f: (i: number) => string) => values.map((_, i) => f(i)).join("");
  return {
    [METADATA]:
      '<metadata xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:xlrd="http://schemas.microsoft.com/office/spreadsheetml/2017/richdata">' +
      '<metadataTypes count="2"><metadataType name="XLDAPR" minSupportedVersion="120000"/><metadataType name="XLRICHVALUE" minSupportedVersion="120000"/></metadataTypes>' +
      '<futureMetadata name="XLDAPR" count="1"><bk><extLst><ext uri="{a}"/></extLst></bk></futureMetadata>' +
      `<futureMetadata name="XLRICHVALUE" count="${n}">${each((i) => `<bk><extLst><ext uri="{b}"><xlrd:rvb i="${i}"/></ext></extLst></bk>`)}</futureMetadata>` +
      `<cellMetadata count="1"><bk><rc t="1" v="0"/></bk></cellMetadata>` +
      `<valueMetadata count="${n}">${each((i) => `<bk><rc t="2" v="${i}"/></bk>`)}</valueMetadata></metadata>`,
    [VALUES]: `<rvData ${NS} count="${n}">${values
      .map((v) => `<rv s="${v.structure}">${v.cells.map((c) => `<v>${c}</v>`).join("")}</rv>`)
      .join("")}</rvData>`,
    [STRUCTURES]: `<rvStructures ${NS} count="1">${shapes}</rvStructures>`,
  };
}
const error = (code: number | string): Rich => ({ structure: 0, cells: [code, 0] });

/** A workbook with these parts added; null leaves a part out. */
function packed(parts: Record<string, string | null>): Uint8Array {
  const files = unzipSync(xlsxOf([{ name: "Đang bán", rows: [["Mã căn"], ["X-1"]] }]));
  for (const [path, xml] of Object.entries(parts)) if (xml !== null) files[path] = strToU8(xml);
  return zipSync(files);
}

describe("E1 (4): the number in the file gives the name Excel shows", () => {
  it.each(TABLE)("%i is %s", (code, name) => {
    expect(richErrors(packed(richParts([error(code)])))(1)).toBe(name);
  });

  it("several cells of one file each get their own", () => {
    const of = richErrors(packed(richParts([error(13), error(8), error(4)])));
    expect([of(1), of(2), of(3)]).toEqual(["#CALC!", "#SPILL!", "#NAME?"]);
  });

  it("errorType is found by its name, wherever the structure puts it", () => {
    const second = '<s t="_error"><k n="colOffset" t="i"/><k n="errorType" t="i"/></s>';
    const parts = richParts([{ structure: 0, cells: [13, 8] }], second);
    expect(richErrors(packed(parts))(1)).toBe("#SPILL!");
  });

  it("the value's own structure is read, not the first one", () => {
    const two = `<s t="_linkedentity"><k n="errorType" t="i"/></s>${ERROR_SHAPE}`;
    const parts = richParts([{ structure: 1, cells: [8, 0] }], two);
    expect(richErrors(packed(parts))(1)).toBe("#SPILL!");
  });

  it("parts written with a namespace prefix read the same", () => {
    const parts = richParts([error(8)]);
    for (const path of [VALUES, STRUCTURES])
      parts[path] = parts[path]!.replaceAll(/<(\/?)(\w)/g, "<$1x:$2").replace("xmlns=", "xmlns:x=");
    expect(richErrors(packed(parts))(1)).toBe("#SPILL!");
  });
});

describe("E1 (5): anything the file does not tell gives nothing, and never throws", () => {
  const good = richParts([error(8)]);
  const at = (parts: Record<string, string | null>, vm = 1) => richErrors(packed(parts))(vm);

  it("control: the same parts, whole, do tell", () => {
    expect(at(good)).toBe("#SPILL!");
  });

  it.each([7, 18, 99])("the number %i, which the table does not name", (code) => {
    expect(at(richParts([error(code)]))).toBeNull();
  });

  it.each(["", "tám", "-8", "8.5"])("«%s» in the place of the number", (code) => {
    expect(at(richParts([error(code)]))).toBeNull();
  });

  it.each([METADATA, VALUES, STRUCTURES])("without %s", (path) => {
    expect(at({ ...good, [path]: null })).toBeNull();
  });

  it.each([METADATA, VALUES, STRUCTURES])("%s cut in the middle, or not XML", (path) => {
    const whole = good[path]!;
    expect(at({ ...good, [path]: whole.slice(0, whole.length / 2) })).toBeNull();
    expect(at({ ...good, [path]: "\u0000 không phải XML" })).toBeNull();
  });

  it.each([0, 2, -1, 1.5, Number.NaN])("a cell pointing at %d, past the list", (vm) => {
    expect(at(good, vm)).toBeNull();
  });

  it("an index inside the parts that points past its list", () => {
    const swap = (path: string, a: string, b: string) => {
      expect(good[path]).toContain(a);
      return { ...good, [path]: good[path]!.replace(a, b) };
    };
    expect(at(swap(METADATA, '<rc t="2" v="0"/>', '<rc t="2" v="7"/>'))).toBeNull();
    expect(at(swap(METADATA, '<xlrd:rvb i="0"/>', '<xlrd:rvb i="7"/>'))).toBeNull();
    expect(at(swap(VALUES, '<rv s="0">', '<rv s="7">'))).toBeNull();
  });

  it("a mark of another kind, or a structure that is not an error", () => {
    const other = {
      ...good,
      [METADATA]: good[METADATA]!.replace('<rc t="2" v="0"/>', '<rc t="1" v="0"/>'),
    };
    expect(at(other)).toBeNull();
    expect(at(richParts([error(8)], ERROR_SHAPE.replace("_error", "_localImage")))).toBeNull();
    expect(at(richParts([error(8)], '<s t="_error"><k n="propagated" t="b"/></s>'))).toBeNull();
  });

  it("a workbook with none of the parts, and bytes that are no package", () => {
    expect(richErrors(packed({}))(1)).toBeNull();
    expect(richErrors(strToU8("không phải tệp"))(1)).toBeNull();
  });
});

// ---- The errors in a whole file, read by readTable and marked by markTable.

const OLD = ["#REF!", "#N/A", "#VALUE!", "#DIV/0!", "#NAME?", "#NULL!", "#NUM!"];
/** Each new error with its meaning, word for word from the design doc. */
const MEANINGS: [error: string, meaning: string][] = [
  ["#SPILL!", "công thức ra nhiều ô, nhưng các ô ấy đang có chữ khác nên Excel không điền được"],
  ["#CALC!", "công thức ra một kết quả Excel không ghi được vào ô, như một danh sách rỗng"],
  ["#FIELD!", "công thức hỏi một thông tin mà ô dữ liệu liên kết không có"],
  ["#BLOCKED!", "Excel bị chặn, không lấy được dữ liệu của công thức"],
  ["#CONNECT!", "Excel không nối được tới nơi giữ dữ liệu của công thức"],
  ["#UNKNOWN!", "công thức dùng một kiểu dữ liệu mà bản Excel đã lưu tệp không biết"],
  ["#BUSY!", "Excel chưa tính xong công thức lúc tệp được lưu"],
  ["#PYTHON!", "lệnh Python viết trong ô bị lỗi"],
  ["#GETTING_DATA", "Excel đang chờ dữ liệu từ nơi khác lúc tệp được lưu"],
  ["#EXTERNAL!", "dịch vụ ngoài Excel mà công thức gọi tới bị lỗi"],
  ["#TIMEOUT!", "công thức chạy quá lâu nên Excel dừng lại"],
  ["#ERROR!", "Google Sheets không đọc được công thức"],
];
const NEW = MEANINGS.map(([e]) => e);
const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const ERROR_MARK = { mark: "keep", value: null, why: "formula-error" };

const csvOf = (rows: string[][]) =>
  new Blob([rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n")]);
/** A .xlsx whose error cells are error cells, the error written straight into them. */
function xlsxWithErrors(rows: string[][]): Blob {
  const files = unzipSync(xlsxOf([{ name: "Quỹ căn", rows }]));
  const path = Object.keys(files).find((p) => p.startsWith("xl/worksheets/"))!;
  let n = 0;
  const xml = strFromU8(files[path]!).replace(
    /<c r="([A-Z]+\d+)"[^>]*>(?:(?!<\/c>).)*>(#[A-Z_/0]+[!?]?)<(?:(?!<\/c>).)*<\/c>/g,
    (_, ref: string, e: string) => {
      n += 1;
      return `<c r="${ref}" t="e"><v>${e}</v></c>`;
    },
  );
  expect(n, "no error cell was written").toBeGreaterThan(0);
  files[path] = strToU8(xml);
  return new Blob([zipSync(files) as BlobPart]);
}
const WAYS: [string, (rows: string[][]) => Blob][] = [
  ["csv", csvOf],
  ["xlsx", xlsxWithErrors],
];

async function read(blob: Blob, kind: string) {
  const t = await readTable(blob, `tep.${kind}`);
  if (!t.ok) throw new Error(t.problem);
  return t;
}
const markOf = (t: { headers: string[]; rows: string[][] }, choices: Choices = NO_CHOICES) =>
  markTable(t, { layer: LAYER, today: "2026-12-22", units: new Map(), listed: new Set() }, choices);
const keptAt = (m: ReturnType<typeof markOf>, rows: string[][]) =>
  keptCellsOf(m, rows).map((k) => [k.row, k.col, k.why]);

const HEAD = ["Mã căn", "Giá chào", "Diện tích", "SĐT chủ nhà"];
const row = (n: number) => [`C-${n}`, "4650000000", "70,5", `0900 000 00${n}`];
const DROP_PHONE: Choices = { ...NO_CHOICES, columns: { 3: { target: { skip: true } } } };
/** Row 2 of the file holds the error in one column. */
const withError = (e: string, col: number) => {
  const rows = [HEAD, row(1), row(2), row(3)];
  rows[2] = rows[2]!.with(col, e);
  return rows;
};

describe.each(WAYS)("E1 (1), (2): a new error in a .%s", (kind, blobOf) => {
  it.each(NEW)("%s in a price or an area: empty, kept as written, nothing asked", async (e) => {
    for (const col of [1, 2]) {
      const t = await read(blobOf(withError(e, col)), kind);
      expect(t.rows[1]![col]).toBe(e);
      const m = markOf(t, DROP_PHONE);
      expect(m.cells[1]![col]).toEqual(ERROR_MARK);
      expect(m.questions.filter((q) => q.kind !== "unit-missing")).toEqual([]);
      expect(m.canApply).toBe(true);
      expect(m.rows[1]!.fate).toBe("create");
      expect(keptAt(m, t.rows)).toContainEqual([1, col, "formula-error"]);
    }
  });

  it.each(NEW)("%s in a dropped column: nothing is kept", async (e) => {
    const t = await read(blobOf(withError(e, 3)), kind);
    const m = markOf(t, DROP_PHONE);
    expect(formulaErrorsOf(m, t.rows)).toEqual({ cells: 0, unitRows: 0 });
    expect(m.canApply).toBe(true);
    expect(m.createCount).toBe(3);
  });

  it.each([...OLD, ...NEW])("%s in the unit code: the row makes no listing", async (e) => {
    const t = await read(blobOf(withError(e, 0)), kind);
    const m = markOf(t, DROP_PHONE);
    expect(m.rows.map((r) => r.fate)).toEqual(["create", "blocked", "create"]);
    expect(formulaErrorsOf(m, t.rows)).toEqual({ cells: 1, unitRows: 1 });
    expect(m.canApply).toBe(true);
    expect(JSON.stringify(m.questions)).not.toContain("#");
  });
});

describe("E1 (3): a unit code composed from three columns, one cell an error", () => {
  const HEADERS3 = ["Toà", "Tầng", "Căn", "Giá chào"];
  const unit = (k: number) => [`S0${(k % 3) + 1}`, String(k + 2), `0${(k % 8) + 1}`, "4650000000"];
  const code = (k: number) => `S0${(k % 3) + 1}-${String(k + 2).padStart(2, "0")}-0${(k % 8) + 1}`;
  const table = (at: number[], col: number, e: string) =>
    Array.from({ length: 14 }, (_, k) => (at.includes(k) ? unit(k).with(col, e) : unit(k)));
  const unitOf = (m: ReturnType<typeof markOf>, r: number) => m.rows[r]!.unit;

  it("control: without an error every row composes", () => {
    const m = markOf({ headers: HEADERS3, rows: table([], 0, "") });
    expect(m.columns[2]!.why).toBe("composed");
    expect(m.rows.map((_, r) => unitOf(m, r))).toEqual(
      m.rows.map((_, k) => ({ newPending: code(k) })),
    );
  });

  it.each(
    ["#REF!", "#SPILL!", "#ERROR!"].flatMap((e) =>
      [0, 1, 2].flatMap((col) => [0, 9].map((at) => [e, HEADERS3[col]!, at + 2, col] as const)),
    ),
  )("%s in %s, file row %i", async (e, _, fileRow, col) => {
    const at = fileRow - 2;
    const t = await read(csvOf([HEADERS3, ...table([at], col, e)]), "csv");
    const m = markOf(t);
    expect(m.columns[2]!.why, "the error stopped the composing").toBe("composed");
    expect(m.columns.some((c) => c.mark === "block")).toBe(false);
    m.rows.forEach((r, k) => {
      if (k === at) expect(r.fate).toBe("blocked");
      else expect(r.unit).toEqual({ newPending: code(k) });
    });
    expect(m.cells[at]![2]!.why).toBe("formula-error");
    // One error cell in the file is one error cell in the count, wherever of the three it stands.
    expect(formulaErrorsOf(m, t.rows)).toEqual({ cells: 1, unitRows: 1 });
    expect(m.canApply).toBe(true);
    expect(JSON.stringify([m.questions, m.rows])).not.toContain("#");
  });

  it("an error in the tower and a value in the stack: the reason is the error, not a missing code", () => {
    const m = markOf({ headers: HEADERS3, rows: table([4], 0, "#CALC!") });
    expect(m.cells[4]![2]).toEqual(ERROR_MARK);
    expect(m.questions.filter((q) => q.kind === "unit-missing").flatMap((q) => q.codes)).toEqual(
      m.rows.flatMap((_, k) => (k === 4 ? [] : [code(k)])),
    );
  });

  it("an error in the floor of each of the first eleven rows: the rows after them still compose", () => {
    const eleven = Array.from({ length: 11 }, (_, k) => k);
    const m = markOf({ headers: HEADERS3, rows: table(eleven, 1, "#SPILL!") });
    expect(m.columns[2]!.why).toBe("composed");
    expect([11, 12, 13].map((k) => unitOf(m, k))).toEqual(
      [11, 12, 13].map((k) => ({ newPending: code(k) })),
    );
  });
});

describe("E1 (4), (5) through the reader: the error Excel shows, not the one it writes", () => {
  type Cell = [ref: string, text: string, vm?: number];
  /** A workbook the way Excel 365 saves one: each of these cells an error cell, with its mark. */
  function saved(sheets: { name: string; cells: Cell[] }[], parts: Record<string, string | null>) {
    const rows = [HEAD, row(1), row(2), row(3)];
    const files = unzipSync(xlsxOf(sheets.map((s) => ({ name: s.name, rows }))));
    const paths = Object.keys(files)
      .filter((p) => p.startsWith("xl/worksheets/") && p.endsWith(".xml"))
      .toSorted();
    sheets.forEach((s, i) => {
      let xml = strFromU8(files[paths[i]!]!);
      for (const [ref, text, vm] of s.cells) {
        const cell = new RegExp(`<c r="${ref}"[^>]*>(?:(?!</c>).)*</c>`);
        expect(xml).toMatch(cell);
        const mark = vm === undefined ? "" : ` vm="${vm}"`;
        xml = xml.replace(cell, `<c r="${ref}" t="e"${mark}><v>${text}</v></c>`);
      }
      files[paths[i]!] = strToU8(xml);
    });
    for (const [path, xml] of Object.entries(parts)) if (xml !== null) files[path] = strToU8(xml);
    return new Blob([zipSync(files) as BlobPart]);
  }
  const one = (cells: Cell[], parts: Record<string, string | null>) =>
    read(saved([{ name: "Quỹ căn", cells }], parts), "xlsx");

  it.each(TABLE)("the number %i reads as %s and is kept so", async (code, name) => {
    const t = await one([["B3", "#VALUE!", 1]], richParts([error(code)]));
    expect(t.rows[1]![1]).toBe(name);
    const m = markOf(t, DROP_PHONE);
    expect(m.cells[1]![1]).toEqual(ERROR_MARK);
    expect(keptAt(m, t.rows)).toContainEqual([1, 1, "formula-error"]);
  });

  it("two cells with two numbers, beside an old error with no mark", async () => {
    const t = await one(
      [
        ["B2", "#VALUE!", 2],
        ["B3", "#VALUE!", 1],
        ["C3", "#DIV/0!"],
        ["B4", "#VALUE!"],
      ],
      richParts([error(8), error(13)]),
    );
    expect(t.rows.map((r) => r[1])).toEqual(["#CALC!", "#SPILL!", "#VALUE!"]);
    expect(t.rows[1]![2]).toBe("#DIV/0!");
  });

  it("only the second sheet has marked cells", async () => {
    const t = await read(
      saved(
        [
          { name: "Một", cells: [] },
          { name: "Hai", cells: [["C2", "#VALUE!", 1]] },
        ],
        richParts([error(12)]),
      ),
      "xlsx",
    );
    expect(t.book!.map((s) => s.rows[1]![2])).toEqual(["70,5", "#FIELD!"]);
  });

  const whole = richParts([error(8)]);
  it.each([
    ["the number 7", richParts([error(7)]), 1],
    ["the number 18", richParts([error(18)]), 1],
    ["the number 99", richParts([error(99)]), 1],
    ...[METADATA, VALUES, STRUCTURES].map(
      (p) => [`no ${p}`, { ...whole, [p]: null }, 1] as [string, typeof whole, number],
    ),
    ...[METADATA, VALUES, STRUCTURES].map(
      (p) => [`a broken ${p}`, { ...whole, [p]: "<bk" }, 1] as [string, typeof whole, number],
    ),
    ["a mark past the list", whole, 9],
    ["a structure that is no error", richParts([error(8)], ERROR_SHAPE.replace("_error", "x")), 1],
  ] as [string, Record<string, string | null>, number][])(
    "%s: the cell keeps #VALUE! and the file reads",
    async (_, parts, vm) => {
      const t = await one([["B3", "#VALUE!", vm]], parts);
      expect(t.rows[1]![1]).toBe("#VALUE!");
      expect(t.rows).toHaveLength(3);
    },
  );
});

describe("E1 (6): no cell is lost", () => {
  it("200 cells of old errors, new errors and values", async () => {
    const errors = [...OLD, ...NEW];
    const rows = Array.from({ length: 100 }, (_, i) => [
      `D-${i}`,
      i % 2 ? errors[i % errors.length]! : "4650000000",
      i % 3 ? "70,5" : errors[(i * 7) % errors.length]!,
    ]);
    const t = await read(csvOf([["Mã căn", "Giá chào", "Diện tích"], ...rows]), "csv");
    const m = markOf(t);
    const written = rows.flatMap((r) => r.slice(1));
    const values = m.cells.flatMap((r) => r.slice(1)).filter((c) => c.value !== null).length;
    expect(written).toHaveLength(200);
    expect(values).toBe(written.filter((c) => !c.startsWith("#")).length);
    expect(values + formulaErrorsOf(m, t.rows).cells).toBe(200);
  });
});

describe("E1 (7): an error says nothing about what a column holds", () => {
  const codes = Array.from({ length: 20 }, (_, i) => `E-${i}`);
  const column = (header: string, cells: string[]) => {
    const headers = ["Mã căn", header];
    const rows = codes.map((c, i) => [c, cells[i]!]);
    return { headers, rows, column: matchKept(headers, LAYER, NO_CHOICES, rows)[1]! };
  };
  const readAs = (c: ReturnType<typeof column>["column"]) => [c.target, c.mark, c.why];

  it.each(["#SPILL!", "#REF!"])("30%% of a price column is %s: as if those were empty", (e) => {
    const prices = codes.map((_, i) => `${(4 + i * 0.13).toFixed(2).replace(".", ",")}`);
    const broken = (x: string) => prices.map((p, i) => (i % 10 < 3 ? x : p));
    const seen = column("Giá bán (tỷ)", broken(e)).column;
    expect(readAs(seen)).toEqual(readAs(column("Giá bán (tỷ)", broken("")).column));
    expect(seen.target).toEqual({ standard: "Listing.listPrice" });
  });

  it.each(["#SPILL!", "#REF!"])("A and B with one %s: a choice of A and B alone", (e) => {
    const cells = codes.map((_, i) => (i === 5 ? e : i % 2 ? "L1x" : "L2x"));
    const c = column("Loại x", cells);
    expect(c.column.target).toEqual({
      newField: { name: "Loại x", kind: "single_select", options: ["L2x", "L1x"] },
    });
  });

  /** The words of the one request a guess sends for this file, read at the client: what leaves the machine. */
  const sentFor = async (e: string) => {
    const headers = ["Mã căn", "Giá chào", "Diện tích", "Loại x", "Số x"];
    const rows = codes.map((c, i) => [
      c,
      `46500000${10 + i}`,
      `${50 + i},5`,
      i === 5 ? e : i % 2 ? "view hồ" : "view sông",
      // Its examples go out as written, so one more of any kind shows; words go out as one mark, an error among them.
      i === 5 ? e : i % 2 ? "15" : "25",
    ]);
    const sent: string[] = [];
    const parse = async (params: { messages: { content: string }[] }) => {
      sent.push(params.messages[0]!.content);
      return { stop_reason: "end_turn", parsed_output: { columns: [] }, usage: {} };
    };
    await suggestFrom(
      { columns: matchColumns(headers, LAYER, NO_CHOICES, rows), layer: LAYER },
      rows,
      {
        client: () => ({ messages: { parse } }) as unknown as LLMClient,
        log: () => {},
        timeoutMs: 1000,
      },
    );
    expect(sent, "the file asks nothing, so nothing is measured").toHaveLength(1);
    return sent[0]!;
  };

  it.each([...NEW, "#REF!"])(
    "what is sent to Claude for a column with %s: as if it were empty",
    async (e) => {
      const { columns } = JSON.parse(await sentFor("")) as {
        columns: { header: string; values: string[] }[];
      };
      // Control: the request does carry both columns, with examples of them.
      expect(columns.map((c) => [c.header, c.values])).toEqual([
        ["Loại x", ["[chữ]"]],
        ["Số x", ["25", "15"]],
      ]);
      const sent = await sentFor(e);
      expect(sent).not.toContain(e.slice(0, 5));
      expect(JSON.parse(sent)).toEqual({ columns });
    },
  );

  it("a column with nothing but errors: no choice, no question, every error kept", () => {
    const c = column("Loại x", Array(20).fill("#SPILL!"));
    const m = markOf(c);
    expect(JSON.stringify(m.columns[1]!.target)).not.toContain("#");
    expect(m.questions.filter((q) => q.kind !== "unit-missing")).toEqual([]);
    expect(formulaErrorsOf(m, c.rows).cells).toBe(20);
  });

  // Its name says a column numbers the rows, or not; an error in it or not; its numbers count up or not. With no error
  // the name changes nothing, as before this row.
  describe.each([
    ...["STT", "stt.", "Số TT", "Số thứ tự", "Thứ tự", "No.", "#"].map((h) => [h, true] as const),
    ...["Tim tường", "Thứ tự ưu tiên", "Nợ", "Cột 2", ""].map((h) => [h, false] as const),
  ])("numbers under «%s»", (header, named) => {
    // The columns before it hold the fields the word «số» or the size of a number would otherwise point at.
    const guessed = (cell: (i: number) => string) => {
      const headers = ["Mã căn", "Pháp lý", "Giá chào", "Diện tích", header];
      const rows = codes.map((c, i) => [c, "Sổ hồng", "4650000000", "70,5", cell(i)]);
      // Before the press the column says why it waits; after it, `m` holds what the press makes of it.
      const waits = matchColumns(headers, LAYER, NO_CHOICES, rows)[4]!;
      return { m: markOf({ headers, rows }), rows, waits };
    };
    const upTo = (i: number) => String(i + 54);
    const mixed = (i: number) => String((i * 37) % 101);

    // Row nap-tep-cot-la-cho-bam-giu (AC-9): a column whose name says something else is asked, not dropped, though its
    // numbers count up.
    const isDropped = named || header === "";
    it(`counting up, no error: ${isDropped ? "dropped" : "asked, and kept once pressed"}`, () => {
      const { m, waits } = guessed(upTo);
      expect(waits.why).toBe(isDropped ? "sequence" : "new-field");
      expect(m.cells.filter((r) => r[4]!.value !== null)).toHaveLength(isDropped ? 0 : 20);
    });
    it.each(["#CALC!", "#REF!"])(`counting up, one %s: ${named ? "dropped" : "kept"}`, (e) => {
      const { m, rows } = guessed((i) => (i === 5 ? e : upTo(i)));
      expect(m.columns[4]!.target).toEqual(
        named ? { skip: true } : expect.objectContaining({ newField: expect.anything() }),
      );
      expect(m.cells.filter((r) => r[4]!.value !== null)).toHaveLength(named ? 0 : 19);
      // A dropped column keeps nothing, its error too.
      expect(formulaErrorsOf(m, rows).cells).toBe(named ? 0 : 1);
    });
    it("not counting up: a field, with an error in it or not", () => {
      for (const e of [undefined, "#CALC!", "#REF!"]) {
        const { m, waits } = guessed((i) => (i === 5 && e ? e : mixed(i)));
        expect(waits.why).toBe("new-field");
        expect(m.columns[4]!.target).toMatchObject({ newField: { kind: "number" } });
      }
    });
    it("nothing but errors: a field, every error kept", () => {
      const { m, rows, waits } = guessed(() => "#SPILL!");
      expect(waits.why).toBe("new-field");
      expect(m.columns[4]!.target).toMatchObject({ newField: expect.anything() });
      expect(formulaErrorsOf(m, rows).cells).toBe(20);
    });
  });
});

describe.each(WAYS)("E1 (11): a new error in the project column of a .%s", (kind, blobOf) => {
  const names: ContextNames = {
    projects: [
      { source: "catalog", subdivisionKey: "sub-song", name: "Khu đô thị Sông Mẫu" },
      { source: "catalog", subdivisionKey: "sub-doi", name: "Khu đô thị Đồi Mẫu" },
    ],
    complexes: [],
    areas: [],
  };
  const about = async (rows: string[][]) => {
    const t = await read(blobOf(rows), kind);
    const lines = guessContexts({
      origin: { ...t.origin!, fileName: `Hàng Sông Mẫu.${kind}` },
      columns: matchColumns(t.headers, LAYER, NO_CHOICES, t.rows),
      rows: t.rows,
      unitProjects: [],
      codeRows: t.rows.length,
      names,
    });
    return { t, lines };
  };

  it.each(NEW)("%s names no project, and the file's project is not filled in there", async (e) => {
    const rows = (broken: string) => [
      ["Mã căn", "Dự án", "Giá chào"],
      ["C-1", "Đồi Mẫu", "4650000000"],
      ["C-2", broken, "4650000000"],
      ["C-3", "", "4650000000"],
    ];
    const { t, lines } = await about(rows(e));
    expect(JSON.stringify(lines), "the error is read as a name").not.toContain(e);
    const settled = settledOf(lines);
    expect(t.rows.map((cells, i) => contextAt(settled, i, cells).project?.name)).toEqual([
      "Khu đô thị Đồi Mẫu",
      undefined,
      "Khu đô thị Sông Mẫu",
    ]);
  });
});

describe("E1 (8): a paste into the grid", () => {
  it.each(["#REF!", "#SPILL!", "#ERROR!"])("%s in the price adds the row, in the code not", (e) => {
    const m = markOf({
      headers: ["Mã căn", "Giá chào"],
      rows: [
        ["C-1", e],
        [e, "4650000000"],
      ],
    });
    expect(m.cells[0]![1]).toEqual(ERROR_MARK);
    expect(pasteVerdicts(m)).toEqual([
      { kind: "pending" },
      // The word a paste says today for #REF! in the code.
      { kind: "blocked", why: "blocked" },
    ]);
  });

  it("a unit the catalog knows is added", () => {
    const units = new Map<string, UnitFound>([
      ["c-1", { kind: "catalog", via: "catalog", unitKeys: ["unt_c_1"] }],
    ]);
    const m = markTable(
      { headers: ["Mã căn", "Giá chào"], rows: [["C-1", "#SPILL!"]] },
      { layer: LAYER, today: "2026-12-22", units, listed: new Set() },
      NO_CHOICES,
    );
    expect(pasteVerdicts(m)).toEqual([{ kind: "add" }]);
  });
});

describe("E1 (9): what only looks like an error is text", () => {
  it.each(["#SPILL! xem lại", "SPILL!", "#CALC", "# SPILL!", "#GETTING DATA", "#ERROR"])(
    "«%s»",
    async (text) => {
      const t = await read(csvOf(withError(text, 1)), "csv");
      expect(markOf(t, DROP_PHONE).cells[1]![1]!.why).not.toBe("formula-error");
    },
  );

  it("control: « #spill! » is one", async () => {
    const t = await read(csvOf(withError(" #spill! ", 1)), "csv");
    expect(markOf(t, DROP_PHONE).cells[1]![1]).toEqual(ERROR_MARK);
  });
});

describe("E1 (10): what each new error means, word for word", () => {
  it.each(MEANINGS)("%s", (e, meaning) => {
    expect(FILE_WORDS.errorLine(e as Parameters<typeof FILE_WORDS.errorLine>[0], 3)).toBe(
      `${e} · 3 ô — ${meaning}.`,
    );
  });
});

describe("E1 (12): an error in the status cell of a row that says the unit is sold", () => {
  const rows = (error: string) => [
    ["TT-1", "Sổ hồng, đã bán", error],
    ["TT-2", "Sổ hồng, đã bán", "Đang bán"],
    ["TT-3", "Sổ hồng", "Đang bán"],
  ];
  const marked = (error: string, choices: Partial<Choices> = {}) =>
    markTable(
      { headers: ["Mã căn", "Pháp lý", "Trạng thái"], rows: rows(error) },
      {
        layer: LAYER,
        today: "2026-12-22",
        units: new Map(
          rows(error).map((r): [string, UnitFound] => [
            r[0]!.toLowerCase(),
            { kind: "catalog", via: "catalog", unitKeys: [`k-${r[0]}`] },
          ]),
        ),
        listed: new Set(),
      },
      { ...NO_CHOICES, ...choices },
    );

  it.each([...NEW, "#REF!"])("%s: a yes asks nothing of the error and the record keeps it", (e) => {
    const t = marked(e, { proposals: { sold: true } });
    expect(t.cells[0]![2]).toEqual(ERROR_MARK);
    expect(t.rows[0]!.statusTaken).toEqual({
      standardStatus: "Withdrawn",
      withdrawnReason: "sold_elsewhere",
    });
    expect(keptCellsOf(t, rows(e))).toContainEqual({ row: 0, col: 2, why: "formula-error" });
    // Control: a row whose status is a word against the sale word still asks, for itself alone.
    expect(t.questions.flatMap((q) => (q.kind === "value" ? [q.row] : []))).toEqual([1]);
  });

  it.each([...NEW, "#REF!"])("%s: with no yes the row takes no status", (e) => {
    const t = marked(e);
    expect(t.cells[0]![2]).toEqual(ERROR_MARK);
    expect(t.rows[0]!.statusTaken).toBeUndefined();
  });
});

// Every rule that writes over a cell once it was read (table.ts), each on a row where it does so, and an error put into
// each cell of that row in turn: it stays an error, nothing asks about it, and the import's record keeps it.
describe("E1 (13): no rule of a row writes over an error", () => {
  const headers = ["Mã căn", "Pháp lý", "Loại hình", "Trạng thái", "Lý do ngừng", "Giá chào"];
  const PLAIN = ["LL-1", "Sổ hồng", "Chung cư", "Đang bán", "", "4650000000"];
  const SOLD: Partial<Choices> = { proposals: { sold: true } };
  interface Rule {
    row: string[];
    /** The cell the rule writes over when the row holds no error, and the reason it leaves there. */
    fires: [col: number, why: string];
    choices?: Partial<Choices>;
    before?: string[];
    listed?: boolean;
    contexts?: ImportContext[];
  }
  const RULES: Record<string, Rule> = {
    "a note with no field to go to": {
      row: PLAIN.with(2, "Chung cư, view sông"),
      fires: [2, "unknown-value"],
    },
    "Ngừng hẳn without a reason": { row: PLAIN.with(3, "Ngừng hẳn"), fires: [3, "status-needs"] },
    "the unit stands on a row before": { row: PLAIN, before: PLAIN, fires: [0, "duplicate-unit"] },
    "the unit has an open listing": { row: PLAIN, listed: true, fires: [5, "already-listed"] },
    "sold, and the status says otherwise": {
      row: PLAIN.with(1, "Sổ hồng, đã bán"),
      choices: SOLD,
      fires: [3, "proposal-against"],
    },
    "sold, and the reason says otherwise": {
      row: PLAIN.with(1, "Sổ hồng, đã bán").with(3, "").with(4, "Chủ đổi ý"),
      choices: SOLD,
      fires: [3, "proposal-against"],
    },
    "a kind that differs from what the file is about": {
      row: PLAIN,
      contexts: [{ scope: "file", source: "person", propertySubType: "Townhouse" }],
      fires: [2, "context-differs"],
    },
  };
  const marked = (rule: Rule, row: string[], choices: Partial<Choices> = {}) => {
    const other = ["LL-2", "Sổ hồng", "Chung cư", "Đang bán", "", "4650000000"];
    const rows = [...(rule.before ? [rule.before] : []), row, other];
    const m = markTable(
      { headers, rows },
      {
        layer: LAYER,
        today: "2026-12-22",
        units: new Map(
          ["ll-1", "ll-2"].map((c): [string, UnitFound] => [
            c,
            { kind: "catalog", via: "catalog", unitKeys: [`k-${c}`] },
          ]),
        ),
        listed: new Set(rule.listed ? ["k-ll-1"] : []),
        ...(rule.contexts ? { about: { contexts: rule.contexts } } : {}),
      },
      { ...NO_CHOICES, ...rule.choices, ...choices },
    );
    return { m, rows, r: rule.before ? 1 : 0 };
  };

  describe.each(Object.entries(RULES))("%s", (_, rule) => {
    it("control: with no error the rule writes over a cell", () => {
      const { m, r } = marked(rule, rule.row);
      expect(m.cells[r]![rule.fires[0]]!.why).toBe(rule.fires[1]);
    });

    it.each(headers.slice(1).map((h, i): [string, number] => [h, i + 1]))(
      "an error in %s",
      (_h, col) => {
        for (const e of ["#SPILL!", "#REF!"]) {
          const { m, rows, r } = marked(rule, rule.row.with(col, e));
          expect(m.cells[r]![col]).toEqual(ERROR_MARK);
          expect(keptCellsOf(m, rows)).toContainEqual({ row: r, col, why: "formula-error" });
          expect(formulaErrorsOf(m, rows).cells).toBe(1);
          expect(JSON.stringify(m.questions)).not.toContain(e);
        }
      },
    );
  });

  it.each([...NEW, "#REF!"])(
    "%s in the status, «đã bán», another reason in the file: not taken, not asked, still told as against",
    (e) => {
      const rule = RULES["sold, and the reason says otherwise"]!;
      // With no answer, and with one a person could have given the row when the error was asked about.
      for (const cells of [undefined, { [cellKey(0, 3)]: { value: "Withdrawn" } }]) {
        const { m } = marked(rule, rule.row.with(3, e), cells ? { cells } : {});
        expect(m.rows[0]!.statusTaken).toBeUndefined();
        expect(m.cells[0]![4]!.value).toBe("owner_changed_mind");
        expect(m.questions.filter((q) => q.kind !== "status-proposal")).toEqual([]);
        expect(m.questions).toEqual([
          { kind: "status-proposal", signal: "sold", rows: [0], cells: 1, against: [0] },
        ]);
      }
    },
  );
});

// The status cell of a sold row, every way its row can stand: the error is never the file's word, so the reason column
// alone says whether the row is against the sale, and no answer changes the cell.
describe("E1 (14): an error in the status of a sold row, over every reason, answer to the sale and answer of the row", () => {
  const REASONS: [name: string, text: string | null, against: boolean][] = [
    ["no reason column", null, false],
    ["an empty reason", "", false],
    ["the sale's own reason", "Chủ bán nơi khác", false],
    ["another reason", "Chủ đổi ý", true],
    ["an error for a reason", "#REF!", false],
  ];
  const ANSWERS = [undefined, "Withdrawn", "Hold", null];
  const marked = (e: string, reason: string | null, sold?: boolean, answer?: string | null) => {
    const rows = [
      ["TT-1", "Sổ hồng, đã bán", e, ...(reason === null ? [] : [reason])],
      ["TT-2", "Sổ hồng", "Đang bán", ...(reason === null ? [] : [""])],
    ];
    const headers = [
      "Mã căn",
      "Pháp lý",
      "Trạng thái",
      ...(reason === null ? [] : ["Lý do ngừng"]),
    ];
    const m = markTable(
      { headers, rows },
      { layer: LAYER, today: "2026-12-22", units: new Map(), listed: new Set() },
      {
        ...NO_CHOICES,
        ...(sold === undefined ? {} : { proposals: { sold } }),
        ...(answer === undefined ? {} : { cells: { [cellKey(0, 2)]: { value: answer } } }),
      },
    );
    return { m, rows };
  };

  describe.each(REASONS)("%s", (_, reason, against) => {
    it.each([
      ["no answer to the sale", undefined],
      ["the sale accepted", true],
      ["the sale refused", false],
    ] as [string, boolean | undefined][])("%s", (_name, sold) => {
      for (const e of [...OLD, ...NEW])
        for (const answer of ANSWERS) {
          const { m, rows } = marked(e, reason, sold, answer);
          const at = `${e}, the row answered ${answer}`;
          expect(m.cells[0]![2], at).toEqual(ERROR_MARK);
          expect(keptCellsOf(m, rows), at).toContainEqual({ row: 0, col: 2, why: "formula-error" });
          expect(
            m.questions.filter((q) => q.kind !== "unit-missing"),
            at,
          ).toEqual([
            {
              kind: "status-proposal",
              signal: "sold",
              rows: [0],
              cells: 1,
              against: against ? [0] : [],
            },
          ]);
          expect(!!m.rows[0]!.statusTaken, at).toBe(sold === true && !against);
        }
    });
  });

  it("control: with a word in the status the row is asked about, whatever the reason", () => {
    for (const [name, reason] of REASONS) {
      const { m } = marked("Đang bán", reason, true);
      expect(m.cells[0]![2]!.why, name).toBe("proposal-against");
    }
  });
});
