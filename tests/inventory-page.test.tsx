// The inventory page itself (roadmap row 2, E12): the state it hands the grid in each environment, and the rows it
// builds from the sample data — measured on the page function, not only on the pure reader it calls.
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import Page from "../src/app/(app)/inventory/page";
import type { GridRow } from "../src/components/candidate/data-region";
import { sampleUnits } from "../src/modules/catalog";
import {
  SAMPLE_COMPANY,
  buildSampleListings,
  sampleId,
  SAMPLE_ID_KIND,
} from "../src/modules/listings";
// The page draws the grid through the part that reads the address on show (row BL-1).
import { AddressedInventoryGrid as InventoryGrid } from "../src/modules/listings/ui";
import { PageHeader } from "../src/components/templates/page-header";
import { findPart, mapPageParts, mapPart, pageParts } from "./support/page-tree";

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
// Saved views (row 2c) are read from the database behind the session; this page test has neither.
vi.mock("../src/modules/listings/server", () => ({
  mySavedViews: async () => null,
  mySavedView: async () => null,
}));
// The company layer (row 7e) is read behind the session too; without one the page shows the standard words.
vi.mock("../src/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
// The inventory source (row 10): this page test has no database, so the page reads the sample company through it.
vi.mock("../src/app/(app)/inventory-source", async () => {
  const { sampleInventoryData } = await import("../src/app/(app)/inventory-sample-data");
  return {
    inventorySource: async () => ({ kind: "ready", data: sampleInventoryData(), live: false }),
    standInRole: () => null,
  };
});
// The role stand-in of row 4 asks for the session only when ?role= is given; there is none here.
vi.mock("../src/modules/identity/server", () => ({ currentSession: async () => null }));
// Row 18b: the page joins the sharing module's sent read to the unit record; none on the sample company.
const askedSent = vi.hoisted(() => [] as string[][]);
vi.mock("../src/modules/sharing/server", () => ({
  sentListingIds: async (ids: string[]) => {
    askedSent.push(ids);
    return [];
  },
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

type GridProps = { rows: GridRow[]; state: string };
type PageFn = (props: { searchParams: Promise<Record<string, string>> }) => Promise<ReactElement>;

/** Opens the page with `?state=<param>` in one environment and returns the props it gives the inventory grid. */
async function gridProps(page: PageFn, param: string, env: string): Promise<GridProps> {
  vi.stubEnv("NODE_ENV", env);
  const tree = await page({ searchParams: Promise.resolve({ state: param }) });
  const children = pageParts(tree);
  const grid = findPart(children, (child) => child.type === InventoryGrid);
  if (!grid) throw new Error("page has no inventory grid");
  return grid.props as GridProps;
}

// Written ahead: 5 parameters × 2 environments = 10 cells.
const MATRIX: [string, string, string][] = [
  ["loading", "production", "ready"],
  ["empty", "production", "ready"],
  ["error", "production", "ready"],
  ["partial", "production", "ready"],
  ["forbidden", "production", "ready"],
  ["loading", "development", "loading"],
  ["empty", "development", "empty"],
  ["error", "development", "error"],
  ["partial", "development", "partial"],
  ["forbidden", "development", "forbidden"],
];

async function checkPage(page: PageFn): Promise<void> {
  for (const [param, env, want] of MATRIX) {
    const { state } = await gridProps(page, param, env);
    if (state !== want) {
      throw new Error(
        env === "production"
          ? `page honours state in production: ${param}`
          : `page state ${param}: ${state}`,
      );
    }
  }
  // The rows: 60, and the first listing's area and bedrooms are those of the unit its link points at.
  const { rows } = await gridProps(page, "", "development");
  if (rows.length !== 60) throw new Error(`page rows: ${rows.length}`);
  const sample = buildSampleListings({ companyId: SAMPLE_COMPANY.id, units: sampleUnits() });
  const firstId = sampleId(SAMPLE_ID_KIND.listing, 1);
  const upi = sample.listingUnits.find((x) => x.listingId === firstId)?.upi;
  const unit = sampleUnits().find((u) => u.upi === upi);
  const row = rows.find((r) => r.id === firstId);
  if (
    !row ||
    row["Unit.livingArea"] !== unit?.livingArea ||
    row["Unit.bedroomsTotal"] !== unit?.bedroomsTotal
  )
    throw new Error(`page row unit mismatch: ${firstId}`);
}

describe("inventory page (E12)", () => {
  it("hands the grid the asked state only outside production, and rows joined through the unit link", async () => {
    expect(MATRIX.length).toBe(10);
    await expect(checkPage(Page as unknown as PageFn)).resolves.toBeUndefined();
  });

  it("fails when the page reads ?state= without looking at the environment", async () => {
    const blind: PageFn = async (props) => {
      const tree = await (Page as unknown as PageFn)(props);
      const asked = (await props.searchParams).state || "ready";
      return mapPageParts(tree, (parts) =>
        parts.map((part) =>
          mapPart(
            part,
            (child) => child.type === InventoryGrid,
            (child) => ({
              ...child,
              props: {
                ...(child.props as object),
                state: asked,
              },
            }),
          ),
        ),
      );
    };
    await expect(checkPage(blind)).rejects.toThrow("page honours state in production: loading");
  });
});

describe("status shortcuts open the page filtered (row 2a, E10)", () => {
  type FilterProps = { filters?: Record<string, unknown> };
  async function filtersFor(
    page: PageFn,
    status: string | string[],
  ): Promise<FilterProps["filters"]> {
    const tree = await page({
      searchParams: Promise.resolve({ status } as unknown as Record<string, string>),
    });
    const children = pageParts(tree);
    const grid = findPart(children, (child) => child.type === InventoryGrid);
    if (!grid) throw new Error("page has no inventory grid");
    return (grid.props as FilterProps).filters;
  }

  // Written ahead: six statuses and one unknown value = 7 cells.
  const CELLS: [string, Record<string, unknown>][] = [
    ["Active", { "Listing.standardStatus": ["Active"] }],
    ["Incomplete", { "Listing.standardStatus": ["Incomplete"] }],
    ["Pending", { "Listing.standardStatus": ["Pending"] }],
    ["Closed", { "Listing.standardStatus": ["Closed"] }],
    ["Hold", { "Listing.standardStatus": ["Hold"] }],
    ["Withdrawn", { "Listing.standardStatus": ["Withdrawn"] }],
    ["Paused", {}],
  ];

  async function checkStatusPage(page: PageFn): Promise<void> {
    for (const [status, want] of CELLS) {
      const got = await filtersFor(page, status);
      if (JSON.stringify(got ?? {}) !== JSON.stringify(want))
        throw new Error(`page drops status: ${status}`);
    }
  }

  it("hands the grid the status filter each shortcut asks for (7 cells)", async () => {
    expect(CELLS).toHaveLength(7);
    await expect(checkStatusPage(Page as unknown as PageFn)).resolves.toBeUndefined();
    expect(await filtersFor(Page as unknown as PageFn, ["Active", "Pending"])).toEqual({
      "Listing.standardStatus": ["Active"],
    });
  });

  it("the check fails on a page that drops the status", async () => {
    const dropping: PageFn = async ({ searchParams }) => {
      const params = await searchParams;
      return (Page as unknown as PageFn)({
        searchParams: Promise.resolve({ ...params, status: "" }),
      });
    };
    await expect(checkStatusPage(dropping)).rejects.toThrow("page drops status: Active");
  });
});

// Row 1v (english-query-words, E4): the record opens by ?record=<id>; a listing no longer on the inventory gets the
// stale-link sentence, a live one does not.
describe("record-moi (row 1v, E4)", () => {
  type StaleProps = { rows: GridRow[]; staleLinkNote?: string };
  async function staleOf(query: Record<string, string>): Promise<StaleProps> {
    vi.stubEnv("NODE_ENV", "development");
    const tree = await (Page as unknown as PageFn)({ searchParams: Promise.resolve(query) });
    const children = pageParts(tree);
    const grid = findPart(children, (child) => child.type === InventoryGrid);
    if (!grid) throw new Error("page has no inventory grid");
    return grid.props as StaleProps;
  }

  it("record-moi: a live id opens without the stale sentence, a removed id gets it", async () => {
    const { rows } = await staleOf({});
    const live = String(rows[0]!.id);
    expect(
      (await staleOf({ record: live })).staleLinkNote,
      "record-moi: id song bi bao cu",
    ).toBeUndefined();
    expect(
      (await staleOf({ record: "khong-con" })).staleLinkNote,
      "record-moi: id da xoa khong bao",
    ).toMatch(/\S/);
  });

  // S4-r6 t6 (row 18b, AC-9): a record turns to a unit's earlier listings, so the page asks about their links too.
  it("ai xoá được căn: the sent read covers the earlier listings, not only the current ones", async () => {
    const { sampleInventoryData } = await import("../src/app/(app)/inventory-sample-data");
    const { current, earlier } = sampleInventoryData();
    expect(earlier.length, "đối chứng: the sample has earlier listings").toBeGreaterThan(0);
    askedSent.length = 0;
    await staleOf({});
    expect(askedSent).toHaveLength(1);
    expect(new Set(askedSent[0])).toEqual(new Set([...current, ...earlier].map((l) => l.id)));
  });
});

// Row BH-7, AC-6: in full screen the page head is gone, so the grid holds the very button the head holds.
describe("the main button of the page head and of the grid", () => {
  async function buttons(): Promise<{ head: unknown; grid: unknown }> {
    vi.stubEnv("NODE_ENV", "development");
    const children = pageParts(
      await (Page as unknown as PageFn)({ searchParams: Promise.resolve({}) }),
    );
    const head = findPart(children, (child) => child.type === PageHeader)!;
    const grid = findPart(children, (child) => child.type === InventoryGrid)!;
    return {
      head: (head.props as { action?: unknown }).action,
      grid: (grid.props as { headAction?: unknown }).headAction,
    };
  }
  function checkSame({ head, grid }: { head: unknown; grid: unknown }): void {
    if (!head || head !== grid) throw new Error("/inventory: no head action in full screen");
  }

  it("is one and the same", async () => checkSame(await buttons()));

  it("break: a grid that is not given the button is caught", async () => {
    const { head } = await buttons();
    expect(() => checkSame({ head, grid: undefined })).toThrow(
      "/inventory: no head action in full screen",
    );
  });
});
