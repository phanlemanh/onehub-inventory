"use client";
// The draft of a new unit record (VP10-4, design.md §1, design/patterns/ho-so-can.md, draft state): the same record
// panel and the same template as the read record, in its draft state. The frame draws what a draft shares with the read
// record — the summary with the status on the left and the price on the right, the titled parts — and the four draft
// slots give the rows: the unit, the open listing, taking back the last listing, and the one save button at the foot.
// Every slot is a file of row 12 under record-parts/, read through record-parts/order.ts; a part whose slot gives
// nothing leaves no trace. Until row 12 fills the save slot no draft opens (the head keeps the import button).
import type { ReactNode } from "react";

import { useActionPermission } from "@/components/candidate/action-permission";
import { useRecordLeave, type RecordView } from "@/components/candidate/data-region";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { TypedCell } from "@/components/candidate/typed-cell";
import { Button } from "@/components/ui/button";

import { Section, type RecordLabels } from "./listing-record-full";
import { RECORD_COPY } from "./record-copy";
import {
  RECORD_DRAFT_PARTS,
  RECORD_DRAFT_SAVE,
  RECORD_DRAFT_SUMMARY,
  draftTyped,
  resetDraft,
  useDraft,
  useDraftStart,
  type DraftSlot,
} from "./record-parts/order";
import { useRecordStandIns } from "./record-parts/stand-ins";
import type { DraftPartProps } from "./record-parts/types";

/** The words of a draft, from the label table through the page: its head, and the question before dropping it. */
export interface DraftWords {
  title: string;
  badge: string;
  /** label DiscardDraftQuestion */
  question: string;
  /** label DiscardDraft */
  discard: string;
}

/** The title of the frame part a draft slot stands in. */
function partTitle(part: string, labels: RecordLabels): string {
  if (part === "listing-unit") return labels.unit;
  if (part === "listing-offer") return labels.currentListing;
  return labels.listingsOfUnit;
}

/**
 * One draft slot inside its part. Slot parts are plain function components (record-parts/types.ts): the frame calls the
 * slot's part to see whether it gives anything, and draws the part's title only around real rows.
 */
function DraftPart({ slot, props }: { slot: DraftSlot; props: DraftPartProps }) {
  const Part = (useRecordStandIns().draftParts?.[slot.slot] ?? slot.Component) as (
    p: DraftPartProps,
  ) => ReactNode;
  const content = Part(props);
  if (content === null || content === undefined || content === false) return null;
  return (
    <Section slot={slot.part} title={partTitle(slot.part, props.labels)}>
      <div data-slot={slot.slot} className="flex flex-col gap-2">
        {content}
      </div>
    </Section>
  );
}

/** The body of a draft: the summary in the read record's shape, then the parts the draft slots fill. */
export function ListingRecordDraft({ labels, words }: { labels: RecordLabels; words: DraftWords }) {
  const props: DraftPartProps = { labels };
  // The summary's values from row 12's slot: the chosen unit's place line and the typed price (AC-1).
  const summary = RECORD_DRAFT_SUMMARY.use(props);
  // Closing asks before the draft is dropped (AC-4) while a field holds something the person put there; emptied again, or
  // filled by the add row alone, there is nothing to lose (row NQ-C, AC-7).
  const draft = useDraft();
  const start = useDraftStart();
  useRecordLeave({
    dirty: draftTyped(draft, start),
    question: words.question,
    why: FRAME_COPY.discard.why,
    confirm: words.discard,
    stay: FRAME_COPY.discard.stay,
    settle: true,
    // The draft ends as it is left, not once its fade is over: a save still on the way no longer finds it, and one
    // opened again at once starts empty.
    onLeave: resetDraft,
  });
  return (
    <div data-slot="listing-record" data-record-mode="draft" className="flex flex-col gap-4">
      <div data-slot="record-summary" className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <span data-slot="record-status">
            <TypedCell kind="status" value="Incomplete" />
          </span>
          <span
            data-slot="record-price"
            aria-label={labels.listPrice}
            className="shrink-0 text-lg font-semibold tabular-nums"
          >
            <TypedCell kind="money" value={summary?.price ?? null} />
          </span>
        </div>
        {summary?.place ? (
          <p data-slot="record-place" className="text-sm text-muted-foreground">
            {summary.place}
          </p>
        ) : null}
      </div>
      {RECORD_DRAFT_PARTS.map((slot) => (
        <DraftPart key={slot.slot} slot={slot} props={props} />
      ))}
    </div>
  );
}

/** The draft's one button at its foot, from the save slot: the record's one primary button. */
export function DraftSaveFoot({ labels }: { labels: RecordLabels }) {
  const standIn = useRecordStandIns().draftSave;
  const action = (standIn ?? RECORD_DRAFT_SAVE.use)({ labels });
  const permitted = useActionPermission();
  if (!action || !permitted(action.permission, action.mine ?? true)) return null;
  return (
    <div data-slot="record-footer" className="flex flex-col gap-2 border-t bg-background p-4">
      <Button
        size="lg"
        className="w-full"
        data-slot={RECORD_DRAFT_SAVE.slot}
        data-action={action.permission}
        data-action-key={action.key}
        disabled={action.busy}
        aria-busy={action.busy || undefined}
        onClick={action.onSelect}
      >
        {action.icon}
        {action.busy ? RECORD_COPY.saving : action.label}
      </Button>
    </div>
  );
}

/** Whether the draft can be saved: row 12 filled the save slot, or the showcase stands in for it. */
export function useDraftSaveFilled(): boolean {
  const standIn = useRecordStandIns().draftSave;
  return RECORD_DRAFT_SAVE.filled || standIn !== undefined;
}

/** The draft as the record panel shows it: label NewListing with its badge, the draft body, the save slot at the foot. */
export function listingDraftView(labels: RecordLabels, words: DraftWords): RecordView {
  return {
    title: words.title,
    badge: words.badge,
    mode: "draft",
    body: <ListingRecordDraft labels={labels} words={words} />,
    footer: <DraftSaveFoot labels={labels} />,
  };
}
