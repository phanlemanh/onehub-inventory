"use client";
// Row 14 (hom-nay), AC-3 – AC-6, AC-9: the sheet «Kết quả cuộc gọi» of a phone, opened from Today and from the record's
// foot. Results by mouse or by key; Esc closes without a write. A save that does not go through keeps the choice and what
// was typed, and says why. Row NQ-A (ngan-goi-hoi-truoc-khi-bo): every way out asks first when something is typed
// (decision:leave-unsaved-asks), and «Lưu» says what is missing instead of standing grey (decision:submit-not-disabled),
// both as the record's call mode does.
// Row DT-2 (Hỏi-3): the outcomes are those of the listing's status (callOptions), each saved as one call, «no answer» too.
// Row hom-nay-dung-khung-chung: Today saves the same way, and beside a list the call is recorded in the record itself (the
// call mode), so this sheet has one shape, the bottom of the screen.
import {
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { ChoiceButton } from "@/components/candidate/choice-button";
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetFoot,
  isTopBox,
  type BottomSheetReturn,
} from "@/components/candidate/bottom-sheet";
import { useLeaveAsk, useRecordLeave } from "@/components/candidate/data-region";
import { useOpenings } from "@/components/candidate/late-answer";
import { useOwnPress } from "@/components/candidate/own-press";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Listing, ListingStandardStatus, OwnerCallOutcome } from "@/generated/ontology";

import { priceAsksAgain, priceUnchanged, readPrice } from "../../edit-rules";
import { outcomeFits, RECORD_ONLY_OUTCOMES } from "../../owner-call";
import type { SaveOutcome, SaveRequest } from "../../save-door";
import { vnDay } from "../../today-queue";
import { httpSaveDoor } from "../http-save-door";
import { DetailsEditContext } from "../listing-details-edit";

import {
  CALL_COPY as C,
  callFailed,
  callNotSaved,
  mayBeSaved,
  type CallFailure,
  type Word,
} from "./call-copy";
import { useLostCall, useOpening, type Press } from "./call-lost";
import { handPress } from "./call-press-key";
import { CALL_MODE_COPY as M } from "./call-mode-copy";
import { callInWords } from "./call-words";
import { useLastCalls, type LastCalls, type SentCall } from "./last-calls";
import {
  asksPrice,
  byPrice,
  callOptions,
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
  type CallChoice,
  type CallInput,
  type DealPath,
} from "./call-rules";

/** A call the server keeps: what came of it, and the listing as the server answered. */
export interface CallOutcome {
  kind: "called";
  outcome: OwnerCallOutcome;
  listing: Listing;
}

/**
 * What the panel reads of a listing: which one, the version it saves against, the price it compares a new one to, its
 * status (which outcomes) and its transaction (which words).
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
export type CallTyped = {
  price: string;
  closePrice: string;
  closeDate: string;
  /** Only in the record's call mode: the note, and the floor price. */
  note?: string;
  floor?: string;
};

export interface CallResultPanelProps {
  listing: CallListing;
  /** «toà · mã căn», as the list shows it. */
  unitName: string;
  words: Word;
  open: boolean;
  onClose: () => void;
  /**
   * `still`: whether the sheet the call was sent from is the one open; another may be by now (row NQ-B). What it returns
   * is told in place of the usual sentence.
   */
  onDone: (call: CallOutcome, still: boolean) => string | void;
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
  /** The calls of the page this sheet opens on (row NQ-B); without them each sheet knows only its own. */
  calls?: LastCalls;
}

/**
 * One width for the place of the button that saves a call, whatever it says («Lưu», «Đang lưu…»): it stands at the end of
 * the row, so a narrower word would bring «Thôi» under the finger that has just pressed it.
 */
export const SAVE_PLACE = "min-w-36";

/** Two in a row, and one where large text leaves no room for a word beside another. */
const PAIRS = "grid gap-2 @3xs:grid-cols-2";

/**
 * On the box around a group of answers: one whose words do not fit beside its key takes a second line in place of running
 * out of the button (a record 320 px wide, or large text). Where they fit, a button is as high as any other of its size.
 */
export const ANSWERS_WRAP =
  "[&>button]:h-auto [&>button]:min-h-8 [&>button]:py-1 [&>button]:whitespace-normal";

/**
 * The two answers to a question about the price: one above the other at the start of the row, clear of the width of
 * SAVE_PLACE at its end, so a second tap on the save that asked finds nothing. The way out is the lower one.
 */
const ASK_PLACE = "flex flex-1 flex-col-reverse items-start gap-2 [&>button]:min-h-11";

/** The outcome a row-14 choice stands for on its own; the deal choice stands for its three paths. */
const choiceOutcome = (c: CallChoice): OwnerCallOutcome | null =>
  c === "deal" ? null : outcomeOf(c, null);

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");

/** A problem to show under the panel; `field` is the input the focus goes to (NQ-A). */
type Problem =
  | { kind: "message"; text: string; field?: string }
  /** `more`: the question is whether this is one more call, not the price. */
  | { kind: "ask"; text: string; more?: true }
  | null;

/** `listing` as the last saved call left it: the one given once it was read again. */
const afterSavedCall = (
  listing: CallListing,
  sent: ReturnType<LastCalls["of"]>,
): Pick<CallListing, "version" | "listPrice"> => {
  const saved = sent[0]?.saved;
  return saved && saved.version > listing.version ? saved : listing;
};

/** The price of `listing` once the calls on their way are answered. */
const standingPrice = (listing: CallListing, sent: ReturnType<LastCalls["of"]>) =>
  sent.filter((call) => !call.saved && call.value.listPrice !== undefined).at(-1)?.value
    .listPrice ?? afterSavedCall(listing, sent).listPrice;

export function CallResultPanel(props: CallResultPanelProps) {
  const { listing, unitName, words, open, onClose, onDone, onChoice } = props;
  const { offered } = props;
  const door = useMemo(() => props.door ?? httpSaveDoor(), [props.door]);
  const status = listing.standardStatus ?? "Active";
  const tx = listing.transaction;
  const plain = callOptions(status, tx);
  const options = offered ? messageOptions(plain, status) : plain;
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
  /** The save on its way answered the question: the foot stays as it was until the write is back. */
  const [answered, setAnswered] = useState(false);
  /** The price that stood when this call was sent: while it saves, its own price is the one that stands. */
  const [sentOver, setSentOver] = useState<number | undefined>(undefined);
  /** The server said this role may not save: nothing typed here can be kept. */
  const [refused, setRefused] = useState(false);
  /** The person left while the save ran: the screen may show another unit by the time the answer comes. */
  const openings = useOpenings();
  const opening = useOpening(listing.id, open);
  const lost = useLostCall();
  const press = useOwnPress(problem?.text);
  /** The records of the page, when it has some: told of every call they may hold, so their history reads again. */
  const record = useContext(DetailsEditContext);
  const ownCalls = useLastCalls();
  const calls = props.calls ?? ownCalls;
  // Drawn again with every answer: the call that failed may have been sent from a sheet that is gone (row NQ-B).
  const read = () => calls.of(listing.id);
  const standing = standingPrice(listing, useSyncExternalStore(calls.subscribe, read, read));
  const ids = { price: useId(), closePrice: useId(), closeDate: useId() };
  // `nested`: the question stands inside this panel, with a backdrop of its own above it.
  const { ask, noteField, dialog } = useLeaveAsk(listing.id, true);
  const sheetBody = useRef<HTMLDivElement>(null);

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
  /** Typed input that is neither on its way nor refused is asked about first. */
  const typedLeave = {
    dirty: typed,
    letGo: () => busy || refused,
    question: FRAME_COPY.discard.title,
    why: FRAME_COPY.discard.why,
    confirm: FRAME_COPY.discard.discard,
    stay: FRAME_COPY.discard.stay,
    settle: true,
    typed: () => {
      const outcome = choice === null ? null : outcomeOf(choice, deal);
      const result = outcome === null ? null : C.outcome(outcome, tx);
      const closeDate = own.closeDate === "" ? null : own.closeDate;
      const rest = { net: null, broker: null, answers: {}, note: "", floor: "" };
      return callInWords({ ...rest, ...own, result, closeDate }, words);
    },
  };
  // In a record, the record's frame asks too: the browser's Back goes past this sheet, and a unit that somebody took away
  // leaves these words to be copied (row NQ-E).
  useRecordLeave(typedLeave);
  /** Every way out of the sheet itself goes through here. */
  const leave = (go: () => void) =>
    ask(() => {
      openings.turn();
      go();
    }, typedLeave);
  const close = () => leave(onClose);

  const setChoice = (next: CallPick | null) => {
    setChoiceState(next);
    setProblem(null);
    onChoice?.(next);
  };

  // Nothing of a call changes once it is sent, by a button or by a key heard anywhere on the page: the words on screen
  // would no longer be the ones saved (row NQ-B).
  const pick = (next: CallPick) => {
    if (!busy) setChoice(next);
  };
  const pickDeal = (next: DealPath) => {
    if (busy) return;
    setDeal(next);
    setProblem(null);
  };

  /** Shows a problem and puts the focus on its field. With no field nothing moves it; a save has disabled the button by then. */
  const show = (next: NonNullable<Problem>) => {
    press.shown();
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
      if (priceUnchanged(standing, read.value)) return { kind: "message", text: C.unchanged };
      if (!confirmed && standing !== undefined && priceAsksAgain(standing, read.value))
        return { kind: "ask", text: C.askAgain(standing, read.value) };
      input = { price: read.value };
    }
    if (choice === "deal") {
      if (!deal) return { kind: "message", text: M.problem("deal", words, "") };
      input = { deal };
    }
    if (choice !== null && outcomeOf(choice, deal) === "SoldHere") {
      const read = readPrice(closePriceText);
      if (!read.ok)
        return {
          kind: "message",
          text: M.problem("close-price", words, closePriceText),
          field: ids.closePrice,
        };
      if (closeDate === "")
        return { kind: "message", text: C.closeDateNeeded(words), field: ids.closeDate };
      input = { ...input, closePrice: read.value, closeDate };
    }
    return input;
  };

  const callOf = (pick: CallPick, input: CallInput) => {
    const call = sheetCall(pick, input);
    return call && offered ? byPrice(call, standing) : call;
  };

  const lookFirst = (why: CallFailure) => {
    record?.changed();
    show({ kind: "message", text: callFailed(why, words, true) });
  };
  // The page read the unit again and the outcome of a call that was never answered is gone from the choices.
  const noLongerFits = useEffectEvent(() => {
    const why = lost.unsure(listing.id, (outcome) => outcomeFits(status, outcome));
    if (why) lookFirst(why);
  });
  useEffect(() => {
    if (!open || busy) return;
    const frame = requestAnimationFrame(() => noLongerFits());
    return () => cancelAnimationFrame(frame);
  }, [open, busy, status, listing.id]);

  /** `confirmed`: the price was asked about; `more`: so was one more call. */
  const save = async (confirmed = false, more = false) => {
    if (busy) return;
    // NQ-A (decision:submit-not-disabled): «Lưu» says what is missing; the one-row keys are 1…n, row 14's H G B K.
    if (!choice)
      return show({
        kind: "message",
        text: M.problem("no-outcome", words, "", oneRow ? options.length : undefined),
      });
    const input = inputOf(true);
    if ("kind" in input) {
      // The very price of a call that was never answered may be the one that stands now.
      const lowered =
        input.text === C.unchanged &&
        lost.unsure(listing.id, (outcome) => outcome !== "PriceLowered");
      return lowered ? lookFirst(lowered) : show(input);
    }
    const change = callOf(choice, input);
    if (!change) return;
    const over = afterSavedCall(listing, calls.of(listing.id)).version;
    const unsure = more
      ? null
      : offered
        ? lost.moved(listing.id, over)
        : lost.lookFirst(listing.id, change, over);
    if (unsure) return lookFirst(unsure);
    const asks = inputOf(confirmed || (!offered && lost.sentBefore(listing.id, change, standing)));
    if ("kind" in asks) return show(asks);
    setBusy(true);
    setAnswered(confirmed);
    setSentOver(standing);
    setRefused(false);
    setProblem(null);
    const still = openings.sent();
    const ahead = calls.of(listing.id).at(-1)?.value.answer;
    const call: SentCall = { listPrice: input.price };
    const mine = calls.add(listing.id, call);
    /** Kept here as its turn came: the answer of the call before it was lost meanwhile. */
    let kept: CallFailure | null = null;
    let sent: number | null = null;
    /** A reply recorded from its own place has a press of its own there, and none here (row ZL-6). */
    const turn = offered ? null : lost.call(listing.id, change, opening.current, more, standing);
    const going = turn ?? lost.going(listing.id);
    const gone: { press?: Press } = {};
    const send = async (): Promise<Awaited<ReturnType<CallDoor["save"]>>> => {
      let saved: Listing | undefined;
      try {
        // The one ahead first: its answer says which version this one goes over. It may be of a page that is gone.
        if (ahead) await ahead.catch(() => null);
        if (going.ahead) await going.ahead;
        // Asked as it leaves, not at the press: it may have waited for the one ahead.
        const { version } = afterSavedCall(listing, calls.of(listing.id));
        const carries = turn?.leaves(version, navigator.onLine);
        if (!carries) kept = lost.moved(listing.id, version);
        else if ("look" in carries) kept = carries.look;
        else handPress(listing.id, (gone.press = carries.press));
        if (kept !== null) return { kind: "fault" };
        sent = navigator.onLine ? version : null;
        const got = await door.save({
          id: listing.id,
          version,
          change,
          at: new Date().toISOString(),
        });
        if (got.kind === "saved") saved = got.listing;
        else if (got.kind === "conflict" && gone.press?.kept) saved = got.current;
        return got;
      } finally {
        if (saved) mine.saved(saved);
        else mine.failed();
      }
    };
    const answer = send();
    call.answer = answer;
    // Over only once what became of it is told: the next call of this unit asks right after.
    try {
      const out = await answer;
      setBusy(false);
      if (kept !== null) {
        if (still()) return lookFirst(kept);
        record?.changed();
        return notifyResult({ message: callNotSaved({ why: kept }, unitName, words, tx) });
      }
      if (out.kind === "told") {
        // Nothing of this call stays among `calls`: a screen that shares them with others needs its new version told here.
        if (still()) onClose();
        return;
      }
      if (gone.press?.at) {
        const { at, once } = gone.press;
        const outcome = C.outcome(change.outcome, tx);
        turn?.asked();
        record?.changed();
        if (!still()) return notifyResult({ message: C.notOnceMore(unitName, outcome, at) });
        return show(
          once
            ? { kind: "message", text: C.justSaved(outcome, at) }
            : { kind: "ask", text: C.onceMore(outcome, at), more: true },
        );
      }
      const now =
        out.kind === "saved"
          ? out.listing
          : out.kind === "conflict" && gone.press?.kept
            ? out.current
            : undefined;
      if (out.kind !== "saved" && !now) {
        const told = turn?.failed(out.kind);
        const { why, before } = told
          ? { why: told.why, before: told.look }
          : lost.failed(listing.id, out.kind, sent);
        const twice =
          before || (!turn && sent !== null && RECORD_ONLY_OUTCOMES.has(change.outcome));
        // The history under the panel reads again: it may hold this call, or the one of whoever changed the listing.
        if (told || mayBeSaved(why)) record?.changed();
        const missing = out.kind === "invalid" && out.why.rule === "not-ready" && out.why.missing;
        if (!still())
          return notifyResult({
            message: callNotSaved({ why, missing: missing || null }, unitName, words, tx),
          });
        // AC-5, AC-6: the listing is not ready to list; say what it misses, as the record's move-to-Active button does.
        if (missing) return show({ kind: "message", text: C.notReady(missing, tx) });
        setRefused(why === "refused");
        return show({
          kind: "message",
          text:
            told?.again && mayBeSaved(why)
              ? C.pressAgain(why, C.save)
              : callFailed(why, words, twice),
        });
      }
      if (!now) return;
      if (turn) turn.saved();
      else lost.saved(listing.id);
      record?.changed(now);
      const { outcome } = change;
      const said = onDone({ kind: "called", outcome, listing: now }, still());
      notifyResult({ message: typeof said === "string" ? said : M.saved(unitName) });
      if (still()) onClose();
    } finally {
      going.over();
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (!isTopBox(sheetBody.current)) return;
      if (e.altKey || e.ctrlKey || e.metaKey || isTyping(e.target)) return;
      const key = e.key.toLowerCase();
      const option = keyOption(options, oneRow, key);
      if (option) {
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
        pickDeal(path);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const body = (
    <BottomSheetBody
      ref={sheetBody}
      data-slot="call-result"
      className="@container gap-4 px-4"
      onFocusCapture={(e) => noteField(e.target)}
    >
      {oneRow ? null : (
        <div className={`${PAIRS} ${ANSWERS_WRAP}`}>
          {CALL_CHOICES.map((c) => (
            <ChoiceButton
              key={c}
              data-call-choice={c}
              data-call-outcome={choiceOutcome(c) ?? undefined}
              chosen={choice === c}
              aria-pressed={choice === c}
              aria-keyshortcuts={C.key[c]}
              onClick={() => pick(c)}
              className="w-full"
            >
              <span className="flex w-full items-center justify-between gap-2 text-left">
                <span data-call-name>{C.choice[c]}</span>
                <kbd className="text-xs opacity-70">{C.key[c]}</kbd>
              </span>
            </ChoiceButton>
          ))}
        </div>
      )}

      <OutcomeRow
        options={oneRow ? options : options.filter((o) => o.row === 2)}
        picked={choice}
        transaction={tx}
        onPick={pick}
      />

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
            readOnly={busy}
            onChange={(e) => {
              if (busy) return;
              setPriceText(e.target.value);
              setProblem(null);
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              // The question takes the focus while the key is still down: let through, this Enter would press «Thôi» there.
              e.preventDefault();
              if (!press.key(e)) void save();
            }}
          />
          <PriceRead text={priceText} previous={busy ? sentOver : standing} />
        </div>
      ) : null}

      {choice === "deal" ? (
        <fieldset className={`flex min-w-0 flex-col gap-2 ${ANSWERS_WRAP}`}>
          <legend className="text-sm text-muted-foreground">{C.dealAsk}</legend>
          {DEAL_PATHS.map((p, i) => (
            <ChoiceButton
              key={p}
              data-call-outcome={outcomeOf("deal", p) ?? undefined}
              chosen={deal === p}
              aria-pressed={deal === p}
              aria-keyshortcuts={String(i + 1)}
              onClick={() => pickDeal(p)}
              className="w-full"
            >
              <span className="flex w-full flex-wrap items-center justify-between gap-x-2 text-left">
                <span>
                  {i + 1}. <span data-call-name>{C.deal(p, words)}</span>
                </span>
                <span className="text-xs opacity-70">{C.dealTo(p, words)}</span>
              </span>
            </ChoiceButton>
          ))}
        </fieldset>
      ) : null}

      {choice !== null && outcomeOf(choice, deal) === "SoldHere" ? (
        <div className={PAIRS}>
          <Field id={ids.closePrice} label={words("ClosePrice")}>
            <Input
              id={ids.closePrice}
              inputMode="decimal"
              autoComplete="off"
              value={closePriceText}
              readOnly={busy}
              onChange={(e) => {
                if (busy) return;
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
              readOnly={busy}
              onChange={(e) => {
                if (busy) return;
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
    </BottomSheetBody>
  );

  // The question has a foot of its own, so none of its buttons is one that was just pressed, renamed. Its guard holds the
  // way out too: the focus goes there, and the Enter that asked may be pressed again or still be held.
  const foot =
    problem?.kind === "ask" || (busy && answered) ? (
      <div {...press.guard} className={ASK_PLACE}>
        <Button type="button" variant="outline" autoFocus onClick={close}>
          {C.cancel}
        </Button>
        {problem?.kind === "ask" && problem.more ? (
          <Button type="button" onClick={() => void save(true, true)}>
            {C.confirmOnceMore}
          </Button>
        ) : (
          <Button type="button" disabled={busy} onClick={() => void save(true)}>
            {busy ? C.busy : C.confirmPrice}
          </Button>
        )}
      </div>
    ) : (
      <>
        <Button type="button" variant="outline" onClick={close}>
          {C.cancel}
        </Button>
        <div {...press.guard} className={`${SAVE_PLACE} [&>button]:min-h-11`}>
          <Button className="w-full" type="button" disabled={busy} onClick={() => void save()}>
            {busy ? C.busy : C.save}
          </Button>
        </div>
      </>
    );

  const title = C.title(unitName);
  return (
    <BottomSheet open={open} onClose={close} title={title} returnFocus={props.returnFocus}>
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
}: {
  options: readonly CallOption[];
  picked: CallPick | null;
  transaction: "sale" | "lease" | undefined;
  onPick: (outcome: OwnerCallOutcome) => void;
}) {
  if (options.length === 0) return null;
  return (
    <div className="@container">
      <div data-slot="call-outcomes" className={`${PAIRS} ${ANSWERS_WRAP}`}>
        {options.map((o) => (
          <ChoiceButton
            key={o.outcome}
            data-call-outcome={o.outcome}
            chosen={picked === o.outcome}
            aria-pressed={picked === o.outcome}
            aria-keyshortcuts={o.key}
            onClick={() => onPick(o.outcome)}
            className="w-full"
          >
            <span className="flex w-full items-center justify-between gap-2 text-left">
              <span data-call-name>{C.outcome(o.outcome, transaction)}</span>
              <kbd className="text-xs opacity-70">{o.key}</kbd>
            </span>
          </ChoiceButton>
        ))}
      </div>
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
