// @vitest-environment jsdom
// Row 18b (sua-go-xoa-du-lieu), S4-r6 t6 and t7 on the unit record: what the record writes with and who it takes as the
// holder. A write carries the listing as the grid last saved it (version, status, price), never the one the page read
// before that save; every part of the record reads the holder of the listing in view. The record is the real one, the
// server a stand-in fetch.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleInventoryRows, sampleRecords } from "../src/app/(app)/inventory-sample-rows";
import type { Listing } from "../src/generated/ontology";
import { label } from "../src/modules/company-config";
import { SessionRoles } from "../src/modules/identity/ui";
import type { Keeper } from "../src/modules/listings";
import {
  DetailsEditProvider,
  type DetailsEditApi,
  type InventoryField,
  type RecordLabels,
  type UnitAttributeWords,
} from "../src/modules/listings/ui";
import { asLastSaved } from "../src/modules/listings/ui/listing-details-edit";
import { listingRecord } from "../src/modules/listings/ui/listing-record";
import { CALL_COPY } from "../src/modules/listings/ui/record-parts/call-copy";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(),
}));

beforeAll(() => {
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
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const WORDS: UnitAttributeWords = {
  names: {
    livingArea: label("LivingArea"),
    floor: label("UnitFloorLocation"),
    bedroomsTotal: label("BedroomsTotal"),
    directionFaces: label("DirectionFaces"),
    propertySubType: label("PropertySubType"),
  },
  subTypes: {
    Condominium: label("SubTypeCondominium"),
    Townhouse: label("SubTypeTownhouse"),
    "Single Family Residence": label("SubTypeSingleFamily"),
    "Unimproved Land": label("SubTypeLand"),
  },
  sources: {
    Typed: label("SourceTyped"),
    File: label("SourceFile"),
    Catalog: label("SourceCatalog"),
  },
  catalog: label("Catalog"),
  differs: label("DiffersFromCatalog"),
  revert: label("RevertToCatalog"),
  edit: label("Edit"),
  unit: label("Unit"),
};

const LABELS: RecordLabels = {
  unit: label("Unit"),
  unitKind: label("UnitKind"),
  livingArea: label("LivingArea"),
  bedrooms: label("BedroomsTotal"),
  floor: label("UnitFloorLocation"),
  direction: label("DirectionFaces"),
  building: label("Building"),
  subdivision: label("Subdivision"),
  propertyType: label("PropertySubType"),
  listPrice: label("ListPrice"),
  completeness: label("Completeness"),
  currentListing: label("CurrentListing"),
  viewedListing: label("ViewedListing"),
  listingsOfUnit: label("ListingsOfUnit"),
  edit: label("Edit"),
  parts: {
    listPrice: label("ListPrice"),
    furnished: label("Furnished"),
    legalStatus: label("LegalStatus"),
    financing: label("Financing"),
    occupantType: label("OccupantType"),
  },
  furnishedValues: {
    Furnished: label("FurnishedFull"),
    Partially: label("FurnishedPartial"),
    Unfurnished: label("FurnishedNone"),
  },
  occupantValues: {
    Owner: label("OccupantOwner"),
    Tenant: label("OccupantTenant"),
    Vacant: label("OccupantVacant"),
  },
  propertyTypeValues: WORDS.subTypes,
  attributes: WORDS,
};

const HEADERS: Record<InventoryField, string> = {
  "Listing.unitNumber": label("Unit"),
  "Listing.buildingName": label("Building"),
  "Listing.subdivisionName": label("Subdivision"),
  "Listing.standardStatus": label("StandardStatus"),
  "Listing.listPrice": label("ListPrice"),
  "Unit.livingArea": label("LivingArea"),
  "Unit.bedroomsTotal": label("BedroomsTotal"),
  "Listing.lastConfirmedAt": label("LastConfirmedAt"),
};

const ASK_WORDS = {
  ask: label("AskListAgent"),
  report: label("ReportUnitError"),
  unit: label("Unit"),
  listAgent: label("ListAgent"),
};

const records = sampleRecords(new Date("2026-12-04T03:00:00Z"));
const rows = sampleInventoryRows();
const viewer: Keeper = { kind: "viewer" };
const other = { kind: "other", name: "[Tên] Đầu chủ 02" } as unknown as Keeper;

/** The requests a write sent: the address and the body. */
function serverStub() {
  const writes: { url: string; method: string; body: Record<string, unknown> }[] = [];
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    if (method !== "GET")
      writes.push({ url: String(url), method, body: JSON.parse(String(init!.body)) });
    return new Response(JSON.stringify(method === "GET" ? { photos: [] } : { listing: {} }), {
      status: 200,
    });
  });
  return writes;
}

interface Page {
  keepers: Record<string, Keeper>;
  saved?: Partial<Listing>;
  /** What a page read again brings for the row's listing; without it every listing is read at version 3. */
  again?: { version: number; listPrice: number };
}

function record(id: string, input: Page) {
  const versioned = Object.fromEntries(
    Object.entries(records).map(([key, r]) => [
      key,
      {
        ...r,
        listings: r.listings.map((l) => ({
          ...l,
          version: 3,
          ...(l.id === id ? input.again : {}),
        })),
      },
    ]),
  );
  const view = listingRecord(
    HEADERS,
    { records: versioned, labels: LABELS, keepers: input.keepers },
    ASK_WORDS,
  ).render(rows.find((r) => r.id === id)!);
  const api = {
    write: async () => "saved",
    saved: (l: string) =>
      l === id && input.saved ? ({ id, ...input.saved } as Listing) : undefined,
    changed: () => {},
    tick: 0,
  } as DetailsEditApi;
  return (
    <SessionRoles roles={["ListAgent"]}>
      <DetailsEditProvider api={api}>
        {view.actions}
        {view.body}
        {view.footer}
      </DetailsEditProvider>
    </SessionRoles>
  );
}

const draw = (id: string, input: Page) => render(record(id, input));

const press = (el: Element) =>
  act(async () => {
    fireEvent.click(el);
  });

describe("bản vừa lưu: a write from the record carries the version the grid last saved (S4-r6 t7)", () => {
  const PAGE = { id: "l-1", version: 3, standardStatus: "Active" as const, listPrice: 1 };

  it("the saved listing stands until the page is read again with a newer one", () => {
    const saved = { version: 5, standardStatus: "Hold", listPrice: 2 } as Listing;
    expect(asLastSaved(PAGE, saved)).toEqual({ ...PAGE, ...saved });
    expect(asLastSaved(PAGE, undefined)).toBe(PAGE);
    const newer = { ...PAGE, version: 6 };
    expect(asLastSaved(newer, saved)).toBe(newer);
    // A price is changed, never cleared.
    expect(asLastSaved(PAGE, { version: 5, standardStatus: "Active" } as Listing).listPrice).toBe(
      1,
    );
  });

  it("a page read again with a newer version keeps what the person is typing, and shows the newer price after", async () => {
    const id = rows.find((r) => records[r.id]?.listings[0]?.standardStatus === "Active")!.id;
    const keepers = { [id]: viewer };
    const page = draw(id, { keepers });
    const price = () =>
      document.querySelector<HTMLInputElement>('input[data-edit-field="listPrice"]');
    await press(document.querySelector('[data-slot="record-edit"]')!);
    await act(async () => {
      fireEvent.change(price()!, { target: { value: "2,75 tỷ" } });
    });
    const again = { version: 4, listPrice: 9_870_000_000 };
    page.rerender(record(id, { keepers, again }));
    expect(price()!.value).toBe("2,75 tỷ");
    // Positive control: the page read again did reach the record.
    cleanup();
    draw(id, { keepers, again });
    await press(document.querySelector('[data-slot="record-edit"]')!);
    expect(price()!.value).toContain("9,87");
  });

  it("the call result saved from the record's foot", async () => {
    const writes = serverStub();
    const id = rows.find((r) => records[r.id]?.listings[0]?.standardStatus === "Active")!.id;
    draw(id, { keepers: { [id]: viewer }, saved: { version: 5, standardStatus: "Active" } });
    await press(document.querySelector('[data-slot="record-call-open"]')!);
    await waitFor(() => expect(document.querySelector('[data-slot="call-result"]')).not.toBeNull());
    await act(async () => {
      fireEvent.keyDown(window, { key: "g" });
    });
    await press(screen.getByRole("button", { name: CALL_COPY.save }));
    await waitFor(() => expect(writes).toHaveLength(1));
    expect(writes[0]).toMatchObject({
      url: `/api/v1/listings/${id}`,
      method: "PATCH",
      body: { version: 5 },
    });
  });
});

describe("lần chào đang xem: every part of the record reads that listing's holder (S4-r6 t6)", () => {
  const unit = rows.find((r) => (records[r.id]?.listings.length ?? 0) > 1)!;
  const [newest, earlier] = records[unit.id]!.listings;
  const locked = () => document.querySelector('[data-tab="Private"]')!.hasAttribute("data-locked");

  it.each([
    ["mine, the earlier one a colleague's", viewer, other, [false, true]],
    ["a colleague's, the earlier one mine", other, viewer, [true, false]],
  ] as const)("the internal photo tab: the newest is %s", async (_name, now, then, want) => {
    serverStub();
    draw(unit.id, { keepers: { [newest!.id]: now, [earlier!.id]: then } });
    await waitFor(() => expect(document.querySelector('[data-tab="Private"]')).not.toBeNull());
    const before = locked();
    await press(document.querySelector('[data-slot="listing-other"]')!);
    expect(
      document.querySelector('[data-slot="listing-record"]')!.getAttribute("data-listing-in-view"),
    ).toBe(earlier!.id);
    expect([before, locked()]).toEqual(want);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
