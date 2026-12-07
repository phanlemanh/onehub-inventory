"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): changing the price and the status in place in the summary, by the cell edit rules.
// Filled by row 3d `sua-nhanh-tren-dien-thoai`. Only that row edits this file; the record frame reads it through ./order.ts.
//
// On a phone (below 768 px) the grid is a list of cards with no cell to edit (row 2b), so a person who may edit taps the
// summary's price or status badge to open a bottom sheet. Every rule, word, the save door and the undo are row 4's:
// ../../edit-rules for what may change, ../cell-edit-copy for every sentence, the grid's write lent through
// DetailsEditContext, and runDoorChange for «Đã đổi …» with «Hoàn tác». A move that needs more (Closed, Withdrawn) closes
// the sheet and opens row 4's StatusNeedsDialog in the middle of the screen, as on the grid (Hỏi-2 of the scope gate).
// tests/sua-nhanh-tren-dien-thoai.test.tsx reads this file and turns red on a threshold, a step table or a sentence of
// its own.
import { PencilIcon } from "lucide-react";
import { useContext, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import type { GridRow } from "@/components/candidate/data-region";
import { usePhoneLayout } from "@/components/candidate/use-phone-layout";
import { runDoorChange, type WriteOutcome } from "@/components/candidate/use-change";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { ListingStandardStatus } from "@/generated/ontology";
import { formatMoney, statusLabel, statusTone } from "@/lib/format";
import { usePermitted } from "@/modules/identity/ui";

import {
  nextStatuses,
  priceAsksAgain,
  priceLocked,
  priceSwing,
  priceUnchanged,
  priceUndoable,
  readPrice,
  statusLocked,
  statusNeeds,
  statusUndoable,
} from "../../edit-rules";
import type { PriceOrStatusChange } from "../../save-door";
import { CELL_EDIT_COPY as COPY, exactNumber, word, type CellEditLabels } from "../cell-edit-copy";
import { StatusNeedsDialog, type ListingEdit, type StatusAsk } from "../listing-cell-edit";
import { DetailsEditContext, type DetailsEditApi } from "../listing-details-edit";
import { RECORD_COPY } from "../record-copy";

import type { RecordPartProps } from "./types";

/** Empty until row 3d fills it: renders nothing and leaves no trace in the record. */
export function RecordQuickEdit(): ReactNode {
  return null;
}

/** What the record frame takes from the quick edit: two wrappers for what the summary shows, and the open layer. */
export interface QuickEdit {
  /** Wraps the price the summary shows: a «Đổi giá …» button on a phone for a person who may edit; as it is elsewhere. */
  price: (shown: ReactNode) => ReactNode;
  /** Wraps the status badge the same way, as a «Đổi trạng thái …» button. */
  status: (shown: ReactNode) => ReactNode;
  /** The open bottom sheet and row 4's dialog; null when nothing is open. */
  layer: ReactNode;
}

type Failure = Exclude<WriteOutcome, "saved">;
type Open = "price" | "status" | null;

const AS_IS = (shown: ReactNode): ReactNode => shown;

/**
 * The tap on a phone, the words as they are from 768 px (Hỏi-1). The width is measured here, only where a person may
 * edit, so a record without the grid's write never asks the window for it.
 */
function OnPhone({ tap, shown }: { tap: ReactNode; shown: ReactNode }): ReactNode {
  return usePhoneLayout() === true ? tap : shown;
}

/** The quick edit of one listing's price and status in its record (row 3d). */
export function useQuickEdit({ data, listing, isNewest }: RecordPartProps): QuickEdit {
  // The grid's write as the record borrows it, with row 4's words: without them the record stays read-only.
  const api = useContext(DetailsEditContext);
  const permitted = usePermitted();
  const [open, setOpen] = useState<Open>(null);
  const [ask, setAsk] = useState<StatusAsk | null>(null);
  const priceTap = useRef<HTMLButtonElement>(null);
  const statusTap = useRef<HTMLButtonElement>(null);
  const labels = api?.editLabels;
  if (!api || !labels || !isNewest || !permitted("updateListing"))
    return { price: AS_IS, status: AS_IS, layer: null };

  const tx = listing.transaction;
  const status = listing.standardStatus;
  const price = listing.listPrice ?? null;
  const unit = data.unit.unitNumber;
  const what = (concept: "ListPrice" | "StandardStatus", shown: string) =>
    `${word(labels, concept, tx)} ${word(labels, "Unit", tx).toLocaleLowerCase("vi")} ${unit}: ${shown}`;
  const close = (back?: Open) => {
    setOpen(null);
    const tap = (back ?? open) === "price" ? priceTap : statusTap;
    // Focus goes back to what the person tapped once the sheet has let it go.
    setTimeout(() => tap.current?.focus(), 0);
  };

  /** Writes one change; «saved» says so with «Hoàn tác», anything else is handed back to the sheet. */
  const save = async (
    change: PriceOrStatusChange,
    undo: PriceOrStatusChange | null,
    now: string,
    was: string,
    concept: "ListPrice" | "StandardStatus",
  ): Promise<Failure | null> => {
    const outcome = await writeSafely(api, listing.id, change);
    api.changed();
    if (outcome !== "saved") return outcome;
    await runDoorChange({
      done: COPY.done(what(concept, now), undo !== null),
      undone: COPY.undone(what(concept, was)),
      write: () => Promise.resolve("saved"),
      undo: undo
        ? async () => {
            const result = await writeSafely(api, listing.id, undo);
            if (result === "saved") api.changed();
            return result;
          }
        : undefined,
      failed: (why) => COPY.saveFailed(what(concept, now).toLocaleLowerCase("vi"), why),
      undoFailed: (why) => COPY.undoFailed(labels, unit, now, why),
    });
    return null;
  };

  const failedSentence = (why: Failure, now: string, concept: "ListPrice" | "StandardStatus") =>
    why === "refused"
      ? FRAME_COPY.refusedAction
      : COPY.saveFailed(what(concept, now).toLocaleLowerCase("vi"), why);

  const savePrice = async (value: number): Promise<string | null> => {
    const why = await save(
      { field: "listPrice", listPrice: value },
      priceUndoable(price) ? { field: "listPrice", listPrice: price } : null,
      formatMoney(value),
      price === null ? "" : formatMoney(price),
      "ListPrice",
    );
    if (why) return failedSentence(why, formatMoney(value), "ListPrice");
    close("price");
    return null;
  };

  const moveTo = async (to: ListingStandardStatus, edit?: ListingEdit): Promise<string | null> => {
    const change: PriceOrStatusChange = {
      field: "standardStatus",
      standardStatus: to,
      ...(edit?.field === "Listing.standardStatus"
        ? {
            ...(edit.closePrice === undefined ? {} : { closePrice: edit.closePrice }),
            ...(edit.closeDate === undefined ? {} : { closeDate: edit.closeDate }),
            ...(edit.withdrawnReason === undefined
              ? {}
              : { withdrawnReason: edit.withdrawnReason }),
          }
        : {}),
    };
    const why = await save(
      change,
      statusUndoable(status, to) ? { field: "standardStatus", standardStatus: status } : null,
      statusLabel(to, tx),
      statusLabel(status, tx),
      "StandardStatus",
    );
    if (why) return failedSentence(why, statusLabel(to, tx), "StandardStatus");
    close("status");
    return null;
  };

  const pick = async (to: ListingStandardStatus): Promise<string | null> => {
    if (statusNeeds(to, {}).length === 0) return moveTo(to);
    // A move that needs more: row 4's dialog in the middle of the screen, as on the grid (Hỏi-2).
    setOpen(null);
    setAsk({ row: rowOf(listing.id, status, price, tx), to });
    return null;
  };

  const tapButton = (kind: "price" | "status", shown: ReactNode, name: string) => (
    // The 44 px target is the holder's, as on the phone list (design/behaviors.md): the Button keeps its own look.
    <span className="inline-flex [&>button]:min-h-11">
      <Button
        ref={kind === "price" ? priceTap : statusTap}
        type="button"
        variant="ghost"
        data-slot={`quick-edit-${kind}-tap`}
        aria-label={name}
        aria-haspopup="dialog"
        aria-expanded={open === kind}
        onClick={() => setOpen(kind)}
      >
        {shown}
        <PencilIcon aria-hidden className="size-3.5 text-muted-foreground" />
      </Button>
    </span>
  );

  const canActivate = permitted("activateListing");
  return {
    price: (shown) => (
      <OnPhone
        shown={shown}
        tap={tapButton(
          "price",
          shown,
          `${COPY.changePrice} ${price === null ? "" : formatMoney(price)}`.trim(),
        )}
      />
    ),
    status: (shown) => (
      <OnPhone
        shown={shown}
        tap={tapButton("status", shown, `${COPY.changeStatus} ${statusLabel(status, tx)}`)}
      />
    ),
    layer: (
      <>
        <Sheet open={open !== null} onOpenChange={(next) => (next ? undefined : close())}>
          <SheetContent side="bottom" showCloseButton={false}>
            {open === "price" ? (
              <PriceSheet
                key={`${listing.id}:${price ?? ""}`}
                labels={labels}
                unit={unit}
                tx={tx}
                status={status}
                price={price}
                onSave={savePrice}
                onCancel={() => close("price")}
              />
            ) : open === "status" ? (
              <StatusSheet
                key={`${listing.id}:${status}`}
                status={status}
                tx={tx}
                canActivate={canActivate}
                onPick={pick}
                onCancel={() => close("status")}
              />
            ) : null}
          </SheetContent>
        </Sheet>
        <StatusNeedsDialog
          ask={ask}
          labels={labels}
          onClose={() => setAsk(null)}
          onSave={(_row, edit) => {
            if (edit.field === "Listing.standardStatus") void moveTo(edit.value, edit);
          }}
        />
      </>
    ),
  };
}

/** The grid's write; a thrown failure is the door's «fault», so the sheet always says something. */
async function writeSafely(
  api: DetailsEditApi,
  id: string,
  change: PriceOrStatusChange,
): Promise<WriteOutcome> {
  try {
    return await api.write(id, change, new Date().toISOString());
  } catch {
    return "fault";
  }
}

/** The one grid row row 4's dialog reads: the listing's id, transaction, status and price. */
function rowOf(
  id: string,
  status: ListingStandardStatus,
  price: number | null,
  tx: GridRow["transaction"],
): GridRow {
  return {
    id,
    transaction: tx,
    "Listing.standardStatus": status,
    "Listing.listPrice": price,
  } as unknown as GridRow;
}

function PriceSheet({
  labels,
  unit,
  tx,
  status,
  price,
  onSave,
  onCancel,
}: {
  labels: CellEditLabels;
  unit: string;
  tx: GridRow["transaction"];
  status: ListingStandardStatus;
  price: number | null;
  onSave: (value: number) => Promise<string | null>;
  onCancel: () => void;
}) {
  const [text, setText] = useState(price === null ? "" : exactNumber(price));
  const [asking, setAsking] = useState<number | null>(null);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const read = readPrice(text);
  const send = async (value: number) => {
    setAsking(null);
    setBusy(true);
    setError(await onSave(value));
    setBusy(false);
  };
  const submit = () => {
    setTried(true);
    if (!read.ok) return;
    if (priceUnchanged(price, read.value)) return onCancel();
    if (priceAsksAgain(price, read.value)) return setAsking(read.value);
    void send(read.value);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    submit();
  };
  if (priceLocked(status))
    return (
      <Locked
        title={COPY.changePrice}
        text={COPY.lockedClosed(statusLabel(status, tx))}
        onCancel={onCancel}
      />
    );
  const wrong = text.trim() !== "" && !read.ok;
  return (
    <div data-slot="quick-edit-price" className="flex flex-col gap-4">
      <SheetHeader>
        <SheetTitle>{COPY.changePrice}</SheetTitle>
      </SheetHeader>
      <div className="flex flex-col gap-1.5 px-4">
        <Input
          autoFocus
          data-slot="quick-edit-price-input"
          inputMode="decimal"
          value={text}
          readOnly={asking !== null || busy}
          aria-label={COPY.editLabel(labels, word(labels, "ListPrice", tx), unit)}
          aria-invalid={wrong || (tried && text.trim() === "") || undefined}
          aria-describedby="quick-edit-price-read"
          onChange={(event) => {
            setText(event.target.value);
            setTried(false);
            setError(null);
          }}
          onKeyDown={onKeyDown}
        />
        <span
          id="quick-edit-price-read"
          data-slot="quick-edit-price-read"
          role={tried && !read.ok ? "alert" : undefined}
          className={wrong ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
        >
          {read.ok
            ? COPY.readAs(read.value)
            : text.trim() === ""
              ? COPY.hint
              : COPY.notUnderstood(text)}
        </span>
        {error ? (
          <p data-slot="quick-edit-error" role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
      </div>
      {asking !== null && price !== null ? (
        <div data-slot="quick-edit-ask" role="alert" className="flex flex-col gap-1 px-4 text-sm">
          <span className="font-medium">
            {COPY.ask(Math.round(priceSwing(price, asking) * 100))}
          </span>
          <span className="text-muted-foreground">{COPY.askFromTo(price, asking)}</span>
          <span className="flex justify-end gap-2 pt-2 [&>button]:min-h-11">
            <Button
              variant="outline"
              data-slot="quick-edit-ask-cancel"
              autoFocus
              onClick={() => setAsking(null)}
            >
              {COPY.cancel}
            </Button>
            <Button data-slot="quick-edit-ask-confirm" onClick={() => void send(asking)}>
              {COPY.changePrice}
            </Button>
          </span>
        </div>
      ) : (
        <SheetFooter>
          <div className="flex justify-end gap-2 [&>button]:min-h-11">
            <Button variant="outline" data-slot="quick-edit-cancel" onClick={onCancel}>
              {COPY.cancel}
            </Button>
            <Button
              data-slot="quick-edit-save"
              disabled={busy}
              aria-busy={busy || undefined}
              onClick={submit}
            >
              {RECORD_COPY.detailsSubmit}
            </Button>
          </div>
        </SheetFooter>
      )}
    </div>
  );
}

function StatusSheet({
  status,
  tx,
  canActivate,
  onPick,
  onCancel,
}: {
  status: ListingStandardStatus;
  tx: GridRow["transaction"];
  canActivate: boolean;
  onPick: (to: ListingStandardStatus) => Promise<string | null>;
  onCancel: () => void;
}) {
  const [picked, setPicked] = useState<ListingStandardStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (statusLocked(status))
    return (
      <Locked
        title={COPY.changeStatus}
        text={COPY.lockedFinal(statusLabel(status, tx))}
        onCancel={onCancel}
      />
    );
  const choose = async (to: ListingStandardStatus) => {
    setPicked(to);
    setError(null);
    setError(await onPick(to));
  };
  return (
    <div data-slot="quick-edit-status" className="flex flex-col gap-4">
      <SheetHeader>
        <SheetTitle>{COPY.changeStatus}</SheetTitle>
      </SheetHeader>
      <div className="flex flex-col gap-1 px-4 [&>button]:min-h-11 [&>button]:justify-start">
        {nextStatuses(status)
          // Active needs activateListing (row 10, AC-5), as on the grid's status cell.
          .filter((to) => canActivate || to !== "Active")
          .map((to, index) => (
            <Button
              key={to}
              type="button"
              variant="ghost"
              autoFocus={index === 0}
              data-status-option={to}
              aria-pressed={picked === to}
              onClick={() => void choose(to)}
            >
              <Badge variant={statusTone(to)}>{statusLabel(to, tx)}</Badge>
            </Button>
          ))}
        {error ? (
          <p data-slot="quick-edit-error" role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
      </div>
      <SheetFooter>
        <div className="flex justify-end gap-2 [&>button]:min-h-11">
          <Button variant="outline" data-slot="quick-edit-cancel" onClick={onCancel}>
            {COPY.cancel}
          </Button>
        </div>
      </SheetFooter>
    </div>
  );
}

/** A sold price or a final status: the sheet only says why, in row 4's words, and offers the way out. */
function Locked({ title, text, onCancel }: { title: string; text: string; onCancel: () => void }) {
  return (
    <div className="flex flex-col gap-4">
      <SheetHeader>
        <SheetTitle>{title}</SheetTitle>
      </SheetHeader>
      <p data-slot="quick-edit-locked" className="px-4 text-sm text-muted-foreground">
        {text}
      </p>
      <SheetFooter>
        <div className="flex justify-end gap-2 [&>button]:min-h-11">
          <Button variant="outline" autoFocus data-slot="quick-edit-cancel" onClick={onCancel}>
            {COPY.cancel}
          </Button>
        </div>
      </SheetFooter>
    </div>
  );
}
