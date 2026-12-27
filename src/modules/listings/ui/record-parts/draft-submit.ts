// Saving the new-unit draft (roadmap row 12, AC-1, AC-3, AC-4, AC-7): one POST /api/v1/listings with what the draft
// holds, after the draft's own checks. No request leaves a device without network. Each answer lands where the design
// doc puts it: the open-listing sentence under the code input (409), row 4's price sentence under the price (400), any
// other failure on one line with «Thử lại»; every input keeps what was typed. On 201 the page reads its rows again and
// the same panel opens the new listing's record.
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { failureOfStatus } from "@/lib/write-failure";
import { projectRefusal, projectToSend } from "@/modules/company-config/ui";

import type { AddListingBody } from "../../add-listing-body";
import { openListingRefusal } from "../../messages";
import { isWholeCode } from "../../unit-place";
import type { UnitKeeper } from "../../unit-search-types";
import { ADD_ROW_COPY } from "../add-row-copy";
import { CELL_EDIT_COPY } from "../cell-edit-copy";
import { RECORD_COPY } from "../record-copy";

import { DRAFT_COPY } from "./draft-copy";
import { PLACE_COPY } from "../place-copy";
import {
  checkDraft,
  checkPlace,
  codeToSave,
  errorsOf,
  offlineRefusal,
  reuseOn,
  takesProject,
  type DraftState,
  type DraftTyped,
} from "./draft-rules";
import { draftSent, readDraft, updateDraft } from "./draft-state";
import type { TypedUnitAttributes } from "../../add-listing-attributes";
import { draftUnitValues } from "../draft-unit-values";

/** What the draft sends, or why nothing can be sent yet: an error under one input. */
export type DraftRequest =
  | { ok: true; body: AddListingBody }
  | { ok: false; field: "code" | "project" | "unitText"; message: string };

/** The field a sentence about the unit itself stands under: the number while the three fields are open (row DT-6). */
const unitField = (s: DraftState): "code" | "unitText" => (s.manual ? "unitText" : "code");

/**
 * The body of the add from the draft and its checked values (the value matrix of «Xem trước rồi ghi»); with row DT-7,
 * the unit values the draft keeps for the kind it shows (draft-unit-values.ts).
 */
export function requestOf(
  s: DraftState,
  typed: DraftTyped,
  unitAttributes: TypedUnitAttributes = {},
): DraftRequest {
  const chosen = s.chosen;
  if (chosen?.openListingId)
    return { ok: false, field: unitField(s), message: openListingRefusal(typed.code) };
  if (!chosen && !s.manual) return { ok: false, field: "code", message: DRAFT_COPY.notChosen() };
  // Row DT-5: the project goes with the unit, and only with one that can take it.
  // A waiting unit reached through the three fields goes with it as well: the person said the project on the way there, so
  // undoing the import that had given it does not take it back (row NT-D).
  const said = takesProject(s) || (s.manual && chosen?.kind === "pending");
  const named = said ? projectToSend(s.project) : ({ ok: true } as const);
  if (!named.ok) return { ok: false, field: "project", message: named.message };
  const project = "choice" in named && named.choice ? { project: named.choice } : {};
  // A whole code no reader splits stands in the number field for the person to see; without a tower it says nothing the
  // code does not, so the unit goes with its code alone, as before the three fields.
  // So does a code whose tower and number are both left empty: the add door reads the place the screen says out of it.
  const codeOnly = !typed.buildingText && typed.unitText === typed.code && isWholeCode(typed.code);
  const unit: AddListingBody["unit"] = !chosen
    ? {
        code: typed.code,
        ...(typed.buildingText ? { buildingText: typed.buildingText } : {}),
        ...(typed.unitText && !codeOnly ? { unitText: typed.unitText } : {}),
        ...project,
      }
    : chosen.kind === "unit"
      ? { upi: chosen.upi, code: typed.code }
      : { pendingUnitId: chosen.pendingId, ...project };
  // Row 12b (AC-10): with the box on, the price is always sent, empty when the person cleared it, so the earlier
  // listing's price never comes back in its place.
  const reuse = chosen?.previous ? reuseOn(s) : null;
  const price =
    reuse === true
      ? { listPrice: typed.listPrice ?? "" }
      : typed.listPrice
        ? { listPrice: typed.listPrice }
        : {};
  return {
    ok: true,
    body: {
      unit,
      ...(s.keeper ? { listAgentUserId: s.keeper } : {}),
      ...price,
      ...(reuse === null ? {} : { reuse }),
      ...(Object.keys(unitAttributes).length > 0 ? { unitAttributes } : {}),
    },
  };
}

/** What an answer of the add means for the draft. */
export type SubmitOutcome =
  | { kind: "added"; id: string }
  | {
      kind: "field";
      field: "code" | "project" | "unitText" | "price" | "keeper";
      message: string;
      listingId?: string;
      /** Who keeps that listing (row DT-6, AC-7); null: nobody; absent: the door names no listing. */
      heldBy?: UnitKeeper | null;
    }
  | { kind: "failed"; message: string; retry: boolean };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

/** The keeper of a refusal's listing: null when the door names none, undefined when it says something else. */
export function readKeeper(v: unknown): UnitKeeper | null | undefined {
  if (v === undefined || v === null) return null;
  return isObject(v) && typeof v.name === "string" && typeof v.self === "boolean"
    ? { name: v.name, self: v.self }
    : undefined;
}

/** Reads one answer by the one rule of src/lib/write-failure.ts; `body` is the parsed JSON, or null. */
export function outcomeOf(
  answer: { ok: boolean; status: number },
  body: unknown,
  s: DraftState,
  code: string,
): SubmitOutcome {
  const b = isObject(body) ? body : {};
  if (answer.ok)
    return typeof b.id === "string"
      ? { kind: "added", id: b.id }
      : { kind: "failed", message: DRAFT_COPY.saveFailed("fault"), retry: true };
  switch (failureOfStatus(answer.status)) {
    case "expired":
      return { kind: "failed", message: DRAFT_COPY.saveFailed("expired"), retry: true };
    case "refused":
      return { kind: "failed", message: FRAME_COPY.refusedAction, retry: false };
    case "conflict": {
      if (b.error !== "conflict")
        return { kind: "failed", message: DRAFT_COPY.saveFailed("gone"), retry: false };
      // Without the listing nothing is known of who keeps it: two people saved at the same moment.
      const heldBy = typeof b.listingId === "string" ? readKeeper(b.keeper) : undefined;
      return {
        kind: "field",
        field: unitField(s),
        message: typeof b.message === "string" ? b.message : openListingRefusal(code),
        ...(typeof b.listingId === "string" ? { listingId: b.listingId } : {}),
        ...(heldBy === undefined ? {} : { heldBy }),
      };
    }
    case "invalid": {
      const project =
        b.why === "project-other" && typeof b.message === "string"
          ? b.message
          : projectRefusal(b.why);
      if (project) return { kind: "field", field: "project", message: project };
      if (b.why === "price")
        return { kind: "field", field: "price", message: CELL_EDIT_COPY.notUnderstood(s.price) };
      if (b.why === "keeper")
        return { kind: "field", field: "keeper", message: DRAFT_COPY.keeperRefused() };
      if (b.why === "unit-in-catalog")
        return { kind: "field", field: unitField(s), message: DRAFT_COPY.unitInCatalog() };
      if (b.why === "place-several")
        return { kind: "field", field: unitField(s), message: PLACE_COPY.several() };
      if (b.why === "place-standing" && typeof b.message === "string")
        return { kind: "field", field: unitField(s), message: b.message };
      if (b.why === "taken")
        return { kind: "field", field: unitField(s), message: PLACE_COPY.codeElsewhere() };
      if (b.why === "unit-attribute")
        return { kind: "failed", message: DRAFT_COPY.unitValueRefused(), retry: false };
      if (typeof b.why === "string")
        return { kind: "field", field: unitField(s), message: DRAFT_COPY.codeRefused };
      return { kind: "failed", message: DRAFT_COPY.saveFailed("fault"), retry: true };
    }
    case "fault":
      return { kind: "failed", message: DRAFT_COPY.saveFailed("fault"), retry: true };
  }
}

/** What the save needs from the page around it. */
export interface SubmitDeps {
  fetch: typeof fetch;
  online: () => boolean;
  /** Opens the new listing's record once it is saved (draft-state.ts, openSavedRecord); false when it could not. */
  open: (id: string) => boolean | void;
  /** The draft was left before its save answered: the page reads its rows again, and nothing opens. */
  left?: () => void;
  /** The session adds for others and must choose the keeper (draft-keeper.ts, useKeeperRequired). */
  keeperRequired?: boolean;
}

/** What a refused save says once its draft is gone: the draft's own sentences speak of words and a button still there. */
function toldLater(message: string): string {
  if (message === DRAFT_COPY.saveFailed("offline")) return FRAME_COPY.saveFailedOffline.title;
  if (message === DRAFT_COPY.saveFailed("expired")) return FRAME_COPY.sessionExpired.title;
  if (message === DRAFT_COPY.saveFailed("fault")) return RECORD_COPY.detailsFailed("fault");
  return message;
}

/**
 * Saves the draft once; a second press while it saves does nothing. An answer that comes once the draft was left moves
 * nothing and writes nowhere, it only says what became of the save; the answer is false then.
 */
export async function submitDraft(deps: SubmitDeps): Promise<boolean | void> {
  const s = readDraft();
  if (s.saving) return;
  // Offline, the line above the button already says so from the device's own state (draft-offer.tsx): nothing is
  // stored, so the line goes away by itself once the network is back.
  if (offlineRefusal(deps.online())) {
    updateDraft((d) => ({ ...d, submitError: null }));
    return;
  }
  const keeper = deps.keeperRequired && !s.keeper ? { keeper: DRAFT_COPY.keeperMissing() } : {};
  // Row DT-6: the three fields say what they lack each under its own input, beside what is wrong with any other value.
  const lacking = checkPlace(s);
  const checked = checkDraft({ ...s, code: codeToSave(s) });
  if (!checked.ok || lacking.length > 0) {
    const problems = checked.ok ? [] : checked.problems;
    updateDraft((d) => ({
      ...d,
      errors: {
        ...errorsOf([
          ...lacking,
          // No number, no code: the number's own sentence says it.
          ...problems.filter((p) => p.problem !== "code-empty" || !s.manual),
        ]),
        ...keeper,
      },
      submitError: null,
    }));
    return;
  }
  if (keeper.keeper) {
    updateDraft((d) => ({ ...d, errors: { ...d.errors, ...keeper }, submitError: null }));
    return;
  }
  // Row DT-7: a value the kind shows that its reader does not take stays under its input; nothing is sent.
  const unit = draftUnitValues(s);
  if (!unit.ok) {
    updateDraft((d) => ({ ...d, errors: { ...d.errors, ...unit.errors }, submitError: null }));
    return;
  }
  const request = requestOf(s, checked.value, unit.values);
  if (!request.ok) {
    updateDraft((d) => ({
      ...d,
      errors: { ...d.errors, [request.field]: request.message },
      submitError: null,
    }));
    return;
  }
  updateDraft((d) => ({ ...d, saving: true, submitError: null }));
  const still = draftSent();
  let outcome: SubmitOutcome;
  try {
    const response = await deps.fetch("/api/v1/listings", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(request.body),
    });
    const body: unknown = await response.json().catch(() => null);
    outcome = outcomeOf(response, body, s, checked.value.code);
  } catch {
    outcome = { kind: "failed", message: DRAFT_COPY.saveFailed("offline"), retry: true };
  }
  if (outcome.kind === "added") {
    const added = () => notifyResult({ message: ADD_ROW_COPY.added(checked.value.code) });
    if (!still()) {
      deps.left?.();
      added();
      return false;
    }
    updateDraft((d) => ({ ...d, saving: false }));
    if (deps.open(outcome.id) === false) added();
    return;
  }
  if (!still()) {
    notifyResult({ message: toldLater(outcome.message) });
    return false;
  }
  const done = outcome;
  updateDraft((d) =>
    done.kind === "field"
      ? {
          ...d,
          saving: false,
          errors: { ...d.errors, [done.field]: done.message },
          refusedListingId: done.listingId ?? null,
          heldBy: done.listingId ? done.heldBy : d.heldBy,
        }
      : { ...d, saving: false, submitError: { message: done.message, retry: done.retry } },
  );
}
