// Row ZL-7 (_acceptance/the-can-va-anh-chu-gui AC-1, AC-3; E1, E2; PRODUCT-INVARIANTS SP-4): the card of one unit is the
// text «Gửi cho khách» copies, letter for letter, and holds nothing internal.
import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import { sampleInventoryData } from "@/app/(app)/inventory-sample-data";
import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import type { Listing, Unit } from "@/generated/ontology";
import { catalogAttributesOf, type CatalogAttributes } from "@/modules/listings";

import {
  approved,
  bases,
  internalFields,
  NOT_IN_COPY_LAYERS,
  NEEDED_FOR_A_COPY,
  ONTOLOGY,
  valuesOf,
  withField,
  CHOOSES_THE_KIND,
  type Base,
} from "../../../tests/support/customer-output";
import { customerCopies } from "./customer-copy";
import { notSendableWhy } from "./pick";
import { unitCard, type UnitCard } from "./unit-card";

const card = (listing: Listing, catalog?: CatalogAttributes): UnitCard => {
  const made = unitCard({ listing, ...(catalog ? { catalog } : {}) }, PUBLIC_UNIT_WORDS);
  if ("why" in made) throw new Error(`no card for ${listing.id}: ${made.why}`);
  return made;
};
const ofBase = (base: Base) =>
  card(
    base.listing as unknown as Listing,
    base.pending ? undefined : (base.unit as unknown as Unit as CatalogAttributes),
  );

const SAMPLE = sampleInventoryData();
const CATALOG = catalogAttributesOf(SAMPLE);

describe("the card of one unit", () => {
  it("is the text of «Gửi cho khách» for every unit of the sample company that may go", () => {
    const copies = customerCopies(SAMPLE.current, PUBLIC_UNIT_WORDS, CATALOG);
    expect(copies.length).toBeGreaterThan(5);
    for (const { id, copyText } of copies) {
      const listing = SAMPLE.current.find((l) => l.id === id)!;
      expect(card(listing, CATALOG[id]).text).toBe(copyText);
    }
  });

  it("is refused with the reason of «Gửi cho khách» for every unit that may not go", () => {
    const refused = SAMPLE.current.filter((l) => notSendableWhy(l) !== null);
    const said = refused.map((listing) => unitCard({ listing }, PUBLIC_UNIT_WORDS));
    expect(said).toEqual(refused.map((l) => ({ why: notSendableWhy(l) })));
    expect(new Set(said.map((s) => ("why" in s ? s.why : "")))).toEqual(
      new Set(["not-active", "not-ready"]),
    );
  });

  it("is the approved text on each kind of unit, and marked by the sha-256 of that text", () => {
    for (const base of bases(ONTOLOGY)) {
      const made = ofBase(base);
      expect(made.text).toBe(approved(base).text);
      expect(made.digest).toBe(createHash("sha256").update(made.text, "utf8").digest("hex"));
      expect(Object.keys(made).sort()).toEqual(["digest", "text"]);
    }
  });

  it("does not move with any internal field, and shows none of them", () => {
    const [full] = bases(ONTOLOGY);
    const before = ofBase(full);
    let tried = 0;
    for (const entity of ["Listing", "Unit"] as const)
      for (const field of internalFields(ONTOLOGY, entity)) {
        const key = `${entity}.${field.field}`;
        if (key === NOT_IN_COPY_LAYERS || key === CHOOSES_THE_KIND) continue;
        for (const value of valuesOf(ONTOLOGY, entity, field)) {
          if (value === undefined && NEEDED_FOR_A_COPY.includes(key)) continue;
          expect(
            ofBase(withField(full, entity, field.field, value)),
            `internal field in card: ${key}`,
          ).toEqual(before);
          tried += 1;
        }
      }
    expect(tried).toBeGreaterThan(60);
    expect(before.text, "internal field in card").not.toContain("CANH");
  });

  it("with no direction, no furnishing and no floor: no empty line, no dash", () => {
    const [full] = bases(ONTOLOGY);
    const bare = ["directionFaces", "floor"].reduce(
      (b, f) => withField(b, "Unit", f, undefined),
      withField(full, "Listing", "furnished", undefined),
    );
    const { text } = ofBase(bare);
    expect(text.split("\n")).toHaveLength(3);
    expect(text.split("\n").every((l) => l.trim() !== "")).toBe(true);
    expect(text).not.toMatch(/[—–]| · *$|^ *· /m);
  });
});
