"use client";

// The open listing's own unit attributes in its record (row 3h): living area, floor, bedrooms, direction and property sub
// type. Since VP10-4 they are edited in place with the rest of the record (listing-record-edit.tsx, one edit button, one «Lưu»);
// this file keeps what that edit is made of — the listing's own values as the grid last saved them, the draft of the
// five and the change it sends — and «Lấy lại» on one line of the record. An empty field follows the catalog again.
import { useContext } from "react";

import { runDoorChange } from "@/components/candidate/use-change";
import type { Listing } from "@/generated/ontology";
import { usePermitted } from "@/modules/identity/ui";

import { ownLandRoadOf, type OwnLandRoad } from "../land-road";
import type { OwnField, UnitAttributesChange } from "../save-door";
import {
  UNIT_ATTRIBUTE_FIELDS,
  ownAttributesOf,
  readBedrooms,
  readFloor,
  readLivingArea,
  sameAttribute,
  type AttributeProblem,
  type OwnAttributes,
  type UnitAttributeField,
} from "../unit-attributes";

import { attributeUndo } from "./attribute-cells";
import { CELL_EDIT_COPY } from "./cell-edit-copy";
import { DetailsEditContext } from "./listing-details-edit";
import { RECORD_COPY } from "./record-copy";
import {
  UNIT_ATTRIBUTE_COPY as COPY,
  attributeInput,
  type UnitAttributeWords,
} from "./unit-attribute-copy";

/** The own values of one listing: as the grid last saved them, else as the page read them. */
export function useOwnAttributes(id: string, read: OwnAttributes | undefined): OwnAttributes {
  const api = useContext(DetailsEditContext);
  const saved: Listing | undefined = api?.saved(id);
  return saved ? ownAttributesOf(saved) : (read ?? {});
}

/** Row DT-8: the own land and road values of one listing, as the grid last saved them, else as the page read them. */
export function useOwnLand(id: string, read: OwnLandRoad | undefined): OwnLandRoad {
  const api = useContext(DetailsEditContext);
  const saved: Listing | undefined = api?.saved(id);
  return saved ? ownLandRoadOf(saved) : (read ?? {});
}

/** The value of a choice that follows the catalog (no own value). */
export const ATTRIBUTE_NONE = "__catalog";

export type AttributesDraft = Record<UnitAttributeField, string>;

/** The draft of the five: the listing's own values as typed text, a choice that follows the catalog on ATTRIBUTE_NONE. */
export const attributesDraftOf = (own: OwnAttributes): AttributesDraft => ({
  livingArea: attributeInput(own.livingArea),
  floor: own.floor ?? "",
  bedroomsTotal: attributeInput(own.bedroomsTotal),
  directionFaces: own.directionFaces ?? ATTRIBUTE_NONE,
  propertySubType: own.propertySubType ?? ATTRIBUTE_NONE,
});

type Read = { ok: true; value: string | number | null } | { ok: false; problem: AttributeProblem };

/** One field of the draft read by its own reader; empty (or following the catalog) is no own value. */
export function readAttributeDraft(field: UnitAttributeField, draft: AttributesDraft): Read {
  const raw = draft[field];
  if (raw === ATTRIBUTE_NONE || raw.trim() === "") return { ok: true, value: null };
  if (field === "livingArea") return readLivingArea(raw);
  if (field === "bedroomsTotal") return readBedrooms(raw);
  if (field === "floor") return readFloor(raw);
  return { ok: true, value: raw };
}

/**
 * The change from what the listing holds to the draft: only the attributes that change. An own value equal to the
 * catalog's is still the company's (it stays when the catalog changes later); an empty field drops the own value.
 */
export function attributesChangeOf(
  own: OwnAttributes,
  draft: AttributesDraft,
): UnitAttributesChange | null {
  const change: Record<string, unknown> = { field: "unitAttributes" };
  for (const f of UNIT_ATTRIBUTE_FIELDS) {
    const read = readAttributeDraft(f, draft);
    if (!read.ok) continue;
    const had = own[f];
    if (read.value === null) {
      if (had !== undefined) change[f] = null;
    } else if (had === undefined || !sameAttribute(read.value, had)) change[f] = read.value;
  }
  return Object.keys(change).length > 1 ? (change as UnitAttributesChange) : null;
}

/**
 * «Lấy lại» on one line of the record (row 3h): clears the own value through the grid's door, with «Hoàn tác» that
 * writes it back with its source. Null without the grid's write or the right to edit.
 */
export function useAttributeRevert(
  id: string,
  unitNumber: string,
  own: OwnAttributes & OwnLandRoad,
  words: UnitAttributeWords,
): ((field: OwnField, catalogShown: string, name?: string) => void) | null {
  const api = useContext(DetailsEditContext);
  const permitted = usePermitted();
  if (!api || !permitted("updateListing")) return null;
  return (field, catalogShown, name) => {
    // Row DT-8: a land or road field is named by the word its record line shows.
    const fieldName = name ?? words.names[field as UnitAttributeField];
    const what = COPY.whatNamed(
      fieldName,
      words,
      unitNumber,
      COPY.backToCatalog(words, catalogShown),
    );
    let back = attributeUndo(own, [field]);
    void runDoorChange({
      done: CELL_EDIT_COPY.done(what, true),
      undone: CELL_EDIT_COPY.undone(what),
      write: async () => {
        const result = await api.write(
          id,
          { field: "unitAttributes", [field]: null },
          new Date().toISOString(),
        );
        api.changed();
        // What the listing held when this went through: an edit may have been ahead of it (row NQ-B).
        const over = result === "saved" ? api.before?.(id) : undefined;
        if (over) back = attributeUndo(over, [field]);
        return result;
      },
      undo: async () => {
        const result = await api.write(id, back, new Date().toISOString());
        if (result === "saved") api.changed();
        return result;
      },
      failed: (why) => RECORD_COPY.detailsFailed(why),
      undoFailed: (why) => RECORD_COPY.detailsUndoFailed(what, why),
    });
  };
}
