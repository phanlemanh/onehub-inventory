"use client";
// Draft slot of the unit record template (design/patterns/ho-so-can.md, draft state): the open listing part's rows of a
// new record — the list agent and the asking price.
// Filled by row 12 `them-can` (hàng 12). Only that row edits this file; the record frame reads it through ./order.ts.
//
// The list agent row reads the session's own name for a list agent, and is a choice of the company's list agents for a
// session that adds for others (T4). The price is optional (T7) and read by row 4's price rule; its error stands right
// under it (T8). The last line of the part says why the whole save did not go through, or that the device has no
// network: the frame's foot draws only its button, so this is the nearest place above it the draft can write.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";

import { RecordField } from "@/components/candidate/record-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { label } from "@/modules/company-config";

import type { RecordLabels } from "../listing-record-full";

import { DRAFT_COPY } from "./draft-copy";
import { offlineRefusal, setKeeper, setText, type DraftState } from "./draft-rules";
import { updateDraft, useDraft } from "./draft-state";
import { useKeeperChoice, useKeeperRequired } from "./draft-keeper";
import { submitInBrowser } from "./draft-save";
import type { DraftPartProps } from "./types";

/** The price input's sample, in the words row 4 reads. */
const SAMPLE_PRICE = "4,65 tỷ";

export const DRAFT_PRICE_ID = "draft-list-price";
const KEEPER_ID = "draft-list-agent";

function subscribeOnline(change: () => void): () => void {
  window.addEventListener("online", change);
  window.addEventListener("offline", change);
  return () => {
    window.removeEventListener("online", change);
    window.removeEventListener("offline", change);
  };
}

/** Whether the device has a network, read again when it changes; the server assumes it does. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
}

function KeeperRow({ draft }: { draft: DraftState }) {
  const choice = useKeeperChoice();
  const error = draft.errors.keeper ?? null;
  if (!choice.forOthers)
    return (
      <RecordField label={label("ListAgent")} mode="draft" field="Listing.listAgent" readOnly>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span data-slot="keeper-name">{choice.selfName ?? DRAFT_COPY.you}</span>
          <span data-slot="keeper-why" className="text-xs text-muted-foreground">
            {DRAFT_COPY.selfKeeps()}
          </span>
        </span>
      </RecordField>
    );
  const items = choice.agents.map((a) => ({ value: a.userId, label: a.name }));
  return (
    <RecordField
      label={label("ListAgent")}
      mode="draft"
      field="Listing.listAgent"
      htmlFor={KEEPER_ID}
      error={error ?? (choice.failed ? DRAFT_COPY.keepersFailed : null)}
    >
      <Select
        value={draft.keeper}
        items={items}
        onValueChange={(value) => updateDraft((s) => setKeeper(s, value ? String(value) : null))}
        disabled={draft.saving}
      >
        <SelectTrigger id={KEEPER_ID} aria-invalid={error ? true : undefined}>
          <SelectValue placeholder={DRAFT_COPY.keeperPlaceholder()} />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {choice.failed ? (
        <Button
          type="button"
          variant="link"
          size="sm"
          className="self-start"
          onClick={choice.retry}
        >
          {DRAFT_COPY.retry}
        </Button>
      ) : null}
    </RecordField>
  );
}

/**
 * The line above the foot button: no network, or why the last save did not go through with «Thử lại». It closes the
 * draft's body, so once the draft is taller than the panel (row DT-7 draws the unit's inputs) a new message is brought
 * into view; otherwise it would wait under the foot button, unseen.
 */
function SubmitLine({ draft }: { draft: DraftState }) {
  const router = useRouter();
  const keeperRequired = useKeeperRequired();
  const offline = offlineRefusal(useOnline());
  const message = offline ?? draft.submitError?.message ?? null;
  const line = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (message) line.current?.scrollIntoView?.({ block: "nearest" });
  }, [message]);
  return (
    <div
      ref={line}
      role="alert"
      data-slot="draft-submit-error"
      className="flex flex-col gap-1 empty:hidden"
    >
      {message ? <p className="text-sm text-destructive">{message}</p> : null}
      {!offline && draft.submitError?.retry ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          disabled={draft.saving}
          onClick={() => void submitInBrowser(router.refresh, keeperRequired)}
        >
          {DRAFT_COPY.retry}
        </Button>
      ) : null}
    </div>
  );
}

function DraftOfferRows({ labels }: { labels: RecordLabels }) {
  const draft = useDraft();
  const error = draft.errors.price ?? null;
  return (
    <div className="flex flex-col gap-2">
      <KeeperRow draft={draft} />
      <RecordField
        label={labels.listPrice}
        mode="draft"
        field="Listing.listPrice"
        htmlFor={DRAFT_PRICE_ID}
        optional
        error={error}
      >
        <Input
          id={DRAFT_PRICE_ID}
          value={draft.price}
          placeholder={SAMPLE_PRICE}
          autoComplete="off"
          disabled={draft.saving}
          aria-invalid={error ? true : undefined}
          onChange={(e) => updateDraft((s) => setText(s, "price", e.target.value))}
        />
      </RecordField>
      <SubmitLine draft={draft} />
    </div>
  );
}

/** The open listing part of the draft: who keeps the unit and its asking price. */
export function DraftOffer({ labels }: DraftPartProps): ReactNode {
  return <DraftOfferRows labels={labels} />;
}
