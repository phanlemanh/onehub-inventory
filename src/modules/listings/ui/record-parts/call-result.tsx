"use client";
// Row 14 (hom-nay), AC-3 – AC-6, AC-9: the panel «Kết quả cuộc gọi», opened from Today and from the record's foot. Four
// choices by mouse or by H G B K; Esc closes without a write; «no answer» writes nothing; every write is the one
// change of call-rules.ts through the listing save door (PATCH /api/v1/listings/{id}). A save that does not go through
// keeps the choice and what was typed, and says why. Row NQ-A (ngan-goi-hoi-truoc-khi-bo): every way out asks first when
// something is typed (decision:leave-unsaved-asks), and «Lưu» says what is missing instead of standing grey
// (decision:submit-not-disabled), both as the record's call mode does. On a phone the panel is the kit's bottom sheet,
// from 768 a side sheet.
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";

import { BottomSheet, BottomSheetFoot } from "@/components/candidate/bottom-sheet";
import { useLeaveAsk } from "@/components/candidate/data-region";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Listing } from "@/generated/ontology";

import { priceAsksAgain, priceUnchanged, readPrice } from "../../edit-rules";
import type { ListingSaveDoor } from "../../save-door";
import { vnDay } from "../../today-queue";
import { httpSaveDoor } from "../http-save-door";

import { CALL_COPY as C, type CallFailure, type Word } from "./call-copy";
import { CALL_MODE_COPY as M } from "./call-mode-copy";
import {
  CALL_CHOICES,
  CALL_KEYS,
  DEAL_KEYS,
  DEAL_PATHS,
  callChange,
  type CallChoice,
  type DealPath,
} from "./call-rules";

/** What the panel reports when it is done: a saved outcome with the listing as the server keeps it, or no answer. */
export type CallOutcome =
  { kind: "saved"; choice: CallChoice; listing: Listing } | { kind: "no-answer" };

/** What the panel reads of a listing: which one, the version it saves against, and the price it compares a new one to. */
export type CallListing = Pick<Listing, "id" | "version" | "listPrice">;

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
  /** The choice to open with (a phone call kept in the session, AC-7). */
  initialChoice?: CallChoice | null;
  /** Told whenever the choice changes, so a phone can keep it across a reload. */
  onChoice?: (choice: CallChoice | null) => void;
  door?: ListingSaveDoor;
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");

type Problem = { kind: "message"; text: string } | { kind: "ask"; text: string } | null;

export function CallResultPanel(props: CallResultPanelProps) {
  const { listing, unitName, words, open, onClose, onDone, side = "right", onChoice } = props;
  const door = useMemo(() => props.door ?? httpSaveDoor(), [props.door]);
  const [choice, setChoiceState] = useState<CallChoice | null>(props.initialChoice ?? null);
  const [deal, setDeal] = useState<DealPath | null>(null);
  const [priceText, setPriceText] = useState("");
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

  const typed = priceText.trim() !== "" || closePriceText.trim() !== "" || closeDate !== startDate;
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

  const setChoice = (next: CallChoice | null) => {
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

  const pick = (next: CallChoice) => (next === "no-answer" ? leave(noAnswer) : setChoice(next));

  /** Says what is missing and puts the focus on its field; with no field the focus stays on the button. */
  const lacks = (text: string, field?: string) => {
    setProblem({ kind: "message", text });
    if (field) document.getElementById(field)?.focus();
  };

  const save = async (confirmed = false) => {
    if (busy) return;
    if (!choice) return lacks(M.problem("no-outcome", words, ""));
    let input: Parameters<typeof callChange>[1] = {};
    if (choice === "lower") {
      const read = readPrice(priceText);
      if (!read.ok) return lacks(M.problem("price", words, priceText), ids.price);
      if (priceUnchanged(listing.listPrice, read.value))
        return setProblem({ kind: "message", text: C.unchanged });
      if (
        !confirmed &&
        listing.listPrice !== undefined &&
        priceAsksAgain(listing.listPrice, read.value)
      )
        return setProblem({ kind: "ask", text: C.askAgain(listing.listPrice, read.value) });
      input = { price: read.value };
    }
    if (choice === "deal") {
      if (!deal) return lacks(M.problem("deal", words, ""));
      input = { deal };
      if (deal === "sold-here") {
        const read = readPrice(closePriceText);
        if (!read.ok) return lacks(C.closePriceNeeded(words), ids.closePrice);
        if (closeDate === "") return lacks(C.closeDateNeeded(words), ids.closeDate);
        input = { deal, closePrice: read.value, closeDate };
      }
    }
    const change = callChange(choice, input);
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
    if (out.kind !== "saved") {
      const why: CallFailure = out.kind;
      setRefused(why === "refused");
      return setProblem({ kind: "message", text: C.failed(why, words) });
    }
    notifyResult({ message: C.saved(choice, unitName) });
    onChoice?.(null);
    onDone({ kind: "saved", choice, listing: out.listing });
    if (!left.current) onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      // Under the question the panel's keys are quiet: they would change what the person is asked about.
      if (asking) return;
      if (e.altKey || e.ctrlKey || e.metaKey || isTyping(e.target)) return;
      const key = e.key.toLowerCase();
      const next = CALL_KEYS[key];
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
      <div className="grid grid-cols-2 gap-2">
        {CALL_CHOICES.map((c) => (
          <Button
            key={c}
            type="button"
            variant={choice === c ? "default" : "outline"}
            aria-pressed={choice === c}
            aria-keyshortcuts={C.key[c]}
            onClick={() => pick(c)}
            className="w-full"
          >
            <span className="flex w-full items-center justify-between gap-2">
              <span>{C.choice[c]}</span>
              <kbd className="text-xs opacity-70">{C.key[c]}</kbd>
            </span>
          </Button>
        ))}
      </div>

      {choice === "lower" ? (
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
                  {i + 1}. {C.deal(p, words)}
                </span>
                <span className="text-xs opacity-70">{C.dealTo(p, words)}</span>
              </span>
            </Button>
          ))}
          {deal === "sold-here" ? (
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
                  value={closeDate}
                  onChange={(e) => {
                    setCloseDate(e.target.value);
                    setProblem(null);
                  }}
                />
              </Field>
            </div>
          ) : null}
        </fieldset>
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
    <BottomSheet open={open} onClose={close} title={title} side={side}>
      {body}
      <BottomSheetFoot>{foot}</BottomSheetFoot>
      {dialog}
    </BottomSheet>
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
