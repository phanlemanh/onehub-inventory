// The words the redaction rule writes a unit's public text with (roadmap row 16a, src/modules/sharing/public-unit.ts),
// from the label table, the three floor bands included (Hỏi-1).
import { label } from "@/modules/company-config";
import type { PublicWords } from "@/modules/sharing";

const lower = (word: string) => word.toLocaleLowerCase("vi");

export const PUBLIC_UNIT_WORDS: PublicWords = {
  subType: {
    Condominium: label("SubTypeCondominium"),
    Townhouse: label("SubTypeTownhouse"),
    "Single Family Residence": label("SubTypeSingleFamily"),
    "Unimproved Land": label("SubTypeLand"),
  },
  furnished: {
    Furnished: label("FurnishedFull"),
    Partially: label("FurnishedPartial"),
    Unfurnished: label("FurnishedNone"),
  },
  bedrooms: lower(label("BedroomsTotal")),
  building: label("Building"),
  project: label("Subdivision"),
  direction: label("DirectionFaces"),
  band: {
    low: label("FloorBandLow"),
    middle: label("FloorBandMiddle"),
    high: label("FloorBandHigh"),
  },
  price: label("ListPrice"),
};
