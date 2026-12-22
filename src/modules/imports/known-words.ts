// The words a cell or a header of an imported file may carry to the column guess (row NT-E, AC-2). Nothing here is
// invented: a word is a value of the ontology, the label or the English name of a concept in ontology/labels.yaml, a
// direction of the catalog, or a spelling the value reader (guess.ts) and the import's dictionaries already read.
// tests/nap-tep-ai-cho-qua.test.ts (b7) checks every word of WORD_GROUPS, HEADER_PHRASES, NUMBER_FIELD_WORDS and
// HEADER_PLAIN_WORDS against a source outside its list (a label, a value name, or a reason written in
// tests/support/siet-bai.ts). Adding one here sends it out of the machine.
import type { ConceptCode } from "@/generated/labels";
import { DIRECTION_VALUES } from "@/modules/catalog";
import { fold, label } from "@/modules/company-config";

import { HEADER_HINTS, NO_WORDS, YES_WORDS } from "./guess";
import {
  HEADER_DICTIONARY,
  STANDARD_HEADER_CONCEPTS,
  TARGET_CONCEPT,
  VALUE_CONCEPTS,
  VALUE_DICTIONARY,
  type StandardTarget,
} from "./targets";

/** A closed set of values: a column whose cells all belong to one group holds that kind of value. */
export interface WordGroup {
  name: string;
  /** As its source writes it, with its marks. */
  phrases: readonly string[];
  /** Spellings that only exist folded (see fold). */
  folded: readonly string[];
}

/** The value sets of a unit that the import has no target for; a sheet still carries them. */
const UNIT_VALUES: Record<string, Record<string, ConceptCode>> = {
  "Unit.finishLevel": {
    Shell: "FinishShell",
    "Exterior Finished": "FinishExteriorFinished",
    "Basic Finished": "FinishBasicFinished",
    Finished: "FinishFinished",
  },
  "Unit.lotPosition": {
    Corner: "LotCorner",
    Interior: "LotInterior",
    "End Unit": "LotEndUnit",
  },
  "Unit.lowRiseType": {
    Attached: "LowRiseAttached",
    "Semi Detached": "LowRiseSemiDetached",
    Quad: "LowRiseQuad",
    Detached: "LowRiseDetached",
  },
};

/** English names of value concepts (`en` in labels.yaml) that differ from the value itself. */
export const ENGLISH_NAMES: Partial<Record<ConceptCode, string>> = {
  FeeIncluded: "Fees included",
  FeeExcluded: "Fees excluded",
  FurnishedPartial: "Partially furnished",
  OccupantOwner: "Owner occupied",
  OccupantTenant: "Tenant occupied",
  FinishBasicFinished: "Basic finish",
  FinishFinished: "Fully finished",
  LotCorner: "Corner lot",
  LotInterior: "Interior lot",
  LotEndUnit: "End of row",
  LowRiseSemiDetached: "Semi-detached",
};

/** The eight directions in English, as docs/contracts/catalog-source/v1.schema.json writes them. */
const ENGLISH_DIRECTIONS = [
  "North",
  "Northeast",
  "East",
  "Southeast",
  "South",
  "Southwest",
  "West",
  "Northwest",
] as const;

/** Legal states as sheets write them with their marks; guess.ts reads each of them folded (LEGAL_WORDS). */
const LEGAL_PHRASES = [
  ...["Sổ", "Sổ đỏ", "Sổ hồng", "Sổ riêng", "Có sổ", "Chưa sổ", "Đã sổ", "Chờ sổ", "Làm sổ"],
  ...["Đang làm sổ", "Chưa làm sổ", "Đã làm sổ", "ĐLS", "HĐMB"],
];
const YES_NO_PHRASES = ["Có", "Không", "Chưa", "Rồi", "Đã"];

/** Both labels of a concept, its English name, and the value itself. */
const wordsOfConcept = (value: string, concept: ConceptCode): string[] => [
  value.replaceAll("_", " "),
  label(concept),
  label(concept, { transaction: "lease" }),
  ...(ENGLISH_NAMES[concept] ? [ENGLISH_NAMES[concept]] : []),
];

function conceptGroup(name: string, values: Record<string, ConceptCode>): WordGroup {
  return {
    name,
    phrases: [...new Set(Object.entries(values).flatMap(([v, c]) => wordsOfConcept(v, c)))],
    folded: Object.keys(VALUE_DICTIONARY[name as StandardTarget] ?? {}),
  };
}

const lowRise = conceptGroup("Unit.lowRiseType", UNIT_VALUES["Unit.lowRiseType"]!);

export const WORD_GROUPS: readonly WordGroup[] = [
  ...Object.entries(VALUE_CONCEPTS).map(([name, values]) => conceptGroup(name, values)),
  conceptGroup("Unit.finishLevel", UNIT_VALUES["Unit.finishLevel"]!),
  conceptGroup("Unit.lotPosition", UNIT_VALUES["Unit.lotPosition"]!),
  { ...lowRise, phrases: [...lowRise.phrases, label("LowRiseShophouse")] },
  {
    name: "Unit.directionFaces",
    phrases: [...DIRECTION_VALUES, ...ENGLISH_DIRECTIONS],
    folded: [],
  },
  { name: "Listing.legalStatus", phrases: LEGAL_PHRASES, folded: [] },
  {
    name: "yes-no",
    phrases: YES_NO_PHRASES,
    folded: [...YES_WORDS, ...NO_WORDS].filter((w) => !/\d/.test(w)),
  },
];

/**
 * The header word the note column of a sheet carries. It only recognises a sheet's note column, and the company field
 * of that name the notes of split cells go to; the product never writes it as a name of its own.
 */
export const NOTE_HEADER = "Ghi chú";

/** Words a sheet writes above a column: the labels of the standard fields, and the note column every sheet has. */
export const HEADER_PHRASES: readonly string[] = [
  ...new Set([
    ...[...Object.values(TARGET_CONCEPT), ...STANDARD_HEADER_CONCEPTS].flatMap((c) => [
      label(c),
      label(c, { transaction: "lease" }),
    ]),
    NOTE_HEADER,
  ]),
];
/** The folded spellings the import already reads as a header. */
export const HEADER_FOLDED: readonly string[] = [
  ...HEADER_HINTS.map((h) => h.words),
  ...Object.keys(HEADER_DICTIONARY),
];

const NUMERIC_TARGETS: readonly StandardTarget[] = [
  "Unit.livingArea",
  "Unit.bedroomsTotal",
  "Unit.floor",
  "Listing.listPrice",
  "Listing.closePrice",
];
/**
 * Words a cell may put before its number («DT 75m2»), in lower case with their marks: without them «Tang 12»
 * could be a person. A folded spelling is taken only when it has no vowel («dt», «pn»), so it is no one's name.
 */
export const NUMBER_FIELD_WORDS: readonly string[] = [
  ...NUMERIC_TARGETS.map((t) => label(TARGET_CONCEPT[t]).toLocaleLowerCase("vi")),
  ...["living area", "bedrooms", "floor", "list price", "close price"],
  ...Object.entries(HEADER_DICTIONARY)
    .filter(([w, v]) => NUMERIC_TARGETS.includes(v.target) && /^[b-df-hj-np-tv-xz]+$/.test(w))
    .map(([w]) => fold(w)),
];

/**
 * Plain words a column name may keep after an honorific, folded: «chú» of «Ghi chú / Note» and «mo» of «Rent/mo (USD)»
 * read as honorifics, and the word after them as a name. Each word is one a fixture's column name was masked by, and
 * none is a given name or a surname (tests/nap-tep-ai-cho-qua.test.ts (b5)).
 */
export const HEADER_PLAIN_WORDS: readonly string[] = ["note", "notes", "usd"];
