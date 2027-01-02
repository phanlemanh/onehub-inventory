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
import { useContext, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { pressPlace, type PressPlace } from "@/components/candidate/away-from-press";
import { BottomSheet, BottomSheetFoot } from "@/components/candidate/bottom-sheet";
import { useChoiceKeys } from "@/components/candidate/cell-editor";
import {
  useLeaveAsk,
  useRecordLeave,
  type GridRow,
  type RecordLeave,
} from "@/components/candidate/data-region";
import { useOpenings } from "@/components/candidate/late-answer";
import { usePhoneLayout } from "@/components/candidate/use-phone-layout";
import { runDoorChange, type WriteOutcome } from "@/components/candidate/use-change";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ListingStandardStatus } from "@/generated/ontology";
import { formatMoney, statusLabel, statusTone } from "@/lib/format";
import { writeFailure } from "@/lib/write-failure";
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
/** Why a price was not saved, in words; `refused`: by rights, so nothing typed here can be kept. */
interface PriceFailure {
  text: string;
  refused: boolean;
}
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
export function useQuickEdit({ data, listing, isNewest, keeper }: RecordPartProps): QuickEdit {
  // The grid's write as the record borrows it, with row 4's words: without them the record stays read-only.
  const api = useContext(DetailsEditContext);
  const permitted = usePermitted();
  const [open, setOpen] = useState<Open>(null);
  // Which sheet was opened last: its title stays while it slides away, and the focus goes back to its tap.
  const [sheetKind, setSheetKind] = useState<"price" | "status">("price");
  // A move that needs more hands the focus to row 4's dialog, not back to the badge.
  const toDialog = useRef(false);
  const [ask, setAsk] = useState<StatusAsk | null>(null);
  const priceTap = useRef<HTMLButtonElement>(null);
  const statusTap = useRef<HTMLButtonElement>(null);
  // A typed price is asked about before it is dropped (row NQ-B); `nested`: the question stands above this sheet.
  const {
    ask: askLeave,
    noteField,
    dialog: leaveDialog,
  } = useLeaveAsk(open === null ? null : listing.id, true);
  const priceLeave = useRef<RecordLeave | null>(null);
  const openings = useOpenings();
  const labels = api?.editLabels;
  if (!api || !labels || !isNewest || data.unread || !permitted("updateListing"))
    return { price: AS_IS, status: AS_IS, layer: null };

  const tx = listing.transaction;
  const status = listing.standardStatus;
  const price = listing.listPrice ?? null;
  // The sheet opened again while a price is on its way starts from that one, and compares with it (row NQ-B).
  const onWay = api.onWay?.(listing.id);
  const priceNow = onWay?.listPrice ?? price;
  const statusNow = onWay?.standardStatus ?? status;
  const unit = data.unit.unitNumber;
  const what = (concept: "ListPrice" | "StandardStatus", shown: string) =>
    `${word(labels, concept, tx)} ${word(labels, "Unit", tx).toLocaleLowerCase("vi")} ${unit}: ${shown}`;
  const close = () => {
    openings.turn();
    setOpen(null);
  };
  /** «Thôi», Esc and a tap on the backdrop: the open sheet says what leaving would drop. */
  const leave = () => askLeave(close, priceLeave.current);

  /**
   * Writes one change; «saved» says so with «Hoàn tác». A failure goes back to the open sheet, which says it in place;
   * `sheetClosed` (row 4's dialog asked for more and the sheet is gone) lets the door say it instead, as on the grid.
   */
  const save = async (
    change: PriceOrStatusChange,
    now: string,
    /** «Hoàn tác» to what the listing held when the change went through: an earlier one may have been ahead of it. */
    backTo: (held: Pick<RecordPartProps["listing"], "listPrice" | "standardStatus">) => {
      undo: PriceOrStatusChange | null;
      was: string;
    },
    concept: "ListPrice" | "StandardStatus",
    sheetClosed = false,
  ): Promise<Failure | null> => {
    let back = backTo(listing);
    const write = async (): Promise<WriteOutcome> => {
      const outcome = await writeSafely(api, listing.id, change);
      api.changed();
      if (outcome === "saved") back = backTo(api.before?.(listing.id) ?? listing);
      return outcome;
    };
    if (!sheetClosed) {
      const outcome = await write();
      if (outcome !== "saved") return outcome;
    }
    const outcome = await runDoorChange({
      // Read once the write is answered: what the listing held then is what «Hoàn tác» goes back to.
      get done() {
        return COPY.done(what(concept, now), back.undo !== null);
      },
      get undone() {
        return COPY.undone(what(concept, back.was));
      },
      write: sheetClosed ? write : () => Promise.resolve("saved"),
      get undo() {
        const to = back.undo;
        return to
          ? async () => {
              const result = await writeSafely(api, listing.id, to);
              if (result === "saved") api.changed();
              return result;
            }
          : undefined;
      },
      failed: (why) => COPY.saveFailed(what(concept, now).toLocaleLowerCase("vi"), why),
      undoFailed: (why) => COPY.undoFailed(labels, unit, now, why),
    });
    return outcome === "saved" ? null : outcome;
  };

  const failedSentence = (why: Failure, now: string, concept: "ListPrice" | "StandardStatus") =>
    why === "refused"
      ? FRAME_COPY.refusedAction
      : COPY.saveFailed(what(concept, now).toLocaleLowerCase("vi"), why);

  const savePrice = async (value: number): Promise<PriceFailure | null> => {
    const still = openings.sent();
    const why = await save(
      { field: "listPrice", listPrice: value },
      formatMoney(value),
      ({ listPrice: kept }) => ({
        undo: priceUndoable(kept) ? { field: "listPrice", listPrice: kept } : null,
        was: kept ? formatMoney(kept) : "",
      }),
      "ListPrice",
    );
    if (why) {
      const text = failedSentence(why, formatMoney(value), "ListPrice");
      if (still()) return { text, refused: why === "refused" };
      // The sheet that would say it was left: the person must not take the price for saved.
      notifyResult({ message: text });
      return null;
    }
    if (still()) close();
    return null;
  };

  const moveTo = async (to: ListingStandardStatus, edit?: ListingEdit): Promise<string | null> => {
    const still = openings.sent();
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
      statusLabel(to, tx),
      ({ standardStatus: kept }) => ({
        undo: statusUndoable(kept, to) ? { field: "standardStatus", standardStatus: kept } : null,
        was: statusLabel(kept, tx),
      }),
      "StandardStatus",
      edit !== undefined,
    );
    if (why) {
      const text = failedSentence(why, statusLabel(to, tx), "StandardStatus");
      // Row 4's dialog had the door say it already; a sheet left meanwhile has nobody to say it.
      if (edit === undefined && !still()) notifyResult({ message: text });
      return text;
    }
    if (still()) close();
    return null;
  };

  const pick = async (to: ListingStandardStatus, at?: PressPlace): Promise<string | null> => {
    if (statusNeeds(to, {}).length === 0) return moveTo(to);
    // A move that needs more: row 4's dialog in the middle of the screen, as on the grid (Hỏi-2).
    toDialog.current = true;
    setOpen(null);
    setAsk({ row: rowOf(listing.id, statusNow, priceNow, tx), to, ...(at && { at }) });
    return null;
  };

  const tapButton = (kind: "price" | "status", shown: ReactNode, name: string) => (
    // The 44 px target is the holder's, as on the phone list (design/behaviors.md): the Button keeps its own look. The
    // holder is the button keeper's place «sua-nhanh» (design/patterns/ho-so-can.md), and the button names the action
    // the permission table gives it, so the role × screen × button walk reads both. Like the target, the price's size and
    // weight are the holder's: the summary's `record-price` sets text-lg font-semibold, as on main before the tap, so
    // only the pencil mark is new (the badge sets its own). The e2e AC-9 case holds the two equal.
    <span
      data-slot="record-quick-edit"
      className={
        kind === "price"
          ? "inline-flex [&>button]:min-h-11 [&>button]:text-lg [&>button]:font-semibold"
          : "inline-flex [&>button]:min-h-11"
      }
    >
      <Button
        ref={kind === "price" ? priceTap : statusTap}
        type="button"
        variant="ghost"
        data-slot={`quick-edit-${kind}-tap`}
        data-action="updateListing"
        aria-label={name}
        aria-haspopup="dialog"
        aria-expanded={open === kind}
        onClick={() => {
          toDialog.current = false;
          openings.turn();
          setSheetKind(kind);
          setOpen(kind);
        }}
      >
        {shown}
        <PencilIcon aria-hidden className="size-3.5 text-muted-foreground" />
      </Button>
    </span>
  );

  // Own scope of activateListing is the unit one keeps or one nobody keeps, as the record's ready button reads it
  // (ready.tsx) and the grid's status cell (inventory/page.tsx `noActivate`): elsewhere Active is not offered.
  const canActivate = permitted(
    "activateListing",
    keeper === undefined || keeper === null || keeper.kind === "viewer",
  );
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
        <BottomSheet
          open={open !== null}
          onClose={leave}
          title={sheetKind === "price" ? COPY.changePrice : COPY.changeStatus}
          returnFocus={() =>
            toDialog.current ? false : (sheetKind === "price" ? priceTap : statusTap).current
          }
        >
          {/* Keyed by the listing alone: a conflict brings the server's price or status in under the open sheet (the
              record reads them back from `saved`), and the sheet must keep its sentence and what was typed (AC-6). */}
          {open === "price" ? (
            <PriceSheet
              key={listing.id}
              labels={labels}
              unit={unit}
              tx={tx}
              status={status}
              price={priceNow}
              onSave={savePrice}
              onLeave={leave}
              onDone={close}
              onField={noteField}
              report={(now) => {
                priceLeave.current = now;
              }}
            />
          ) : open === "status" ? (
            <StatusSheet
              key={listing.id}
              status={statusNow}
              tx={tx}
              canActivate={canActivate}
              onPick={pick}
              onCancel={() => close()}
            />
          ) : null}
          {leaveDialog}
        </BottomSheet>
        <StatusNeedsDialog
          ask={ask}
          labels={labels}
          // A move answered late closes the dialog it was sent from, not one opened since.
          onClose={() => setAsk((now) => (now === ask ? null : now))}
          backTo={() => statusTap.current}
          onSave={async (_row, edit) => {
            if (edit.field !== "Listing.standardStatus") return "refused";
            // The sheet already said why a move did not go through; the dialog only needs to know it stays open.
            return (await moveTo(edit.value, edit)) === null ? "saved" : "fault";
          }}
        />
      </>
    ),
  };
}

/**
 * The grid's write. A thrown failure is read by the write path's one reading (src/lib/write-failure.ts); anything else
 * is a bug: logged, and said as the door's «fault», so the sheet always says something and nothing is swallowed.
 */
async function writeSafely(
  api: DetailsEditApi,
  id: string,
  change: PriceOrStatusChange,
): Promise<WriteOutcome> {
  try {
    return await api.write(id, change, new Date().toISOString());
  } catch (failure) {
    const why = writeFailure(failure);
    if (why !== null) return why;
    console.error("quick edit write failed", failure);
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
  onLeave,
  onDone,
  onField,
  report,
}: {
  labels: CellEditLabels;
  unit: string;
  tx: GridRow["transaction"];
  status: ListingStandardStatus;
  price: number | null;
  onSave: (value: number) => Promise<PriceFailure | null>;
  /** The way out that asks when a price is typed. */
  onLeave: () => void;
  /** Closes at once: nothing is left to save. */
  onDone: () => void;
  onField: (target: EventTarget | null) => void;
  /** Tells the sheet's owner what leaving now would drop; null once the sheet is gone. */
  report: (leave: RecordLeave | null) => void;
}) {
  // Null while nothing is typed: the sheet then shows the price the listing has now, or the one on its way to it, and
  // leaving it writes nothing. Should that one not be saved, the sheet shows the price that is kept again (row NQ-B).
  const [typed, setTyped] = useState<string | null>(null);
  const stored = price === null ? "" : exactNumber(price);
  const text = typed ?? stored;
  // What was asked, in full: once it is sent the listing holds the new price, and the question stays until the write is back.
  const [asking, setAsking] = useState<{ from: number; to: number } | null>(null);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** The server said this role may not save: nothing typed here can be kept. */
  const [refused, setRefused] = useState(false);
  // One save at a time: a second Enter or tap lands before `busy` re-renders, so the ref holds it (AC-6).
  const inFlight = useRef(false);
  const read = readPrice(text);
  const send = async (value: number) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    // A refusal is about the save it answered: the next one is judged afresh.
    setRefused(false);
    try {
      const failure = await onSave(value);
      setError(failure?.text ?? null);
      if (failure?.refused) setRefused(true);
    } finally {
      inFlight.current = false;
      setBusy(false);
      setAsking(null);
    }
  };
  const locked = priceLocked(status);
  const leaveWords: RecordLeave = {
    dirty: text.trim() !== stored && !locked,
    letGo: () => busy || refused,
    question: FRAME_COPY.discard.title,
    why: FRAME_COPY.discard.why,
    confirm: FRAME_COPY.discard.discard,
    stay: FRAME_COPY.discard.stay,
    settle: true,
    typed: () => `${word(labels, "ListPrice", tx)}: ${text.trim()}`,
  };
  useEffect(() => {
    report(leaveWords);
    return () => report(null);
  });
  // The record's frame hears of it too, as of the call's sheet (row NQ-E).
  useRecordLeave(leaveWords);
  const submit = () => {
    if (inFlight.current) return;
    if (typed === null && price !== null) return onDone();
    setTried(true);
    if (!read.ok) return;
    if (priceUnchanged(price, read.value)) return onDone();
    if (price !== null && priceAsksAgain(price, read.value))
      return setAsking({ from: price, to: read.value });
    void send(read.value);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    submit();
  };
  if (locked)
    return (
      <Locked text={COPY.lockedClosed(statusLabel(status, tx))} error={error} onCancel={onLeave} />
    );
  const wrong = text.trim() !== "" && !read.ok;
  return (
    <div
      data-slot="quick-edit-price"
      className="flex flex-col gap-4"
      onFocusCapture={(event) => onField(event.target)}
    >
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
            setTyped(event.target.value);
            setTried(false);
            setError(null);
          }}
          onKeyDown={onKeyDown}
        />
        <span
          id="quick-edit-price-read"
          data-slot="quick-edit-price-read"
          role={tried && !read.ok ? "alert" : undefined}
          className={
            wrong
              ? "text-sm wrap-anywhere text-destructive"
              : "text-sm wrap-anywhere text-muted-foreground"
          }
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
      {asking !== null ? (
        <div data-slot="quick-edit-ask" role="alert" className="flex flex-col gap-1 px-4 text-sm">
          <span className="font-medium">
            {COPY.ask(Math.round(priceSwing(asking.from, asking.to) * 100))}
          </span>
          <span className="text-muted-foreground">{COPY.askFromTo(asking.from, asking.to)}</span>
          {/* At the start of the row: the save just pressed stood at its end, and a second tap there finds nothing. */}
          <span className="flex justify-start gap-2 pt-2 [&>button]:min-h-11">
            <Button
              variant="outline"
              data-slot="quick-edit-ask-cancel"
              autoFocus
              onClick={() => (busy ? onLeave() : setAsking(null))}
            >
              {COPY.cancel}
            </Button>
            <Button
              data-slot="quick-edit-ask-confirm"
              disabled={busy}
              aria-busy={busy || undefined}
              onClick={() => void send(asking.to)}
            >
              {busy ? RECORD_COPY.saving : COPY.changePrice}
            </Button>
          </span>
        </div>
      ) : (
        <BottomSheetFoot>
          <Button variant="outline" data-slot="quick-edit-cancel" onClick={onLeave}>
            {COPY.cancel}
          </Button>
          <Button
            data-slot="quick-edit-save"
            disabled={busy}
            aria-busy={busy || undefined}
            onClick={submit}
          >
            {busy ? RECORD_COPY.saving : RECORD_COPY.detailsSubmit}
          </Button>
        </BottomSheetFoot>
      )}
    </div>
  );
}

function StatusSheet({
  status: now,
  tx,
  canActivate,
  onPick,
  onCancel,
}: {
  status: ListingStandardStatus;
  tx: GridRow["transaction"];
  canActivate: boolean;
  onPick: (to: ListingStandardStatus, at?: PressPlace) => Promise<string | null>;
  onCancel: () => void;
}) {
  const [picked, setPicked] = useState<ListingStandardStatus | null>(null);
  // While a move is on its way the sheet offers what it offered at the press: the list never changes under the finger.
  const [pressedAt, setPressedAt] = useState<ListingStandardStatus | null>(null);
  const status = pressedAt ?? now;
  const keys = useChoiceKeys();
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);
  /** Where the step was pressed, read before the step hears it; none for a key. */
  const pressedPlace = useRef<PressPlace | undefined>(undefined);
  if (statusLocked(status))
    return (
      <Locked text={COPY.lockedFinal(statusLabel(status, tx))} error={error} onCancel={onCancel} />
    );
  const choose = async (to: ListingStandardStatus) => {
    // One move at a time, as the price sheet (AC-6).
    if (inFlight.current) return;
    inFlight.current = true;
    setPicked(to);
    setPressedAt(status);
    setError(null);
    try {
      setError(await onPick(to, pressedPlace.current));
    } finally {
      inFlight.current = false;
      setPressedAt(null);
    }
  };
  return (
    <div data-slot="quick-edit-status" className="flex flex-col gap-4">
      <div
        className="flex flex-col gap-1 px-4 [&>button]:min-h-11 [&>button]:justify-start"
        onClickCapture={(e) => {
          pressedPlace.current = pressPlace(e);
        }}
        {...keys}
      >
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
      <BottomSheetFoot>
        <Button variant="outline" data-slot="quick-edit-cancel" onClick={onCancel}>
          {COPY.cancel}
        </Button>
      </BottomSheetFoot>
    </div>
  );
}

/**
 * A sold price or a final status: the sheet only says why, in row 4's words, and offers the way out. A save that a
 * conflict refused because the listing was sold or ended elsewhere keeps its sentence above it.
 */
function Locked({
  text,
  error,
  onCancel,
}: {
  text: string;
  error?: string | null;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      {error ? (
        <p data-slot="quick-edit-error" role="alert" className="px-4 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <p data-slot="quick-edit-locked" className="px-4 text-sm text-muted-foreground">
        {text}
      </p>
      <BottomSheetFoot>
        <Button variant="outline" autoFocus data-slot="quick-edit-cancel" onClick={onCancel}>
          {COPY.cancel}
        </Button>
      </BottomSheetFoot>
    </div>
  );
}
