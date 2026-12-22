// E1 of row NT-H (nap-tep-loi-excel-moi), the part that needs nothing of row NT-D: the real error behind a cell Excel
// 365 saved as #VALUE!. The packages are built here after the structure in Microsoft's specification and three public
// reports (design doc); no file saved by Excel 365 itself was at hand. The table of numbers is copied from the design
// doc, never read from the code.
import { strToU8, unzipSync, zipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { richErrors } from "@/modules/imports/rich-errors";

import { xlsxOf } from "./fixtures/nhap-excel/xlsx-sinh";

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
