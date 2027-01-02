// The company layer as the screens read it (row 7e): its parts, its rows and why a write was refused. Types and closed
// lists only, so a screen names them without reaching the server code of store.ts.
import type { FieldKind, FieldProblem } from "./rules";

export const LAYER_PARTS = ["labels", "fields", "aliases", "pending-units", "templates"] as const;
export type LayerPart = (typeof LAYER_PARTS)[number];

/**
 * Concepts a company may give its own words: the headers of the inventory's standard columns (row 2; the property type,
 * the floor and the direction since row 3i). A company's own field never takes the standard word of one of them, at the
 * company layer and at an import alike. The customer page never reads these (SP-4).
 */
export const LABELABLE_CONCEPTS = [
  "Unit",
  "Building",
  "Subdivision",
  "StandardStatus",
  "ListPrice",
  "LivingArea",
  "BedroomsTotal",
  "PropertySubType",
  "UnitFloorLocation",
  "DirectionFaces",
  "LastConfirmedAt",
] as const;
export type LabelableConcept = (typeof LABELABLE_CONCEPTS)[number];

export interface LayerLabel {
  id: string;
  concept: LabelableConcept;
  label: string;
}
export interface LayerField {
  code: string;
  name: string;
  kind: FieldKind;
  options: string[];
  position: number;
}
export interface LayerAlias {
  id: string;
  field: string;
  raw: string;
  value: string;
}
export interface LayerPendingUnit {
  id: string;
  rawCode: string;
  unitKey: string | null;
  matchedAt: string | null;
  /** The project the pending unit belongs to (row NT-G): a low-rise code matches only inside it. */
  subdivisionKey: string | null;
  /** The project the company made, when the unit belongs to one (row DT-5); never together with subdivisionKey. */
  pendingSubdivisionId: string | null;
  /** The name of whichever of the two it carries. */
  subdivisionName: string | null;
}
/** A project the company made, as Settings lists it (row DT-11). */
export interface LayerPendingProject {
  id: string;
  name: string;
  /** Live units a link would move, or that taking the link back would return. */
  units: number;
  /** The catalog project it is linked to. */
  linkedTo?: { subdivisionKey: string; name: string; hint?: string };
  /** The catalog has a project of this name; nothing links the two until a person does. */
  sameNameInCatalog: boolean;
}
/**
 * Where one column of a sheet goes: a standard field, a custom field, or out. `auto`: nobody
 * answered for it (it was empty, or its question was still open), so the next file is read afresh; without it a person
 * left it out, or nobody wrote down who.
 */
export type TemplateTarget =
  { standard: string } | { custom: string } | { skip: true; auto?: true };
export interface LayerTemplate {
  id: string;
  name: string;
  signature: string[];
  columns: TemplateTarget[];
}
export interface CompanyLayer {
  labels: LayerLabel[];
  fields: LayerField[];
  aliases: LayerAlias[];
  pendingUnits: LayerPendingUnit[];
  templates: LayerTemplate[];
  pendingProjects: LayerPendingProject[];
}

export type LayerProblem =
  | FieldProblem
  | "concept-unknown"
  | "label-empty"
  | "label-too-long"
  | "raw-empty"
  | "raw-too-long"
  | "value-not-in-set"
  | "field-no-set"
  | "kind-fixed"
  | "code-empty"
  | "code-too-long"
  | "target-unknown"
  | "columns-mismatch"
  | "taken"
  | "options-changed"
  | "not-found";
