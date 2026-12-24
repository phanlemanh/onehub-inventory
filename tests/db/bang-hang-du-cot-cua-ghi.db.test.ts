// Row 3i, AC-10 (E14): the grid draws a row from what the save door answers, so an answer «saved» must hold the value just
// written. Here every kind of change a cell of the grid sends goes through the real door of PATCH /api/v1/listings/[id],
// on this lane's Postgres, and its answer is held against the listing the page reads right after.
import { afterEach, describe, expect, it, vi } from "vitest";

import { customCheckOf } from "@/app/api/v1/listings/[id]/custom-check";
import type { Listing } from "@/generated/ontology";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { withCompany } from "@/modules/identity/with-company";
import type { ListingChange } from "@/modules/listings";
import { readInventory } from "@/modules/listings/inventory-read";
import { createListingsHandlers } from "@/modules/listings/listings-http";

import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";
import { cookie, doorOf, offer, ORIGIN, send } from "./can-cu-tra-gia-world";

// The catalog's server door is imported by the read; outside Next.js its "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const FIELDS = [
  { code: "ghi_chu", name: "Ghi chú", kind: "text", options: [] },
  { code: "view", name: "View", kind: "single_select", options: ["Hồ", "Phố"] },
  { code: "coc", name: "Tiền cọc", kind: "number", options: [] },
] as const;

const own = (part: Record<string, unknown>) =>
  ({ field: "unitAttributes", ...part }) as unknown as ListingChange;
const custom = (code: string, value: unknown) =>
  ({ field: "customField", code, value }) as unknown as ListingChange;

/** Every change a cell sends, in order, on one listing; with what the listing must hold after it, written before. */
const CHANGES: readonly [name: string, change: ListingChange, holds: Record<string, unknown>][] = [
  ["Giá", { field: "listPrice", listPrice: 4_200_000_000 }, { listPrice: 4_200_000_000 }],
  ["Bao phí", { field: "feeInclusion", feeInclusion: "Included" }, { feeInclusion: "Included" }],
  [
    "Loại hình",
    own({ propertySubType: "Townhouse" }),
    { propertySubType: "Townhouse", propertySubTypeSource: "Typed" },
  ],
  [
    "Loại hình về danh mục",
    own({ propertySubType: null }),
    { propertySubType: undefined, propertySubTypeSource: undefined },
  ],
  ["Tầng", own({ floor: "15A" }), { floor: "15A", floorSource: "Typed" }],
  ["Tầng về danh mục", own({ floor: null }), { floor: undefined, floorSource: undefined }],
  [
    "Hướng",
    own({ directionFaces: "Tây Bắc" }),
    { directionFaces: "Tây Bắc", directionFacesSource: "Typed" },
  ],
  ["Diện tích", own({ livingArea: 72.5 }), { livingArea: 72.5, livingAreaSource: "Typed" }],
  ["Phòng ngủ", own({ bedroomsTotal: 4 }), { bedroomsTotal: 4, bedroomsTotalSource: "Typed" }],
  [
    "Trường chữ",
    custom("ghi_chu", "[Tên] để chìa khoá"),
    { customFields: { ghi_chu: "[Tên] để chìa khoá" } },
  ],
  [
    "Trường chọn",
    custom("view", "Hồ"),
    { customFields: { ghi_chu: "[Tên] để chìa khoá", view: "Hồ" } },
  ],
  [
    "Trường số",
    custom("coc", 50),
    { customFields: { ghi_chu: "[Tên] để chìa khoá", view: "Hồ", coc: 50 } },
  ],
  ["Trường chữ bỏ trống", custom("ghi_chu", null), { customFields: { view: "Hồ", coc: 50 } }],
  [
    "Tình trạng",
    { field: "standardStatus", standardStatus: "Hold" },
    { standardStatus: "Hold", listPrice: 4_200_000_000, bedroomsTotal: 4 },
  ],
];
/** What the grid draws of a listing, and the two the next save and the confirmed time stand on. */
const DRAWN = [
  "listPrice",
  "standardStatus",
  "feeInclusion",
  "propertySubType",
  "propertySubTypeSource",
  "floor",
  "floorSource",
  "directionFaces",
  "directionFacesSource",
  "livingArea",
  "livingAreaSource",
  "bedroomsTotal",
  "bedroomsTotalSource",
  "customFields",
  "lastConfirmedAt",
  "version",
] as const;

/** Holds the answer against the written value and against the listing read again; names the first that differs. */
function answersWhatItWrote(
  name: string,
  answered: Listing,
  read: Listing,
  holds: Record<string, unknown>,
) {
  for (const [key, value] of Object.entries(holds))
    expect(answered[key as keyof Listing], `cua-tra-gia-tri-vua-ghi: ${name}, ${key}`).toEqual(
      value,
    );
  for (const key of DRAWN)
    expect(answered[key], `cua-tra-gia-tri-vua-ghi: ${name}, ${key} khác bản đọc lại`).toEqual(
      read[key],
    );
}

describe("cua-tra-gia-tri-vua-ghi", () => {
  it("cua-tra-gia-tri-vua-ghi: for every cell of the grid the answer «saved» is the listing the page reads next", async () => {
    const w = await world("cua_tra_vua_ghi");
    worlds.push(w);
    for (const s of catalogLoadStatements(sampleCatalog()))
      await w.db.owner.query(s.text, s.values);
    const unit = sampleCatalog().units.find((u) => u.propertySubType === "Condominium")!;
    const id = await offer(w, unit.upi);
    const h = createListingsHandlers({ door: doorOf(w), withCompany });
    const c = await cookie(w, "LA");
    const readAgain = async () =>
      (await asPerson(w, "LA", w.A, (db) => readInventory(db, w.id.LA))).current.find(
        (l) => l.id === id,
      )!;
    let last = await readAgain();
    for (const [name, change, holds] of CHANGES) {
      const before = last;
      const res = await h.change(
        send(`${ORIGIN}/api/v1/listings/${id}`, "PATCH", { version: before.version, change }, c),
        id,
        {
          customCheck: async () =>
            customCheckOf(FIELDS.map((f) => ({ ...f, options: [...f.options] }))),
        },
      );
      expect(res.status, name).toBe(200);
      const answered = ((await res.json()) as { listing: Listing }).listing;
      last = await readAgain();
      expect(answered.version, name).toBe(before.version + 1);
      answersWhatItWrote(name, answered, last, holds);
      // Red twin: a door that answers with the listing as it was, one version on.
      expect(
        () => answersWhatItWrote(name, { ...before, version: last.version }, last, holds),
        name,
      ).toThrow(`cua-tra-gia-tri-vua-ghi: ${name}`);
    }
  });
});
