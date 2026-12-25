"use client";
// Draft slot of the unit record template (design/patterns/ho-so-can.md, draft state): the unit part's rows of a new
// record — the unit code input with its suggestions, then what the chosen unit brings.
// Filled by row 12 `them-can` (hàng 12). Only that row edits this file; the record frame reads it through ./order.ts.
//
// The search input (draft-unit-code.tsx) searches as the person types; one exact unit is chosen by itself, several are
// listed and none chosen. «Chỉ vị trí» opens the three fields under it (draft-place-fields.tsx, row DT-6): project, tower,
// number, for a unit whose code nobody remembers or that is not in the catalog yet. A unit chosen either way reads its
// place on one line, then its fields; a unit already listed says who keeps it, and nothing is saved.
import { useEffect, type ReactNode } from "react";

import { useDraftSeed } from "@/components/candidate/data-region";
import { RecordField } from "@/components/candidate/record-field";
import { ProjectField } from "@/modules/company-config/ui";

import { openListingRefusal } from "../../messages";
import type { FoundUnit } from "../../unit-search-types";
import type { RecordLabels } from "../listing-record-full";
import { ProjectText } from "../project-text";
import { DraftUnitFields } from "../draft-unit-fields";

import { OpenUnitNote } from "./draft-open-unit";
import { keeperSentence, PLACE_COPY } from "../place-copy";
import { focusNextStep, PLACE_INPUT_IDS, PlaceFields } from "./draft-place-fields";
import { PlaceLine } from "./draft-place-line";
import { usePlaceSeed } from "./draft-place-seed";
import {
  chooseUnit,
  codeToSave,
  draftTypedBesidesUnit,
  openPlace,
  searchFor,
  setProject,
  takesProject,
  typeCode,
  type DraftState,
} from "./draft-rules";
import { draftStartsHere, resetDraft, updateDraft, useDraft, useDraftStart } from "./draft-state";
import { UnitCodeField } from "./draft-unit-code";
import type { DraftPartProps } from "./types";

/** The ids of the draft's inputs (the browser tests and the label's `for`). */
export const DRAFT_INPUT_IDS = {
  code: "draft-unit-code",
  ...PLACE_INPUT_IDS,
} as const;

/** One read row under the code input (T4: read text, no input). */
function ReadRow({
  label,
  field,
  children,
}: {
  label: string;
  field: string;
  children: ReactNode;
}) {
  return (
    <RecordField label={label} mode="draft" field={field} readOnly>
      {children}
    </RecordField>
  );
}

/**
 * The project of a unit the catalog does not have (row DT-5): a field right under the code while the unit has none, read
 * text for a pending unit that has one. A catalog unit has no such line.
 */
function ProjectRow({ draft, labels }: { draft: DraftState; labels: RecordLabels }) {
  const has = draft.chosen?.kind === "pending" ? draft.chosen.project : undefined;
  if (has)
    return (
      <ReadRow label={labels.subdivision} field="Listing.subdivisionName">
        <ProjectText name={has.name} companyMade={has.source === "company"} />
      </ReadRow>
    );
  if (!takesProject(draft)) return null;
  const error = draft.errors.project ?? null;
  return (
    <RecordField
      label={labels.subdivision}
      mode="draft"
      field="Listing.subdivisionName"
      htmlFor={DRAFT_INPUT_IDS.project}
      optional
      error={error}
    >
      <ProjectField
        id={DRAFT_INPUT_IDS.project}
        draft={draft.project}
        onChange={(project) => updateDraft((s) => setProject(s, project))}
        invalid={error !== null}
        disabled={draft.saving}
      />
    </RecordField>
  );
}

/**
 * What the chosen unit brings: the project of a pending unit, then the fields of the kind the draft shows, the same rows
 * as the record's unit section (row DT-7, draft-unit-fields.tsx).
 */
function ChosenRows({ draft, labels }: { draft: DraftState; labels: RecordLabels }) {
  return (
    <>
      <ProjectRow draft={draft} labels={labels} />
      <DraftUnitFields draft={draft} labels={labels} building />
    </>
  );
}

/** The listing that already stands on the chosen unit, from the search or from the server's refusal. */
const openListingOf = (draft: DraftState): string | null =>
  draft.chosen?.openListingId ?? draft.refusedListingId;

/** The unit as the message to its list agent names it: the unit chosen, or the code the refused save sent. */
function namedUnit(draft: DraftState): { unitNumber: string; buildingName: string } {
  const unit: FoundUnit | null = draft.chosen;
  if (unit?.kind === "unit")
    return { unitNumber: unit.unitNumber, buildingName: unit.buildingName ?? "" };
  if (unit) return { unitNumber: unit.rawCode, buildingName: unit.buildingText ?? "" };
  return { unitNumber: codeToSave(draft).trim(), buildingName: "" };
}

/** What is wrong with the unit: the save's own sentence, or that it is listed already, with who keeps it (AC-7). */
function unitError(draft: DraftState, field: "code" | "unitText"): string | null {
  const said =
    draft.errors[field] ??
    (draft.chosen?.openListingId ? openListingRefusal(draft.code.trim()) : null);
  if (said === null || !openListingOf(draft)) return said;
  return [said, keeperSentence(draft.heldBy)].filter(Boolean).join(" ");
}

function DraftUnitRows({ labels, seeded }: { labels: RecordLabels; seeded: boolean }) {
  const draft = useDraft();
  const asksFirst = draftTypedBesidesUnit(draft, useDraftStart());
  const open = openListingOf(draft);
  return (
    <div className="flex flex-col gap-2">
      <UnitCodeField
        id={DRAFT_INPUT_IDS.code}
        label={draft.manual ? PLACE_COPY.searchLabel : labels.unit}
        code={draft.code}
        chosen={draft.chosen !== null}
        disabled={draft.saving}
        error={draft.manual ? (draft.errors.code ?? null) : unitError(draft, "code")}
        onType={(code) => updateDraft((s) => typeCode(s, code))}
        onChoose={(unit, code, keeper) => updateDraft((s) => chooseUnit(s, unit, code, keeper))}
        onByHand={(at) => {
          updateDraft((s) => openPlace(s, at));
          focusNextStep();
        }}
        openAtStart={seeded}
      />
      {draft.manual ? <PlaceFields draft={draft} unitError={unitError(draft, "unitText")} /> : null}
      <PlaceLine unit={draft.chosen} draft={draft} />
      {open ? (
        // A line of its own under the place, on the value column like it (T8): no label of its own.
        <RecordField label="" mode="draft" field="Listing.openListing" readOnly>
          <OpenUnitNote
            key={open}
            unit={namedUnit(draft)}
            listingId={open}
            keeper={draft.heldBy}
            ask
            asksFirst={asksFirst}
          />
        </RecordField>
      ) : null}
      {draft.manual ? (
        <DraftUnitFields draft={draft} labels={labels} building={false} />
      ) : draft.chosen ? (
        <ChosenRows draft={draft} labels={labels} />
      ) : null}
    </div>
  );
}

/**
 * The unit part of the draft; an empty draft each time it opens and again when it closes. Opened with a text (row 12b),
 * the search input holds it and searches it as if the person had typed it: one unit is chosen by itself, several are
 * listed and none chosen. The text follows the address: Enter on another code in the add row beside the open draft
 * types that code into the draft, and what the person filled in beside the unit stays (AC-4, AC-8). A project, a tower
 * or a unit picked in the add row comes with the text (row DT-6, draft-place-seed.ts).
 */
export function DraftUnit({ labels }: DraftPartProps): ReactNode {
  const seed = useDraftSeed();
  const start = usePlaceSeed(seed);
  useEffect(() => {
    resetDraft();
    return resetDraft;
  }, []);
  useEffect(() => {
    if (!seed) return;
    updateDraft((s) => {
      const asked = searchFor(s, seed);
      if (start?.kind === "place") return openPlace(asked, start.at);
      if (start?.kind === "unit") return chooseUnit(asked, start.unit, start.code, start.keeper);
      return asked;
    });
    draftStartsHere();
    if (start?.kind === "place") focusNextStep();
  }, [seed, start]);
  return <DraftUnitRows labels={labels} seeded={seed !== "" && start === null} />;
}
