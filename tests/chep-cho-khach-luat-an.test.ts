// Roadmap row 16a (_acceptance/chep-cho-khach, E1 and E2, PRODUCT-INVARIANTS SP-4): the text a person copies for a
// customer is built by the redaction rule of the sharing module, and nothing of a unit outside the public list reaches
// it. Written before the rule. The matrix is whole: every key of the generated Listing type that is not public gets its
// own canary value, read from src/generated/ontology.ts when the test runs, so a field added later is swept too.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import type { GridRow } from "@/components/candidate/data-region";
import { inventorySendInput } from "@/app/(app)/inventory-send-input";
import { sampleInventoryData } from "@/app/(app)/inventory-sample-data";
import { catalogAttributesOf } from "@/app/(app)/inventory-view";
import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import type { Listing } from "@/generated/ontology";
import { fold } from "@/modules/company-config";
import { NO_CHOICES } from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import { withFileNote } from "@/modules/imports/split-write";
import type { CatalogAttributes } from "@/modules/listings";
import {
  PUBLIC_UNIT_FIELDS,
  customerCopies,
  floorBand,
  publicUnit,
  publicUnitText,
  type PublicWords,
} from "@/modules/sharing";

import { markKept } from "./cot-cho";

const ROOT = join(import.meta.dirname, "..");

/** The keys of the generated Listing interface, in order, read from the file the generator wrote. */
function listingKeys(): string[] {
  const src = readFileSync(join(ROOT, "src/generated/ontology.ts"), "utf8");
  const block = /export interface Listing \{([\s\S]*?)\n\}/.exec(src)?.[1];
  if (!block) throw new Error("Listing interface not found in src/generated/ontology.ts");
  return [...block.matchAll(/^\s{2}([A-Za-z][A-Za-z0-9]*)\??:/gm)].map((m) => m[1]!);
}

/** Words the rule writes with; the page passes the label table's words, the test passes its own. */
const WORDS: PublicWords = {
  subType: {
    Condominium: "Căn hộ",
    Townhouse: "Nhà phố",
    "Single Family Residence": "Nhà riêng",
    "Unimproved Land": "Đất nền",
  },
  furnished: {
    Furnished: "Đầy đủ nội thất",
    Partially: "Một phần nội thất",
    Unfurnished: "Không nội thất",
  },
  bedrooms: "phòng ngủ",
  building: "Toà",
  project: "Dự án",
  direction: "Hướng",
  band: { low: "Tầng thấp", middle: "Tầng trung", high: "Tầng cao" },
  price: "Giá chào",
};

/** The public part of a unit as the approved list allows it (Hỏi-1, design doc §2). */
const PUBLIC_VALUES = {
  propertySubType: "Condominium",
  bedroomsTotal: 2,
  buildingName: "[Toà A]",
  subdivisionName: "[Dự án B]",
  livingArea: 68.5,
  directionFaces: "Đông Nam",
  furnished: "Partially",
  floor: "15A",
  listPrice: 3_200_000_000,
} as const;

/** A canary for every non-public key: a string or a number nobody would write on its own. */
function canaryListing(): { listing: Listing; canaries: Map<string, string[]> } {
  const canaries = new Map<string, string[]>();
  const listing: Record<string, unknown> = { ...PUBLIC_VALUES };
  const publicKeys = new Set<string>(Object.keys(PUBLIC_VALUES));
  listingKeys().forEach((key, i) => {
    if (publicKeys.has(key)) return;
    if (key === "customFields") {
      listing[key] = { chuNha: "[Tên]", soChuNha: "0900 000 001", ghiChu: "CANH-ghi-chu-noi-bo" };
      canaries.set(key, ["[Tên]", "0900 000 001", "CANH-ghi-chu-noi-bo"]);
      return;
    }
    if (key === "version" || key === "closePrice") {
      const n = 917_000_000 + i * 1_013;
      listing[key] = n;
      canaries.set(key, [String(n), new Intl.NumberFormat("vi-VN").format(n)]);
      return;
    }
    if (/At$|Date$|Timestamp$/.test(key)) {
      listing[key] = `1987-0${(i % 9) + 1}-1${i % 9}T04:05:06.000Z`;
      canaries.set(key, ["1987"]);
      return;
    }
    const value = `CANH-${key}`;
    listing[key] = value;
    canaries.set(key, [value]);
  });
  return { listing: listing as unknown as Listing, canaries };
}

/** The first non-public key whose canary is in the text, or null. */
function leak(text: string, canaries: Map<string, string[]>): string | null {
  for (const [key, values] of canaries) if (values.some((v) => text.includes(v))) return key;
  return null;
}

describe("luật ẩn — chữ chép chỉ mang phần công khai (E1)", () => {
  it("lists the public fields the owner approved, and only those", () => {
    expect([...PUBLIC_UNIT_FIELDS].sort()).toEqual(
      [
        "building",
        "bedrooms",
        "directionFaces",
        "floorBand",
        "furnished",
        "livingArea",
        "price",
        "project",
        "propertySubType",
      ].sort(),
    );
  });

  it("sweeps every non-public key of Listing: no canary reaches the copy", () => {
    const { listing, canaries } = canaryListing();
    const keys = listingKeys();
    // A whole matrix: one canary per key outside the public values, counted against the generated type.
    expect(canaries.size).toBe(keys.length - Object.keys(PUBLIC_VALUES).length);
    const text = publicUnitText(publicUnit(listing), WORDS);
    for (const [key, values] of canaries)
      for (const v of values)
        expect(text.includes(v), `internal field reached the copy: ${key}`).toBe(false);
  });

  // Row 16a takes the five unit attributes from the catalog when the listing holds none (as the grid does). The sweep
  // runs again on such a unit: a catalog unit carrying the five plus keys of its own (its UPI, code, owner, notes) gives
  // the five and nothing else; no canary of the listing or of the catalog unit reaches the copy.
  it("sweeps again when the five come from the catalog: only the five cross, no other catalog key", () => {
    const { listing, canaries } = canaryListing();
    const bare: Record<string, unknown> = { ...listing };
    for (const f of ["livingArea", "floor", "bedroomsTotal", "directionFaces", "propertySubType"])
      delete bare[f];
    const extra = {
      upi: "CANH-upi",
      unitNumber: "CANH-ma-can",
      ownerName: "[Tên]",
      ownerPhone: "0900 000 002",
      notes: "CANH-ghi-chu-danh-ba",
      companyId: "CANH-company",
    };
    const catalogUnit = {
      ...extra,
      livingArea: 68.5,
      floor: "15A",
      bedroomsTotal: 2,
      directionFaces: "Đông Nam",
      propertySubType: "Condominium",
    } as unknown as CatalogAttributes;
    const text = publicUnitText(publicUnit(bare as unknown as Listing, catalogUnit), WORDS);
    expect(text).toBe(
      [
        "Căn hộ · 2 phòng ngủ · 68,5 m²",
        "Toà [Toà A] · Dự án [Dự án B]",
        "Hướng Đông Nam · Một phần nội thất · Tầng trung",
        "Giá chào 3,2 tỷ",
      ].join("\n"),
    );
    for (const [key, v] of Object.entries(extra))
      expect(text.includes(v), `catalog field reached the copy: ${key}`).toBe(false);
    for (const [key, values] of canaries)
      for (const v of values)
        expect(text.includes(v), `internal field reached the copy: ${key}`).toBe(false);
  });

  it("writes the public part in the pinned shape (positive control, same fixture)", () => {
    const { listing } = canaryListing();
    expect(publicUnitText(publicUnit(listing), WORDS)).toBe(
      [
        "Căn hộ · 2 phòng ngủ · 68,5 m²",
        "Toà [Toà A] · Dự án [Dự án B]",
        "Hướng Đông Nam · Một phần nội thất · Tầng trung",
        "Giá chào 3,2 tỷ",
      ].join("\n"),
    );
  });

  it("drops a missing public field instead of writing a dash", () => {
    const text = publicUnitText(
      publicUnit({ buildingName: "[Toà A]" } as unknown as Listing),
      WORDS,
    );
    expect(text).toBe("Toà [Toà A]");
  });

  // Round 3 t8: the rule alone was measured, not what the page hands the panel. The page's door, inventorySendInput, must
  // give each unit a copy text EQUAL to the rule's text for the same listing and catalog unit (a relation, not a
  // «contains»), never one the grid row could have produced; and that text still carries no canary.
  it("the page's copy text equals the rule's text for each unit, on the canary unit and on the sample company", () => {
    const { listing, canaries } = canaryListing();
    const unit = { ...listing, id: "can-canh", standardStatus: "Active" } as Listing;
    const row = {
      id: unit.id,
      "Listing.unitNumber": unit.unitNumber,
      "Listing.buildingName": unit.buildingName,
      "Listing.floor": unit.floor,
      "Listing.listPrice": unit.listPrice,
    } as unknown as GridRow;
    const got = inventorySendInput([unit], [row]).units[unit.id]?.copyText;
    expect(got, "copy text not built by the redaction rule").toBe(
      publicUnitText(publicUnit(unit), PUBLIC_UNIT_WORDS),
    );
    expect(leak(got ?? "", canaries), "internal field reached the page's copy text").toBeNull();

    const data = sampleInventoryData();
    const catalog = catalogAttributesOf(data);
    const rows = data.current.map(
      (l) =>
        ({
          id: l.id,
          "Listing.unitNumber": l.unitNumber,
          "Listing.buildingName": l.buildingName,
        }) as unknown as GridRow,
    );
    const page = inventorySendInput(data.current, rows, catalog).units;
    const sendable = data.current.filter((l) => l.standardStatus === "Active");
    expect(sendable.length).toBeGreaterThan(0);
    let compared = 0;
    for (const l of data.current) {
      const text = page[l.id]?.copyText;
      if (text === undefined) continue;
      compared += 1;
      expect(text, `copy text not built by the redaction rule: ${l.id}`).toBe(
        publicUnitText(publicUnit(l, catalog[l.id]), PUBLIC_UNIT_WORDS),
      );
    }
    expect(compared, "no unit of the sample company reached the comparison").toBeGreaterThan(0);
  });

  it("turns red with the field's name when a builder lets an internal field through", () => {
    // The measure itself: a leaky builder on the same fixture must be named, or the sweep above proves nothing.
    const { listing, canaries } = canaryListing();
    const leaky = `${publicUnitText(publicUnit(listing), WORDS)}\n${listing.unitNumber}`;
    expect(leak(leaky, canaries)).toBe("unitNumber");
    expect(leak(publicUnitText(publicUnit(listing), WORDS), canaries)).toBeNull();
  });
});

// Row NT-C3 (nap-tep-tach-o-nhieu-nghia, E6, PRODUCT-INVARIANTS SP-4) — UNIT CONTROL, not the measure of E6. The
// measure is the DB case «customer page (E6)» of tests/db/nhap-tep-tach-o.db.test.ts: a test file really applied through
// /api/v1/imports, the listing read back by readInventory, and the customer's data, customerCopies and inventorySendInput
// run on that listing (S4 round 3, t7). This control runs the same builders on a listing assembled here from markTable's
// reading of the cell and the store's own note joiner (withFileNote), so a redaction slip shows without a database. Its
// note sits under the code an import makes from the note column on a company with no note field; the DB case pins that
// code (UNIT_CONTROL_NOTE_CODE), so this fixture cannot drift from what the writer makes.
describe("unit control: ghi chú tách từ ô nhiều nghĩa không tới trang khách (row NT-C3, E6)", () => {
  const SEED = "CANH-ghi-chu-tach-o";
  const OWN = "khách đã xem";

  /** The code an import gives the note column's field on a company with none (pinned by the DB case of E6). */
  const NOTE_FIELD_CODE = "ghi_chu";

  /** The first row's listing, assembled here (a unit control): the public values, the note in the note field. */
  function splitNoteListing() {
    const rows = [
      ["TO-1", `Sổ hồng, ${SEED}`, OWN],
      ["TO-2", "Sổ hồng", ""],
    ];
    const ctx = {
      layer: { labels: [], fields: [], aliases: [], templates: [] },
      today: "2026-12-20",
      units: new Map(
        rows.map((r) => [
          fold(r[0]!),
          { kind: "catalog" as const, via: "catalog" as const, unitKeys: [`k-${fold(r[0]!)}`] },
        ]),
      ),
      listed: new Set<string>(),
    };
    // The note column waits for «Giữ» (row nap-tep-cot-la-cho-bam-giu): the note has its field once a person kept it.
    const table = markKept({ headers: ["Mã căn", "Pháp lý", NOTE_HEADER], rows }, ctx, NO_CHOICES);
    const note = table.rows[0]!.note ?? "";
    const listing = {
      ...PUBLIC_VALUES,
      id: "can-tach-o",
      standardStatus: "Active",
      // Ready to list (READY_CONDITIONS), so the copy door and the page let the unit through.
      unitNumber: "TO-1",
      legalStatus: table.cells[0]![1]!.value,
      occupantType: "Owner",
      customFields: { [NOTE_FIELD_CODE]: withFileNote(OWN, note) },
    } as unknown as Listing;
    return { table, listing };
  }

  /** The message a customer text carrying the split note gets, or null. */
  const noteOnPage = (text: string): string | null =>
    text.includes(SEED) ? "internal note on customer page" : null;

  it("the seed is a split note of the cell, kept in the listing's own note field", () => {
    const { table, listing } = splitNoteListing();
    expect(table.cells[0]![1]!.split?.read, "the cell did not split").toBe("Sổ hồng");
    expect(table.rows[0]!.note).toBe(SEED);
    expect(listing.customFields).toEqual({ [NOTE_FIELD_CODE]: `${OWN} · ${SEED}` });
  });

  it("unit control: the customer's data, the copy text and the page's copy carry no split note; a public field does reach them", () => {
    const { listing } = splitNoteListing();
    const data = JSON.stringify(publicUnit(listing));
    const text = publicUnitText(publicUnit(listing), WORDS);
    const copies = customerCopies([listing], PUBLIC_UNIT_WORDS);
    const row = { id: listing.id } as unknown as GridRow;
    const page = inventorySendInput([listing], [row]).units[listing.id]?.copyText ?? "";
    expect(copies).toHaveLength(1);
    for (const out of [data, text, copies[0]!.copyText, page])
      expect(noteOnPage(out), "internal note on customer page").toBeNull();
    expect(text).toContain("Giá chào 3,2 tỷ");
    expect(page).toContain(new Intl.NumberFormat("vi-VN").format(68.5));
  });

  it("turns red when a builder lets the note field through", () => {
    const { listing } = splitNoteListing();
    const text = publicUnitText(publicUnit(listing), WORDS);
    const leaky = `${text}\n${Object.values(listing.customFields ?? {}).join(" ")}`;
    expect(noteOnPage(leaky)).toBe("internal note on customer page");
  });
});

describe("nấc tầng — không bao giờ ghi số tầng (E2)", () => {
  const table: [string, "low" | "middle" | "high" | null][] = [
    ["1", "low"],
    ["7", "low"],
    ["10", "low"],
    ["11", "middle"],
    ["15A", "middle"],
    ["20", "middle"],
    ["21", "high"],
    ["28", "high"],
    ["45", "high"],
    ["", null],
    ["B2", null],
    ["0", null],
  ];
  it.each(table)("floor %j → band %j", (floor, band) => {
    expect(floorBand(floor)).toBe(band);
  });

  /** The floor written as a word of its own in a text: what the band rule must never let through. */
  const floorWord = (floor: string) => new RegExp(`(^|[^0-9A-Za-z])${floor}($|[^0-9A-Za-z])`);
  const floorText = (floor: string) =>
    publicUnitText(
      publicUnit({ ...PUBLIC_VALUES, floor, bedroomsTotal: 3 } as unknown as Listing),
      WORDS,
    );

  it.each(table.filter(([f]) => /\d/.test(f)))("floor %j never appears as a word", (floor) => {
    const text = floorText(floor);
    const word = floorWord(floor);
    expect(word.test(text), `exact floor reached the copy: ${floor}`).toBe(false);
  });

  // Shape 4 (S4 round 4): the check above is only worth its green if the pattern can match. The same copy with the floor
  // written in it, as a builder that let the exact floor through would write it, is caught for every floor of the table.
  it.each(table.filter(([f]) => /\d/.test(f)))(
    "red control: floor %j written into the copy is caught",
    (floor) => {
      const text = floorText(floor);
      expect(floorWord(floor).test(`${text}\nTầng ${floor}`), `pattern misses floor ${floor}`).toBe(
        true,
      );
      expect(floorWord(floor).test(`${text} (tầng ${floor}).`)).toBe(true);
    },
  );

  it("leaves the floor out when the cell has no number", () => {
    const text = publicUnitText(
      publicUnit({ ...PUBLIC_VALUES, floor: "" } as unknown as Listing),
      WORDS,
    );
    expect(text).not.toContain("Tầng");
  });
});
