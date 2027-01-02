// Row NT-D (nap-tep-boi-canh-va-bo-sung): the preview reads each row in its context, and E10: the words sent to the model
// do not change because of it. «no new model call» is run by name from the record's chay.sh.
import { readFileSync } from "node:fs";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { LLMClient } from "@/ai/llm";
import { label } from "@/modules/company-config";
import {
  aboutOf,
  contextsAt,
  factsAt,
  keptCellsOf,
  matchColumns,
  NO_CHOICES,
  tableOfShape,
  writtenValueOf,
  type ContextNames,
  type FileAbout,
  type ImportContext,
  type LayerView,
  type UnitFound,
} from "@/modules/imports";
import { createImportsHandlers, type ImportsDeps } from "@/modules/imports/imports-http";
import { suggestFrom } from "@/modules/imports/suggest";

import { asBeforeTheWait, markKept as markTable } from "./cot-cho";

const BEFORE = JSON.parse(
  readFileSync(
    new URL("./fixtures/nhap-excel/boi-canh/truoc-hang-nay.json", import.meta.url),
    "utf8",
  ),
) as { tables: { id: string; headers: string[]; rows: string[][]; marked: unknown }[] };
const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const UNIT = label("Unit");
const PRICE = label("ListPrice");
const KIND = label("PropertySubType");
const NAMES: ContextNames = {
  projects: [
    { source: "catalog", subdivisionKey: "song-mau", name: "Khu đô thị Sông Mẫu" },
    { source: "catalog", subdivisionKey: "doi-mau", name: "Khu đô thị Đồi Mẫu" },
  ],
  complexes: [{ subdivisionKey: "song-mau", name: "Khu Bến Thuyền" }],
  areas: [],
};
const SONG = { choice: { subdivisionKey: "song-mau" }, name: "Khu đô thị Sông Mẫu" };
const DOI = { choice: { subdivisionKey: "doi-mau" }, name: "Khu đô thị Đồi Mẫu" };
const file = (c: Partial<ImportContext>): ImportContext => ({
  scope: "file",
  source: "person",
  ...c,
});
const originOf = (rows: number) => ({
  fileName: "bang.xlsx",
  sheets: [{ name: "Trang tính1", from: 0, to: rows, titleRows: [] }],
});

/** The preview of a file: its columns first, then what it is about, then every row in its context. */
function preview(
  headers: string[],
  rows: string[][],
  about: Omit<FileAbout, "origin">,
  units: [string, UnitFound][] = [],
) {
  const base = {
    layer: LAYER,
    today: "2026-12-22",
    units: new Map(units),
    listed: new Set<string>(),
  };
  const columns = matchColumns(headers, LAYER, NO_CHOICES, rows);
  const read = aboutOf(
    { origin: originOf(rows.length), ...about },
    {
      columns,
      rows,
      units: base.units,
      names: NAMES,
    },
  );
  return { read, base, marked: markTable({ headers, rows }, { ...base, about: read }, NO_CHOICES) };
}

const ROWS = [
  ["Khu Bến Thuyền", "", ""],
  ["LK1-01", "5,2 tỷ", "Biệt thự"],
  ["LK1-02", "5,3 tỷ", ""],
  ["Ghi chú: chưa gồm thuế", "", ""],
  ["LK1-03", "5,4 tỷ", "Liền kề"],
];
const HEADERS = [UNIT, PRICE, KIND];

describe("the preview reads each row in its context", () => {
  it("a row of words makes no unit and is kept as written", () => {
    const { marked } = preview(HEADERS, ROWS, { contexts: [file({ project: SONG })] });
    expect(marked.createCount, "a group row became a unit").toBe(3);
    expect(marked.rows.map((r) => r.fate)).toEqual([
      "skipped",
      "create",
      "create",
      "skipped",
      "create",
    ]);
    expect(keptCellsOf(marked, ROWS).filter((k) => k.why === "context-row")).toEqual([
      { row: 0, col: 0, why: "context-row" },
      { row: 3, col: 0, why: "context-row" },
    ]);
    expect(marked.questions.filter((q) => q.kind === "unit-missing")).toEqual([
      { kind: "unit-missing", codes: ["LK1-01", "LK1-02", "LK1-03"], cells: 3 },
    ]);
    expect(marked.about).toMatchObject({
      groupRows: { count: 1, example: "Khu Bến Thuyền" },
      noteRows: { count: 1, example: "Ghi chú: chưa gồm thuế" },
    });
  });

  it("the notes become rows of goods when a person says so; a group row never does", () => {
    const { marked } = preview(HEADERS, ROWS, {
      contexts: [file({ project: SONG })],
      notes: "rows",
    });
    expect(marked.createCount).toBe(4);
    expect(marked.rows[0]!.fate).toBe("skipped");
  });

  it("each row carries what holds for it", () => {
    const { marked } = preview(HEADERS, ROWS, {
      contexts: [file({ project: SONG }), file({ propertySubType: "Townhouse" })],
    });
    expect(marked.rows[1]!.settled).toEqual({ project: SONG, complex: "Khu Bến Thuyền" });
    expect(marked.rows[2]!.settled).toEqual({
      project: SONG,
      complex: "Khu Bến Thuyền",
      kind: { value: "Townhouse", source: "Supplemented" },
    });
    expect(marked.rows[1]!.context).toMatchObject({ projectSource: "person" });
    expect(marked.rows[0]!.settled).toBeUndefined();
  });

  it("the company's own kind against the context is asked about and still written", () => {
    const contexts = [file({ propertySubType: "Townhouse" })];
    const { marked } = preview(HEADERS, ROWS, { contexts });
    const cell = marked.cells[1]![2]!;
    expect(cell).toMatchObject({ mark: "ask", why: "context-differs" });
    expect(writtenValueOf(cell), "the company's word was replaced").toBe("Single Family Residence");
    expect(marked.questions.filter((q) => q.kind === "value")).toEqual([]);
    expect(marked.about!.fills).toEqual([
      expect.objectContaining({ field: "kind", ask: "change", mark: "ask", cells: 1 }),
      expect.objectContaining({ field: "kind", mark: "fixed", cells: 1 }),
    ]);
    const kept = preview(HEADERS, ROWS, {
      contexts,
      supplement: { kinds: { "Townhouse|biet thu": "keep" } },
    }).marked;
    expect(kept.cells[1]![2]!.mark).not.toBe("ask");
    const changed = preview(HEADERS, ROWS, {
      contexts,
      supplement: { kinds: { "Townhouse|biet thu": "change" } },
    }).marked;
    expect(changed.cells[1]![2]).toMatchObject({ mark: "fixed", value: "Townhouse" });
    // The question stays in the block after its answer, so it can be taken back.
    expect(changed.about!.fills.find((f) => f.ask === "change")).toMatchObject({ mark: "fixed" });
  });

  it("a phân khu with no project is written nowhere, so the block does not claim it", () => {
    const { marked } = preview(HEADERS, ROWS, { contexts: [] });
    expect(marked.rows[1]!.context).toMatchObject({ complexName: "Khu Bến Thuyền" });
    expect(marked.rows[1]!.settled, "a phân khu was promised without its project").toEqual({});
    expect(marked.about!.fills).toEqual([]);
  });

  it("a unit of the catalog takes no kind from the context: the catalog has its own", () => {
    const units: [string, UnitFound][] = [
      ["lk1-02", { kind: "catalog", via: "catalog", unitKeys: ["u2"], project: SONG }],
    ];
    const contexts = [file({ project: SONG }), file({ propertySubType: "Townhouse" })];
    const { marked } = preview(HEADERS, ROWS, { contexts }, units);
    expect(marked.rows[2]!.settled!.kind, "a kind was copied over the catalog's").toBeUndefined();
    expect(marked.about!.fills.filter((f) => f.field === "kind" && !f.ask)).toEqual([]);
  });

  it("a unit that stands in another project asks a person, and makes no listing", () => {
    const units: [string, UnitFound][] = [
      ["lk1-01", { kind: "pending", pendingUnitId: "p1", project: DOI }],
      ["lk1-02", { kind: "pending", pendingUnitId: "p2" }],
      ["lk1-03", { kind: "catalog", via: "catalog", unitKeys: ["u3"], project: DOI }],
    ];
    const { marked } = preview(HEADERS, ROWS, { contexts: [file({ project: SONG })] }, units);
    expect(marked.cells[1]![0], "unit LK1-01 moved to another project").toMatchObject({
      mark: "ask",
      why: "other-project",
    });
    expect(marked.rows[1]).toMatchObject({ fate: "blocked", unit: null });
    expect(marked.rows[2]!.unit).toEqual({ pendingUnitId: "p2" });
    expect(marked.cells[4]![0]!.why).toBe("other-project");
    expect(marked.createCount).toBe(1);
    // Every other cell of the row is kept on the import's record.
    expect(
      keptCellsOf(marked, ROWS)
        .filter((k) => k.row === 1)
        .map((k) => k.col),
    ).toEqual([0, 1, 2]);
  });

  it("another column of unit codes reads the rows of words again", () => {
    const headers = ["Ghi", "Cột mã"];
    const rows = [
      ["Khu Bến Thuyền", ""],
      ["căn góc", "LK1-01"],
      ["", "LK1-02"],
    ];
    const textRowsWith = (index: number) =>
      aboutOf(
        { origin: originOf(3), contexts: [file({ project: SONG })] },
        {
          rows,
          units: new Map(),
          names: NAMES,
          columns: matchColumns(
            headers,
            LAYER,
            { ...NO_CHOICES, columns: { [index]: { target: { standard: "unitCode" } } } },
            rows,
          ),
        },
      ).textRows;
    expect(textRowsWith(1)).toEqual([0]);
    expect(textRowsWith(0)).toEqual([0]);
  });

  it("a batch reads the rows of words and the contexts of the whole file", () => {
    const rows = [
      ["Khu Bến Thuyền", "", ""],
      ...Array.from({ length: 5 }, (_, i) => [`LK1-0${i + 1}`, "5,2 tỷ", ""]),
      ["Ghi chú chung", "", ""],
      ["LK1-09", "5,2 tỷ", ""],
    ];
    const { marked, base } = preview(HEADERS, rows, { contexts: [file({ project: SONG })] });
    const batch = markTable(
      { headers: HEADERS, rows: rows.slice(4) },
      {
        ...base,
        columns: factsAt(marked.columns, 4, 4),
        about: { contexts: contextsAt(marked.about!.contexts, 4, 4) },
      },
      NO_CHOICES,
    );
    expect(batch.rows.map((r) => r.fate)).toEqual(marked.rows.slice(4).map((r) => r.fate));
    expect(
      batch.rows.map((r) => r.settled),
      "row 4 lost the group of row 0",
    ).toEqual(marked.rows.slice(4).map((r) => r.settled));
  });

  it("without contexts the machine's own sure guess holds; with them it guesses nothing", () => {
    const about = { origin: { ...originOf(5), fileName: "Khu đô thị Đồi Mẫu.xlsx" } };
    const input = {
      rows: ROWS,
      units: new Map(),
      names: NAMES,
      columns: matchColumns(HEADERS, LAYER, NO_CHOICES, ROWS),
    };
    const guessed = aboutOf(about, input);
    expect(guessed.lines.find((l) => l.field === "project")).toMatchObject({ mark: "fixed" });
    expect(guessed.contexts).toContainEqual(
      expect.objectContaining({ scope: "file", project: DOI }),
    );
    const settled = aboutOf({ ...about, contexts: [] }, input);
    expect(settled.lines).toEqual([]);
    expect(settled.contexts.every((c) => c.scope === "group")).toBe(true);
  });

  it("a file that says nothing of itself is marked as before this row, byte for byte", () => {
    const before = (rows: string[][]) =>
      markTable(
        { headers: HEADERS, rows },
        { layer: LAYER, today: "2026-12-22", units: new Map(), listed: new Set() },
        NO_CHOICES,
      );
    const plain = before(ROWS);
    expect("about" in plain).toBe(false);
    expect(plain.rows.every((r) => !("context" in r) && !("settled" in r))).toBe(true);
    expect(JSON.stringify(plain)).not.toMatch(/textRows|priceAs|context/);
    // Four files as the code before this row marked them, every column, cell, row, count and question.
    expect(BEFORE.tables).toHaveLength(4);
    for (const { id, headers, rows, marked } of BEFORE.tables)
      expect(
        JSON.parse(
          JSON.stringify(
            asBeforeTheWait(
              markTable(
                {
                  headers: headers.map((h) =>
                    h.startsWith("@") ? label(h.slice(1) as "Unit") : h,
                  ),
                  rows,
                },
                { layer: LAYER, today: "2026-12-22", units: new Map(), listed: new Set() },
                NO_CHOICES,
              ),
            ),
          ),
        ),
        `the file «${id}», which says nothing of itself, is read otherwise than before this row`,
      ).toEqual(marked);
  });

  it("the shape says where each sheet stands and the words above its header", () => {
    const sheet = (name: string, title: string[], count: number) => ({
      name,
      rows: [
        title,
        [],
        HEADERS,
        ...Array.from({ length: count }, (_, i) => [`LK${count}-0${i + 1}`, "5,2 tỷ", ""]),
      ],
      merges: [],
    });
    const book = [sheet("Sông", ["Bảng hàng", "Sông Mẫu"], 3), sheet("Đồi", ["x".repeat(300)], 2)];
    const t = tableOfShape(book, { sheet: 0, headerRow: 2, merged: [1] });
    expect(t.origin.sheets).toEqual([
      { name: "Sông", from: 0, to: 3, titleRows: ["Bảng hàng Sông Mẫu"] },
      { name: "Đồi", from: 3, to: 5, titleRows: ["x".repeat(200)] },
    ]);
  });
});

describe("no new model call", () => {
  /** What the model is sent for one file, and how many times. */
  async function sent(rows: string[][]) {
    const headers = [...HEADERS, "Hướng nhìn riêng"];
    const calls: string[] = [];
    const client = {
      messages: {
        parse: async (params: unknown) => {
          calls.push(JSON.stringify(params));
          return {
            stop_reason: "end_turn",
            usage: { input_tokens: 1, output_tokens: 1 },
            parsed_output: { columns: [] },
          };
        },
      },
    } as unknown as LLMClient;
    const full = rows.map((r, i) => [...r, `view ${i}`]);
    const columns = matchColumns(headers, LAYER, NO_CHOICES, full);
    await suggestFrom({ columns, layer: LAYER }, full, {
      client: () => client,
      log: () => undefined,
      timeoutMs: 1000,
    });
    return { calls, columns, headers, full };
  }

  it("the call is the same before and after the file's contexts are settled", async () => {
    const before = await sent(ROWS.slice(1, 3));
    expect(before.calls, "nothing was sent: the case proves nothing").toHaveLength(1);
    const read = aboutOf(
      { origin: originOf(2), contexts: [file({ project: SONG }), file({ priceUnit: "Million" })] },
      { columns: before.columns, rows: before.full, units: new Map(), names: NAMES },
    );
    const marked = markTable(
      { headers: before.headers, rows: before.full },
      { layer: LAYER, today: "2026-12-22", units: new Map(), listed: new Set(), about: read },
      NO_CHOICES,
    );
    const calls: string[] = [];
    await suggestFrom({ columns: marked.columns, layer: LAYER }, before.full, {
      client: () =>
        ({
          messages: {
            parse: async (params: unknown) => {
              calls.push(JSON.stringify(params));
              return {
                stop_reason: "end_turn",
                usage: { input_tokens: 1, output_tokens: 1 },
                parsed_output: { columns: [] },
              };
            },
          },
        }) as unknown as LLMClient,
      log: () => undefined,
      timeoutMs: 1000,
    });
    expect(calls, "the model input changed with the context").toEqual(before.calls);
  });

  it("the suggest door takes no context", async () => {
    const deps = {
      door: async () => ({ pool: {}, ctx: {} }),
      withCompany: async () => ({ columns: [], layer: LAYER }),
    } as unknown as ImportsDeps;
    const ask = async (extra: object) =>
      (
        await createImportsHandlers(deps).suggest(
          new Request("http://localhost/api/v1/imports/suggest", {
            method: "POST",
            body: JSON.stringify({ headers: HEADERS, rows: ROWS, choices: {}, ...extra }),
          }),
        )
      ).status;
    expect(await ask({})).toBe(200);
    expect(await ask({ about: { origin: originOf(5) } }), "a context reached the model").toBe(400);
  });

  it("the three rule files import nothing of the model's layer", () => {
    for (const f of ["file-context", "group-rows", "supplement"])
      expect(
        readFileSync(new URL(`../src/modules/imports/${f}.ts`, import.meta.url), "utf8"),
      ).not.toMatch(/from "[^"]*(?:\/ai\/|\/suggest)/);
  });
});
