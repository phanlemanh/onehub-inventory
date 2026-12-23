"use client";
// The three fields that point at a unit's place (row DT-6, AC-4, AC-5): the project, then its towers and rows, then the
// units of the tower chosen. Each step lists only what the step before holds, waiting units of the company included, and
// takes typed text for what is not there yet. The store's one suggestion block, as the search input over them.
import type { ReactNode } from "react";

import { RecordField } from "@/components/candidate/record-field";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/components/reui/autocomplete";
import { label } from "@/modules/company-config";
import { ProjectField } from "@/modules/company-config/ui";

import { placeKey, placeParts, samePlace } from "../../unit-place";
import type { FoundUnit, PlaceUnits } from "../../unit-search-types";

import { useListOpen, type Asked } from "./draft-asked";
import { DRAFT_COPY } from "./draft-copy";
import { kindWord, PLACE_COPY } from "../place-copy";
import { projectQuery, usePlaceBuildings, usePlaceUnits } from "./draft-place-search";
import {
  choosePlaceUnit,
  placeTyped,
  projectOf,
  setPlaceBuilding,
  setPlaceUnit,
  setProject,
  type DraftState,
} from "./draft-rules";
import { readDraft, updateDraft } from "./draft-state";
import { keeperOf } from "./draft-suggest";
import { RowWords } from "./draft-suggest-list";

/** The ids of the three inputs (their labels' `for`, and the browser tests). */
export const PLACE_INPUT_IDS = {
  project: "draft-project",
  building: "draft-building-text",
  unit: "draft-unit-text",
} as const;

/** The most rows a step lists; a tower can hold hundreds of units, and typing narrows them down. */
export const STEP_ROWS = 50;

/** One row of a step: a tower or a unit that is there, or «Thử lại». */
interface StepRow {
  key: string;
  text: string;
  detail: string | null;
  pick: () => void;
  retry?: true;
}

/** The rows whose name holds the typed text; all of them once the text is one of them, so the choice can be changed. */
export function rowsLike(rows: readonly StepRow[], typed: string): readonly StepRow[] {
  const key = placeKey(typed);
  if (!key || rows.some((r) => placeKey(r.text) === key)) return rows;
  return rows.filter((r) => (placeKey(r.text) ?? "").includes(key));
}

/** The one unit of a tower that stands at the number typed, or null: none, or more than one. */
export function unitTyped(
  found: PlaceUnits | null,
  draft: Pick<DraftState, "code" | "buildingText" | "unitText">,
): FoundUnit | null {
  if (!found || draft.unitText.trim() === "") return null;
  const at = placeTyped(draft);
  const here = found.units.filter((u) => {
    // The door gave the units of the tower asked for, those in no row whose code says that tower among them.
    const { unit } = placeParts(u);
    return unit !== null && samePlace({ building: at.building, unit }, at);
  });
  return here.length === 1 ? here[0]! : null;
}

/** Chooses the unit that stands at the number typed; the inputs keep what the person typed. */
function takeTyped(s: DraftState, found: PlaceUnits | null): DraftState {
  const unit = s.manual && !s.chosen ? unitTyped(found, s) : null;
  if (!unit) return s;
  return {
    ...choosePlaceUnit(s, unit, keeperOf(unit, found?.keepers)),
    buildingText: s.buildingText,
    unitText: s.unitText,
  };
}

interface StepFieldProps {
  id: string;
  name: string;
  field: string;
  value: string;
  hint: string;
  view: Asked<unknown>;
  rows: readonly StepRow[];
  retry: () => void;
  /** The list's own line while it has no row for what is typed. */
  none?: string | null;
  /** The field may stay empty. */
  optional?: boolean;
  error: string | null;
  disabled: boolean;
  onType: (value: string) => void;
}

function StepField({
  id,
  name,
  field,
  value,
  hint,
  view,
  rows,
  retry,
  none = null,
  optional = false,
  error,
  disabled,
  onType,
}: StepFieldProps) {
  const { open, again, onOpenChange, onLeave } = useListOpen();
  const askAgain = () => {
    again();
    retry();
  };
  const like = rowsLike(rows, value);
  const items: readonly StepRow[] =
    view.status === "failed"
      ? [{ key: "retry", text: DRAFT_COPY.retry, detail: null, pick: askAgain, retry: true }]
      : like.slice(0, STEP_ROWS);
  const status =
    view.status === "failed"
      ? DRAFT_COPY.searchFailed
      : view.status === "slow"
        ? DRAFT_COPY.searching
        : like.length > STEP_ROWS
          ? PLACE_COPY.more
          : view.status === "done" && like.length === 0 && value.trim() !== ""
            ? none
            : null;
  const shown = open && (items.length > 0 || status !== null);
  return (
    <RecordField
      label={name}
      mode="draft"
      field={field}
      htmlFor={id}
      optional={optional}
      error={error}
    >
      <Autocomplete
        items={[...items]}
        mode="none"
        openOnInputClick
        value={value}
        open={shown}
        onOpenChange={onOpenChange}
        onValueChange={(next, details) => {
          // As the search input: Esc keeps the text and goes on to the panel; a row pressed speaks through its click.
          if (details.reason === "escape-key") {
            details.allowPropagation();
            return;
          }
          if (details.reason === "item-press") return;
          onType(next);
        }}
        itemToStringValue={(row: StepRow) => (row.retry ? value : row.text)}
      >
        <AutocompleteInput
          id={id}
          placeholder={hint}
          autoComplete="off"
          disabled={disabled}
          onBlur={() => onLeave(shown)}
          aria-invalid={error ? true : undefined}
        />
        <AutocompleteContent data-slot={`${id}-suggestions`}>
          <AutocompleteStatus>{status}</AutocompleteStatus>
          <AutocompleteList>
            {(row: StepRow) => (
              <AutocompleteItem
                key={row.key}
                value={row}
                data-suggestion={row.retry ? "retry" : "step"}
                onClick={row.pick}
              >
                <RowWords text={row.text} detail={row.detail} />
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
    </RecordField>
  );
}

const unitDetail = (unit: FoundUnit): string | null =>
  [kindWord(unit.propertySubType), unit.kind === "pending" ? label("PendingUnit") : null]
    .filter(Boolean)
    .join(" · ") || null;

/** The project, the tower and the number, in the order a person says them. */
export function PlaceFields({
  draft,
  unitError,
}: {
  draft: DraftState;
  /** What is wrong with the unit itself, under its number. */
  unitError: string | null;
}): ReactNode {
  const choice = projectOf(draft);
  const query = projectQuery(choice);
  const buildings = usePlaceBuildings(query);
  const units = usePlaceUnits(query, draft.buildingText, (found) =>
    updateDraft((s) => takeTyped(s, found)),
  );
  const found = units.view.status === "done" ? units.view.answer : null;
  const off = draft.saving || choice === null;
  const projectError = draft.errors.project ?? null;
  const towerRows: StepRow[] =
    buildings.view.status === "done"
      ? buildings.view.answer.buildings.map((name) => ({
          key: name,
          text: name,
          detail: null,
          pick: () => {
            updateDraft((s) => setPlaceBuilding(s, name));
            focusPlace("unit");
          },
        }))
      : [];
  const unitRows: StepRow[] = (found?.units ?? []).map((unit) => ({
    key: unit.kind === "unit" ? unit.upi : unit.pendingId,
    text: placeParts(unit).unit ?? "",
    detail: unitDetail(unit),
    pick: () => updateDraft((s) => choosePlaceUnit(s, unit, keeperOf(unit, found?.keepers))),
  }));
  return (
    <>
      <RecordField
        label={label("Subdivision")}
        mode="draft"
        field="Listing.subdivisionName"
        htmlFor={PLACE_INPUT_IDS.project}
        error={projectError}
      >
        <ProjectField
          id={PLACE_INPUT_IDS.project}
          draft={draft.project}
          onChange={(project) => updateDraft((s) => setProject(s, project))}
          invalid={projectError !== null}
          disabled={draft.saving}
        />
      </RecordField>
      <StepField
        id={PLACE_INPUT_IDS.building}
        name={PLACE_COPY.buildingLabel()}
        field="PendingUnit.buildingText"
        value={draft.buildingText}
        hint={choice === null ? PLACE_COPY.projectFirst() : PLACE_COPY.buildingHint}
        view={buildings.view}
        rows={towerRows}
        retry={buildings.retry}
        optional
        error={draft.errors.buildingText ?? null}
        disabled={off}
        onType={(text) => updateDraft((s) => setPlaceBuilding(s, text))}
      />
      <StepField
        id={PLACE_INPUT_IDS.unit}
        name={label("Unit")}
        field="PendingUnit.unitText"
        value={draft.unitText}
        hint={choice === null ? PLACE_COPY.projectFirst() : PLACE_COPY.unitHint()}
        view={units.view}
        rows={unitRows}
        retry={units.retry}
        none={PLACE_COPY.willWait()}
        error={unitError}
        disabled={off}
        onType={(text) => updateDraft((s) => takeTyped(setPlaceUnit(s, text), found))}
      />
    </>
  );
}

/**
 * Puts the cursor in one of the three inputs once it is drawn and on. A person who typed or pressed something else before
 * that keeps the cursor: taking it from the search input would close the list they are waiting for.
 */
export function focusPlace(which: keyof typeof PLACE_INPUT_IDS): void {
  const wentOn = new AbortController();
  for (const type of ["keydown", "input", "pointerdown"])
    document.addEventListener(type, () => wentOn.abort(), {
      capture: true,
      signal: wentOn.signal,
    });
  requestAnimationFrame(() => {
    if (wentOn.signal.aborted) return;
    wentOn.abort();
    document.getElementById(PLACE_INPUT_IDS[which])?.focus();
  });
}

/** Puts the cursor in the first of the three inputs that still waits for something (AC-10: the keyboard is enough). */
export function focusNextStep(): void {
  const s = readDraft();
  focusPlace(
    projectOf(s) === null ? "project" : s.buildingText.trim() === "" ? "building" : "unit",
  );
}
