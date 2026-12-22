"use client";
// Row DT-7 (_acceptance/bo-truong-theo-loai-hinh, AC-1, AC-2, AC-4, AC-5, Hỏi-5 a): the unit's fields in the new-unit
// draft, the same rows as the record's unit section (unit-fields.ts) for the kind the draft shows. The property subtype
// and the unit values a listing keeps today are inputs, each following the catalog until something is typed; the rest
// read the catalog. Choosing another subtype redraws the rows at once, and what was typed stays (draft-rules.ts).
import type { ReactNode } from "react";

import { RecordField } from "@/components/candidate/record-field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { label } from "@/modules/company-config";

import { DIRECTION_VALUES } from "../../catalog";
import {
  PROPERTY_SUB_TYPES,
  UNIT_ATTRIBUTE_FIELDS,
  type UnitAttributeField,
} from "../unit-attributes";

import {
  LAND_ROAD_FIELDS,
  LOT_SHAPES,
  ROAD_FRONTAGE_TYPES,
  type LandRoadField,
} from "../land-road";

import { catalogSubTypeOf, chosenSubTypeOf } from "./draft-unit-values";
import { isLandChoice, landHint } from "./land-road-edit";
import type { RecordLabels } from "./listing-record-full";
import { setUnitValue, type DraftState, type DraftUnitField } from "./record-parts/draft-rules";
import { updateDraft } from "./record-parts/draft-state";
import { UNIT_ATTRIBUTE_COPY as COPY, attributeText } from "./unit-attribute-copy";
import { ATTRIBUTE_NONE } from "./unit-attributes-edit";
import { shownValue, unitFieldRows, type UnitFieldRow } from "./unit-fields";

/** The id of a unit value's input in the draft (its label's `for`, and the browser tests). */
export const draftUnitInputId = (field: DraftUnitField): string => `draft-unit-${field}`;

const isAttribute = (field: string): field is UnitAttributeField =>
  (UNIT_ATTRIBUTE_FIELDS as readonly string[]).includes(field);
const isLand = (field: string): field is LandRoadField =>
  (LAND_ROAD_FIELDS as readonly string[]).includes(field);

interface FieldsProps {
  draft: DraftState;
  labels: RecordLabels;
  /** Whether the rows name the building: not for a unit made by hand, whose tower is typed above them. */
  building: boolean;
}

/** The rows of the chosen unit, or of the unit made by hand, for the kind the draft shows. */
export function DraftUnitFields({ draft, labels, building }: FieldsProps): ReactNode {
  const chosen = draft.chosen;
  const catalog = chosen?.kind === "unit" ? chosen : null;
  const subType = chosenSubTypeOf(draft) ?? catalogSubTypeOf(draft);
  const unit = {
    ...catalog,
    ...(chosen?.kind === "pending" && chosen.buildingText
      ? { buildingName: chosen.buildingText }
      : {}),
    propertySubType: subType,
  };
  // What each input follows until something is typed: the catalog unit's values, and for the subtype the one the machine
  // filled, which a pending unit has too (Hỏi-4 a).
  const followed = { ...catalog, propertySubType: catalogSubTypeOf(draft) };
  const rows = unitFieldRows(unit, {
    word: (code, options) => label(code, options),
    known: {
      buildingName: labels.building,
      livingArea: labels.livingArea,
      floor: labels.floor,
      directionFaces: labels.direction,
      bedroomsTotal: labels.bedrooms,
      propertySubType: labels.propertyType,
    },
    subTypeValues: labels.propertyTypeValues,
    keep: [...UNIT_ATTRIBUTE_FIELDS, ...LAND_ROAD_FIELDS],
  }).filter((row) => building || row.field !== "buildingName");
  return (
    <>
      {rows.map((row) =>
        isAttribute(row.field) && labels.attributes ? (
          <UnitValueInput
            key={row.key}
            row={row}
            field={row.field}
            draft={draft}
            labels={labels}
            catalogValue={followed[row.field] ?? null}
          />
        ) : isLand(row.field) && labels.attributes ? (
          <LandValueInput
            key={row.key}
            row={row}
            field={row.field}
            draft={draft}
            labels={labels}
            catalogValue={(catalog?.[row.field] as string | number | null | undefined) ?? null}
          />
        ) : (
          <RecordField key={row.key} label={row.label} mode="draft" field={row.key} readOnly>
            {shownValue(row)}
          </RecordField>
        ),
      )}
    </>
  );
}

interface InputProps {
  row: UnitFieldRow;
  field: UnitAttributeField;
  draft: DraftState;
  labels: RecordLabels;
  /** The chosen catalog unit's value, which the input follows until something is typed. */
  catalogValue: string | number | null;
}

/** One unit value the draft keeps: a text input, or a choice for the direction and the subtype. */
function UnitValueInput({ row, field, draft, labels, catalogValue }: InputProps) {
  const words = labels.attributes!;
  const id = draftUnitInputId(field);
  const error = draft.errors[field] ?? null;
  const set = (value: string) => updateDraft((s) => setUnitValue(s, field, value));
  const catalogText =
    catalogValue === null ? null : attributeText(words, field, catalogValue as never);
  const follow =
    catalogText === null
      ? COPY.followCatalog(words)
      : `${COPY.followCatalog(words)} · ${catalogText}`;
  const items = [
    ...(field === "directionFaces" ? DIRECTION_VALUES : PROPERTY_SUB_TYPES).map((v) => ({
      value: v as string,
      label: attributeText(words, field, v as never),
    })),
    { value: ATTRIBUTE_NONE, label: follow },
  ];
  const control =
    field === "directionFaces" || field === "propertySubType" ? (
      <Select
        value={draft.unitValues[field] ?? ATTRIBUTE_NONE}
        onValueChange={(value) => set(String(value))}
        items={items}
      >
        <SelectTrigger id={id} data-draft-field={field} disabled={draft.saving}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    ) : (
      <Input
        id={id}
        data-draft-field={field}
        value={draft.unitValues[field] ?? ""}
        placeholder={catalogText ?? undefined}
        inputMode={
          field === "livingArea" ? "decimal" : field === "bedroomsTotal" ? "numeric" : undefined
        }
        disabled={draft.saving}
        aria-invalid={error ? true : undefined}
        onChange={(e) => set(e.target.value)}
      />
    );
  return (
    <RecordField label={row.label} mode="draft" field={row.key} htmlFor={id} optional error={error}>
      {control}
    </RecordField>
  );
}

interface LandInputProps {
  row: UnitFieldRow;
  field: LandRoadField;
  draft: DraftState;
  labels: RecordLabels;
  /** The chosen catalog unit's value, which the input follows until something is typed. */
  catalogValue: string | number | null;
}

/**
 * Row DT-8 (AC-1, AC-4): one land or road value of the draft — a typed number hinted by the catalog's value, or the lot
 * shape and road type chosen from the model's values or following the catalog.
 */
function LandValueInput({ row, field, draft, labels, catalogValue }: LandInputProps) {
  const words = labels.attributes!;
  const id = draftUnitInputId(field);
  const error = draft.errors[field] ?? null;
  const set = (value: string) => updateDraft((s) => setUnitValue(s, field, value));
  let control: ReactNode;
  if (isLandChoice(field)) {
    const prefix = field === "lotShape" ? "LotShape" : "RoadFrontage";
    const word = (v: string) => label(`${prefix}${v.replace(/ /g, "")}` as never);
    const values: readonly string[] = field === "lotShape" ? LOT_SHAPES : ROAD_FRONTAGE_TYPES;
    const items = [
      ...values.map((v) => ({ value: v, label: word(v) })),
      {
        value: ATTRIBUTE_NONE,
        label:
          catalogValue === null
            ? COPY.followCatalog(words)
            : `${COPY.followCatalog(words)} · ${word(String(catalogValue))}`,
      },
    ];
    control = (
      <Select
        value={draft.unitValues[field] ?? ATTRIBUTE_NONE}
        onValueChange={(value) => set(String(value))}
        items={items}
      >
        <SelectTrigger id={id} data-draft-field={field} disabled={draft.saving}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  } else {
    control = (
      <Input
        id={id}
        data-draft-field={field}
        value={draft.unitValues[field] ?? ""}
        placeholder={landHint(field, catalogValue)}
        inputMode={field === "openSides" ? "numeric" : "decimal"}
        disabled={draft.saving}
        aria-invalid={error ? true : undefined}
        onChange={(e) => set(e.target.value)}
      />
    );
  }
  return (
    <RecordField label={row.label} mode="draft" field={row.key} htmlFor={id} optional error={error}>
      {control}
    </RecordField>
  );
}
