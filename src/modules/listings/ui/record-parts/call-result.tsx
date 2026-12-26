"use client";
// Row 14 (hom-nay), AC-3 – AC-6, AC-9: the panel «Kết quả cuộc gọi», opened from Today and from the record's foot. Four
// choices by mouse or by H G B K; Esc closes without a write; «no answer» writes nothing; every write is the one
// change of call-rules.ts through the listing save door (PATCH /api/v1/listings/{id}). A save that does not go through
// keeps the choice and what was typed, and says why. Row NQ-A (ngan-goi-hoi-truoc-khi-bo): every way out asks first when
// something is typed (decision:leave-unsaved-asks), and «Lưu» says what is missing instead of standing grey
// (decision:submit-not-disabled), both as the record's call mode does. On a phone the panel is the kit's bottom sheet,
// from 768 a side sheet.
// Row DT-2 (Hỏi-3): the record's foot opens it with `writes="call"` — the outcomes of the listing's status (callOptions),
// each saved as one call through the call door, «no answer» too; Today keeps `writes="change"` and row 14's four choices.
import { useEffect, useEffectEvent, useId, useMemo, useRef, useState, type ReactNode } from "react";

import {
  BottomSheet,
  BottomSheetFoot,
  type BottomSheetReturn,
} from "@/components/candidate/bottom-sheet";
import { useLeaveAsk } from "@/components/candidate/data-region";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Listing, ListingStandardStatus, OwnerCallOutcome } from "@/generated/ontology";

import { priceAsksAgain, priceUnchanged, readPrice } from "../../edit-rules";
import type { SaveOutcome, SaveRequest } from "../../save-door";
import { vnDay } from "../../today-queue";
import { httpSaveDoor } from "../http-save-door";

import { CALL_COPY as C, type CallFailure, type Word } from "./call-copy";
import { CALL_MODE_COPY as M } from "./call-mode-copy";
import {
  asksPrice,
  byPrice,
  callOptions,
  isCallChoice,
  messageOptions,
  outcomeOf,
  pickOf,
  priceTyped,
  sheetCall,
  type CallOption,
  type CallPick,
  type FromMessage,
} from "./call-mode-rules";
import {
  CALL_CHOICES,
  CALL_KEYS,
  DEAL_KEYS,
  DEAL_PATHS,
  callChange,
  type CallChoice,
  type CallInput,
  type DealPath,
} from "./call-rules";

/** What the panel reports when it is done: a saved outcome with the listing as the server keeps it, or no answer. */
export type CallOutcome =
  | { kind: "saved"; choice: CallChoice; listing: Listing }
  | { kind: "no-answer" }
  /** Row DT-2: the record's sheet saved one call with this outcome. */
  | { kind: "called"; outcome: OwnerCallOutcome; listing: Listing };

/**
 * What the panel reads of a listing: which one, the version it saves against, the price it compares a new one to, and
 * for the record's sheet its status (which outcomes) and transaction (which words).
 */
export type CallListing = Pick<Listing, "id" | "version" | "listPrice"> & {
  standardStatus?: ListingStandardStatus;
  transaction?: "sale" | "lease";
};

/**
 * Where the panel sends a change: a listing save door, or one that shows the end of it in its own place (`told`, row
 * ZL-6), and then the panel closes without a word.
 */
export interface CallDoor {
  save(request: SaveRequest): Promise<SaveOutcome | { kind: "told" }>;
}

/** What a person wrote in the boxes of the panel, each as it stands there; empty where they wrote nothing of their own. */
export type CallTyped = { price: string; closePrice: string; closeDate: string };

export interface CallResultPanelProps {
  listing: CallListing;
  /** «toà · mã căn», as the list shows it. */
  unitName: string;
  words: Word;
  open: boolean;
  onClose: () => void;
  onDone: (outcome: CallOutcome) => void;
  /** «bottom» on a phone, «right» from 768. */
  side?: "bottom" | "right";
  /** The choice to open with (a phone call kept in the session, AC-7): one of row 14's four, or an outcome (DT-3). */
  initialChoice?: CallPick | null;
  /** Told whenever the choice changes, so a phone can keep it across a reload. */
  onChoice?: (choice: CallPick | null) => void;
  door?: CallDoor;
  /** Row ZL-6: opened on what an owner wrote, filled in. With it «price raised» is a result too, and `writes` is «call». */
  offered?: FromMessage;
  /** Row ZL-6: told what the person wrote, as it changes, by a screen that may have to close under them. */
  onTyped?: (typed: CallTyped) => void;
  /** Where the focus goes when the panel closes, when what opened it may be gone. */
  returnFocus?: BottomSheetReturn;
  /**
   * How a result is saved (row DT-2, decision S2): «change», Today's — row 14's four choices as a change of the listing,
   * «no answer» writing nothing; «call», the record's — the listing status's outcomes, each one call row.
   */
  writes?: "call" | "change";
}

/** The outcome a row-14 choice stands for on its own; the deal choice stands for its three paths. */
const choiceOutcome = (c: CallChoice): OwnerCallOutcome | null =>
  c === "deal" ? null : outcomeOf(c, null);

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");

/** A problem to show under the panel; `field` is the input the focus goes to (NQ-A). */
type Problem =
  { kind: "message"; text: string; field?: string } | { kind: "ask"; text: string } | null;

export function CallResultPanel(props: CallResultPanelProps) {
  const { listing, unitName, words, open, onClose, onDone, side = "right", onChoice } = props;
  const { offered } = props;
  const writes = props.writes ?? "change";
  const door = useMemo(() => props.door ?? httpSaveDoor(), [props.door]);
  const status = writes === "call" ? (listing.standardStatus ?? "Active") : "Active";
  const tx = listing.transaction;
  const calls = callOptions(status, tx);
  const options = offered ? messageOptions(calls, status) : calls;
  const oneRow = status !== "Active";
  const [start] = useState(() => (offered ? pickOf(offered.outcome, status) : null));
  const [startPrice] = useState(() => priceTyped(offered?.price ?? null));
  const [choice, setChoiceState] = useState<CallPick | null>(
    props.initialChoice ?? start?.choice ?? null,
  );
  const [deal, setDeal] = useState<DealPath | null>(start?.deal ?? null);
  const [priceText, setPriceText] = useState(startPrice);
  const [closePriceText, setClosePriceText] = useState("");
  const [startDate] = useState(() => vnDay(new Date()));
  const [closeDate, setCloseDate] = useState(startDate);
  const [problem, setProblem] = useState<Problem>(null);
  const [busy, setBusy] = useState(false);
  /** The server said this role may not save: nothing typed here can be kept. */
  const [refused, setRefused] = useState(false);
  /** The person left while the save ran: the screen may show another unit by the time the answer comes. */
  const left = useRef(false);
  const ids = { price: useId(), closePrice: useId(), closeDate: useId() };
  // `nested`: the question stands inside this panel, with a backdrop of its own above it.
  const { ask, noteField, dialog, asking } = useLeaveAsk(true);

  const own: CallTyped = {
    price: priceText.trim() === startPrice ? "" : priceText.trim(),
    closePrice: closePriceText.trim(),
    closeDate: closeDate === startDate ? "" : closeDate,
  };
  const typed = priceText.trim() !== startPrice || own.closePrice !== "" || closeDate !== startDate;
  const tell = useEffectEvent((now: CallTyped) => props.onTyped?.(now));
  useEffect(
    () => tell({ price: own.price, closePrice: own.closePrice, closeDate: own.closeDate }),
    [own.price, own.closePrice, own.closeDate],
  );
  /** Every way out goes through here: typed input that is neither on its way nor refused is asked about first. */
  const leave = (go: () => void) =>
    ask(
      () => {
        left.current = busy;
        go();
      },
      {
        dirty: typed && !busy && !refused,
        question: FRAME_COPY.discard.title,
        why: FRAME_COPY.discard.why,
        confirm: FRAME_COPY.discard.discard,
        stay: FRAME_COPY.discard.stay,
      },
    );
  const close = () => leave(onClose);

  const setChoice = (next: CallPick | null) => {
    setChoiceState(next);
    setProblem(null);
    onChoice?.(next);
  };

  const noAnswer = () => {
    notifyResult({ message: C.noAnswer(unitName) });
    onChoice?.(null);
    onDone({ kind: "no-answer" });
    onClose();
  };

  const pick = (next: CallPick) =>
    next === "no-answer" && writes === "change" ? leave(noAnswer) : setChoice(next);

  /** Shows a problem and puts the focus on its field; with no field the focus stays on the button. */
  const show = (next: NonNullable<Problem>) => {
    setProblem(next);
    if (next.kind === "message" && next.field) document.getElementById(next.field)?.focus();
  };

  /** What a pick needs before it is sent, or the problem to show under it (with the field to put the focus on). */
  const inputOf = (confirmed: boolean): CallInput | NonNullable<Problem> => {
    let input: CallInput = {};
    if (asksPrice(choice)) {
      const read = readPrice(priceText);
      if (!read.ok)
        return { kind: "message", text: M.problem("price", words, priceText), field: ids.price };
      if (priceUnchanged(listing.listPrice, read.value))
        return { kind: "message", text: C.unchanged };
      if (
        !confirmed &&
        listing.listPrice !== undefined &&
        priceAsksAgain(listing.listPrice, read.value)
      )
        return { kind: "ask", text: C.askAgain(listing.listPrice, read.value) };
      input = { price: read.value };
    }
    if (choice === "deal") {
      if (!deal) return { kind: "message", text: M.problem("deal", words, "") };
      input = { deal };
    }
    if (choice !== null && outcomeOf(choice, deal) === "SoldHere") {
      const read = readPrice(closePriceText);
      if (!read.ok)
        return { kind: "message", text: C.closePriceNeeded(words), field: ids.closePrice };
      if (closeDate === "")
        return { kind: "message", text: C.closeDateNeeded(words), field: ids.closeDate };
      input = { ...input, closePrice: read.value, closeDate };
    }
    return input;
  };

  const callOf = (pick: CallPick, input: CallInput) => {
    const call = sheetCall(pick, input);
    return call && offered ? byPrice(call, listing.listPrice) : call;
  };

  const save = async (confirmed = false) => {
    if (busy) return;
    // NQ-A (decision:submit-not-disabled): «Lưu» says what is missing; the one-row keys are 1…n, row 14's H G B K.
    if (!choice)
      return show({
        kind: "message",
        text: M.problem("no-outcome", words, "", oneRow ? options.length : undefined),
      });
    const input = inputOf(confirmed);
    if ("kind" in input) return show(input);
    const change =
      writes === "call"
        ? callOf(choice, input)
        : isCallChoice(choice)
          ? callChange(choice, input)
          : null;
    if (!change) return;
    setBusy(true);
    setRefused(false);
    setProblem(null);
    const out = await door.save({
      id: listing.id,
      version: listing.version,
      change,
      at: new Date().toISOString(),
    });
    setBusy(false);
    if (out.kind === "told") {
      if (!left.current) onClose();
      return;
    }
    if (out.kind !== "saved") {
      const why: CallFailure = out.kind;
      // AC-5, AC-6: the listing is not ready to list; say what it misses, as the record's move-to-Active button does.
      if (out.kind === "invalid" && out.why.rule === "not-ready")
        return setProblem({ kind: "message", text: C.notReady(out.why.missing, tx) });
      setRefused(why === "refused");
      return setProblem({ kind: "message", text: C.failed(why, words) });
    }
    if (change.field === "call") {
      notifyResult({ message: M.saved(unitName) });
      onDone({ kind: "called", outcome: change.outcome, listing: out.listing });
    } else if (isCallChoice(choice)) {
      notifyResult({ message: C.saved(choice, unitName) });
      onChoice?.(null);
      onDone({ kind: "saved", choice, listing: out.listing });
    }
    if (!left.current) onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      // Under the question the panel's keys are quiet: they would change what the person is asked about.
      if (asking) return;
      if (e.altKey || e.ctrlKey || e.metaKey || isTyping(e.target)) return;
      const key = e.key.toLowerCase();
      const option = keyOption(options, oneRow, key);
      if (writes === "call" && option) {
        e.preventDefault();
        pick(option.outcome);
        return;
      }
      const next = oneRow ? undefined : CALL_KEYS[key];
      if (next) {
        e.preventDefault();
        pick(next);
        return;
      }
      const path = DEAL_KEYS[key];
      if (choice === "deal" && path) {
        e.preventDefault();
        setDeal(path);
        setProblem(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const body = (
    <div
      data-slot="call-result"
      className="flex flex-col gap-4 px-4"
      onFocusCapture={(e) => noteField(e.target)}
    >
      {oneRow ? null : (
        <div className="grid grid-cols-2 gap-2">
          {CALL_CHOICES.map((c) => (
            <Button
              key={c}
              type="button"
              data-call-choice={c}
              data-call-outcome={choiceOutcome(c) ?? undefined}
              variant={choice === c ? "default" : "outline"}
              aria-pressed={choice === c}
              aria-keyshortcuts={C.key[c]}
              onClick={() => pick(c)}
              className="w-full"
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span data-call-name>{C.choice[c]}</span>
                <kbd className="text-xs opacity-70">{C.key[c]}</kbd>
              </span>
            </Button>
          ))}
        </div>
      )}

      {writes === "call" ? (
        <OutcomeRow
          options={oneRow ? options : options.filter((o) => o.row === 2)}
          picked={choice}
          transaction={tx}
          onPick={pick}
        />
      ) : null}

      {asksPrice(choice) ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={ids.price} className="text-sm font-medium">
            {C.newPrice}
          </label>
          <Input
            id={ids.price}
            inputMode="decimal"
            autoComplete="off"
            placeholder={C.priceHint}
            value={priceText}
            onChange={(e) => {
              setPriceText(e.target.value);
              setProblem(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") void save();
            }}
          />
          <PriceRead text={priceText} previous={listing.listPrice} />
        </div>
      ) : null}

      {choice === "deal" ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm text-muted-foreground">{C.dealAsk}</legend>
          {DEAL_PATHS.map((p, i) => (
            <Button
              key={p}
              type="button"
              data-call-outcome={outcomeOf("deal", p) ?? undefined}
              variant={deal === p ? "default" : "outline"}
              aria-pressed={deal === p}
              aria-keyshortcuts={String(i + 1)}
              onClick={() => {
                setDeal(p);
                setProblem(null);
              }}
              className="w-full"
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span>
                  {i + 1}. <span data-call-name>{C.deal(p, words)}</span>
                </span>
                <span className="text-xs opacity-70">{C.dealTo(p, words)}</span>
              </span>
            </Button>
          ))}
        </fieldset>
      ) : null}

      {choice !== null && outcomeOf(choice, deal) === "SoldHere" ? (
        <div className="grid grid-cols-2 gap-2">
          <Field id={ids.closePrice} label={words("ClosePrice")}>
            <Input
              id={ids.closePrice}
              inputMode="decimal"
              autoComplete="off"
              value={closePriceText}
              onChange={(e) => {
                setClosePriceText(e.target.value);
                setProblem(null);
              }}
            />
          </Field>
          <Field id={ids.closeDate} label={words("CloseDate")}>
            <Input
              id={ids.closeDate}
              type="date"
              autoComplete="off"
              value={closeDate}
              onChange={(e) => {
                setCloseDate(e.target.value);
                setProblem(null);
              }}
            />
          </Field>
        </div>
      ) : null}

      {problem ? (
        <p role="alert" className="text-sm text-destructive" data-slot="call-problem">
          {problem.text}
        </p>
      ) : null}
    </div>
  );

  const foot = (
    <>
      <Button type="button" variant="outline" onClick={close}>
        {C.cancel}
      </Button>
      {problem?.kind === "ask" ? (
        <Button type="button" disabled={busy} onClick={() => void save(true)}>
          {busy ? C.busy : C.confirmPrice}
        </Button>
      ) : (
        <Button type="button" disabled={busy} onClick={() => void save()}>
          {busy ? C.busy : C.save}
        </Button>
      )}
    </>
  );

  const title = C.title(unitName);
  return (
    <BottomSheet
      open={open}
      onClose={close}
      title={title}
      side={side}
      returnFocus={props.returnFocus}
    >
      {body}
      <BottomSheetFoot>{foot}</BottomSheetFoot>
      {dialog}
    </BottomSheet>
  );
}

/** The option a key picks: on an Active listing only row 2's (row 14's keys are read apart), else any. */
function keyOption(options: readonly CallOption[], oneRow: boolean, key: string) {
  return options.find((o) => o.key.toLowerCase() === key && (oneRow || o.row === 2));
}

/** Row DT-2: outcomes picked by their number — row 2 of an Active listing, or the one row of any other status. */
export function OutcomeRow({
  options,
  picked,
  transaction,
  onPick,
  size,
}: {
  options: readonly CallOption[];
  picked: CallPick | null;
  transaction: "sale" | "lease" | undefined;
  onPick: (outcome: OwnerCallOutcome) => void;
  size?: "sm" | "default";
}) {
  if (options.length === 0) return null;
  return (
    <div data-slot="call-outcomes" className="grid grid-cols-2 gap-2">
      {options.map((o) => (
        <Button
          key={o.outcome}
          type="button"
          size={size}
          data-call-outcome={o.outcome}
          variant={picked === o.outcome ? "default" : "outline"}
          aria-pressed={picked === o.outcome}
          aria-keyshortcuts={o.key}
          onClick={() => onPick(o.outcome)}
          className="w-full"
        >
          <span className="flex w-full items-center justify-between gap-2 text-left">
            <span data-call-name>{C.outcome(o.outcome, transaction)}</span>
            <kbd className="text-xs opacity-70">{o.key}</kbd>
          </span>
        </Button>
      ))}
    </div>
  );
}

function PriceRead({ text, previous }: { text: string; previous: number | undefined }) {
  if (text.trim() === "") return <p className="text-xs text-muted-foreground">{C.priceHint}</p>;
  const read = readPrice(text);
  return (
    <p className="text-xs text-muted-foreground" data-slot="price-read">
      {read.ok ? C.readAs(read.value, previous) : C.notUnderstood(text)}
    </p>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}
