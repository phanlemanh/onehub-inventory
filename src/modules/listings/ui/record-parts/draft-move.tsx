"use client";
// «Gắn sang căn khác» (roadmap row 12, AC-8; state table ST-inventory-gan-can-chon, -tu-choi): the record head's «…»
// opens a dialog with the draft's own unit-code input (draft-unit-code.tsx), catalog units only, on the listing IN VIEW.
// Choosing unit Y and pressing the button sends PATCH /api/v1/listings/<id> {field:"unit", upi} through the grid's write,
// which knows the listing's version; a unit that already has an open listing is refused under the input with its code,
// and the record does not change. The «…» item opens the dialog through a small store, since a «…» slot asks for an item
// and draws nothing; the dialog itself has to stand somewhere in the record (MoveToOtherUnitDialog).
import { useContext, useRef, useState } from "react";

import { FormDialog, useFieldMissing } from "@/components/candidate/form-dialog";
import { useOpenings } from "@/components/candidate/late-answer";
import { recordIdIn } from "@/components/candidate/data-region";
import type { WriteOutcome } from "@/components/candidate/use-change";
import { notifyResult } from "@/components/templates/notify";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { label } from "@/modules/company-config";

import { openListingRefusal } from "../../messages";
import type { Invalid } from "../../save-door";
import type { FoundUnit, UnitKeeper } from "../../unit-search-types";
import { DetailsEditContext } from "../listing-details-edit";
import { CELL_EDIT_COPY } from "../cell-edit-copy";
import { RECORD_COPY } from "../record-copy";
import { listingThere, useInventoryWaysBack, type MoveDraft } from "../ways-back-context";

import { boxOf, type BoxTarget } from "./box-target";
import { DRAFT_COPY } from "./draft-copy";
import { keeperSentence } from "../place-copy";
import { PlaceLine } from "./draft-place-line";
import { codeOf } from "./draft-rules";
import { UnitCodeField, type UnitCodeFieldProps } from "./draft-unit-code";
import { useReadAgain } from "./read-again";

/** The listing being moved and the unit it is on now. The «…» item opens the dialog with the listing in view. */
export type MoveTarget = BoxTarget<MoveDraft>;
const dialog = boxOf<MoveDraft>();
export const openMove = dialog.open;

/** What the move's answer means: moved, an error under the input (the unit is taken), or one for the whole dialog. */
export type MoveResult =
  | { kind: "moved" }
  | { kind: "field"; message: string }
  | { kind: "form"; message: string; refused: boolean };

/** Reads the grid write's outcome, and the rule the server named when it refused the change. */
export function moveResult(
  outcome: WriteOutcome,
  refusal: Invalid | null,
  code: string,
): MoveResult {
  if (outcome === "saved") return { kind: "moved" };
  if (outcome === "refused" && refusal?.rule === "unit-open")
    return { kind: "field", message: openListingRefusal(refusal.unitNumber || code) };
  if (outcome === "refused" && refusal)
    return { kind: "form", message: DRAFT_COPY.codeRefused, refused: false };
  if (outcome === "refused")
    return { kind: "form", message: FRAME_COPY.refusedAction, refused: true };
  if (outcome === "conflict")
    return { kind: "form", message: DRAFT_COPY.moveConflict, refused: false };
  return {
    kind: "form",
    message: DRAFT_COPY.saveFailed(
      outcome === "offline" || outcome === "expired" ? outcome : "fault",
    ),
    refused: false,
  };
}

/**
 * The refusal shown under the input when the chosen unit already has ANOTHER open listing, or null. A listing on a
 * pending unit matched to the chosen catalog unit shows in the search as that unit's open listing (one place, two kinds
 * of unit), so moving it there must not count it as its own blocker: the server's move excludes the listing itself too.
 * It says who keeps that listing when the search told (row DT-6, AC-7).
 */
export function takenBy(
  chosen: FoundUnit | null,
  listingId: string,
  keeper?: UnitKeeper | null,
): string | null {
  if (!chosen || chosen.kind !== "unit" || !chosen.openListingId) return null;
  if (chosen.openListingId === listingId) return null;
  return [openListingRefusal(codeOf(chosen)), keeperSentence(keeper)].filter(Boolean).join(" ");
}

const MOVE_INPUT_ID = "move-unit-code";

/**
 * The move's code input, inside the dialog so it can read what the last press of the button found missing: the input
 * draws its own error line (RecordField), so without this a press with no unit chosen said nothing at all.
 */
function MoveCodeField(props: Omit<UnitCodeFieldProps, "id">) {
  const missing = useFieldMissing(MOVE_INPUT_ID);
  return <UnitCodeField {...props} id={MOVE_INPUT_ID} error={props.error ?? missing ?? null} />;
}

function MoveBody({ at, onClose }: { at: MoveTarget; onClose: () => void }) {
  const api = useContext(DetailsEditContext);
  const readAgain = useReadAgain();
  const ways = useInventoryWaysBack();
  const { again } = at;
  const [code, setCode] = useState(again?.draft.code ?? "");
  const [chosen, setChosen] = useState<FoundUnit | null>(again?.draft.chosen ?? null);
  const [keeper, setKeeper] = useState<UnitKeeper | null>(again?.draft.keeper ?? null);
  const [fieldError, setFieldError] = useState<string | null>(again?.errors["field"] ?? null);
  const [formError, setFormError] = useState<{ message: string; refused: boolean } | null>(
    again?.errors["form"] ? { message: again.errors["form"], refused: false } : null,
  );
  const [busy, setBusy] = useState(false);
  // Closing takes this body away; one opened since on the same listing is another, with its own words (row NQ-B).
  const openings = useOpenings();
  /** What the listing was when this move was first sent; none before that, and none once a change of it was told. */
  const seen = useRef(again?.draft.version);
  const taken = takenBy(chosen, at.listingId, keeper);
  const unitWords = label("Unit");
  const submit = async () => {
    if (chosen?.kind !== "unit") return;
    if (!api) {
      setFormError({ message: DRAFT_COPY.saveFailed("fault"), refused: false });
      return;
    }
    setBusy(true);
    const still = openings.sent();
    const record = recordIdIn(window.location.search) ?? at.listingId;
    const outcome = await api.write(
      at.listingId,
      { field: "unit", upi: chosen.upi },
      new Date().toISOString(),
      undefined,
      undefined,
      undefined,
      {
        seen: seen.current,
        leaves: (version) => {
          seen.current = version;
          return true;
        },
      },
    );
    if (outcome === "conflict") seen.current = undefined;
    // The grid's door calls a change the server would not take a fault; the rule it kept tells the two apart.
    const refusal = api.refusal?.(at.listingId) ?? null;
    const result = moveResult(
      outcome === "fault" && refusal ? "refused" : outcome,
      refusal,
      codeOf(chosen),
    );
    if (still()) setBusy(false);
    if (result.kind === "moved") {
      notifyResult({ message: DRAFT_COPY.moveDone(codeOf(chosen)) });
      api.changed();
      readAgain();
      if (still()) onClose();
    } else if (!still()) {
      // The dialog was left: said as a result; its own words speak of a dialog and of typing still there.
      const why =
        outcome === "refused" || outcome === "saved" || result.kind === "field"
          ? result.message
          : CELL_EDIT_COPY.saveFailed(
              `${unitWords.toLocaleLowerCase("vi")} ${codeOf(chosen)}`,
              outcome,
            );
      const over = outcome === "expired" || (result.kind === "form" && result.refused);
      if (!ways || over) notifyResult({ message: why });
      else
        ways.move({
          name: at.unitNumber,
          message: why,
          draft: {
            record,
            listingId: at.listingId,
            unitNumber: at.unitNumber,
            code,
            chosen,
            keeper,
            version: seen.current,
          },
          errors: { [result.kind]: result.message },
          there: listingThere(at.listingId, "events"),
        });
    } else if (result.kind === "field") setFieldError(result.message);
    else setFormError({ message: result.message, refused: result.refused });
  };
  return (
    <FormDialog
      box="typed"
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={DRAFT_COPY.moveToOtherUnit(unitWords)}
      description={`${DRAFT_COPY.moveNow(at.unitNumber)} ${DRAFT_COPY.moveHow()}`}
      submitLabel={DRAFT_COPY.moveToOtherUnit(unitWords)}
      busyLabel={RECORD_COPY.saving}
      busy={busy}
      slot="move-to-other-unit"
      resumed={again !== undefined}
      formError={formError?.message}
      refused={formError?.refused ?? false}
      missing={() =>
        chosen?.kind === "unit" && !taken
          ? []
          : [{ field: MOVE_INPUT_ID, message: taken ?? DRAFT_COPY.moveMissing() }]
      }
      onSubmit={() => void submit()}
    >
      <MoveCodeField
        label={unitWords}
        code={code}
        chosen={chosen !== null}
        disabled={busy}
        error={fieldError ?? taken}
        onType={(next) => {
          setCode(next);
          setChosen(null);
          setFieldError(null);
          setFormError(null);
        }}
        onChoose={(unit, next, heldBy) => {
          setCode(next);
          setChosen(unit);
          setKeeper(heldBy);
          setFieldError(null);
          setFormError(null);
        }}
      />
      <PlaceLine unit={chosen} />
    </FormDialog>
  );
}

/**
 * The dialog of «Gắn sang căn khác», open while the «…» item has set a listing. It must stand inside the record, under
 * the grid's DetailsEditProvider, to write through the grid's door.
 */
export function MoveToOtherUnitDialog() {
  const at = dialog.useTarget();
  if (!at) return null;
  return <MoveBody key={at.listingId} at={at} onClose={() => dialog.open(null)} />;
}
