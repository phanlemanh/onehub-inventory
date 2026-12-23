// Saving the new-unit draft (roadmap row 12, AC-1, AC-3, AC-4, AC-7): one POST /api/v1/listings with what the draft
// holds, after the draft's own checks. No request leaves a device without network. Each answer lands where the design
// doc puts it: the open-listing sentence under the code input (409), row 4's price sentence under the price (400), any
// other failure on one line with «Thử lại»; every input keeps what was typed. On 201 the page reads its rows again and
// the same panel opens the new listing's record.
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { failureOfStatus } from "@/lib/write-failure";
import { projectRefusal, projectToSend } from "@/modules/company-config/ui";

import type { AddListingBody } from "../../add-listing-body";
import { openListingRefusal } from "../../messages";
import { CELL_EDIT_COPY } from "../cell-edit-copy";

import { DRAFT_COPY } from "./draft-copy";
import {
  checkDraft,
  errorsOf,
  offlineRefusal,
  reuseOn,
  takesProject,
  type DraftState,
  type DraftTyped,
} from "./draft-rules";
import { readDraft, updateDraft } from "./draft-state";
import type { TypedUnitAttributes } from "../../add-listing-attributes";
import { draftUnitValues } from "../draft-unit-values";

/** What the draft sends, or why nothing can be sent yet: an error under one input. */
export type DraftRequest =
  { ok: true; body: AddListingBody } | { ok: false; field: "code" | "project"; message: string };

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
    return { ok: false, field: "code", message: openListingRefusal(typed.code) };
  if (!chosen && !s.manual) return { ok: false, field: "code", message: DRAFT_COPY.notChosen() };
  // Row DT-5: the project goes with the unit, and only with one that can take it.
  const named = takesProject(s) ? projectToSend(s.project) : ({ ok: true } as const);
  if (!named.ok) return { ok: false, field: "project", message: named.message };
  const project = "choice" in named && named.choice ? { project: named.choice } : {};
  const unit: AddListingBody["unit"] = !chosen
    ? {
        code: typed.code,
        ...(typed.buildingText ? { buildingText: typed.buildingText } : {}),
        ...(typed.unitText ? { unitText: typed.unitText } : {}),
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
      field: "code" | "project" | "price" | "keeper";
      message: string;
      listingId?: string;
    }
  | { kind: "failed"; message: string; retry: boolean };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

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
    case "conflict":
      if (b.error !== "conflict")
        return { kind: "failed", message: DRAFT_COPY.saveFailed("gone"), retry: false };
      return {
        kind: "field",
        field: "code",
        message: typeof b.message === "string" ? b.message : openListingRefusal(code),
        ...(typeof b.listingId === "string" ? { listingId: b.listingId } : {}),
      };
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
        return { kind: "field", field: "code", message: DRAFT_COPY.unitInCatalog() };
      if (b.why === "unit-attribute")
        return { kind: "failed", message: DRAFT_COPY.unitValueRefused(), retry: false };
      if (typeof b.why === "string")
        return { kind: "field", field: "code", message: DRAFT_COPY.codeRefused };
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
  /** Opens the new listing's record once it is saved (draft-state.ts, openSavedRecord). */
  open: (id: string) => void;
  /** The session adds for others and must choose the keeper (draft-keeper.ts, useKeeperRequired). */
  keeperRequired?: boolean;
}

/** Saves the draft once; a second press while it saves does nothing. */
export async function submitDraft(deps: SubmitDeps): Promise<void> {
  const s = readDraft();
  if (s.saving) return;
  // Offline, the line above the button already says so from the device's own state (draft-offer.tsx): nothing is
  // stored, so the line goes away by itself once the network is back.
  if (offlineRefusal(deps.online())) {
    updateDraft((d) => ({ ...d, submitError: null }));
    return;
  }
  const keeper = deps.keeperRequired && !s.keeper ? { keeper: DRAFT_COPY.keeperMissing() } : {};
  const checked = checkDraft(s);
  if (!checked.ok) {
    updateDraft((d) => ({
      ...d,
      errors: { ...errorsOf(checked.problems), ...keeper },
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
    updateDraft((d) => ({ ...d, saving: false }));
    deps.open(outcome.id);
    return;
  }
  const done = outcome;
  updateDraft((d) =>
    done.kind === "field"
      ? {
          ...d,
          saving: false,
          errors: { ...d.errors, [done.field]: done.message },
          refusedListingId: done.listingId ?? null,
        }
      : { ...d, saving: false, submitError: { message: done.message, retry: done.retry } },
  );
}
