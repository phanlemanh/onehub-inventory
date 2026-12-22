// Row NT-J (nap-tep-ai-gia-tri): the words of a sheet that say one thing in every company, by the group key of the word
// (company-config groupKey), read after the company's own spelling and before a person is asked. Kept apart from
// VALUE_DICTIONARY: that one also guides the column guess and what may be sent to the AI, and neither may move with a
// word added here. Left out on purpose (_acceptance/nap-tep-ai-gia-tri/design.md): status words, the short forms of a
// house kind, and any word two companies read differently.
import type { StandardTarget } from "./targets";

export const SHARED_WORDS: Partial<Record<StandardTarget, Readonly<Record<string, string>>>> = {
  "Listing.furnished": {
    "day du": "Furnished",
    full: "Furnished",
    fully: "Furnished",
    "fully furnished": "Furnished",
    partly: "Partially",
    part: "Partially",
    khong: "Unfurnished",
    no: "Unfurnished",
    none: "Unfurnished",
    bare: "Unfurnished",
    unfurnished: "Unfurnished",
    tho: "Unfurnished",
  },
  "Unit.propertySubType": {
    villa: "Single Family Residence",
    "twin villa": "Single Family Residence",
    "biet thu don lap": "Single Family Residence",
    "biet thu song lap": "Single Family Residence",
    townhouse: "Townhouse",
    "nha pho lien ke": "Townhouse",
    apartment: "Condominium",
    apt: "Condominium",
    penthouse: "Condominium",
    studio: "Condominium",
    land: "Unimproved Land",
    "dat nen": "Unimproved Land",
  },
  "Unit.directionFaces": {
    south: "Nam",
    north: "Bắc",
    east: "Đông",
    west: "Tây",
    "south east": "Đông Nam",
    "north east": "Đông Bắc",
    "south west": "Tây Nam",
    "north west": "Tây Bắc",
    se: "Đông Nam",
    ne: "Đông Bắc",
    sw: "Tây Nam",
    nw: "Tây Bắc",
    e: "Đông",
    w: "Tây",
    s: "Nam",
    dn: "Đông Nam",
    db: "Đông Bắc",
    tn: "Tây Nam",
    tb: "Tây Bắc",
    d: "Đông",
    t: "Tây",
    b: "Bắc",
  },
};
