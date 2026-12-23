// Prototype of row 3i (bang-hang-du-cot) for the scope gate, outside production only: which order the three new columns
// take (`five` type last, `type-first` type right after the keeper, `type-near` type right before the floor), how the floor
// is filtered (`floor-list`, `floor-range`: the order of `type-near`, rows sorted by floor), and a few low-rise, land and typeless units among the sample apartments. It goes away when the row is built.
import type { ListingPropertySubType } from "@/generated/ontology";
import type { CatalogAttributes } from "@/modules/listings";

const PROTOS = ["five", "type-first", "type-near", "floor-list", "floor-range"] as const;
export type ColumnsProto = (typeof PROTOS)[number];

export function columnsProtoFrom(
  asked: string | undefined,
  env: string | undefined,
): ColumnsProto | undefined {
  if (env === "production") return undefined;
  return PROTOS.find((p) => p === asked);
}

const TYPES: Readonly<Record<number, ListingPropertySubType | null>> = {
  2: "Townhouse",
  5: "Single Family Residence",
  7: "Unimproved Land",
  9: null,
};

/** The sample catalog with other property types at a few positions. */
export function mixedTypes(
  catalog: Record<string, CatalogAttributes>,
): Record<string, CatalogAttributes> {
  return Object.fromEntries(
    Object.entries(catalog).map(([id, unit], i) => [
      id,
      i in TYPES ? { ...unit, propertySubType: TYPES[i] ?? null } : unit,
    ]),
  );
}
