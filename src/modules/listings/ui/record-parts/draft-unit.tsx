"use client";
// Draft slot of the unit record template (design/patterns/ho-so-can.md, draft state): the unit part's rows of a new
// record — the unit code input with its suggestions, then what the chosen unit brings.
// Filled by row 12 `them-can` (hàng 12). Only that row edits this file; the record frame reads it through ./order.ts.
//
// The code input (draft-unit-code.tsx) searches as the person types; one exact unit is chosen by itself, several are
// listed and none chosen, none gives the near group and the way to a unit made by hand. A chosen catalog unit reads its
// tower, floor, living area and property sub type right under the input; a chosen pending unit reads its code and the
// label PendingUnit; a unit already listed says so under the input with a link to that record, and nothing is saved.
import { useEffect, type MouseEvent, type ReactNode } from "react";

import { openRecordAddress, useDraftSeed } from "@/components/candidate/data-region";
import { RecordField } from "@/components/candidate/record-field";
import { Input } from "@/components/ui/input";
import { ProjectField } from "@/modules/company-config/ui";

import { openListingRefusal } from "../../messages";
import type { FoundUnit } from "../../unit-search-types";
import type { RecordLabels } from "../listing-record-full";
import { ProjectText } from "../project-text";
import { QUERY_WORD } from "../query-words";
import { DraftUnitFields } from "../draft-unit-fields";
import { RECORD_COPY } from "../record-copy";

import { DRAFT_COPY } from "./draft-copy";
import {
  chooseUnit,
  setProject,
  setText,
  startManual,
  takesProject,
  typeCode,
  type DraftState,
} from "./draft-rules";
import { resetDraft, updateDraft, useDraft } from "./draft-state";
import { UnitCodeField } from "./draft-unit-code";
import type { DraftPartProps } from "./types";

/** The ids of the draft's inputs (the browser tests and the label's `for`). */
export const DRAFT_INPUT_IDS = {
  code: "draft-unit-code",
  project: "draft-project",
  building: "draft-building-text",
  unit: "draft-unit-text",
} as const;

/**
 * A link to the open listing's record: the same panel turns to it; a modified click opens the record on this page in a
 * new tab (the record's own address, like «Chép đường dẫn»).
 */
export function OpenRecordLink({ listingId }: { listingId: string }) {
  const href = `?${QUERY_WORD.record}=${encodeURIComponent(listingId)}`;
  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openRecordAddress(listingId);
  };
  return (
    <a
      href={href}
      onClick={open}
      data-slot="draft-open-record"
      className="text-sm font-medium text-primary underline-offset-4 transition-colors hover:underline"
    >
      {DRAFT_COPY.openRecord}
    </a>
  );
}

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
 * What the chosen unit brings: the pending unit's code, then the fields of the kind the draft shows, the same rows as
 * the record's unit section (row DT-7, draft-unit-fields.tsx).
 */
function ChosenRows({
  unit,
  draft,
  labels,
}: {
  unit: FoundUnit;
  draft: DraftState;
  labels: RecordLabels;
}) {
  return (
    <>
      {unit.kind === "pending" ? (
        <ReadRow label={labels.unit} field="Listing.unitNumber">
          {DRAFT_COPY.pendingLine(unit.rawCode)}
        </ReadRow>
      ) : null}
      <ProjectRow draft={draft} labels={labels} />
      <DraftUnitFields draft={draft} labels={labels} building />
    </>
  );
}

/** The project, the tower and the unit of a unit made by hand: all optional, the texts at most 80 characters each. */
function ByHandRows({ draft, labels }: { draft: DraftState; labels: RecordLabels }) {
  const row = (field: "buildingText" | "unitText", id: string, label: string) => (
    <RecordField
      label={label}
      mode="draft"
      field={`PendingUnit.${field}`}
      htmlFor={id}
      optional
      error={draft.errors[field] ?? null}
    >
      <Input
        id={id}
        value={draft[field]}
        disabled={draft.saving}
        aria-invalid={draft.errors[field] ? true : undefined}
        onChange={(e) => updateDraft((s) => setText(s, field, e.target.value))}
      />
    </RecordField>
  );
  return (
    <>
      <ProjectRow draft={draft} labels={labels} />
      {row("buildingText", DRAFT_INPUT_IDS.building, labels.building)}
      {row("unitText", DRAFT_INPUT_IDS.unit, labels.unit)}
    </>
  );
}

/** The listing that already stands on the chosen unit, from the search or from the server's refusal. */
const openListingOf = (draft: DraftState): string | null =>
  draft.chosen?.openListingId ?? draft.refusedListingId;

function DraftUnitRows({ labels, seeded }: { labels: RecordLabels; seeded: boolean }) {
  const draft = useDraft();
  const open = openListingOf(draft);
  const error =
    draft.errors.code ??
    (draft.chosen?.openListingId ? openListingRefusal(draft.code.trim()) : null);
  return (
    <div className="flex flex-col gap-2">
      <UnitCodeField
        id={DRAFT_INPUT_IDS.code}
        label={RECORD_COPY.unitCode(labels.unit)}
        code={draft.code}
        chosen={draft.chosen !== null}
        disabled={draft.saving}
        error={error}
        onType={(code) => updateDraft((s) => typeCode(s, code))}
        onChoose={(unit, code) => updateDraft((s) => chooseUnit(s, unit, code))}
        onByHand={(code) => updateDraft((s) => startManual(s, code))}
        openAtStart={seeded}
      />
      {open ? (
        // A line of its own under the sentence, on the value column like it (T8): no label of its own.
        <RecordField label="" mode="draft" field="Listing.openListing" readOnly>
          <OpenRecordLink listingId={open} />
        </RecordField>
      ) : null}
      {draft.chosen ? <ChosenRows unit={draft.chosen} draft={draft} labels={labels} /> : null}
      {draft.manual ? <ByHandRows draft={draft} labels={labels} /> : null}
      {draft.manual ? <DraftUnitFields draft={draft} labels={labels} building={false} /> : null}
    </div>
  );
}

/**
 * The unit part of the draft; an empty draft each time it opens and again when it closes. Opened with a code (row 12b),
 * the code input holds it and searches it as if the person had typed it: one unit is chosen by itself, several are
 * listed and none chosen. The code follows the address: Enter on another code in the add row beside the open draft
 * types that code into the draft, and what the person filled in beside the unit stays (AC-4, AC-8).
 */
export function DraftUnit({ labels }: DraftPartProps): ReactNode {
  const seed = useDraftSeed();
  useEffect(() => {
    resetDraft();
    return resetDraft;
  }, []);
  useEffect(() => {
    if (seed) updateDraft((s) => typeCode(s, seed));
  }, [seed]);
  return <DraftUnitRows labels={labels} seeded={seed !== ""} />;
}
