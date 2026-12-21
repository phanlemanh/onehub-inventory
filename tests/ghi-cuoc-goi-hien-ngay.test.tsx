// @vitest-environment jsdom
// Row DT-1 (ghi-cuoc-goi-hien-ngay, issue 325, _acceptance/ghi-cuoc-goi-hien-ngay/evals.yaml E5): the record's foot reads
// the listing as the grid last saved it. A listing the page read before it went on offer gets the call button as soon as
// the grid saved it «Đang bán», and the call carries the version the server answered, never the one the page read. The
// record is the real one, the server a stand-in fetch; the setup is the one of tests/ho-so-lan-chao-dang-xem.test.tsx.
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
  keeper: Keeper;
  /** The listing as the grid last saved it; without it the record reads the page. */
  saved?: Partial<Listing>;
}

/** A row whose listing the page read before it went on offer, at version 3. */
const offRow = rows.find((r) => {
  const l = records[r.id]?.listings[0];
  return l !== undefined && l.standardStatus !== "Active";
})!;

function record(input: Page) {
  const id = offRow.id;
  const versioned = Object.fromEntries(
    Object.entries(records).map(([key, r]) => [
      key,
      { ...r, listings: r.listings.map((l) => ({ ...l, version: 3 })) },
    ]),
  );
  const view = listingRecord(
    HEADERS,
    { records: versioned, labels: LABELS, keepers: { [id]: input.keeper } },
    ASK_WORDS,
  ).render(offRow);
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
        {view.body}
        {view.footer}
      </DetailsEditProvider>
    </SessionRoles>
  );
}

const callButton = () => document.querySelector('[data-slot="record-call-open"]');

const press = (el: Element) =>
  act(async () => {
    fireEvent.click(el);
  });

const ON_OFFER = { version: 4, standardStatus: "Active" } as const;

describe("ghi-cuoc-goi-hien-ngay: the call button follows the listing as last saved (E5)", () => {
  it("shows the button once the grid saved the listing «Đang bán», and the call carries the saved version", async () => {
    const writes = serverStub();
    render(record({ keeper: viewer, saved: ON_OFFER }));
    expect(
      callButton(),
      "ghi-cuoc-goi-hien-ngay: nút Ghi cuộc gọi chưa hiện sau khi đưa lên Đang bán",
    ).not.toBeNull();
    await press(callButton()!);
    await waitFor(() => expect(document.querySelector('[data-slot="call-result"]')).not.toBeNull());
    await act(async () => {
      fireEvent.keyDown(window, { key: "g" });
    });
    await press(screen.getByRole("button", { name: CALL_COPY.save }));
    await waitFor(() => expect(writes).toHaveLength(1));
    expect(
      writes[0]!.body.version,
      `ghi-cuoc-goi-hien-ngay: lần ghi mang phiên bản cũ ${String(writes[0]!.body.version)}, máy chủ đang ở ${ON_OFFER.version}`,
    ).toBe(ON_OFFER.version);
  });

  it("shows the button while the saved listing is not on offer (row DT-2: every status)", () => {
    render(
      record({
        keeper: viewer,
        saved: { version: 4, standardStatus: records[offRow.id]!.listings[0]!.standardStatus },
      }),
    );
    expect(callButton()).not.toBeNull();
  });

  it("shows the button when nothing was saved since the page read a listing that is not on offer (row DT-2)", () => {
    render(record({ keeper: viewer }));
    expect(callButton()).not.toBeNull();
  });

  it("shows no button to a list agent who does not keep the listing, even once it is on offer", () => {
    render(record({ keeper: other, saved: ON_OFFER }));
    expect(callButton(), "ghi-cuoc-goi-hien-ngay: người không giữ căn thấy nút gọi").toBeNull();
  });
});
