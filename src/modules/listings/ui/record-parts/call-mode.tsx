"use client";
// The record's call mode (row 14a, ghi-cuoc-goi; spec §3.1 – §3.10, layout B «Kết quả cố định + tab ngang», chosen by the
// owner on the clickable proto). A state of the unit record like the edit state: same frame, its own foot (cancel and
// save), `data-record-mode="call"`. The column holds the call width while it is open (record-pin.ts). The head reads
// five facts and the last call; the results stand above the tabs at every width; the three tabs (price, missing,
// history) share one draft, so a tab change loses nothing; the note sits at the foot. One save sends one change of kind
// `call` — one request, one transaction on the server — and only a saved answer says saved. Row DT-2: the results are the
// outcomes of the listing's status (callOptions) — an Active listing keeps H G B K and B's 1–3 and adds a second row on
// keys 4…, any other status has one row on keys 1…n; a record-only outcome locks the details and the floor.
import { PhoneIcon } from "lucide-react";
import { useContext, useEffect, useEffectEvent, useRef, useState, type KeyboardEvent } from "react";

import { ChoiceButton } from "@/components/candidate/choice-button";
import { RecordFoot, useRecordAsk, useRecordLeave } from "@/components/candidate/data-region";
import { useOpenings } from "@/components/candidate/late-answer";
import { useOwnPress } from "@/components/candidate/own-press";
import { useRecordWidthHold } from "@/components/candidate/record-pin";
import { notifyResult } from "@/components/templates/notify";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { ConceptCode } from "@/generated/labels";
import type { Listing, ListingStandardStatus } from "@/generated/ontology";
import { formatMoney, formatMoneyPrecise } from "@/lib/format";

import { priceAsksAgain, readPrice } from "../../edit-rules";
import {
  OWNER_CALL_NOTE_MAX,
  outcomeFits,
  outcomeLabelCode,
  RECORD_ONLY_OUTCOMES,
} from "../../owner-call";
import { MISSING_PART_CONCEPT, type CompletenessUnit } from "../../record";
import type { ListingChange } from "../../save-door";
import { vnDay } from "../../today-queue";
import { DetailsEditContext, type WriteTurn } from "../listing-details-edit";

import {
  CallCalc,
  calcStart,
  follow,
  grossAfter,
  grossTyped,
  typedNetOf,
  useFeeItems,
  type CalcState,
} from "./call-calc";
import {
  CALL_COPY as C,
  callFailed,
  callNotSaved,
  mayBeSaved,
  type CallFailure,
} from "./call-copy";
import { CallMissing } from "./call-missing";
import { useLostCall, useOpening, type Press } from "./call-lost";
import { handPress } from "./call-press-key";
import { CALL_MODE_COPY as M } from "./call-mode-copy";
import {
  asksPrice,
  buildCall,
  byPrice,
  CALL_DETAILS,
  callHead,
  callOptions,
  callTabs,
  compareSide,
  lastCallLine,
  messageOptions,
  outcomeOf,
  pickFits,
  recordsOnly,
  resultColumns,
  RESULT_ROW_MIN,
  type CallDetail,
  type CallDraft,
  type CallHeadListing,
  type CallPick,
  type CallProblem,
} from "./call-mode-rules";
import { failedOf, type Failed } from "./call-failed";
import { leaveCallMode } from "./call-mode-store";
import { CallSavedContext } from "./call-saved";
import { callInWords } from "./call-words";
import { CompareCompact } from "./compare-compact";
import { COMPARE_COPY } from "./compare-copy";
import { useComparables, useFloorPrices, type CompareReads } from "./compare-load";
import { CompareTab } from "./compare-tab";
import { ANSWERS_WRAP, OutcomeRow, SAVE_PLACE, type CallDoor } from "./call-result";
import { CALL_CHOICES, CALL_KEYS, DEAL_KEYS, DEAL_PATHS } from "./call-rules";
import { HistoryContent, useHistory, type Load } from "./history";
import { typedOf, useCallStart, useToldTyped } from "./message-call";
import { useReadAgain } from "./read-again";
import { RecordUnread } from "./record-unread";
import { useWidth } from "./use-width";

/** The tab's history where nothing is read: the same lines as Xem, none. */
const NO_HISTORY: Load = {
  state: "ready",
  body: { events: [], calls: [], startedOn: null, truncated: false },
};

type Word = (code: ConceptCode) => string;

/** What the call mode reads of the listing in view. */
export type CallModeListing = CallHeadListing &
  Pick<Listing, "id" | "version"> & {
    transaction?: "sale" | "lease";
    /** Which outcomes the call offers (row DT-2); a record of row 14a that names none is Active. */
    standardStatus?: ListingStandardStatus;
  };

/** The call is kept; the listing as the server answered, when this page holds nothing newer. */
type Saved = { listing: Listing | undefined };

/** The words the locked tabs read: their sentence names the record-only outcome chosen, not always «no answer». */
const lockedWords =
  (w: Word, word: string): Word =>
  (code) =>
    code === "OwnerCallNoAnswer" ? word : w(code);

export interface CallModeProps {
  listing: CallModeListing;
  /** «toà · mã căn», as the record's head names it. */
  unitName: string;
  w: Word;
  /** The unit has more than one listing: the history tags each line. */
  many: boolean;
  /** The unit's kind and counted fields, so the head counts completeness by the record's own rule (DT-7, AC-7). */
  unit?: CompletenessUnit;
  /** A test's door; the grid's write when the record has one, else the listing save door over HTTP. */
  door?: CallDoor;
  /**
   * Whether the unit's history is read, by the rule of the reading record's history part (record-parts/history.tsx RecordHistory): a
   * sample screen reads no server, so its tab shows the empty history instead of a failed read (S4 round 1, AC-3).
   */
  readsHistory?: boolean;
  /** The page could not read the unit's record: a sentence stands in place of its details. */
  unread?: boolean;
  /** Today, for the sold-here date and the day counts; a test fixes it. */
  now?: () => Date;
}

/** A field that takes characters: there, a letter is a letter and a number a number. */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

/** The button that opened the mode, where the focus goes back. */
const OPENER = '[data-slot="record-call-open"]';

/** The words of the field a problem is about: its sentence names them. */
function typedFor(problem: CallProblem, draft: CallDraft, net: string | undefined): string {
  switch (problem) {
    case "price":
      return draft.price;
    case "close-price":
      return draft.closePrice;
    case "net":
      return net ?? "";
    case "floor-unreadable":
      return draft.floor;
    default:
      return "";
  }
}

export function CallMode({
  listing: read0,
  unitName,
  w,
  many,
  unit,
  door,
  readsHistory = true,
  unread = false,
  now = () => new Date(),
}: CallModeProps) {
  const readAgain = useReadAgain();
  const api = useContext(DetailsEditContext);
  // Row ZL-6: opened on what an owner wrote, it starts from that, offers «price raised» too, and saves through its place.
  const { from, listing, start } = useCallStart(read0);
  const onSaved = useContext(CallSavedContext);
  const { hold, release } = useRecordWidthHold();
  const root = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const width = useWidth(root);
  const lease = listing.transaction === "lease";
  const fees = useFeeItems(!lease && !unread);
  // Row 14b: «So giá» on a sale only; its two reads made once here, shared by the tab and the compact view.
  const tabs = callTabs(lease ? "lease" : "sale");
  const comparing = tabs.includes("compare");
  const reads: CompareReads = {
    comparables: useComparables(listing.id, comparing && readsHistory),
    floors: useFloorPrices(listing.id, comparing && readsHistory),
  };
  // With no grid around it the mode reads its history again by itself (row mot-lan-luu-mot-dong): after a lost answer the
  // person is sent there.
  const [ownTick, setOwnTick] = useState(0);
  const changed = () => (api ? api.changed() : setOwnTick((n) => n + 1));
  const [read, retry] = useHistory(listing.id, api?.tick ?? ownTick, readsHistory);
  const load: Load = readsHistory ? read : NO_HISTORY;
  const [startDate] = useState(() => vnDay(now()));
  // The price the listing has now, or the one on its way to it (row NQ-B): the call opened again while a price saves starts
  // from that one, and compares with it. `price` is null until a price is typed, so the one shown is never sent by itself.
  const listPrice = api?.onWay?.(listing.id)?.listPrice ?? listing.listPrice;
  const [draft, setDraft] = useState<Omit<CallDraft, "price"> & { price: string | null }>(() => ({
    outcome: start.outcome,
    deal: start.deal,
    price: start.price || null,
    closePrice: "",
    closeDate: startDate,
    answers: {},
    note: "",
    floor: "",
  }));
  const startPrice = listPrice ? formatMoneyPrecise(listPrice) : "";
  const price = draft.price ?? startPrice;
  const [calc, setCalc] = useState<CalcState | null>(null);
  const [tab, setTab] = useState("price");
  const [problem, setProblem] = useState<CallProblem | null>(null);
  /** `more`: the question is whether this is one more call, not the price. `once`: said, with nothing to agree to. */
  const [asking, setAsking] = useState<{ text: string; more: boolean; once?: boolean } | null>(
    null,
  );
  /** The price that stood when this call was sent: while it saves, its own price is the one that stands. */
  const [sentOver, setSentOver] = useState<number | undefined>(undefined);
  const [failed, setFailed] = useState<Failed | null>(null);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  // A call being saved is left at once, whatever was typed: the answer then finds another call open, or none.
  const openings = useOpenings();
  const opening = useOpening(listing.id);
  const lost = useLostCall();
  const press = useOwnPress(problem ?? asking?.text ?? failed?.why);

  // Hold the column at the call width while the mode is open; take the focus to the results, so H G B K work at once.
  useEffect(() => {
    hold();
    results.current?.focus();
    return () => release();
  }, [hold, release]);
  const ready = fees.state === "ready" ? fees.items : null;
  const calcFirst = ready ? calcStart(listing.feeInclusion, ready) : null;
  const calcNow = calc ?? calcFirst;
  /** The net to seller while it is the price field typed last. */
  const typedNet = typedNetOf(calcNow, ready);
  // Two boxes of the calculator, which the draft knows nothing of: the net typed last while it gives no asking price, and a
  // rate for this sum only. The person's words all the same.
  const netAlone = typedNet && calcNow && !grossAfter(calcNow, ready ?? []) ? typedNet.text : null;
  const typedBroker = calcNow && calcNow.broker !== calcFirst?.broker ? calcNow.broker : null;

  const status = listing.standardStatus ?? "Active";
  const tx = listing.transaction;
  const plain = callOptions(status, tx);
  const options = from ? messageOptions(plain, status) : plain;
  const oneRow = status !== "Active";
  // A pick the status no longer offers (the listing was read again) is no pick; the rest of the draft stays.
  const fits = (pick: CallPick) =>
    pickFits(pick, status) || (from !== undefined && options.some((o) => o.outcome === pick));
  const picked = draft.outcome !== null && fits(draft.outcome) ? draft.outcome : null;
  const locked = recordsOnly(picked, draft.deal);
  const pickedOutcome = picked === null ? null : outcomeOf(picked, draft.deal);
  const lockW = locked && pickedOutcome ? lockedWords(w, C.outcome(pickedOutcome, tx)) : w;
  const head = callHead(listing, now(), unit);
  // The tab answers the details of the listing only; the unit's fields are edited in the record (DT-7).
  const missing = head.completeness.missing.filter((p): p is CallDetail =>
    (CALL_DETAILS as readonly string[]).includes(p),
  );
  // A pick is one press to make again, so it alone never asks (row NQ-C, AC-6); what was typed or answered does.
  const typed = typedOf(draft, [startPrice, start.price], startDate);
  const dirty =
    draft.note.trim() !== "" ||
    Object.keys(draft.answers).length > 0 ||
    draft.floor.trim() !== "" ||
    typedNet !== undefined ||
    (draft.price !== null && draft.price !== startPrice && draft.price !== start.price) ||
    draft.closePrice.trim() !== "" ||
    draft.closeDate !== startDate ||
    typedBroker !== null;
  useToldTyped(from, typed);

  const lookFirst = (why: CallFailure) => {
    setAsking(null);
    changed();
    press.shown();
    setFailed({ ...failedOf(why, null), twice: true });
  };
  // The page read the unit again and the outcome of a call that was never answered is gone from the choices.
  const noLongerFits = useEffectEvent(() => {
    const why = lost.unsure(listing.id, (outcome) => outcomeFits(status, outcome));
    if (why) lookFirst(why);
  });
  useEffect(() => {
    if (busy) return;
    const frame = requestAnimationFrame(() => noLongerFits());
    return () => cancelAnimationFrame(frame);
  }, [busy, status, listing.id]);

  const back = () => {
    leaveCallMode();
    // What it was opened from takes the focus itself.
    if (from) return;
    requestAnimationFrame(() => document.querySelector<HTMLElement>(OPENER)?.focus());
  };
  const leaveWords = {
    dirty,
    letGo: () => sending.current || failed?.why === "refused",
    question: FRAME_COPY.discard.title,
    why: FRAME_COPY.discard.why,
    confirm: FRAME_COPY.discard.discard,
    stay: FRAME_COPY.discard.stay,
    settle: true,
    onLeave: leaveCallMode,
    typed: () => {
      const result = pickedOutcome === null ? null : C.outcome(pickedOutcome, tx);
      const closeDate = draft.closeDate === startDate ? null : draft.closeDate;
      // The net took the place of the price before it: that one is no longer what the person means.
      const said = netAlone === null ? draft.price : null;
      const calculator = { price: said, net: netAlone, broker: typedBroker };
      return callInWords({ ...draft, ...calculator, result, closeDate }, w);
    },
  };
  useRecordLeave(leaveWords);
  const { ask, dialog } = useRecordAsk();

  const change = (patch: Partial<Omit<CallDraft, "price">> & { price?: string | null }) => {
    // Nothing is taken once the call is sent: its answer closes the mode, and words typed since would go with it.
    if (sending.current) return;
    setDraft((d) => ({ ...d, ...patch }));
    setProblem(null);
    setAsking(null);
    setFailed(null);
  };
  const pick = (next: CallPick) =>
    change({
      outcome: picked === next ? null : next,
      ...(next === "deal" ? {} : { deal: null }),
    });

  const write = async (
    id: string,
    c: ListingChange,
    /** `kept`: the server had kept this very press before, and says how the unit stands now. */
    turn: WriteTurn & { kept: () => boolean },
  ): Promise<Saved | Failed | "told"> => {
    const at = new Date().toISOString();
    if (!door && !from && api) {
      const out = await api.write(id, c, at, undefined, undefined, undefined, turn);
      if (out === "saved" || turn.kept()) return { listing: api.saved(id) };
      const refusal = api.refusal?.(id);
      return failedOf(out === "fault" && refusal ? "invalid" : out, refusal);
    }
    const to = door ?? from?.door ?? (await import("../http-save-door")).httpSaveDoor();
    if (turn.ahead) await turn.ahead;
    // The call before it may have moved the unit, and no grid is here to say so.
    const version = lost.newest(id, listing.version);
    if (!turn.leaves(version)) return failedOf("fault", null);
    const out = await to.save({ id, version, change: c, at });
    if (out.kind === "told") return out.kind;
    const now =
      out.kind === "saved"
        ? out.listing
        : out.kind === "conflict" && turn.kept()
          ? out.current
          : undefined;
    if (now) {
      lost.left(id, now.version);
      return { listing: now };
    }
    // Kept by the server: `now` has it, so what is left is a refusal or a failure.
    return failedOf(
      out.kind as Exclude<typeof out.kind, "saved">,
      out.kind === "invalid" ? out.why : null,
    );
  };

  /** `confirmed`: the price was asked about; `more`: so was one more call. */
  const save = async (confirmed = false, more = false) => {
    if (sending.current) return;
    const built = buildCall({ ...draft, price, outcome: picked }, listPrice, typedNet);
    if (!built.ok) {
      // The very price of a call that was never answered may be the one that stands now.
      const lowered =
        built.problem === "unchanged" &&
        lost.unsure(listing.id, (outcome) => outcome !== "PriceLowered");
      if (lowered) return lookFirst(lowered);
      setProblem(built.problem);
      if (built.problem === "net" || built.problem === "broker") setTab("price");
      return;
    }
    // The newest version this page knows: the one the grid sends over.
    const version = Math.max(
      lost.newest(listing.id, listing.version),
      api?.saved(listing.id)?.version ?? 0,
    );
    const unsure = more
      ? null
      : from
        ? lost.moved(listing.id, version)
        : lost.lookFirst(listing.id, built.change, version);
    if (unsure) return lookFirst(unsure);
    if (
      !confirmed &&
      (from || !lost.sentBefore(listing.id, built.change, listPrice)) &&
      built.price !== undefined &&
      listPrice &&
      priceAsksAgain(listPrice, built.price)
    ) {
      // «Bấm lại là được» no longer holds while a question waits for its answer.
      setFailed((told) => (told?.again ? null : told));
      setAsking({ text: C.askAgain(listPrice, built.price), more: false });
      return;
    }
    const sends = from ? byPrice(built.change, listPrice ?? undefined) : built.change;
    sending.current = true;
    setSentOver(listPrice);
    setBusy(true);
    setAsking(null);
    setFailed(null);
    const still = openings.sent();
    /** What it left with, asked as the call leaves, as the result sheet does. */
    const gone: { press?: Press } = {};
    /** Kept here as its turn came: the answer of the call before it was lost meanwhile. */
    let kept: CallFailure | null = null;
    /** A reply recorded from its own place has a press of its own there, and none here (row ZL-6). */
    const turn = from ? null : lost.call(listing.id, sends, opening.current, more, listPrice);
    const going = turn ?? lost.going(listing.id);
    /** The version a reply was sent over; null while nothing left. */
    let sent: number | null = null;
    // Over only once what became of it is told: the next call of this unit asks right after.
    try {
      const out = await write(listing.id, sends, {
        ahead: going.ahead,
        kept: () => gone.press?.kept === true,
        leaves: (at) => {
          const carries = turn?.leaves(at, navigator.onLine);
          if (!carries) kept = lost.moved(listing.id, at);
          else if ("look" in carries) kept = carries.look;
          else handPress(listing.id, (gone.press = carries.press));
          sent = kept === null && navigator.onLine ? at : null;
          return kept === null;
        },
        // What sends it may not load, or break: a save that failed, never one that goes on for good.
      }).catch(() => failedOf(navigator.onLine ? "fault" : "offline", null));
      sending.current = false;
      setBusy(false);
      if (kept !== null) {
        if (still()) return lookFirst(kept);
        changed();
        return notifyResult({ message: callNotSaved({ why: kept }, unitName, w, tx) });
      }
      if (out === "told") {
        // Its own place shows what became of it.
        if (still()) leaveCallMode();
        return;
      }
      if (turn && gone.press?.at) {
        const { at, once = false } = gone.press;
        const outcome = C.outcome(sends.outcome, tx);
        turn.asked();
        changed();
        if (!still()) return notifyResult({ message: C.notOnceMore(unitName, outcome, at, now()) });
        press.shown();
        setAsking({
          text: (once ? C.justSaved : C.onceMore)(outcome, at, now()),
          more: true,
          once,
        });
        return;
      }
      if ("why" in out) {
        const told = turn?.failed(out.why);
        const { why, before } = told
          ? { why: told.why, before: told.look }
          : lost.failed(listing.id, out.why, sent);
        const twice = before || (!turn && sent !== null && RECORD_ONLY_OUTCOMES.has(sends.outcome));
        // Whatever was opened again from this call goes back to what is kept (row NQ-B), and the history the person may be
        // sent to reads again: the server may have kept the call.
        changed();
        if (!still())
          return notifyResult({ message: callNotSaved({ ...out, why }, unitName, w, tx) });
        press.shown();
        setFailed({ ...out, why, again: told?.again ?? false, twice });
        return;
      }
      if (turn) turn.saved();
      else lost.saved(listing.id);
      changed();
      // Left before the answer came: the mode open now, if any, is of another call.
      const here = still();
      // The screen around the record may go on from here by itself: Today, to its next row.
      if (onSaved && out.listing) {
        const { outcome } = sends;
        const said = onSaved({ kind: "called", outcome, listing: out.listing }, here);
        if (here) leaveCallMode();
        return notifyResult({ message: said ?? M.saved(unitName) });
      }
      notifyResult({ message: M.saved(unitName) });
      if (here) back();
      readAgain();
    } finally {
      going.over();
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!press.key(e)) void save();
      return;
    }
    if (e.altKey && (e.code === "Digit1" || e.code === "Digit2") && calcNow) {
      e.preventDefault();
      // As the boxes: once the call is sent, the fees stay those of its price.
      if (sending.current) return;
      const next: CalcState = {
        ...calcNow,
        inclusion: e.code === "Digit1" ? "Included" : "Excluded",
      };
      const after = follow(next, draft.price, ready ?? []);
      setCalc(after.calc);
      if (next.from === "net") change({ price: after.typed });
      return;
    }
    if (e.key === "Escape") {
      // A popup inside the mode handles its own Esc; the mode's Esc leaves the mode, never the record.
      e.preventDefault();
      e.stopPropagation();
      ask(back, leaveWords);
      return;
    }
    if (isTyping(e.target) || e.altKey || e.metaKey || e.ctrlKey) return;
    const inResults = results.current?.contains(e.target as Node) ?? false;
    const path = DEAL_KEYS[e.key];
    if (inResults && path && !oneRow && picked === "deal") {
      e.preventDefault();
      change({ deal: path });
      return;
    }
    // Numbers pick only inside the results, as B's paths do: in the missing details a number answers a detail.
    const numbered = options.find((o) => o.key === e.key && (oneRow || o.row === 2));
    if (inResults && numbered) {
      e.preventDefault();
      pick(numbered.outcome);
      return;
    }
    const next = oneRow ? undefined : CALL_KEYS[e.key.toLowerCase()];
    if (next) {
      e.preventDefault();
      pick(next);
    }
  };

  const priceRead = readPrice(price);
  const columns = width === 0 ? 2 : resultColumns(width);
  // Row 14b (AC-1): a two-column panel sets the compact «So giá» beside «Tính giá».
  const beside = comparing && compareSide(width);
  const lastCall = load.state === "ready" ? (load.body.calls?.[0] ?? null) : null;
  const last = lastCallLine(lastCall, now());
  const noteLength = [...draft.note.normalize("NFC").trim()].length;
  const problemText = problem
    ? M.problem(
        problem,
        w,
        typedFor(problem, { ...draft, price }, typedNet?.text),
        oneRow ? options.length : undefined,
      )
    : null;
  const facts: readonly { name: string; value: string }[] = [
    {
      name: w("ListPrice"),
      value:
        head.askingPrice === null
          ? M.head.unknown
          : `${formatMoney(head.askingPrice)}${head.feeInclusion ? ` · ${w(head.feeInclusion === "Included" ? "FeeIncluded" : "FeeExcluded")}` : ""}`,
    },
    {
      name: M.head.onBoard,
      value: head.daysOnBoard === null ? M.head.unknown : M.head.days(head.daysOnBoard),
    },
    {
      name: M.head.priceSet,
      value:
        head.priceChangedDays === null ? M.head.unknown : M.head.daysAgo(head.priceChangedDays),
    },
    {
      name: M.head.confirmed,
      value: head.confirmedDays === null ? M.head.never : M.head.daysAgo(head.confirmedDays),
    },
    // Counted by the unit's kind, which only its record says.
    ...(unread
      ? []
      : [
          {
            name: w("Completeness"),
            value: M.head.parts(
              head.completeness.done,
              head.completeness.need,
              head.completeness.missing.map((p) => w(MISSING_PART_CONCEPT[p])),
            ),
          },
        ]),
  ];

  return (
    <div ref={root} data-slot="call-mode" className="flex flex-col gap-4" onKeyDown={onKeyDown}>
      <header data-slot="call-head" className="flex flex-col gap-2">
        <h3 className="text-base font-semibold">{unitName}</h3>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3">
          {facts.map((f) => (
            <div key={f.name} className="flex flex-col">
              <dt className="text-xs text-muted-foreground">{f.name}</dt>
              <dd className="tabular-nums">{f.value}</dd>
            </div>
          ))}
        </dl>
        {unread ? null : (
          <p data-slot="call-last" className="text-sm text-muted-foreground">
            {last.kind === "none"
              ? M.noCall
              : M.lastCall(last.days, w(outcomeLabelCode(last.outcome)))}
            {last.kind === "call" && last.note ? ` · «${last.note}»` : null}
          </p>
        )}
      </header>

      <div
        ref={results}
        tabIndex={-1}
        data-slot="call-result"
        role="group"
        aria-label={M.results}
        className="flex flex-col gap-2 rounded-md outline-none focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-ring"
      >
        <h4 className="text-sm font-semibold">{M.results}</h4>
        {oneRow ? null : (
          <div
            data-call-columns={columns}
            className={`grid gap-2 ${columns === 4 ? "grid-cols-4" : "grid-cols-2"} ${ANSWERS_WRAP}`}
          >
            {CALL_CHOICES.map((c) => (
              <ChoiceButton
                key={c}
                data-call-choice={c}
                data-call-outcome={c === "deal" ? undefined : (outcomeOf(c, null) ?? undefined)}
                chosen={picked === c}
                aria-pressed={picked === c}
                aria-keyshortcuts={C.key[c]}
                onClick={() => pick(c)}
              >
                <span className="flex w-full items-center justify-between gap-2 text-left">
                  <span data-call-name>{C.choice[c]}</span>
                  <span className="text-xs opacity-70">{C.key[c]}</span>
                </span>
              </ChoiceButton>
            ))}
          </div>
        )}
        <OutcomeRow
          options={oneRow ? options : options.filter((o) => o.row === 2)}
          picked={picked}
          transaction={tx}
          onPick={pick}
        />
        {asksPrice(picked) || picked === "DetailsCompleted" ? (
          <label className="flex flex-col gap-1 text-sm">
            <span className="flex items-baseline justify-between gap-2">
              <span className="text-muted-foreground">{C.newPrice}</span>
              <span className="text-xs text-muted-foreground">{M.newPriceSame}</span>
            </span>
            <Input
              data-call-field="price"
              inputMode="decimal"
              autoComplete="off"
              placeholder={C.priceHint}
              aria-invalid={problem === "price" || problem === "unchanged" || undefined}
              value={price}
              readOnly={busy}
              onChange={(e) => {
                setCalc((c) => (c ? grossTyped(c) : c));
                change({ price: e.target.value });
              }}
            />
            <span data-slot="price-read" className="text-xs text-muted-foreground">
              {price.trim() === ""
                ? C.priceHint
                : priceRead.ok
                  ? C.readAs(priceRead.value, (busy ? sentOver : listPrice) ?? undefined)
                  : C.notUnderstood(price)}
            </span>
          </label>
        ) : null}
        {picked === "deal" ? (
          <div className="flex flex-col gap-1.5">
            {DEAL_PATHS.map((p, i) => (
              <ChoiceButton
                key={p}
                size="sm"
                data-call-deal={p}
                data-call-outcome={outcomeOf("deal", p) ?? undefined}
                chosen={draft.deal === p}
                aria-pressed={draft.deal === p}
                onClick={() => change({ deal: p })}
              >
                <span className="flex w-full items-center justify-between gap-2">
                  <span>
                    {i + 1}. <span data-call-name>{C.deal(p, w)}</span>
                  </span>
                  <span className="text-xs opacity-70">{C.dealTo(p, w)}</span>
                </span>
              </ChoiceButton>
            ))}
          </div>
        ) : null}
        {pickedOutcome === "SoldHere" ? (
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground">{w("ClosePrice")}</span>
              <Input
                data-call-field="close-price"
                inputMode="decimal"
                autoComplete="off"
                aria-invalid={problem === "close-price" || undefined}
                value={draft.closePrice}
                readOnly={busy}
                onChange={(e) => change({ closePrice: e.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground">{w("CloseDate")}</span>
              <Input
                data-call-field="close-date"
                type="date"
                value={draft.closeDate}
                readOnly={busy}
                onChange={(e) => change({ closeDate: e.target.value })}
              />
            </label>
          </div>
        ) : null}
        {locked ? <p className="text-xs text-muted-foreground">{M.noAnswerNote}</p> : null}
        {problemText && problem !== "note" ? (
          <p role="alert" data-slot="call-problem" className="text-sm text-destructive">
            {problemText}
          </p>
        ) : null}
      </div>

      {unread ? (
        <RecordUnread calling />
      ) : (
        <Tabs value={tab} onValueChange={(v) => setTab(String(v))} data-slot="call-tabs">
          {/* A record 320 px wide has no room between the four names, nor after the last; their own edges keep them apart. */}
          <div className="@container">
            <div className="flex @max-xs:[&_[data-slot=tabs-list]]:gap-0 @max-xs:[&_[data-slot=tabs-list]]:pr-0">
              <TabsList variant="line">
                <TabsTrigger value="price">{M.tabs.price}</TabsTrigger>
                <TabsTrigger value="missing" data-call-tab="missing">
                  {M.tabs.missing}
                  {missing.length > 0 ? (
                    <Badge variant="warning-light" size="sm" data-slot="call-missing-count">
                      {missing.length}
                    </Badge>
                  ) : null}
                </TabsTrigger>
                <TabsTrigger value="history">{w("ListingHistory")}</TabsTrigger>
                {comparing ? (
                  <TabsTrigger value="compare" data-call-tab="compare">
                    {COMPARE_COPY.tab}
                  </TabsTrigger>
                ) : null}
              </TabsList>
            </div>
          </div>
          <TabsContent value="price" keepMounted>
            <div
              data-slot="call-price-panel"
              className={beside ? "grid grid-cols-2 items-start gap-6" : "flex flex-col gap-4"}
            >
              {calcNow ? (
                <CallCalc
                  price={price}
                  typed={draft.price}
                  onPrice={(text) => change({ price: text })}
                  calc={calcNow}
                  onCalc={(next) => (sending.current ? undefined : setCalc(next))}
                  saving={busy}
                  items={fees}
                  lease={lease}
                  wide={!beside && width >= RESULT_ROW_MIN}
                  w={w}
                />
              ) : (
                <CallCalc
                  price={price}
                  typed={draft.price}
                  onPrice={() => undefined}
                  calc={{ inclusion: "Included", broker: "", from: "gross", net: "" }}
                  onCalc={() => undefined}
                  items={fees}
                  lease={lease}
                  wide={false}
                  w={w}
                />
              )}
              {beside ? <CompareCompact reads={reads} w={w} /> : null}
            </div>
          </TabsContent>
          <TabsContent value="missing" keepMounted>
            <CallMissing
              missing={missing}
              answers={draft.answers}
              locked={locked}
              saving={busy}
              onAnswer={(detail, value) =>
                change({
                  answers: Object.fromEntries(
                    Object.entries({ ...draft.answers, [detail]: value }).filter(
                      ([, v]) => v !== undefined,
                    ),
                  ),
                })
              }
              w={lockW}
            />
          </TabsContent>
          <TabsContent value="history" keepMounted>
            <HistoryContent load={load} retry={retry} w={w} many={many} />
          </TabsContent>
          {comparing ? (
            <TabsContent value="compare" keepMounted>
              <CompareTab
                reads={reads}
                floorDraft={draft.floor}
                onFloorDraft={(text) => change({ floor: text })}
                locked={locked}
                saving={busy}
                w={lockW}
              />
            </TabsContent>
          ) : null}
        </Tabs>
      )}

      <RecordFoot>
        <div data-slot="call-foot" className="flex flex-col gap-2 border-t bg-background p-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="flex items-baseline justify-between gap-2">
              <span className="text-muted-foreground">{M.note}</span>
              <span
                className={`text-xs tabular-nums ${noteLength > OWNER_CALL_NOTE_MAX ? "text-destructive" : "text-muted-foreground"}`}
              >
                {M.noteLimit(noteLength)}
              </span>
            </span>
            <Textarea
              data-call-field="note"
              rows={2}
              aria-invalid={problem === "note" || undefined}
              value={draft.note}
              readOnly={busy}
              onChange={(e) => change({ note: e.target.value })}
            />
          </label>
          {problem === "note" ? (
            <p role="alert" className="text-sm text-destructive">
              {problemText}
            </p>
          ) : null}
          {asking ? (
            <div role="alert" data-slot="call-ask" className="flex flex-col gap-2 text-sm">
              <p>{asking.text}</p>
              {asking.once ? null : (
                <div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void save(true, asking.more)}
                  >
                    {asking.more ? C.confirmOnceMore : C.confirmPrice}
                  </Button>
                </div>
              )}
            </div>
          ) : null}
          {failed ? (
            <div role="alert" data-slot="call-failed" className="flex flex-col items-start gap-2">
              <p className="text-sm text-destructive">
                {failed.missing
                  ? C.notReady(failed.missing, tx)
                  : failed.again && mayBeSaved(failed.why)
                    ? C.pressAgain(failed.why, M.save)
                    : callFailed(failed.why, w, failed.twice ?? false)}
              </p>
              {failed.why === "conflict" || failed.misfit ? (
                <Button type="button" size="sm" variant="outline" onClick={readAgain}>
                  {M.reload}
                </Button>
              ) : null}
            </div>
          ) : null}
          <div className="flex items-center gap-2 md:justify-end">
            <Button
              type="button"
              variant="outline"
              data-slot="call-cancel"
              onClick={() => ask(back, leaveWords)}
            >
              {C.cancel}
            </Button>
            <div {...press.guard} className={`max-md:flex-1 ${SAVE_PLACE}`}>
              <Button
                type="button"
                data-slot="call-save"
                className="w-full"
                disabled={busy}
                aria-keyshortcuts="Control+Enter Meta+Enter"
                onClick={() => void save()}
              >
                <PhoneIcon aria-hidden="true" />
                {busy ? C.busy : M.save}
              </Button>
            </div>
          </div>
        </div>
      </RecordFoot>
      {dialog}
    </div>
  );
}
