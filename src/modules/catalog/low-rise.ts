// Rule low-rise-type-sub-type (ontology/entities/Unit.yaml, row NT-F; applied by the catalog load of row NT-G): a
// low-rise unit's type goes with one RESO PropertySubType. This file is the only place of that rule.
import type { UnitLowRiseType, UnitPropertySubType } from "../../generated/ontology";

export type LowRiseType = UnitLowRiseType;
export type LowRiseSubType = Extract<UnitPropertySubType, "Townhouse" | "Single Family Residence">;

/** A low-rise type named by its label concept (ontology/labels.yaml), `LowRise` + the enum value. */
const CONCEPT = "LowRise";
type LowRiseConcept = `${typeof CONCEPT}${LowRiseType}`;

/** The rule's pairs, keyed by label concept in the order of the ontology; the type checks every enum value is here. */
const SUB_TYPE: Readonly<Record<LowRiseConcept, LowRiseSubType>> = {
  LowRiseAttached: "Townhouse",
  LowRiseSemiDetached: "Single Family Residence",
  LowRiseQuad: "Single Family Residence",
  LowRiseShophouse: "Townhouse",
  LowRiseDetached: "Single Family Residence",
};

/** The five low-rise types, in the order of the ontology. */
export const LOW_RISE_TYPES: readonly LowRiseType[] = Object.keys(SUB_TYPE).map(
  (concept) => concept.slice(CONCEPT.length) as LowRiseType,
);

export const isLowRiseType = (value: unknown): value is LowRiseType =>
  typeof value === "string" && Object.hasOwn(SUB_TYPE, `${CONCEPT}${value}`);

/** Every RESO PropertySubType a low-rise unit may have. The column is required, so no low-rise unit lacks the mark. */
export const LOW_RISE_SUB_TYPES: readonly LowRiseSubType[] = [...new Set(Object.values(SUB_TYPE))];

/** The RESO PropertySubType of a low-rise unit of this type. */
export function lowRiseSubType(t: LowRiseType): LowRiseSubType {
  return SUB_TYPE[`${CONCEPT}${t}`];
}
