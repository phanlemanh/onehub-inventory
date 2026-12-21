// Row DT-8 (dat-va-duong-thap-tang, AC-1, AC-4): the eight land and road values in the record's edit state, the way
// unit-attributes-edit.ts keeps the five of row 3h — the draft as typed text, each field read by its own reader, and the
// change that sends only what differs from the listing's own values. An empty field (or a choice that follows the
// catalog) drops the own value. Pure.
import { formatArea, formatLength } from "@/lib/format";

import { LAND_ROAD_FIELDS, readLandRoad, type LandRoadField, type OwnLandRoad } from "../land-road";
import type { UnitAttributesChange } from "../save-door";
import { sameAttribute, type AttributeProblem } from "../unit-attributes";

import { attributeInput } from "./unit-attribute-copy";
import { ATTRIBUTE_NONE } from "./unit-attributes-edit";

export type LandDraft = Record<LandRoadField, string>;

/** The two fields chosen from a list; the other six are typed. */
export const LAND_CHOICE_FIELDS = ["lotShape", "roadFrontageType"] as const;
type LandChoiceField = (typeof LAND_CHOICE_FIELDS)[number];

export const isLandChoice = (field: LandRoadField): field is LandChoiceField =>
  (LAND_CHOICE_FIELDS as readonly string[]).includes(field);

/** The draft of the eight: own numbers as typed text, an own choice by its value, a choice with none on ATTRIBUTE_NONE. */
export function landDraftOf(own: OwnLandRoad): LandDraft {
  const draft = {} as Record<LandRoadField, string>;
  for (const f of LAND_ROAD_FIELDS)
    draft[f] = isLandChoice(f)
      ? ((own[f] as string | undefined) ?? ATTRIBUTE_NONE)
      : attributeInput(own[f]);
  return draft;
}

type Read = { ok: true; value: string | number | null } | { ok: false; problem: AttributeProblem };

/** One field of the draft read by its own reader (land-road.ts); empty or following the catalog is no own value. */
export function readLandDraft(field: LandRoadField, draft: Readonly<LandDraft>): Read {
  const raw = draft[field];
  if (raw === ATTRIBUTE_NONE || raw.trim() === "") return { ok: true, value: null };
  return readLandRoad(field, raw);
}

/** The change from the listing's own values to the draft: only the fields that change; null when none does. */
export function landChangeOf(
  own: OwnLandRoad,
  draft: Readonly<LandDraft>,
): Omit<UnitAttributesChange, "field"> | null {
  const change: Record<string, unknown> = {};
  for (const f of LAND_ROAD_FIELDS) {
    const read = readLandDraft(f, draft);
    if (!read.ok) continue;
    const had = own[f];
    if (read.value === null) {
      if (had !== undefined && had !== null) change[f] = null;
    } else if (had === undefined || had === null || !sameAttribute(read.value, had))
      change[f] = read.value;
  }
  return Object.keys(change).length > 0 ? (change as Omit<UnitAttributesChange, "field">) : null;
}

const AREA = new Set<LandRoadField>(["lotSizeArea", "buildingAreaTotal"]);

/** A typed field's catalog value as its input's hint: «90 m²», «5,5 m», «2». */
export function landHint(field: LandRoadField, value: unknown): string | undefined {
  if (typeof value !== "number") return undefined;
  if (AREA.has(field)) return formatArea(value);
  if (field === "openSides") return String(value);
  return formatLength(value);
}
