// @vitest-environment jsdom
// Roadmap row 12b (them-can-tren-luoi): the pure rules and the components of adding units on the inventory grid. One
// describe block per task of the plan (docs/superpowers/plans/2026-12-08-them-can-tren-luoi.md), named as its verify
// command filters it. Every new measure has its two-way pair on the same fixture: a positive control that passes and a
// break case (a small variant made in the test) that fails with the sentence pinned in
// _acceptance/them-can-tren-luoi/evals.yaml.
import { cleanup, render } from "@testing-library/react";
import { createElement, type ComponentProps } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ActionPermissionProvider } from "@/components/candidate/action-permission";
import { typedColumn } from "@/components/candidate/column-kind";
import {
  DataRegion,
  DRAFT_SEED_PARAM,
  draftHref,
  seededDraftHref,
  type AddRowContext,
  type GridRow,
} from "@/components/candidate/data-region";

import { nearCodes } from "@/modules/catalog";
import { nearInCompany, type RunAs } from "@/modules/company-config/server";
import {
  NO_CHOICES,
  ROW_LIMIT,
  type Choices,
  type MarkedTable,
  type Target,
} from "@/modules/imports";
import {
  applyChoices,
  isBlock,
  pasteBlockOf,
  pasteTable,
  pasteVerdicts,
  type PasteColumn,
  type PasteVerdict,
} from "@/modules/imports/ui/paste-add-plan";
import type { DbClient } from "@/modules/identity/server";
import { chooseUnit, EMPTY_DRAFT, setText } from "@/modules/listings/ui/record-parts/draft-rules";
import { readDraft, resetDraft } from "@/modules/listings/ui/record-parts/draft-state";
import { requestOf, type DraftRequest } from "@/modules/listings/ui/record-parts/draft-submit";
import { DRAFT_INPUT_IDS, DraftUnit } from "@/modules/listings/ui/record-parts/draft-unit";
import type { RecordLabels } from "@/modules/listings/ui/listing-record-full";
import { INVENTORY_FIELDS } from "@/modules/listings/ui/inventory-rows";
import type { FoundUnit } from "@/modules/listings/unit-search-types";

import { tallGridViewport } from "./virtual-viewport";

vi.mock("server-only", () => ({}));
vi.mock("@/components/candidate/data-region", async (actual) => ({
  ...(await actual<object>()),
  openRecordAddress: vi.fn(),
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
    expect(plan.skipped).toEqual([
      { header: "[Listing.buildingName]", samples: ["[Toà]"] },
      { header: "[Listing.subdivisionName]", samples: ["[Dự án]"] },
      { header: "[Unit.livingArea]", samples: ["75"] },
      { header: "[Unit.bedroomsTotal]", samples: ["2"] },
      { header: "[Listing.lastConfirmedAt]", samples: ["01/12/2026"] },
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
    cleanup();
    const narrowed = show({ hiddenAtFirst: [TOWER], initialFilters: { [CODE]: "1101" } });
    expect(narrowed.ctx?.visibleFields).toEqual([CODE, PRICE]);
    expect([...(narrowed.ctx?.shownIds ?? [])]).toEqual(["a"]);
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
    const plain = new URL(draftHref("/inventory", "?loc=1&ma=OLD"), "http://x").searchParams;
    expect(plain.get("them")).toBe("1");
    expect(plain.get("loc")).toBe("1");
    expect(plain.has(DRAFT_SEED_PARAM)).toBe(false);
    const seeded = new URL(seededDraftHref("/inventory", "?loc=1", "12A-05"), "http://x")
      .searchParams;
    expect(DRAFT_SEED_PARAM).toBe("ma");
    expect(seeded.get("them")).toBe("1");
    expect(seeded.get(DRAFT_SEED_PARAM)).toBe("12A-05");
    expect(seeded.get("loc")).toBe("1");
    // No seed: the same address as draftHref.
    expect(seededDraftHref("/inventory", "?loc=1", "")).toBe(draftHref("/inventory", "?loc=1"));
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
    expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(0);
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

  it("the draft opened without a code starts empty", () => {
    vi.stubGlobal("fetch", answerWith([]));
    window.history.replaceState(null, "", draftHref("/inventory", ""));
    render(createElement(DraftUnit, { labels: LABELS }));
    expect((document.getElementById(DRAFT_INPUT_IDS.code) as HTMLInputElement).value).toBe("");
  });
});
