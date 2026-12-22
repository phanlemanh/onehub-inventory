// Row NT-D (nap-tep-boi-canh-va-bo-sung), E5: the group rows of a table, on the hand-written answers of
// tests/fixtures/nhap-excel/boi-canh/dap-an-dong-nhom.json. One describe, run by name from the record's chay.sh.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  contextAt,
  readTextRows,
  rowsLeftOut,
  type ContextNames,
  type ImportContext,
} from "@/modules/imports";

interface Group {
  from: number;
  to: number;
  project?: string;
  complex?: string;
  kind?: string;
}
interface Case {
  id: string;
  unitAt: number;
  rows: string[][];
  wide?: string;
  sheets?: [number, number][];
  groups: Group[];
  text: number[];
  notes: number[];
}
const CASES = (
  JSON.parse(
    readFileSync(
      new URL("./fixtures/nhap-excel/boi-canh/dap-an-dong-nhom.json", import.meta.url),
      "utf8",
    ),
  ) as { groups: Case[] }
).groups;

const NAMES: ContextNames = {
  projects: [
    { source: "catalog", subdivisionKey: "song-mau", name: "Khu đô thị Sông Mẫu" },
    { source: "catalog", subdivisionKey: "doi-mau", name: "Khu đô thị Đồi Mẫu" },
  ],
  complexes: [
    { subdivisionKey: "song-mau", name: "Khu Bến Thuyền" },
    { subdivisionKey: "song-mau", name: "Khu Vườn Cọ" },
    { subdivisionKey: "doi-mau", name: "Khu Rừng Thông" },
  ],
  areas: [],
};
const project = (key: string) => ({
  choice: { subdivisionKey: key },
  name: NAMES.projects.find((p) => "subdivisionKey" in p && p.subdivisionKey === key)!.name,
});
const read = (c: Case) =>
  readTextRows(c.rows, c.unitAt, NAMES, {
    ...(c.wide ? { wide: [{ scope: "file", project: project(c.wide), source: "file-name" }] } : {}),
    ...(c.sheets ? { sheets: c.sheets.map(([from, to]) => ({ from, to })) } : {}),
  });
const byId = (id: string) => CASES.find((c) => c.id === id)!;
const at = (id: string, row: number) => {
  const c = byId(id);
  return contextAt(read(c).groups, row, c.rows[row]!);
};

describe("group rows", () => {
  it("a row with a price stays a row, whatever it lacks", () => {
    const c = byId("van-la-dong");
    const { textRows, notes } = read(c);
    for (const row of [...textRows, ...notes])
      expect.soft(row, `row ${row} with a price became a group`).toBe(-1);
  });

  it("a group row makes no unit", () => {
    for (const c of CASES) {
      const out = rowsLeftOut(read(c));
      for (const row of c.text)
        expect(out.includes(row), `group row ${row} made a unit (${c.id})`).toBe(true);
    }
  });

  it("a new project drops the subdivision of the one above", () => {
    const { project: p, complexName } = at("du-an-moi-bo-phan-khu", 4);
    expect(p?.name, "row 4 kept the project of the group above").toBe("Khu đô thị Đồi Mẫu");
    expect(complexName, "row 4 kept the subdivision of the group above").toBeUndefined();
  });

  it("a subdivision row changes the subdivision only", () => {
    expect(
      at("du-an-roi-phan-khu", 2).project?.name,
      "row 2 lost its project at a subdivision row",
    ).toBe("Khu đô thị Sông Mẫu");
  });

  it("a note does not end the group", () => {
    expect(at("ghi-chu-giua-nhom", 3).project?.name, "a note row ended the group").toBe(
      "Khu đô thị Sông Mẫu",
    );
  });

  it.each(CASES.map((c) => [c.id, c] as const))("the answers of %s", (_, c) => {
    const got = read(c);
    expect(got.groups).toEqual(
      c.groups.map((g): ImportContext => ({
        scope: "group",
        from: g.from,
        to: g.to,
        ...(g.project ? { project: project(g.project) } : {}),
        ...(g.complex ? { complexName: g.complex } : {}),
        ...(g.kind ? { propertySubType: g.kind as "Townhouse" } : {}),
        source: "group-row",
      })),
    );
    expect(got.textRows).toEqual(c.text);
    expect(got.notes).toEqual(c.notes);
  });

  it("one answer decides every note row, and no answer makes none of them a unit", () => {
    const got = read(byId("ghi-chu-giua-nhom"));
    expect(rowsLeftOut(got)).toEqual([0, 2]);
    expect(rowsLeftOut(got, "not-units")).toEqual([0, 2]);
    expect(rowsLeftOut(got, "rows")).toEqual([0]);
    const many = read(byId("hai-muoi-dong-la"));
    expect(rowsLeftOut(many)).toHaveLength(20);
    expect(rowsLeftOut(many, "rows")).toEqual([]);
  });
});
