"use client";
// The place line of the draft and of «Gắn sang căn khác» (row DT-6, AC-3, AC-6): «project › tower › unit» with one label,
// whether the catalog has the unit or it waits to be matched. A part nobody knows reads «—». The place of a catalog unit
// comes from the shared catalog, and the line says that is why it is not changed here.
import type { ReactNode } from "react";

import { RecordField } from "@/components/candidate/record-field";
import { Badge } from "@/components/reui/badge";
import { label } from "@/modules/company-config";

import { placeBadge, placeParts, placeText, type PlaceParts } from "../../unit-place";
import type { FoundUnit } from "../../unit-search-types";

import { PLACE_COPY } from "../place-copy";
import { codeToSave, placeTyped, type DraftState } from "./draft-rules";

/** The place the three fields point at while they name no unit that is there; null while they are all empty. */
function typedParts(draft: DraftState): PlaceParts | null {
  const { building, unit } = placeTyped(draft);
  const parts = {
    project: draft.project.typed.trim() || null,
    building: building?.trim() || null,
    unit: unit.trim() || null,
  };
  return parts.project || parts.building || parts.unit ? parts : null;
}

export function PlaceLine({
  unit,
  draft,
}: {
  unit: FoundUnit | null;
  /** The draft, whose three fields say the place while no unit is chosen. */
  draft?: DraftState;
}): ReactNode {
  const parts = unit ? placeParts(unit) : draft?.manual ? typedParts(draft) : null;
  if (!parts) return null;
  const badge = parts.unit ? placeBadge(unit) : null;
  const saved = !unit && draft && parts.unit ? codeToSave(draft) : null;
  return (
    <RecordField label={PLACE_COPY.placeLabel} mode="draft" field="Listing.place" readOnly>
      <div data-slot="draft-place" className="flex flex-col items-start gap-1.5 py-2">
        <span data-slot="draft-place-text">{placeText(parts)}</span>
        {badge ? (
          <Badge
            data-slot="draft-place-badge"
            variant={badge === "InCatalog" ? "secondary" : "outline"}
          >
            {label(badge)}
          </Badge>
        ) : null}
        {unit?.kind === "unit" ? (
          <span data-slot="place-locked" className="text-xs text-muted-foreground">
            {PLACE_COPY.locked()}
          </span>
        ) : null}
        {saved && saved !== draft?.code.trim() ? (
          <span data-slot="draft-saved-as" className="text-xs text-muted-foreground">
            {PLACE_COPY.savedAs(saved)}
          </span>
        ) : null}
      </div>
    </RecordField>
  );
}
