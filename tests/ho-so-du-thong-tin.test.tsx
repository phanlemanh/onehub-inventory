// @vitest-environment jsdom
// The full unit record of row 3b (_acceptance/ho-so-du-thong-tin), rendered: the unit block (E3), the head of the record
// (E4), the listing block (E5), the completeness bar (E6) and turning to an earlier listing (E7, unit level). Each check
// is a function run on the real record; its break case runs the same function on a broken record and pins the message.
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { sampleInventoryRows, sampleRecords } from "../src/app/(app)/inventory-sample-rows";
import { EMPTY, formatArea, formatMoney } from "../src/lib/format";
import { label } from "../src/modules/company-config";
import { sampleUnits, subdivisionNameOf } from "../src/modules/catalog";
import {
  completeness,
  effectiveAttributes,
  isListingPart,
  MISSING_PART_CONCEPT,
  unitKind,
} from "../src/modules/listings";
import {
  ListingRecordFull,
  RECORD_COPY,
  confirmationSentence,
  listingView,
  type InventoryField,
  type ListingRecordData,
  type RecordLabels,
} from "../src/modules/listings/ui";

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
});
afterEach(cleanup);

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
  propertyTypeValues: {
    Condominium: label("SubTypeCondominium"),
    Townhouse: label("SubTypeTownhouse"),
    "Single Family Residence": label("SubTypeSingleFamily"),
    "Unimproved Land": label("SubTypeLand"),
  },
};

const NOW = new Date("2026-11-13T03:00:00Z");
const rows = sampleInventoryRows();
const records = sampleRecords(NOW);
const units = sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) }));

function renderRecord(rowId: string, data: ListingRecordData = records[rowId]!) {
  const row = rows.find((r) => r.id === rowId)!;
  return render(<ListingRecordFull view={listingView(row, HEADERS)} data={data} labels={LABELS} />);
}

const blockRows = (root: ParentNode, slot: string) =>
  [...root.querySelectorAll(`[data-slot="${slot}"] [data-field]`)].map((el) => ({
    label: el.querySelector("dt")?.textContent ?? "",
    value: el.querySelector("dd")?.textContent ?? "",
    empty: el.querySelector("dd")?.hasAttribute("data-empty") ?? false,
  }));
const slotText = (root: ParentNode, slot: string) =>
  root.querySelector(`[data-slot="${slot}"]`)?.textContent?.trim() ?? "";

// ---- E3 · the unit block -----------------------------------------------------------------------------------------

// Row 3h (A, owner «Duyệt cả bốn nhóm» 27/11): the unit code is said once, in the record's head, not in the unit block.
// DT-7 (AC-1): the unit's fields in the model's order for its kind; all sample units are apartments.
const UNIT_LABELS = [
  LABELS.unitKind,
  LABELS.building,
  LABELS.propertyType,
  LABELS.livingArea,
  LABELS.direction,
  LABELS.floor,
  label("Stack"),
  LABELS.subdivision,
];

/**
 * The unit block against the unit in the catalog (read again here, not copied from the record). Row 3h: a listing's
 * own value of an attribute wins over the catalog's, so the block is held to the effective values of the listing.
 */
function unitBlockErrors(root: ParentNode, upi: string, rowId?: string): string[] {
  const catalogUnit = units.find((u) => u.upi === upi)!;
  const e = effectiveAttributes(
    (rowId ? records[rowId]?.listings[0]?.own : undefined) ?? {},
    catalogUnit,
  );
  const unit = {
    ...catalogUnit,
    livingArea: e.livingArea.value ?? undefined,
    floor: e.floor.value ?? undefined,
    bedroomsTotal: e.bedroomsTotal.value ?? undefined,
    directionFaces: e.directionFaces.value ?? undefined,
  };
  const got = blockRows(root, "listing-unit");
  const want = [
    unitKind(unit.bedroomsTotal) ?? EMPTY,
    unit.buildingName,
    LABELS.propertyTypeValues[unit.propertySubType] ?? EMPTY,
    unit.livingArea === undefined ? EMPTY : formatArea(unit.livingArea),
    unit.directionFaces ?? EMPTY,
    unit.floor ?? EMPTY,
    unit.stack ?? EMPTY,
    unit.subdivisionName ?? EMPTY,
  ];
  if (got.map((r) => r.label).join("|") !== UNIT_LABELS.join("|")) return ["unit block labels"];
  return got.flatMap((r, i) => (r.value === want[i] ? [] : [`unit block disagrees: ${r.label}`]));
}

const upiOfRow = (rowId: string) => {
  const row = rows.find((r) => r.id === rowId)!;
  return units.find(
    (u) =>
      u.buildingName === row["Listing.buildingName"] && u.unitNumber === row["Listing.unitNumber"],
  )!.upi;
};

describe("E3 · the unit block", () => {
  it("shows the eight unit facts of every sample row from the catalog", () => {
    for (const row of rows) {
      const { container } = renderRecord(row.id);
      expect(unitBlockErrors(container, upiOfRow(row.id), row.id), row.id).toEqual([]);
      cleanup();
    }
  });

  it("shows «—» for a unit with no floor and no direction", () => {
    const id = rows[0]!.id;
    const bare = structuredClone(records[id]!);
    bare.unit.floor = null;
    bare.unit.directionFaces = null;
    const { container } = renderRecord(id, bare);
    const got = blockRows(container, "listing-unit");
    expect(got.find((r) => r.label === LABELS.floor)?.value).toBe(EMPTY);
    expect(got.find((r) => r.label === LABELS.direction)?.value).toBe(EMPTY);
  });

  it("break: a record that takes another unit's direction is named", () => {
    const id = rows[0]!.id;
    const other = structuredClone(records[id]!);
    other.unit.directionFaces = other.unit.directionFaces === "Nam" ? "Bắc" : "Nam";
    const { container } = renderRecord(id, other);
    expect(unitBlockErrors(container, upiOfRow(id))).toEqual([
      `unit block disagrees: ${LABELS.direction}`,
    ]);
  });
});

// ---- E4 · the head of the record ---------------------------------------------------------------------------------

// Row 3h (A): the head is the status and the price on one line, then «project · property type»; the three facts of the
// card are gone, the unit's attributes are said in the unit block only.
function headErrors(root: ParentNode, data: ListingRecordData): string[] {
  const errors: string[] = [];
  const u = data.unit;
  const place = [
    u.subdivisionName,
    u.propertySubType && LABELS.propertyTypeValues[u.propertySubType],
  ]
    .filter(Boolean)
    .join(" · ");
  if (slotText(root, "record-place") !== place)
    errors.push(
      slotText(root, "record-place").includes(
        LABELS.propertyTypeValues[u.propertySubType ?? ""] ?? "\u0000",
      )
        ? "place line order"
        : "place line missing property type",
    );
  if (!root.querySelector('[data-slot="record-status"] [data-status]')) errors.push("head status");
  if (!root.querySelector('[data-slot="record-price"]')) errors.push("head price");
  if (root.querySelector('[data-slot="listing-card-facts"], [data-slot="record-facts"]'))
    errors.push("card facts");
  if (
    slotText(root, "listing-confirmation") !== confirmationSentence(data.listings[0]!.confirmedDays)
  )
    errors.push("confirmation sentence");
  return errors;
}

describe("E4 · the head of the record", () => {
  it("says the status and price, the place with the property type, and the confirmation", () => {
    for (const row of rows.slice(0, 12)) {
      const { container } = renderRecord(row.id);
      expect(headErrors(container, records[row.id]!), row.id).toEqual([]);
      cleanup();
    }
  });

  it("writes the three confirmation sentences", () => {
    // Row 3h (C): the confirmation says with whom.
    expect(confirmationSentence(0)).toBe("Xác nhận với chủ nhà hôm nay");
    expect(confirmationSentence(9)).toBe("Xác nhận với chủ nhà 9 ngày trước");
    expect(confirmationSentence(null)).toBe("Chưa xác nhận với chủ nhà");
  });

  it("break: a place line without the property type is named", () => {
    const id = rows[0]!.id;
    const bare = structuredClone(records[id]!);
    bare.unit.propertySubType = null;
    const { container } = renderRecord(id, bare);
    expect(headErrors(container, records[id]!)).toContain("place line missing property type");
  });
});

// ---- E5 · the listing block --------------------------------------------------------------------------------------

const OFFER_LABELS = [
  LABELS.parts.legalStatus,
  LABELS.parts.furnished,
  LABELS.parts.financing,
  LABELS.parts.occupantType,
];

function offerErrors(root: ParentNode, data: ListingRecordData, at = 0): string[] {
  const l = data.listings[at]!;
  const got = blockRows(root, "listing-offer");
  if (got.map((r) => r.label).join("|") !== OFFER_LABELS.join("|")) return ["offer block labels"];
  const want = [
    l.legalStatus?.trim() || null,
    l.furnished ? LABELS.furnishedValues[l.furnished] : null,
    l.financing?.trim() || null,
    l.occupantType ? LABELS.occupantValues[l.occupantType] : null,
  ];
  return got.flatMap((r, i) => {
    if (want[i] === null)
      return r.empty && r.value === RECORD_COPY.missing ? [] : ["missing offer field not marked"];
    return r.value === want[i] ? [] : [`offer block disagrees: ${r.label}`];
  });
}

describe("E5 · the listing block", () => {
  it("shows the four details of every listing, «Chưa có» where one is missing", () => {
    for (const row of rows) {
      const { container } = renderRecord(row.id);
      expect(offerErrors(container, records[row.id]!), row.id).toEqual([]);
      cleanup();
    }
  });

  it("marks all four as «Chưa có» on a listing that has none, and names the block by the listing's status", () => {
    const id = rows.find((r) => r["Listing.standardStatus"] === "Active")!.id;
    const bare = structuredClone(records[id]!);
    const l = bare.listings[0]!;
    delete l.furnished;
    delete l.occupantType;
    l.legalStatus = "  ";
    delete l.financing;
    const { container } = renderRecord(id, bare);
    expect(
      blockRows(container, "listing-offer").every((r) => r.empty && r.value === "Chưa có"),
    ).toBe(true);
    expect(container.querySelector('[data-slot="listing-offer"] h3')?.textContent).toBe(
      LABELS.currentListing,
    );
    cleanup();
    const closedId = rows.find((r) => r["Listing.standardStatus"] === "Closed")!.id;
    const { container: closed } = renderRecord(closedId);
    expect(closed.querySelector('[data-slot="listing-offer"] h3')?.textContent).toBe(
      LABELS.viewedListing,
    );
  });

  it("break: «—» in place of «Chưa có» is named", () => {
    const id = rows.find((r) => records[r.id]!.listings[0]!.furnished === undefined)!.id;
    const { container } = renderRecord(id);
    const cell = container.querySelector(
      '[data-slot="listing-offer"] [data-field="Listing.furnished"] dd',
    )!;
    cell.textContent = EMPTY;
    expect(offerErrors(container, records[id]!)).toEqual(["missing offer field not marked"]);
  });
});

// ---- E6 · the completeness bar -----------------------------------------------------------------------------------

function completenessBarErrors(root: ParentNode, data: ListingRecordData, at = 0): string[] {
  // DT-7: counted on the unit as the record shows it, its own values winning over the catalog's (row 3h).
  const e = effectiveAttributes(data.listings[at]!.own ?? {}, data.unit);
  const c = completeness(data.listings[at]!, {
    ...data.unit,
    livingArea: e.livingArea.value,
    floor: e.floor.value,
    bedroomsTotal: e.bedroomsTotal.value,
    directionFaces: e.directionFaces.value,
    propertySubType: e.propertySubType.value,
  });
  const errors: string[] = [];
  // Row 3h (B): a complete listing says it on one line, with no bar.
  if (c.missing.length === 0) {
    if (slotText(root, "listing-completeness-count") !== RECORD_COPY.completeLine(c.have, c.need))
      errors.push("completeness count");
    if (root.querySelector('[data-slot="listing-completeness"] [role="progressbar"]'))
      errors.push("completeness bar on a complete listing");
    return errors;
  }
  if (slotText(root, "listing-completeness-count") !== `${c.have}/${c.need}`)
    errors.push("completeness count");
  const bar = root.querySelector('[data-slot="listing-completeness"] [role="progressbar"]');
  if (
    !bar ||
    bar.getAttribute("aria-valuenow") !== String(c.have) ||
    bar.getAttribute("aria-valuemax") !== String(c.need)
  )
    errors.push("completeness bar value");
  if (!bar?.getAttribute("aria-label") && !bar?.getAttribute("aria-labelledby"))
    errors.push("completeness bar name");
  const want = RECORD_COPY.lacking(
    c.missing.map((p) => (isListingPart(p) ? LABELS.parts[p] : label(MISSING_PART_CONCEPT[p]))),
  );
  if (slotText(root, "listing-completeness-missing") !== want)
    errors.push("completeness missing line");
  return errors;
}

describe("E6 · the completeness bar", () => {
  it("shows the count, the bar and what is missing for every sample listing", () => {
    const seen = new Set<number>();
    for (const row of rows) {
      const { container } = renderRecord(row.id);
      expect(completenessBarErrors(container, records[row.id]!), row.id).toEqual([]);
      seen.add(completeness(records[row.id]!.listings[0]!).have);
      cleanup();
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it("break: a bar that shows the wrong count is named", () => {
    const id = rows[0]!.id;
    const { container } = renderRecord(id);
    container.querySelector('[data-slot="listing-completeness-count"]')!.textContent = "0/5";
    expect(completenessBarErrors(container, records[id]!)).toContain("completeness count");
  });
});

// ---- E7 (unit level) · turning to an earlier listing ---------------------------------------------------------------

describe("E7 · listings of the unit, unit level", () => {
  const id = Object.keys(records).find((k) => records[k]!.listings.length === 3)!;

  it("lists three listings newest first and turns the whole record to Lần 1, then back", () => {
    const data = records[id]!;
    const { container, getByRole } = renderRecord(id);
    const lines = [...container.querySelectorAll('[data-slot="listings-of-unit"] li')];
    // Row 3h (D): the listing in view says so and is no button; the others are links.
    expect(
      lines.map(
        (li) =>
          li.querySelector('[data-slot="listing-in-view"], [data-slot="listing-other"]')
            ?.textContent,
      ),
    ).toEqual(["Lần 3 · đang xem", "Lần 2", "Lần 1"]);
    expect(container.querySelector('[data-slot="listings-of-unit"] h3')?.textContent).toBe(
      "Các lần chào của căn · 3",
    );
    expect(lines[0]!.querySelector("[aria-current]")?.getAttribute("aria-current")).toBe("true");

    fireEvent.click(getByRole("button", { name: "Lần 1" }));
    const first = data.listings[2]!;
    expect(slotText(container, "record-price")).toBe(formatMoney(first.listPrice!));
    expect(
      container
        .querySelector('[data-slot="record-status"] [data-status]')
        ?.getAttribute("data-status"),
    ).toBe(first.standardStatus);
    expect(offerErrors(container, data, 2)).toEqual([]);
    expect(completenessBarErrors(container, data, 2)).toEqual([]);
    expect(slotText(container, "listing-confirmation")).toBe(
      confirmationSentence(first.confirmedDays),
    );
    expect(slotText(container, "listing-earlier-note")).toContain("Đang xem lần chào cũ · Lần 1");

    fireEvent.click(getByRole("button", { name: "Về lần mới nhất" }));
    expect(slotText(container, "record-price")).toBe(formatMoney(data.listings[0]!.listPrice!));
    expect(container.querySelector('[data-slot="listing-earlier-note"]')).toBeNull();
  });
});
