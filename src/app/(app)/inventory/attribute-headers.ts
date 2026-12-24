// Titles of the property type, floor and direction columns (row 3i), from the label table, with the company's own words
// where it chose some (row 7e), like every other column of the inventory.
import type { ConceptCode } from "@/generated/labels";
import { label } from "@/modules/company-config";
import type { AttributeHeaders } from "@/modules/listings/ui";

export function attributeHeaders(
  overrides: Partial<Record<ConceptCode, string>>,
): AttributeHeaders {
  return {
    propertySubType: label("PropertySubType", { overrides }),
    floor: label("UnitFloorLocation", { overrides }),
    directionFaces: label("DirectionFaces", { overrides }),
  };
}
