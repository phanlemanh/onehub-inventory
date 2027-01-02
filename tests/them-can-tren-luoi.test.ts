// @vitest-environment jsdom
// Roadmap row 12b (them-can-tren-luoi): the pure rules and the components of adding units on the inventory grid. One
// describe block per task of the plan (docs/superpowers/plans/2026-12-08-them-can-tren-luoi.md), named as its verify
// command filters it. Every new measure has its two-way pair on the same fixture: a positive control that passes and a
// break case (a small variant made in the test) that fails with the sentence pinned in
// _acceptance/them-can-tren-luoi/evals.yaml.
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { createElement, type ComponentProps } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ActionPermissionProvider } from "@/components/candidate/action-permission";
import { typedColumn } from "@/components/candidate/column-kind";
import {
  DataRegion,
  DRAFT_SEED_PARAM,
  draftHref,
  openSeededDraftAddress,
  seededDraftHref,
  type AddRowContext,
  type GridRow,
  type RegionPaste,
} from "@/components/candidate/data-region";
import { PASTE_COPY } from "@/components/candidate/paste-copy";
import {
  openSeededDraftAddress as openSeededDraft,
  useRecordAddress,
} from "@/components/candidate/record-panel";
import { LABELS } from "@/generated/labels";

import { nearCodes } from "@/modules/catalog";
import { nearInCompany, type RunAs } from "@/modules/company-config/server";
import {
  matchColumns,
  NO_CHOICES,
  ROW_LIMIT,
  type Choices,
  type LayerView,
  type MarkedTable,
  type Target,
} from "@/modules/imports";
import {
  applyChoices,
  isBlock,
  pasteBlockOf,
  pasteTable,
  pasteVerdicts,
  skippedColumns,
  withoutBlankEnd,
  type PasteVerdict,
} from "@/modules/imports/ui/paste-add-plan";
import { IMPORT_COPY, PASTE_ADD_COPY } from "@/modules/imports/ui/copy";
import { PasteAddDialog, type PasteColumn } from "@/modules/imports/ui";
import type { DbClient } from "@/modules/identity/server";
import { SessionRoles } from "@/modules/identity/ui";
import { chooseUnit, EMPTY_DRAFT, setText } from "@/modules/listings/ui/record-parts/draft-rules";
import { readDraft, resetDraft, updateDraft } from "@/modules/listings/ui/record-parts/draft-state";
import { requestOf, type DraftRequest } from "@/modules/listings/ui/record-parts/draft-submit";
import { DRAFT_INPUT_IDS, DraftUnit } from "@/modules/listings/ui/record-parts/draft-unit";
import type { RecordLabels } from "@/modules/listings/ui/listing-record-full";
import { INVENTORY_FIELDS } from "@/modules/listings/ui/inventory-rows";
import type { FoundUnit, UnitSearch } from "@/modules/listings/unit-search-types";
import {
  AddRow,
  InventoryGrid,
  OLD_LINK_WORD,
  QUERY_WORD,
  englishQuery,
} from "@/modules/listings/ui";
import { proto } from "@/app/(app)/proto/[slug]/them-can-tren-luoi";
import { protoHref } from "@/app/(app)/proto/[slug]/them-can-tren-luoi-data";
import { newAddRowMemory } from "@/modules/listings/ui/add-row";
import { ADD_ROW_COPY } from "@/modules/listings/ui/add-row-copy";
import { nextOnEnter, type AddRowInput } from "@/modules/listings/ui/add-row-state";
import { pasteColumnsOf } from "@/modules/listings/ui/add-row-paste";
import { cellEditLabels } from "@/modules/listings/ui/cell-edit-copy";
import { planPaste } from "@/modules/listings/ui/listing-paste";

import { tallGridViewport } from "./virtual-viewport";

const { notified, refreshed } = vi.hoisted(() => ({ notified: vi.fn(), refreshed: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@/components/candidate/data-region", async (actual) => ({
  ...(await actual<object>()),
  openRecordAddress: vi.fn(),
  openSavedRecordAddress: vi.fn(),
  openSeededDraftAddress: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: refreshed }) }));
// Results are reported in a toast; the tests read what was reported instead.
vi.mock("@/components/templates/notify", async (actual) => ({
  ...(await actual<object>()),
  notifyResult: notified,
}));

/** A catalog unit whose latest closed listing asked 4 650 000 000 (E13). */
const REUSED: FoundUnit = {
  kind: "unit",
  unitKey: "k-13",
  upi: "UPI-13",
  unitNumber: "S1.05-1260",
  buildingName: "S1",
  subdivisionName: "P1",
  propertySubType: "Condominium",
  previous: {
    id: "closed-13",
    standardStatus: "Withdrawn",
    on: "2026-11-15",
    listPrice: 4_650_000_000,
    reuseByDefault: true,
  },
};

/** The price key the draft sends, or the mark that the body has none. */
const priceSent = (r: DraftRequest): string | "absent" => {
  if (!r.ok) throw new Error(`no request: ${r.message}`);
  return "listPrice" in r.body ? (r.body.listPrice ?? "absent") : "absent";
};

/** E13's check on the body: with reuse on and the price cleared, the body must say so, or the old price comes back. */
const expectClearedSent = (r: DraftRequest) =>
  expect(priceSent(r), "cleared price came back: 4650000000").toBe("");

describe("requestOf (lay lai gia)", () => {
  // Reuse on by default fills the price from the closed listing; the person clears it.
  const cleared = setText(chooseUnit(EMPTY_DRAFT, REUSED, "1260"), "price", "");

  it("reuse on and the price cleared: the body carries an empty listPrice", () => {
    expect(chooseUnit(EMPTY_DRAFT, REUSED, "1260").price).not.toBe("");
    const r = requestOf(cleared, { code: "1260" });
    expect(r).toMatchObject({ ok: true, body: { reuse: true } });
    expectClearedSent(r);
  });

  it("reuse on and a price typed: the typed price is sent (positive control)", () => {
    const typed = setText(cleared, "price", "4,2 tỷ");
    expect(priceSent(requestOf(typed, { code: "1260", listPrice: "4,2 tỷ" }))).toBe("4,2 tỷ");
  });

  it("reuse off and the price empty: no listPrice key", () => {
    const off = { ...cleared, reuse: false };
    const r = requestOf(off, { code: "1260" });
    expect(r).toMatchObject({ ok: true, body: { reuse: false } });
    expect(priceSent(r)).toBe("absent");
    // A unit with no closed listing sends no price key either.
    const plain = chooseUnit(EMPTY_DRAFT, { ...REUSED, previous: undefined }, "1260");
    expect(priceSent(requestOf(plain, { code: "1260" }))).toBe("absent");
  });

  it("break case: a requestOf that drops the empty price fails with the pinned sentence", () => {
    const dropping = (...args: Parameters<typeof requestOf>): DraftRequest => {
      const r = requestOf(...args);
      if (!r.ok || r.body.listPrice !== "") return r;
      const { listPrice: _dropped, ...body } = r.body;
      return { ok: true, body };
    };
    expect(() => expectClearedSent(dropping(cleared, { code: "1260" }))).toThrow(
      "cleared price came back: 4650000000",
    );
  });
});

describe("near codes once (goi y moi can mot lan)", () => {
  /** A run that answers the candidate query with these rows, as the database would. */
  const runWith =
    (rows: readonly { kind: string; id: string; code: string; src: string }[]): RunAs =>
    (fn) =>
      fn({ query: async () => ({ rows, rowCount: rows.length }) } as unknown as DbClient);
  const once = (keys: readonly string[]) => {
    const twice = keys.find((k, i) => keys.indexOf(k) !== i);
    expect(twice, twice ? `unit ${twice} returned 2 times` : "").toBeUndefined();
  };
  const ROWS = [
    { kind: "unit", id: "unt_12a05", code: "12A-05", src: "own" },
    { kind: "unit", id: "unt_12a05", code: "12A.05", src: "catalog" },
    { kind: "unit", id: "unt_other", code: "12A06", src: "catalog" },
  ];

  it("a unit reached by A's own code and the catalog's code comes once, under A's own code", async () => {
    const near = await nearInCompany(runWith(ROWS), "12A05X");
    once(near.map((n) => (n.kind === "unit" ? n.unitKey : n.pendingId)));
    expect(near).toEqual([{ kind: "unit", unitKey: "unt_12a05", code: "12A-05" }]);
    // The catalog's own code wins over A's when it is the closer one to what was typed.
    const closer = await nearInCompany(runWith(ROWS), "12A.05X");
    expect(closer).toEqual([{ kind: "unit", unitKey: "unt_12a05", code: "12A.05" }]);
  });

  it("break case: the near rule without the grouping names the unit returned twice", () => {
    const ungrouped = nearCodes("12A05X", ROWS).map((r) => r.id);
    expect(() => once(ungrouped)).toThrow("unit unt_12a05 returned 2 times");
  });
});

describe("paste add", () => {
  /** The nine columns of E9, written before the code: the grid's eight in default order, then one own text column. */
  const COLUMNS: PasteColumn[] = [
    ...INVENTORY_FIELDS.map((field) => ({ field, header: `[${field}]` })),
    { field: "custom.ghi_chu", header: "[ghi chú]", custom: "ghi_chu" },
  ];
  /** What each column writes (E9's table): the code is the key, five columns are dropped with a sentence. */
  const WRITES: Record<string, string> = {
    "Listing.unitNumber": "unitCode",
    "Listing.buildingName": "skip",
    "Listing.subdivisionName": "skip",
    "Listing.standardStatus": "Listing.standardStatus",
    "Listing.listPrice": "Listing.listPrice",
    "Unit.livingArea": "skip",
    "Unit.bedroomsTotal": "skip",
    "Listing.lastConfirmedAt": "skip",
    "custom.ghi_chu": "custom.ghi_chu",
  };
  const ROW = [
    "12A-05",
    "[Toà]",
    "[Dự án]",
    "[tình trạng]",
    "4,65 tỷ",
    "75",
    "2",
    "01/12/2026",
    "[ghi]",
  ];
  const nameOf = (t: Target): string =>
    "standard" in t
      ? t.standard
      : "custom" in t
        ? `custom.${t.custom}`
        : "skip" in t
          ? "skip"
          : "new";
  /** E9's check: every pasted column writes the field of the column it was pasted under. */
  const expectWrites = (columns: readonly PasteColumn[], choices: Choices) =>
    columns.forEach((c, i) => {
      const wrote = nameOf(choices.columns[i]!.target);
      expect(wrote, `pasted column ${c.header} wrote ${wrote}`).toBe(WRITES[c.field]);
    });
  /** E17d's check: the rows cut at the limit are counted, never dropped silently. */
  const expectCounted = (block: readonly string[][], plan: { rows: string[][]; over: number }) =>
    expect(plan.rows.length + plan.over, "rows over the limit dropped silently").toBe(block.length);

  it("pasteBlockOf splits like the grid's paste and drops the empty last line of a sheet's copy", () => {
    expect(pasteBlockOf("A1\tx\r\nA2\tx\r\n")).toEqual([
      ["A1", "x"],
      ["A2", "x"],
    ]);
    expect(pasteBlockOf('"a\tb"\tc\n"d\ne"\tf\n')).toEqual([
      ["a\tb", "c"],
      ["d\ne", "f"],
    ]);
    // Blank lines at the end of the copy are not rows: none of them can become a blocked row.
    expect(pasteBlockOf("A1\tx\n\t\n\n")).toEqual([["A1", "x"]]);
    expect(isBlock("A1\n")).toBe(true);
    expect(isBlock("A1\tx")).toBe(true);
    expect(isBlock("A1")).toBe(false);
  });

  it("pasteTable pins every column by the grid column it was pasted under and names the five dropped", () => {
    const plan = pasteTable(COLUMNS, [ROW]);
    expect(plan.headers).toEqual(COLUMNS.map((c) => c.header));
    expect(plan.rows).toEqual([ROW]);
    expectWrites(COLUMNS, plan.choices);
    // The dropped columns are read from what the import's own column rule answers for these choices (AC-6), here with
    // no template in the company; src/modules/imports/mark.test.ts holds the case of a template with the same headers.
    const layer: LayerView = {
      labels: [],
      fields: [{ code: "ghi_chu", name: "[ghi chú]", kind: "text", options: [] }],
      aliases: [],
      templates: [],
    };
    expect(skippedColumns(plan, matchColumns(plan.headers, layer, plan.choices))).toEqual([
      { index: 1, header: "[Listing.buildingName]", samples: ["[Toà]"] },
      { index: 2, header: "[Listing.subdivisionName]", samples: ["[Dự án]"] },
      { index: 5, header: "[Unit.livingArea]", samples: ["75"] },
      { index: 6, header: "[Unit.bedroomsTotal]", samples: ["2"] },
      { index: 7, header: "[Listing.lastConfirmedAt]", samples: ["01/12/2026"] },
    ]);
    // No header is learned as the company's word for a concept: the headers are the grid's own.
    for (const c of Object.values(plan.choices.columns)) expect(c.learnLabel).toBe(false);
    // The price column moved before the status column: the price still writes the price.
    const moved = [
      COLUMNS[0]!,
      COLUMNS[1]!,
      COLUMNS[2]!,
      COLUMNS[4]!,
      COLUMNS[3]!,
      ...COLUMNS.slice(5),
    ];
    expectWrites(moved, pasteTable(moved, [ROW]).choices);
  });

  it("break case: columns matched by a fixed position write the wrong field, with the pinned sentence", () => {
    const moved = [
      COLUMNS[0]!,
      COLUMNS[1]!,
      COLUMNS[2]!,
      COLUMNS[4]!,
      COLUMNS[3]!,
      ...COLUMNS.slice(5),
    ];
    const fixed = pasteTable(COLUMNS, [ROW]).choices;
    expect(() => expectWrites(moved, fixed)).toThrow(
      "pasted column [Listing.listPrice] wrote Listing.standardStatus",
    );
  });

  it("a block over the row limit is cut at the limit and the rows over it are counted", () => {
    const block = Array.from({ length: ROW_LIMIT + 5 }, (_, i) => [`M-${i}`]);
    const plan = pasteTable(COLUMNS.slice(0, 1), block);
    expect(plan.rows).toHaveLength(ROW_LIMIT);
    expect(plan.over).toBe(5);
    expectCounted(block, plan);
    // Break case: the same cut without the count.
    expect(() => expectCounted(block, { ...plan, over: 0 })).toThrow(
      "rows over the limit dropped silently",
    );
  });

  it("pasteVerdicts: a code the catalog lacks will make a pending unit; an unread cell or no unit blocks the row", () => {
    const keep = { mark: "keep" as const, value: null, why: "empty" };
    const marked: Pick<MarkedTable, "columns" | "cells" | "rows"> = {
      columns: pasteTable(COLUMNS.slice(0, 5), []).headers.map((header, index) => ({
        index,
        header,
        target: index === 0 ? { standard: "unitCode" } : { skip: true },
        mark: "fixed",
        why: "chosen",
        learnLabel: null,
      })),
      rows: [
        { fate: "create", unit: { unitKey: "unt_1" } },
        { fate: "create", unit: { newPending: "KHONG-CO" } },
        { fate: "create", unit: { unitKey: "unt_2" } },
        { fate: "listed", unit: { unitKey: "unt_3" } },
        { fate: "blocked", unit: null },
      ],
      cells: [
        [{ mark: "keep", value: "unt_1", why: "catalog" }, keep, keep, keep, keep],
        [{ mark: "ask", value: null, why: "not-in-catalog" }, keep, keep, keep, keep],
        [
          { mark: "keep", value: "unt_2", why: "catalog" },
          keep,
          keep,
          keep,
          { mark: "ask", value: null, why: "price-unread" },
        ],
        [{ mark: "ask", value: "unt_3", why: "already-listed" }, keep, keep, keep, keep],
        [{ mark: "ask", value: null, why: "many-units" }, keep, keep, keep, keep],
      ],
    };
    const verdicts = pasteVerdicts(marked);
    expect(verdicts).toEqual([
      { kind: "add" },
      { kind: "pending" },
      { kind: "blocked", why: "price-unread" },
      { kind: "blocked", why: "already-listed" },
      { kind: "blocked", why: "many-units" },
    ]);
    const expectPending = (v: readonly PasteVerdict[]) =>
      expect(v[1]!.kind, "unknown code row not marked as a new pending unit").toBe("pending");
    expectPending(verdicts);
    // Break case: the unknown code counted with the rows that will be added.
    const counted = verdicts.map((v) => (v.kind === "pending" ? { kind: "add" as const } : v));
    expect(() => expectPending(counted)).toThrow(
      "unknown code row not marked as a new pending unit",
    );
    // The apply leaves every blocked row out, and only those.
    expect(applyChoices(NO_CHOICES, verdicts).skipRows).toEqual([2, 3, 4]);
  });

  it("withoutBlankEnd drops the blank rows at the end of a block handed over already split", () => {
    expect(withoutBlankEnd([["A1", "x"], [""], ["", " "]])).toEqual([["A1", "x"]]);
    expect(withoutBlankEnd([[""], ["A1"]])).toEqual([[""], ["A1"]]);
  });
});

describe("paste add dialog", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    notified.mockClear();
  });

  /** Three grid columns from the code on; the tower column is dropped (Hỏi-5). */
  const COLS: PasteColumn[] = [
    { field: "Listing.unitNumber", header: "[mã]" },
    { field: "Listing.buildingName", header: "[toà]" },
    { field: "Listing.listPrice", header: "[giá]" },
  ];
  /** One unit of the catalog, one code the catalog lacks, one code in three towers. */
  const BLOCK = [
    ["A-01", "[T1]", "2 tỷ"],
    ["KHONG-CO", "[T2]", ""],
    ["T3-0808", "", ""],
  ];
  const keep = (why: string) => ({ mark: "keep" as const, value: null, why });
  const columnsOf = (headers: readonly string[]) =>
    headers.map((header, index) => ({
      index,
      header,
      target: [{ standard: "unitCode" }, { skip: true }, { standard: "Listing.listPrice" }][
        index
      ] as Target,
      mark: "fixed" as const,
      why: "chosen" as const,
      learnLabel: null,
    }));
  /** The server's preview of BLOCK: as marked, then with the blocked row left out (the apply's own choices). */
  function previewOf(headers: string[], rows: string[][], skipRows: readonly number[]) {
    const cells = rows.map((_, r) =>
      skipRows.includes(r)
        ? [keep("row-skipped"), keep("row-skipped"), keep("row-skipped")]
        : [
            r === 0
              ? { mark: "keep" as const, value: "unt_1", why: "catalog" }
              : r === 1
                ? { mark: "ask" as const, value: null, why: "not-in-catalog" }
                : { mark: "ask" as const, value: null, why: "many-units" },
            keep("column-skipped"),
            keep("empty"),
          ],
    );
    const fates = rows.map((_, r): MarkedTable["rows"][number] =>
      skipRows.includes(r)
        ? { fate: "skipped", unit: null }
        : r === 0
          ? { fate: "create", unit: { unitKey: "unt_1" } }
          : r === 1
            ? { fate: "create", unit: { newPending: "KHONG-CO" } }
            : { fate: "blocked", unit: null },
    );
    const counts = { keep: 0, fixed: 0, ask: 0, block: 0 };
    for (const row of cells) for (const c of row) counts[c.mark] += 1;
    const table: MarkedTable = {
      columns: columnsOf(headers),
      cells,
      rows: fates,
      counts,
      createCount: fates.filter((f) => f.fate === "create").length,
      keptCount: 0,
      notCreatedCount: 0,
      canApply: counts.block === 0,
      questions: [],
      customFields: { room: 20, names: {} },
    };
    return table;
  }
  /** The import routes, answered as the server would; every call is kept. */
  function serve() {
    const calls: { url: string; body: unknown }[] = [];
    const fetch = vi.fn(async (url: string, init?: RequestInit) => {
      const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null;
      calls.push({ url, body });
      const json = (value: unknown, status = 200) =>
        new Response(JSON.stringify(value), { status });
      if (url === "/api/v1/imports/preview") {
        const b = body as { headers: string[]; rows: string[][]; choices: Choices };
        return json(previewOf(b.headers, b.rows, b.choices.skipRows ?? []));
      }
      if (url === "/api/v1/imports/list-agents")
        return json([{ userId: "00000000-0000-4000-8000-000000000001", name: "[Tên]" }]);
      if (url === "/api/v1/imports") return json({ id: "run-1" }, 201);
      if (url === "/api/v1/imports/run-1/batches") return json({ created: 2 });
      if (url === "/api/v1/imports/run-1/undo") return json({ keptCodes: [] });
      return json({ error: "not-found" }, 404);
    });
    vi.stubGlobal("fetch", fetch);
    return calls;
  }
  const WRITES = /^\/api\/v1\/imports(\/[^/]+\/batches)?$/;
  /** E8's check: the preview writes nothing before the person presses apply. */
  const expectNoWrite = (urls: readonly string[]) =>
    expect(
      urls.filter((u) => WRITES.test(u)),
      "paste wrote before apply",
    ).toEqual([]);

  function open(props: Partial<ComponentProps<typeof PasteAddDialog>> = {}) {
    const applied = vi.fn();
    const closed = vi.fn();
    render(
      createElement(
        SessionRoles,
        { roles: ["ListAgent"] } as unknown as ComponentProps<typeof SessionRoles>,
        createElement(PasteAddDialog, {
          open: true,
          columns: COLS,
          block: BLOCK,
          pickAgent: false,
          onApplied: applied,
          onClose: closed,
          ...props,
        }),
      ),
    );
    return { applied, closed };
  }
  const dialog = () => document.querySelector('[data-slot="them-can-xem-truoc-dan"]')!;
  const applyButton = () =>
    [...dialog().querySelectorAll("button")].find((b) =>
      b.textContent?.startsWith(IMPORT_COPY.apply(2, 0).split(" ")[0]!),
    )!;

  it("previews the block, counts each kind, names the dropped column with its text, and writes nothing", async () => {
    const calls = serve();
    open();
    await waitFor(() => expect(dialog().querySelector('[data-mark="add"]')?.textContent).toBe("1"));
    expect(dialog().querySelector('[data-mark="pending"]')?.textContent).toBe("1");
    expect(dialog().querySelector('[data-mark="blocked"]')?.textContent).toBe("1");
    const text = dialog().textContent ?? "";
    expect(text).toContain(PASTE_ADD_COPY.why["many-units"]);
    expect(text).toContain(
      PASTE_ADD_COPY.skipped([{ header: "[toà]", samples: ["[T1]", "[T2]"] }]),
    );
    // No row past the limit: no line for it.
    expect(dialog().querySelector('[data-state="vuot-tran"]')).toBeNull();
    // The first preview reads the block as pasted; the second the apply's own choices, the blocked row left out.
    const previews = calls.filter((c) => c.url === "/api/v1/imports/preview");
    expect(previews.map((c) => (c.body as { choices: Choices }).choices.skipRows ?? [])).toEqual([
      [],
      [2],
    ]);
    expectNoWrite(calls.map((c) => c.url));
  });

  it("break case: a preview that writes as it opens fails with the pinned sentence", () => {
    expect(() => expectNoWrite(["/api/v1/imports/preview", "/api/v1/imports"])).toThrow(
      "paste wrote before apply",
    );
  });

  it("apply writes the rows the preview showed, reports with an undo, and the undo takes them back", async () => {
    const calls = serve();
    const { applied } = open();
    await waitFor(() => expect(applyButton()).toBeDefined());
    await waitFor(() =>
      expect(
        calls.filter((c) => c.url === "/api/v1/imports/preview").length,
        "second preview",
      ).toBe(2),
    );
    fireEvent.click(applyButton());
    await waitFor(() => expect(applied).toHaveBeenCalledWith("run-1", 2));
    const opened = calls.find((c) => c.url === "/api/v1/imports")!.body as {
      choices: Choices;
      expected: Record<string, number>;
      fileName: string;
    };
    expect(opened.choices.skipRows).toEqual([2]);
    // The counts the server checks are those of the apply's own choices (the blocked row left out).
    expect(opened.expected).toEqual({ keep: 8, fixed: 0, ask: 1, block: 0, createCount: 2 });
    expect(opened.fileName).toBe(PASTE_ADD_COPY.fileName);
    expect(calls.filter((c) => c.url === "/api/v1/imports/run-1/batches")).toHaveLength(1);
    expect(notified).toHaveBeenCalledTimes(1);
    const report = notified.mock.calls[0]![0] as { message: string; undo?: () => void };
    expect(report.message).toBe(PASTE_ADD_COPY.applied(2));
    expect(report.undo).toBeTypeOf("function");
    report.undo!();
    await waitFor(() => expect(notified).toHaveBeenCalledTimes(2));
    expect(calls.some((c) => c.url === "/api/v1/imports/run-1/undo")).toBe(true);
    expect((notified.mock.calls[1]![0] as { message: string }).message).toBe(IMPORT_COPY.undone);
    // The rows taken back leave the grid: the page reads its rows again.
    expect(refreshed).toHaveBeenCalled();
  });

  it("a block over the row limit says how many rows are past it, at the top of the dialog", async () => {
    serve();
    const big = Array.from({ length: ROW_LIMIT + 5 }, (_, i) => [`M-${i}`, "", ""]);
    open({ block: big });
    const line = await waitFor(() => {
      const found = dialog().querySelector('[data-state="vuot-tran"]');
      expect(found).not.toBeNull();
      return found!;
    });
    expect(line.textContent).toBe(PASTE_ADD_COPY.over(5));
  });

  it("a team lead picks the list agent: apply without one writes nothing and says so at the picker", async () => {
    const calls = serve();
    open({ pickAgent: true });
    await waitFor(() => expect(document.getElementById("chon-dau-chu")).not.toBeNull());
    await waitFor(() =>
      expect(calls.filter((c) => c.url === "/api/v1/imports/preview").length).toBe(2),
    );
    fireEvent.click(applyButton());
    expect(dialog().textContent).toContain(IMPORT_COPY.chooseAgentFirst);
    expectNoWrite(calls.map((c) => c.url));
  });
});

describe("add row slot", () => {
  beforeAll(() => {
    tallGridViewport();
    Element.prototype.getAnimations ??= () => [];
    Element.prototype.scrollIntoView ??= () => {};
    globalThis.ResizeObserver ??= class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    window.matchMedia ??= ((query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      onchange: null,
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
  });
  afterEach(() => cleanup());

  const CODE = "Listing.unitNumber";
  const TOWER = "Listing.buildingName";
  const PRICE = "Listing.listPrice";
  const COLUMNS = [
    typedColumn({ field: CODE, header: "[mã]" }),
    typedColumn({ field: TOWER, header: "[toà]" }),
    typedColumn({ field: PRICE, header: "[giá]" }),
  ];
  const ROWS: GridRow[] = [
    { id: "a", [CODE]: "1101", [TOWER]: "S1", [PRICE]: 2_710_000_000 },
    { id: "b", [CODE]: "0606", [TOWER]: "S2", [PRICE]: 6_730_000_000 },
    { id: "c", [CODE]: "0707", [TOWER]: "S2", [PRICE]: 5_100_000_000 },
  ];
  const slots = () => document.querySelectorAll('[data-slot="grid-add-row"]');
  /** Every action permitted; the provider's children are given as createElement's arguments. */
  const ALLOW = { permitted: () => true } as Omit<
    ComponentProps<typeof ActionPermissionProvider>,
    "children"
  > as ComponentProps<typeof ActionPermissionProvider>;

  /** Draws the region with an add row; returns the last context the slot was given. */
  function show(props: Partial<Parameters<typeof DataRegion>[0]> = {}) {
    const seen: { ctx: AddRowContext | null } = { ctx: null };
    render(
      createElement(
        ActionPermissionProvider,
        ALLOW,
        createElement(DataRegion, {
          title: "[vùng]",
          columns: COLUMNS,
          rows: ROWS,
          groupBy: TOWER,
          addRow: (ctx: AddRowContext) => {
            seen.ctx = ctx;
            return createElement("input", { "aria-label": "[dòng trống]" });
          },
          ...props,
        }),
      ),
    );
    return seen;
  }
  /** E2's check on one state: one add row where rows can be added, none while loading or failed. */
  const expectSlots = (status: string, count: number) =>
    expect(
      count,
      status === "loading" ? "add row shown while loading" : `add row count in ${status}`,
    ).toBe(status === "loading" || status === "error" ? 0 : 1);

  it("one add row after the last row of the last tower group, in ready, empty and no-results", () => {
    show({ initialView: { filters: {}, sort: [], grouped: true, hidden: [] } });
    expectSlots("ready", slots().length);
    const drawn = document.querySelectorAll("tbody tr[data-row-id]");
    const last = drawn[drawn.length - 1]!;
    expect(last.getAttribute("data-row-id")).toBe("c");
    expect(
      last.compareDocumentPosition(slots()[0]!) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    cleanup();
    show({ rows: [] });
    expectSlots("empty", slots().length);
    cleanup();
    show({ initialFilters: { [CODE]: "zzzz" } });
    expectSlots("no-results", slots().length);
  });

  it("no add row while loading or after an error", () => {
    show({ status: "loading" });
    expectSlots("loading", slots().length);
    cleanup();
    show({ status: "error", onRetry: () => {} });
    expectSlots("error", slots().length);
  });

  it("the context names the columns shown, in order, and the rows the filters leave", () => {
    const all = show();
    expect(all.ctx?.visibleFields).toEqual([CODE, TOWER, PRICE]);
    expect([...(all.ctx?.shownIds ?? [])].sort()).toEqual(["a", "b", "c"]);
    expect([...(all.ctx?.rowIds ?? [])].sort()).toEqual(["a", "b", "c"]);
    cleanup();
    const narrowed = show({ hiddenAtFirst: [TOWER], initialFilters: { [CODE]: "1101" } });
    expect(narrowed.ctx?.visibleFields).toEqual([CODE, PRICE]);
    expect([...(narrowed.ctx?.shownIds ?? [])]).toEqual(["a"]);
    // The rows the region holds, whatever the filters leave: how the add row knows the rows were read again.
    expect([...(narrowed.ctx?.rowIds ?? [])].sort()).toEqual(["a", "b", "c"]);
  });

  it("no add row under the empty words on a phone width (AC-9)", () => {
    const wide = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      ...wide(query),
      matches: true,
    })) as unknown as typeof window.matchMedia;
    try {
      show({ rows: [] });
      const onPhone = slots().length;
      expect(onPhone, "add row on a phone width").toBe(0);
      // Break case: the same check fails with its pinned sentence when a slot is drawn.
      expect(() => expect(onPhone + 1, "add row on a phone width").toBe(0)).toThrow(
        "add row on a phone width",
      );
    } finally {
      window.matchMedia = wide;
    }
  });

  it("break case: a region that draws the add row while loading fails with the pinned sentence", () => {
    render(
      createElement(
        ActionPermissionProvider,
        ALLOW,
        createElement(DataRegion, {
          title: "[vùng]",
          columns: COLUMNS,
          rows: ROWS,
          status: "loading",
        }),
        createElement("div", { "data-slot": "grid-add-row" }),
      ),
    );
    expect(() => expectSlots("loading", slots().length)).toThrow("add row shown while loading");
  });

  // AC-1: the inventory grid draws the add row only for a session that may create a listing (createListing: ListAgent
  // own, TeamLead company); a buyer agent and a company admin see none.
  describe("by role", () => {
    const HEADERS = Object.fromEntries(
      INVENTORY_FIELDS.map((f) => [f, `[${f}]`]),
    ) as ComponentProps<typeof InventoryGrid>["headers"];
    function addRowsFor(role: string): number {
      render(
        createElement(
          SessionRoles,
          { roles: [role] } as unknown as ComponentProps<typeof SessionRoles>,
          createElement(InventoryGrid, {
            title: "[bảng]",
            headers: HEADERS,
            rows: ROWS.map((r) => ({ ...r, "Listing.standardStatus": "Active" })),
            state: "ready",
            emptyWhy: "[trống]",
            reloadLabel: "[tải lại]",
            addRow: true,
          }),
        ),
      );
      const n = slots().length;
      cleanup();
      return n;
    }
    function roleProblems(seen: Record<string, number>): string[] {
      return Object.entries(seen).flatMap(([role, n]) => {
        const want = role === "ListAgent" || role === "TeamLead" ? 1 : 0;
        return n === want
          ? []
          : [want === 0 ? `add row shown to ${role}` : `add row missing for ${role}`];
      });
    }

    it("shows the add row to a list agent and a team lead only", () => {
      const seen = Object.fromEntries(
        ["ListAgent", "TeamLead", "BuyerAgent", "CompanyAdmin"].map((r) => [r, addRowsFor(r)]),
      );
      expect(roleProblems(seen)).toEqual([]);
    });

    it("break case: an add row shown to a buyer agent fails with the pinned sentence", () => {
      expect(roleProblems({ ListAgent: 1, BuyerAgent: 1 })).toEqual([
        "add row shown to BuyerAgent",
      ]);
    });
  });
});

describe("draft seed", () => {
  const LABELS = {
    unit: "[căn]",
    building: "[toà]",
    floor: "[tầng]",
    livingArea: "[diện tích]",
    propertyType: "[loại]",
    propertyTypeValues: {},
  } as unknown as RecordLabels;
  const THREE = "T3-0808";
  const tower = (n: number): FoundUnit => ({
    kind: "unit",
    unitKey: `unt_${n}`,
    upi: `UPI-${n}`,
    unitNumber: THREE,
    buildingName: `S${n}`,
    subdivisionName: "P1",
    propertySubType: "Condominium",
  });
  const answerWith = (units: FoundUnit[]) =>
    vi.fn(
      async (url: string) =>
        new Response(
          JSON.stringify({
            code: new URL(url, "http://x").searchParams.get("code"),
            units,
            near: [],
          }),
        ),
    );
  /** E4's check: a code in several towers leaves the choice to the person. */
  const expectNoneChosen = (chosen: FoundUnit | null) =>
    expect(chosen, "suggestion preselected for a many-tower code").toBeNull();

  afterEach(() => {
    cleanup();
    resetDraft();
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
  });

  it("draftHref opens the draft without a code; seededDraftHref adds the code typed in the add row", () => {
    const plain = new URL(draftHref("/inventory", "?loc=1&code=OLD"), "http://x").searchParams;
    expect(plain.get("them")).toBe("1");
    expect(plain.get("loc")).toBe("1");
    expect(plain.has(DRAFT_SEED_PARAM)).toBe(false);
    const seeded = new URL(seededDraftHref("/inventory", "?loc=1", "12A-05"), "http://x")
      .searchParams;
    // English only (row 1v, english-query-words), and neither an old link word the inventory translates (`ma` → the
    // unit search) nor a word the inventory already reads: the seed must reach the draft, not the search.
    expect(DRAFT_SEED_PARAM, "draft seed word: not English").toBe("code");
    expect(Object.hasOwn(OLD_LINK_WORD, DRAFT_SEED_PARAM)).toBe(false);
    expect(Object.values(QUERY_WORD)).not.toContain(DRAFT_SEED_PARAM);
    expect(seeded.get("them")).toBe("1");
    expect(seeded.get(DRAFT_SEED_PARAM)).toBe("12A-05");
    expect(seeded.get("loc")).toBe("1");
    // No seed: the same address as draftHref.
    expect(seededDraftHref("/inventory", "?loc=1", "")).toBe(draftHref("/inventory", "?loc=1"));
  });

  // english-query-words-12b, AC-3: the draft's old Vietnamese code word is dropped, not read beside `code`. An old link
  // keeps the signed meaning of that word (row 1v, AC-4): the unit search, never a draft seed.
  it("an old link with the Vietnamese code word opens the unit search, not a draft seed", () => {
    const english = englishQuery({ them: "1", ma: "12A-05" });
    expect(english?.get(QUERY_WORD.unit), "old ma: unit search lost").toBe("12A-05");
    expect(english?.get("them")).toBe("1");
    expect(english?.has(DRAFT_SEED_PARAM), "old ma: read as the draft seed").toBe(false);
    expect([...(english?.keys() ?? [])], "old ma: still in the address").toEqual([
      "them",
      QUERY_WORD.unit,
    ]);
    // The address the draft really writes is no old link: the page has nothing to translate on a reload.
    const written = new URL(seededDraftHref("/inventory", "?loc=1", "12A-05"), "http://x")
      .searchParams;
    expect(
      englishQuery(Object.fromEntries(written)),
      "draft address: rewritten as an old link",
    ).toBeNull();
  });

  // english-query-words-12b, AC-4: the prototype reads its role from `role`, the word the inventory reads; the old
  // Vietnamese role word does nothing.
  it("the 12b prototype reads its role from the role word, and the old role word does nothing", async () => {
    const roleOfPage = async (query: Record<string, string>) =>
      ((await proto(Promise.resolve(query))) as { props: { role: string } }).props.role;
    expect(await roleOfPage({ role: "dau-khach" }), "prototype: role word not read").toBe(
      "dau-khach",
    );
    expect(await roleOfPage({ role: "truong-nhom" })).toBe("truong-nhom");
    // Round trip: the address the role picker writes is the address the entry reads.
    const picked = new URL(protoHref("/proto/them-can-tren-luoi", "s1", "dau-khach"), "http://x")
      .searchParams;
    expect([...picked.keys()], "prototype: role picker writes another word").toEqual([
      "state",
      QUERY_WORD.role,
    ]);
    expect(
      await roleOfPage(Object.fromEntries(picked)),
      "prototype: picked role not read back",
    ).toBe("dau-khach");
    expect(await roleOfPage({ vai: "dau-khach" }), "prototype: old role word still read").toBe(
      "dau-chu",
    );
  });

  it("the draft opened with a code shows it and searches it; a code in three towers chooses none", async () => {
    const fetch = answerWith([tower(1), tower(2), tower(3)]);
    vi.stubGlobal("fetch", fetch);
    window.history.replaceState(null, "", seededDraftHref("/inventory", "", THREE));
    render(createElement(DraftUnit, { labels: LABELS }));
    const input = document.getElementById(DRAFT_INPUT_IDS.code) as HTMLInputElement;
    expect(input.value).toBe(THREE);
    await vi.waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(String(fetch.mock.calls[0]![0])).toBe(`/api/v1/catalog/units?code=${THREE}`);
    // Let the answer land before reading what it chose.
    await new Promise((r) => setTimeout(r, 50));
    expect(readDraft().code).toBe(THREE);
    expectNoneChosen(readDraft().chosen);
    // The pin is the draft's own state above; the list is read too, by the mark Base UI's Autocomplete emits.
    expect(document.querySelectorAll('[data-highlighted], [aria-selected="true"]')).toHaveLength(0);
    // Break case: the first tower chosen for the person fails with the pinned sentence.
    const preselected = chooseUnit(readDraft(), tower(1), THREE).chosen;
    expect(() => expectNoneChosen(preselected)).toThrow(
      "suggestion preselected for a many-tower code",
    );
  });

  it("positive control: a code of one unit is chosen by itself, as when the person types it", async () => {
    vi.stubGlobal("fetch", answerWith([tower(7)]));
    window.history.replaceState(null, "", seededDraftHref("/inventory", "", THREE));
    render(createElement(DraftUnit, { labels: LABELS }));
    await vi.waitFor(() => expect(readDraft().chosen).toMatchObject({ upi: "UPI-7" }));
  });

  it("a second code from the add row replaces the code of the open draft (round 1, AC-4)", async () => {
    vi.stubGlobal("fetch", answerWith([]));
    window.history.replaceState(null, "", seededDraftHref("/inventory", "", "A-01"));
    render(createElement(DraftUnit, { labels: LABELS }));
    const input = () => document.getElementById(DRAFT_INPUT_IDS.code) as HTMLInputElement;
    expect(input().value).toBe("A-01");
    act(() => updateDraft((s) => setText(s, "price", "4,2 tỷ")));
    // The add row beside the open draft: Enter on another code moves the address, the draft stays mounted.
    act(() => openSeededDraft("B-02"));
    await waitFor(() => expect(input().value).toBe("B-02"));
    expect(readDraft().code).toBe("B-02");
    // As if the person had typed the code: what was filled in beside the unit stays.
    expect(readDraft().price).toBe("4,2 tỷ");
  });

  it("closing the draft takes its code off the address", () => {
    window.history.replaceState(null, "", seededDraftHref("/inventory", "?loc=1", "A-01"));
    const { result } = renderHook(() => useRecordAddress());
    expect(result.current.draftOpen).toBe(true);
    act(() => result.current.closeDraft());
    const left = new URLSearchParams(window.location.search);
    expect(left.has("them")).toBe(false);
    expect(left.has(DRAFT_SEED_PARAM)).toBe(false);
    expect(left.get("loc")).toBe("1");
  });

  it("the draft opened without a code starts empty", () => {
    vi.stubGlobal("fetch", answerWith([]));
    window.history.replaceState(null, "", draftHref("/inventory", ""));
    render(createElement(DraftUnit, { labels: LABELS }));
    expect((document.getElementById(DRAFT_INPUT_IDS.code) as HTMLInputElement).value).toBe("");
  });
});

describe("add row", () => {
  const unit = (n: number, code = "A-01"): FoundUnit => ({
    kind: "unit",
    unitKey: `unt_${n}`,
    upi: `UPI-${n}`,
    unitNumber: code,
    buildingName: `S${n}`,
    subdivisionName: "P1",
    propertySubType: "Condominium",
  });
  const PENDING_UNIT: FoundUnit = { kind: "pending", pendingId: "pen-1", rawCode: "P-01" };
  const searched = (code: string, units: FoundUnit[]): UnitSearch => ({ code, units, near: [] });
  const input = (over: Partial<AddRowInput> = {}): AddRowInput => ({
    typed: "A-01",
    result: searched("A-01", [unit(1)]),
    resultFor: "A-01",
    picked: null,
    draftOnly: false,
    busy: false,
    ...over,
  });
  /** E5's check: the add row posts a unit, never a bare code. */
  const expectNoBareCode = (step: { kind: string; unit?: object }) =>
    expect(step.kind === "post" && "code" in step.unit!, "add row posted a bare code").toBe(false);

  describe("nextOnEnter", () => {
    it("one unit posts its upi; a pending unit its id; never a code", () => {
      const one = nextOnEnter(input());
      expect(one).toEqual({ kind: "post", unit: { upi: "UPI-1" } });
      expectNoBareCode(one);
      const pending = nextOnEnter(
        input({ typed: "P-01", resultFor: "P-01", result: searched("P-01", [PENDING_UNIT]) }),
      );
      expect(pending).toEqual({ kind: "post", unit: { pendingUnitId: "pen-1" } });
      // A suggestion the person picked posts that unit, whatever the search found.
      const picked = nextOnEnter(input({ picked: unit(3), result: searched("A-01", []) }));
      expect(picked).toEqual({ kind: "post", unit: { upi: "UPI-3" } });
    });

    it("no match, several towers or a team lead open the draft with the code typed", () => {
      expect(nextOnEnter(input({ result: searched("A-01", []) }))).toEqual({
        kind: "draft",
        seed: "A-01",
      });
      expect(nextOnEnter(input({ result: searched("A-01", [unit(1), unit(2), unit(3)]) }))).toEqual(
        { kind: "draft", seed: "A-01" },
      );
      expect(nextOnEnter(input({ draftOnly: true }))).toEqual({ kind: "draft", seed: "A-01" });
      expect(nextOnEnter(input({ draftOnly: true, picked: unit(1) }))).toEqual({
        kind: "draft",
        seed: "A-01",
      });
    });

    it("a result of another code, or none yet, reads as no match: the draft opens (Review Focus 3)", () => {
      expect(nextOnEnter(input({ typed: "A-012", resultFor: "A-01" }))).toEqual({
        kind: "draft",
        seed: "A-012",
      });
      expect(nextOnEnter(input({ result: null, resultFor: "" }))).toEqual({
        kind: "draft",
        seed: "A-01",
      });
    });

    it("spaces around the code are the search's own: the trimmed code is matched and seeded (Review Focus 4)", () => {
      expect(
        nextOnEnter(
          input({ typed: "  a-01 ", resultFor: "a-01", result: searched("a-01", [unit(1)]) }),
        ),
      ).toEqual({ kind: "post", unit: { upi: "UPI-1" } });
      expect(nextOnEnter(input({ typed: " a-01 ", result: null, resultFor: "" }))).toEqual({
        kind: "draft",
        seed: "a-01",
      });
    });

    it("waits while a write is under way, or with nothing typed", () => {
      expect(nextOnEnter(input({ busy: true }))).toEqual({ kind: "wait" });
      expect(nextOnEnter(input({ typed: "  ", result: null, resultFor: "" }))).toEqual({
        kind: "wait",
      });
    });

    it("break case: a step that posts the bare code fails with the pinned sentence", () => {
      const bare = { kind: "post", unit: { code: "A-01" } };
      expect(() => expectNoBareCode(bare)).toThrow("add row posted a bare code");
    });
  });

  describe("AddRow", () => {
    beforeAll(() => {
      Element.prototype.getAnimations ??= () => [];
      Element.prototype.scrollIntoView ??= () => {};
      globalThis.ResizeObserver ??= class {
        observe() {}
        unobserve() {}
        disconnect() {}
      } as unknown as typeof ResizeObserver;
    });
    afterEach(() => {
      cleanup();
      vi.unstubAllGlobals();
      notified.mockClear();
      vi.mocked(openSeededDraftAddress).mockClear();
    });

    const CTX: AddRowContext = {
      rowIds: new Set(["a"]),
      shownIds: new Set(["a"]),
      visibleFields: ["Listing.unitNumber"],
    };
    /** The context once the page read the rows again: the region holds `held`, the filters leave `shown`. */
    const readAgain = (held: string[], shown: string[]): AddRowContext => ({
      ...CTX,
      rowIds: new Set(["a", ...held]),
      shownIds: new Set(["a", ...shown]),
    });
    /** The catalog search and the add door; `post` answers the add (a thrown error is a dropped connection). */
    function serve(units: Record<string, FoundUnit[]>, post: () => Promise<Response>) {
      const posts: unknown[] = [];
      const fetch = vi.fn(async (url: string, init?: RequestInit) => {
        if (init?.method === "POST" && url === "/api/v1/listings") {
          posts.push(JSON.parse(String(init.body)));
          return post();
        }
        const code = new URL(url, "http://x").searchParams.get("code") ?? "";
        return new Response(JSON.stringify(searched(code, units[code] ?? [])));
      });
      vi.stubGlobal("fetch", fetch);
      return { fetch, posts };
    }
    const json = (value: unknown, status: number) =>
      Promise.resolve(new Response(JSON.stringify(value), { status }));

    function show(props: Partial<ComponentProps<typeof AddRow>> = {}) {
      const onAdded = vi.fn();
      const onPasteBlock = vi.fn();
      const all = { ctx: CTX, draftOnly: false, onAdded, onPasteBlock, ...props };
      const view = render(
        createElement(
          SessionRoles,
          { roles: ["ListAgent"] } as unknown as ComponentProps<typeof SessionRoles>,
          createElement(AddRow, all),
        ),
      );
      const rerender = (ctx: AddRowContext) =>
        view.rerender(
          createElement(
            SessionRoles,
            { roles: ["ListAgent"] } as unknown as ComponentProps<typeof SessionRoles>,
            createElement(AddRow, { ...all, ctx }),
          ),
        );
      const field = screen.getByRole("combobox", {
        name: ADD_ROW_COPY.rowName(),
      }) as HTMLInputElement;
      return { field, onAdded, onPasteBlock, rerender };
    }
    /** Types a code and lets the search of it answer. */
    async function typeCode(
      field: HTMLInputElement,
      fetch: ReturnType<typeof vi.fn>,
      code: string,
    ) {
      fireEvent.change(field, { target: { value: code } });
      await waitFor(() =>
        expect(fetch.mock.calls.some(([url]) => String(url).endsWith(`code=${code.trim()}`))).toBe(
          true,
        ),
      );
      await new Promise((r) => setTimeout(r, 30));
    }
    const enter = (field: HTMLInputElement) => fireEvent.keyDown(field, { key: "Enter" });
    /** E17b's check: what was typed is still in the input after a failed add. */
    const expectKept = (value: string, typed: string) =>
      expect(value, "typed code lost after a failed add").toBe(typed);

    it("Enter twice on one unit sends one POST with its upi; the input empties and keeps the focus", async () => {
      let answer: (r: Response) => void = () => {};
      const { fetch, posts } = serve(
        { "A-01": [unit(1)] },
        () => new Promise((resolve) => (answer = resolve)),
      );
      const { field, onAdded } = show();
      field.focus();
      await typeCode(field, fetch, "A-01");
      enter(field);
      enter(field);
      answer(new Response(JSON.stringify({ id: "new-1", code: "A-01" }), { status: 201 }));
      await waitFor(() => expect(onAdded).toHaveBeenCalledWith("new-1"));
      expect(posts).toEqual([{ unit: { upi: "UPI-1" } }]);
      expect(field.value).toBe("");
      expect(document.activeElement).toBe(field);
      expect(openSeededDraftAddress).not.toHaveBeenCalled();
    });

    it("a code with no unit opens the draft with it and writes nothing", async () => {
      const { fetch, posts } = serve({}, () => json({}, 500));
      const { field } = show();
      await typeCode(field, fetch, "KHONG-CO");
      enter(field);
      expect(openSeededDraftAddress).toHaveBeenCalledWith("KHONG-CO");
      expect(posts).toEqual([]);
    });

    it("a team lead's Enter opens the draft even for one unit", async () => {
      const { fetch, posts } = serve({ "A-01": [unit(1)] }, () => json({}, 500));
      const { field } = show({ draftOnly: true });
      await typeCode(field, fetch, "A-01");
      enter(field);
      expect(openSeededDraftAddress).toHaveBeenCalledWith("A-01");
      expect(posts).toEqual([]);
    });

    it("a unit already listed says so in the row with a link to its record", async () => {
      const { fetch } = serve({ "A-01": [unit(1)] }, () =>
        json({ error: "conflict", listingId: "L-9" }, 409),
      );
      const { field } = show();
      await typeCode(field, fetch, "A-01");
      enter(field);
      await waitFor(() =>
        expect(document.querySelector('[data-state="da-co-tin"]')?.textContent).toContain(
          ADD_ROW_COPY.alreadyListed(),
        ),
      );
      expect(
        document.querySelector('[data-slot="draft-open-record"]')?.getAttribute("href"),
      ).toContain("L-9");
    });

    it("a dropped connection says so in the row and keeps the code; Enter again adds", async () => {
      let fail = true;
      const { fetch, posts } = serve({ "A-01": [unit(1)] }, () =>
        fail ? Promise.reject(new TypeError("offline")) : json({ id: "new-2", code: "A-01" }, 201),
      );
      const { field, onAdded } = show();
      await typeCode(field, fetch, "A-01");
      enter(field);
      await waitFor(() =>
        expect(document.querySelector('[data-state="loi"]')?.textContent).toBe(
          ADD_ROW_COPY.failed(true),
        ),
      );
      expectKept(field.value, "A-01");
      fail = false;
      enter(field);
      await waitFor(() => expect(onAdded).toHaveBeenCalledWith("new-2"));
      expect(posts).toHaveLength(2);
      // Break case: an add row that empties the input on a failure fails with the pinned sentence.
      expect(() => expectKept("", "A-01")).toThrow("typed code lost after a failed add");
    });

    it("an added unit the filters hide is said in a toast once the rows are read again", async () => {
      const { fetch } = serve({ "A-01": [unit(1)] }, () =>
        json({ id: "new-3", code: "A-01" }, 201),
      );
      const { field, onAdded, rerender } = show();
      await typeCode(field, fetch, "A-01");
      enter(field);
      await waitFor(() => expect(onAdded).toHaveBeenCalledWith("new-3"));
      expect(notified).not.toHaveBeenCalled();
      rerender(readAgain(["new-3"], []));
      expect(notified).toHaveBeenCalledWith({ message: ADD_ROW_COPY.addedHidden("A-01") });
      // Said once: a later render says nothing more.
      rerender(readAgain(["new-3"], []));
      expect(notified).toHaveBeenCalledTimes(1);
    });

    it("a render before the rows are read again says nothing (round 1, AC-11c)", async () => {
      const { fetch } = serve({ "A-01": [unit(1)] }, () =>
        json({ id: "new-5", code: "A-01" }, 201),
      );
      const { field, onAdded, rerender } = show();
      await typeCode(field, fetch, "A-01");
      enter(field);
      await waitFor(() => expect(onAdded).toHaveBeenCalledWith("new-5"));
      // The grid renders again with the rows it had: a new context, the old rows.
      rerender(readAgain([], []));
      rerender(readAgain([], []));
      expect(notified).not.toHaveBeenCalled();
      // The rows read again hold the unit and the filters leave it: nothing to say.
      rerender(readAgain(["new-5"], ["new-5"]));
      expect(notified).not.toHaveBeenCalled();
    });

    it("the unit hidden by the filters is still said after renders with the old rows", async () => {
      const { fetch } = serve({ "A-01": [unit(1)] }, () =>
        json({ id: "new-6", code: "A-01" }, 201),
      );
      const { field, onAdded, rerender } = show();
      await typeCode(field, fetch, "A-01");
      enter(field);
      await waitFor(() => expect(onAdded).toHaveBeenCalledWith("new-6"));
      rerender(readAgain([], []));
      expect(notified).not.toHaveBeenCalled();
      rerender(readAgain(["new-6"], []));
      expect(notified).toHaveBeenCalledTimes(1);
      expect(notified).toHaveBeenCalledWith({ message: ADD_ROW_COPY.addedHidden("A-01") });
    });

    it("two units added before the rows are read again are each answered", async () => {
      let next = 7;
      const { fetch } = serve({ "A-01": [unit(1)], "A-02": [unit(2, "A-02")] }, () =>
        json({ id: `new-${next}`, code: next === 7 ? "A-01" : "A-02" }, 201),
      );
      const { field, onAdded, rerender } = show();
      await typeCode(field, fetch, "A-01");
      enter(field);
      await waitFor(() => expect(onAdded).toHaveBeenCalledWith("new-7"));
      next = 8;
      await typeCode(field, fetch, "A-02");
      enter(field);
      await waitFor(() => expect(onAdded).toHaveBeenCalledWith("new-8"));
      // Both arrive; the filters hide the first and leave the second.
      rerender(readAgain(["new-7", "new-8"], ["new-8"]));
      expect(notified).toHaveBeenCalledTimes(1);
      expect(notified).toHaveBeenCalledWith({ message: ADD_ROW_COPY.addedHidden("A-01") });
    });

    it("the add row moved by the grid keeps what it said and the focus (round 1, AC-3)", async () => {
      const { fetch } = serve({ "A-01": [unit(1)] }, () =>
        json({ id: "new-9", code: "A-01" }, 201),
      );
      const memory = newAddRowMemory();
      const first = show({ memory });
      first.field.focus();
      await typeCode(first.field, fetch, "A-01");
      enter(first.field);
      await waitFor(() => expect(first.onAdded).toHaveBeenCalledWith("new-9"));
      // The first unit of an empty grid: the region draws the row in another place, a new mount of it.
      cleanup();
      const second = show({ memory, ctx: readAgain(["new-9"], ["new-9"]) });
      expect(screen.getByText(ADD_ROW_COPY.added("A-01"))).toBeTruthy();
      expect(document.activeElement).toBe(second.field);
      expect(notified).not.toHaveBeenCalled();
      // Positive control: a row mounted with no memory of an add takes no focus.
      cleanup();
      const plain = show({ ctx: readAgain(["new-9"], ["new-9"]) });
      expect(document.activeElement).not.toBe(plain.field);
    });

    it("positive control: an added unit the grid shows gives no toast", async () => {
      const { fetch } = serve({ "A-01": [unit(1)] }, () =>
        json({ id: "new-4", code: "A-01" }, 201),
      );
      const { field, onAdded, rerender } = show();
      await typeCode(field, fetch, "A-01");
      enter(field);
      await waitFor(() => expect(onAdded).toHaveBeenCalledWith("new-4"));
      rerender(readAgain(["new-4"], ["new-4"]));
      expect(notified).not.toHaveBeenCalled();
    });

    it("a pasted block goes to the paste preview; a single code fills the input as typed", () => {
      serve({}, () => json({}, 500));
      const { field, onPasteBlock } = show();
      const block = (text: string) => ({ clipboardData: { getData: () => text } });
      const kept = fireEvent.paste(field, block("A-01\tx\nA-02\ty"));
      expect(kept).toBe(false);
      expect(onPasteBlock).toHaveBeenCalledWith([
        ["A-01", "x"],
        ["A-02", "y"],
      ]);
      expect(field.value).toBe("");
      // One line ending with a line break is a block too.
      fireEvent.paste(field, block("A-03\n"));
      expect(onPasteBlock).toHaveBeenCalledTimes(2);
      // A single code is the browser's own paste into the input.
      expect(fireEvent.paste(field, block("A-04"))).toBe(true);
      expect(onPasteBlock).toHaveBeenCalledTimes(2);
    });
  });
});

describe("overflow hint", () => {
  const editLabels = cellEditLabels((c, tx) => {
    const entry: { pref: string; lease?: string } = LABELS[c];
    return tx === "lease" && entry.lease ? entry.lease : entry.pref;
  });
  const shown: GridRow = {
    id: "u-1",
    transaction: "sale",
    "Listing.unitNumber": "A-01",
    "Listing.standardStatus": "Active",
    "Listing.listPrice": 4_000_000_000,
  };
  const lowest: GridRow = { ...shown, id: "u-2", "Listing.unitNumber": "A-02" };
  /** A block of four prices pasted on the second row from the bottom: two land on rows, two fall below the grid. */
  const overflow: RegionPaste = {
    cells: [
      { row: shown, field: "Listing.listPrice", raw: "4,1 tỷ", open: true },
      { row: lowest, field: "Listing.listPrice", raw: "4,2 tỷ", open: true },
    ],
    beyond: { rows: 2, columns: 0 },
  };
  const planFor = (canAdd: boolean) =>
    planPaste(overflow, editLabels, (f) => f, [], new Map(), undefined, undefined, canAdd);
  /** E10: a paste over the grid's last rows writes those rows only; what falls below never becomes a new unit. */
  const expectNoNewUnits = (plan: ReturnType<typeof planFor>) => {
    const rows = new Set([shown.id, lowest.id]);
    const added = plan.changes.filter((c) => !rows.has(c.id.split("|")[0]!));
    expect(added, "overflow rows offered as new units").toEqual([]);
  };

  it("a session that may add: the overflow line points to the add row; the overflow is not written", () => {
    const plan = planFor(true);
    expect(PASTE_COPY.beyondRowsToAddRow(2)).toBe(
      "2 dòng thừa dưới đáy bảng — dán vào dòng trống cuối bảng để thêm căn",
    );
    expect(plan.skipped).toContainEqual(
      expect.objectContaining({ id: "beyond-rows", where: PASTE_COPY.beyondRowsToAddRow(2) }),
    );
    expect(plan.changes).toHaveLength(2);
    expectNoNewUnits(plan);
  });

  it("a session that may not add: the old line, without the hint (positive control of the switch)", () => {
    const plan = planFor(false);
    expect(plan.skipped).toContainEqual(
      expect.objectContaining({ id: "beyond-rows", where: PASTE_COPY.beyondRows(2) }),
    );
    expect(plan.skipped.map((s) => s.where).join()).not.toContain("dòng trống cuối bảng");
    expectNoNewUnits(plan);
  });

  it("break case: a plan that offers the overflow as new units fails with the pinned sentence", () => {
    const plan = planFor(true);
    const offering = {
      ...plan,
      changes: [...plan.changes, { ...plan.changes[0]!, id: "beyond-1|Listing.unitNumber" }],
    };
    expect(() => expectNoNewUnits(offering)).toThrow("overflow rows offered as new units");
  });
});

describe("paste columns of the add row", () => {
  const fields = [
    "Listing.subdivisionName",
    "Listing.buildingName",
    "Listing.unitNumber",
    "Listing.standardStatus",
    "Listing.listPrice",
    "custom.huong",
    "custom.ve-tay",
  ] as const;
  const headerOf = (f: string) => `[${f}]`;

  it("the columns shown, from the unit code column on; a company field shown is named by its code", () => {
    expect(pasteColumnsOf(fields, headerOf, new Set(["huong"]))).toEqual([
      { field: "Listing.unitNumber", header: "[Listing.unitNumber]" },
      { field: "Listing.standardStatus", header: "[Listing.standardStatus]" },
      { field: "Listing.listPrice", header: "[Listing.listPrice]" },
      { field: "custom.huong", header: "[custom.huong]", custom: "huong" },
      { field: "custom.ve-tay", header: "[custom.ve-tay]" },
    ]);
  });

  it("the unit code column hidden: no column, so the paste preview has nothing to map", () => {
    expect(pasteColumnsOf(["Listing.listPrice"], headerOf, new Set())).toEqual([]);
  });
});
