"use client";

// What stands under an owner's message once it was read (row ZL-6): what the machine understood, with the press that
// records it as the result of a call; what was recorded; and why something was not. Nothing at all when nothing is sure.
import { CheckIcon, CircleAlertIcon, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";

import { useOwnPress } from "@/components/candidate/own-press";
import { TouchTarget } from "@/components/candidate/touch-target";
import { usePhoneLayout } from "@/components/candidate/use-phone-layout";
import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { LABELS } from "@/generated/labels";
import { recordPath, type UnkeptUnit } from "@/modules/listings";
import {
  CallResultPanel,
  ChangeKeeperDialog,
  claimOverHttp,
  claimWords,
  closeChangeKeeper,
  openChangeKeeper,
  useListingRecord,
} from "@/modules/listings/ui";

import type { RecordedLine, ShownOffer } from "../../reply/view";
import { unitOf, useDrafts, useTell } from "../inbox/drafts";
import { LeftWords, useLeftResults, WRITTEN } from "../inbox/left-words";
import {
  offerTitle,
  pickButton,
  pickTitle,
  recordedBefore,
  recordedParts,
  wordsFor,
  REPLY_COPY as COPY,
} from "./copy";
import { lineKey, sentBy } from "./reply-feed";
import type { Reply } from "./use-reply";

/** So many units get a button, or a line, of their own; the others wait behind one more. */
const SHOWN = 3;
const SLOT = "reply-block";

/** Takes the focus as it comes, for the first of the buttons a press brought out. */
const takeFocus = (element: HTMLElement | null) => element?.focus();
/** Nobody has the focus: what had it is gone, or is on its way out and out of reach. Someone who writes keeps it. */
const focusIsLost = () => {
  const at = document.activeElement;
  // «×» of a record goes with it: it is `inert` while the record fades, and the browser takes the focus from it later.
  return at === null || at === document.body || at.closest("[inert]") !== null;
};

const inBlocks = (what: string) =>
  document.querySelector<HTMLElement>(`[data-slot=${SLOT}] ${what}`);

/** Everything that stands under the owner's message at the place `under`. */
export function ReplyBlock({ reply, under, now }: { reply: Reply; under: number; now: Date }) {
  const { state, feed, view, lastIn } = reply;
  const { suggestion, press, refused, before, mine } = state;
  const known = new Set(mine.map(lineKey));
  const lines = [...view.recorded.filter((line) => !known.has(lineKey(line))), ...mine].filter(
    (line) => line.under === under,
  );
  const pressed = press?.under === under ? press : null;
  const offered = !press && suggestion?.under === under ? suggestion : null;
  const unkept = under === lastIn ? view.unkept : [];
  const said = refused?.under === under ? COPY.not[refused.why] : null;
  const edited = before?.under === under ? recordedBefore(before) : null;
  // What was written in the panel and not recorded. On its way, the card says it; under an open panel, the panel does.
  const elsewhere = press?.words ? press.offer : state.editing?.open ? state.editing.offer : null;
  const left = useLeftResults(view.id).filter(
    ([first]) => under === lastIn && unitOf(first!.key).listingId !== elsewhere?.listingId,
  );
  const nothing =
    lines.length + unkept.length + left.length === 0 && !pressed && !offered && !said && !edited;
  // One press here records, takes a unit or lets words go. Whatever comes, goes or is uncovered puts another button under a
  // finger that is on its way, so everything that stands here is held, however it came to stand there.
  const stands = [
    lines.map(lineKey),
    [edited, said, pressed !== null],
    left.map((words) => words.map(({ key }) => key)),
    offered,
    unkept,
    state.editing?.open,
  ];
  const own = useOwnPress(nothing ? null : JSON.stringify(stands));
  if (nothing) return null;
  return (
    <div data-slot={SLOT} className="flex flex-col gap-2 pt-2" {...own.guard}>
      {lines.map((line) => (
        <Recorded
          key={lineKey(line)}
          line={line}
          now={now}
          fresh={mine.at(-1) === line && !press && !edited && !said}
        />
      ))}
      {edited || said ? (
        <Answered fresh key={edited ?? said}>
          <Line icon={CircleAlertIcon}>{edited ?? said}</Line>
        </Answered>
      ) : null}
      {left.map((words) => (
        <Left key={unitOf(words[0]!.key).listingId} words={words} />
      ))}
      {pressed ? (
        <Card
          title={offerTitle(sentBy(pressed))}
          of={COPY.from(pressed.offer.unitCode)}
          problem={
            pressed.state === "saving"
              ? null
              : pressed.state === "unsure"
                ? COPY.unsure
                : COPY.failed
          }
        >
          <Pressing
            word={pressed.state === "saving" ? COPY.saving : COPY.again}
            onPress={feed.again}
          />
        </Card>
      ) : null}
      {offered?.offers.kind === "one" ? (
        <One key={offered.id} offer={offered.offers.offer} reply={reply} />
      ) : null}
      {offered?.offers.kind === "pick" ? (
        <Pick key={offered.id} offers={offered.offers.offers} reply={reply} onMore={own.shown} />
      ) : null}
      <Unkept units={unkept} onTaken={reply.onChanged} />
    </div>
  );
}

function Card({
  of,
  title,
  problem = null,
  children,
}: {
  of: string;
  title: string;
  /** What became of the press, under its button. */
  problem?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="w-full max-w-md rounded-lg bg-background" data-slot="reply-suggestion">
      <Item variant="outline" size="sm" role="group" aria-label={COPY.group}>
        <ItemContent>
          <ItemDescription>{of}</ItemDescription>
          <ItemTitle>{title}</ItemTitle>
        </ItemContent>
        <div className="flex basis-full flex-wrap items-center gap-2">{children}</div>
        {problem ? (
          <p role="alert" className="flex basis-full items-start gap-1.5 text-xs">
            <CircleAlertIcon className="mt-px size-3.5 shrink-0 text-destructive" aria-hidden />
            <span>{problem}</span>
          </p>
        ) : null}
      </Item>
    </div>
  );
}

/**
 * What the buttons of a suggestion do. Beside a conversation they stay in reach while the unit's record takes a call opened
 * from them: the same correction pressed again goes back to that call, and what would put it away asks first about what is
 * typed in it.
 */
function usePresses({ feed, state: { editing, suggestion } }: Reply) {
  const beside = useListingRecord();
  // Once agreed, or with nothing typed, the frame lets its call go before `act` runs.
  const over = (act: () => void) => (editing?.open && beside ? beside.ask(act) : act());
  const edit = (offer: ShownOffer) => {
    const same =
      editing?.open &&
      editing.suggestion.id === suggestion?.id &&
      editing.offer.listingId === offer.listingId;
    if (same && beside) beside.call(offer.listingId);
    else over(() => feed.edit(offer));
  };
  return {
    edit,
    press: (offer: ShownOffer) =>
      offer.press === "review" ? edit(offer) : over(() => feed.press(offer)),
    dismiss: (gone: () => void) =>
      over(() => {
        void feed.dismiss();
        gone();
      }),
  };
}

function One({ offer, reply }: { offer: ShownOffer; reply: Reply }) {
  const { press, edit, dismiss } = usePresses(reply);
  return (
    <Card of={COPY.from(offer.unitCode)} title={offerTitle(offer)}>
      <Press onPress={() => press(offer)} opens={offer.press === "review"}>
        {offer.press === "review" ? COPY.review : COPY.record}
      </Press>
      <QuietPress opens onPress={() => edit(offer)}>
        {COPY.edit}
      </QuietPress>
      <Farewell onPress={dismiss}>{COPY.dismiss}</Farewell>
    </Card>
  );
}

/** One button for every unit it may be about: none is chosen for the person. */
function Pick({
  offers,
  reply,
  onMore,
}: {
  offers: ShownOffer[];
  reply: Reply;
  onMore: () => void;
}) {
  const [all, setAll] = useState(false);
  const { press, dismiss } = usePresses(reply);
  const more = offers.length > SHOWN && !all;
  const shown = offers.slice(0, more ? SHOWN : undefined);
  return (
    <Card of={COPY.which} title={pickTitle(offers)}>
      {shown.map((offer, n) => (
        <Press
          key={offer.listingId}
          onPress={() => press(offer)}
          opens={offer.press === "review"}
          onShown={all && n === SHOWN ? takeFocus : undefined}
        >
          {pickButton(offer)}
        </Press>
      ))}
      {more ? (
        <Press
          onPress={() => {
            setAll(true);
            onMore();
          }}
        >
          {COPY.others}
        </Press>
      ) : null}
      <Farewell onPress={dismiss}>{COPY.dismiss}</Farewell>
    </Card>
  );
}

function Press({
  onPress,
  opens = false,
  onShown,
  children,
}: {
  onPress: () => void;
  /** It opens the result panel, and records nothing by itself. */
  opens?: boolean;
  onShown?: (button: HTMLElement | null) => void;
  children: ReactNode;
}) {
  return (
    <TouchTarget phoneOnly>
      <Button
        ref={onShown}
        size="sm"
        variant="secondary"
        aria-haspopup={opens ? "dialog" : undefined}
        onClick={onPress}
      >
        <span className="tabular-nums">{children}</span>
      </Button>
    </TouchTarget>
  );
}

/** A press beside the main one. A button of its own: a look that changes is what says that an answer is chosen. */
function QuietPress({
  onPress,
  opens = false,
  children,
}: {
  onPress: () => void;
  opens?: boolean;
  children: ReactNode;
}) {
  return (
    <TouchTarget phoneOnly>
      <Button
        size="sm"
        variant="ghost"
        aria-haspopup={opens ? "dialog" : undefined}
        onClick={onPress}
      >
        {children}
      </Button>
    </TouchTarget>
  );
}

/** Takes the place of the button that was pressed, and the focus with it. */
function Pressing({ word, onPress }: { word: string; onPress: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (focusIsLost()) button.current?.focus();
  }, []);
  return (
    <TouchTarget phoneOnly>
      <Button ref={button} size="sm" variant="secondary" onClick={onPress}>
        {word}
      </Button>
    </TouchTarget>
  );
}

/** What was changed for one unit and not recorded: to copy, or to let go. */
function Left({ words }: { words: ReturnType<typeof useLeftResults>[number] }) {
  const drafts = useDrafts();
  const { unitCode } = unitOf(words[0]!.key);
  return (
    <div className="flex max-w-md flex-col items-start gap-2" data-slot="reply-left">
      {words.map(({ key, pane, text }) => {
        const name = `${WRITTEN[pane]} · ${unitCode}`;
        return <LeftWords key={key} name={name} why={name} text={text} />;
      })}
      {words.some(({ unsure }) => unsure) ? (
        <Line icon={CircleAlertIcon}>{COPY.unsureLeft}</Line>
      ) : null}
      <Farewell
        onPress={(gone) => {
          words.forEach(({ key }) => drafts.write(key, ""));
          gone();
        }}
      >
        {LABELS.DiscardChanges.pref} <span className="sr-only">{`· ${unitCode}`}</span>
      </Farewell>
    </div>
  );
}

/** A button that takes what it stands in away with it: `onPress` calls `gone` once it did. */
function Farewell({
  onPress,
  children,
}: {
  onPress: (gone: () => void) => void;
  children: ReactNode;
}) {
  const place = useRef<HTMLSpanElement>(null);
  return (
    <span ref={place} className="contents">
      <QuietPress
        onPress={() => {
          // The button is gone: the keyboard goes on from the conversation around it.
          const around = place.current?.closest<HTMLElement>("[tabindex='0']:not(button)");
          onPress(() => around?.focus({ preventScroll: true }));
        }}
      >
        {children}
      </QuietPress>
    </span>
  );
}

function Line({
  icon: Icon,
  tone,
  children,
}: {
  icon: LucideIcon;
  tone?: string;
  children: ReactNode;
}) {
  return (
    <p className="flex items-start gap-1.5 px-3 text-xs">
      <Icon className={`mt-px size-3.5 shrink-0 ${tone ?? ""}`} aria-hidden />
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </p>
  );
}

/** What became of a press. `fresh`: of this person's last one, whose button is gone, so the focus comes here. */
function Answered({ fresh, children }: { fresh: boolean; children: ReactNode }) {
  const place = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (fresh && focusIsLost()) place.current?.focus();
  }, [fresh]);
  return (
    <div ref={place} tabIndex={-1} data-fresh={fresh || undefined} className="outline-none">
      {children}
    </div>
  );
}

function Recorded({ line, now, fresh }: { line: RecordedLine; now: Date; fresh: boolean }) {
  const [before, unit, after] = recordedParts(line, now);
  return (
    <Answered fresh={fresh}>
      <Line icon={CheckIcon} tone="text-success-foreground">
        {before}
        {unit ? (
          <Link
            href={recordPath(line.listingId)}
            className="tabular-nums underline underline-offset-4"
          >
            {unit}
          </Link>
        ) : null}
        {after}
      </Line>
    </Answered>
  );
}

/** Units that nobody keeps: whoever sees one beside the conversation is told what stands in the way. */
function Unkept({ units, onTaken }: { units: UnkeptUnit[]; onTaken: () => void }) {
  if (units.length === 0) return null;
  const left = units.length - SHOWN;
  return (
    <>
      {units.slice(0, SHOWN).map((unit) => (
        <div key={unit.listingId} className="flex flex-wrap items-center gap-2">
          <Line icon={CircleAlertIcon}>
            {COPY.unkept(unit.unitCode)}
            {unit.way === "ask-lead" ? ` ${COPY.askLead}` : null}
          </Line>
          {unit.way === "claim" ? <Claim unit={unit} onTaken={onTaken} /> : null}
          {unit.way === "change" ? (
            <Press
              opens
              onPress={() =>
                openChangeKeeper({ listingId: unit.listingId, unitNumber: unit.unitCode })
              }
            >
              {COPY.change}
            </Press>
          ) : null}
        </div>
      ))}
      {left > 0 ? <p className="px-3 text-xs">{COPY.moreUnkept(left)}</p> : null}
    </>
  );
}

/** Once it is theirs the conversation is read again, and then what the owner wrote of it. */
function Claim({ unit, onTaken }: { unit: UnkeptUnit; onTaken: () => void }) {
  const busy = useRef(false);
  const tell = useTell();
  const claim = async () => {
    if (busy.current) return;
    busy.current = true;
    const end = await claimOverHttp(unit.listingId);
    busy.current = false;
    tell({ message: claimWords(end, unit.unitCode) });
    onTaken();
  };
  return <Press onPress={() => void claim()}>{COPY.claim}</Press>;
}

/** The result of a call, filled in with one offer. It stays as it was opened, whatever comes meanwhile. */
export function ReplyPanel({ reply }: { reply: Reply }) {
  const { editing } = reply.state;
  return (
    <>
      {editing ? <Edit key={editing.n} reply={reply} editing={editing} /> : null}
      <KeeperBox />
    </>
  );
}

/** Opened under the owner's last words, and standing here: those move on as the owner writes, and the unit may find a keeper. */
function KeeperBox() {
  const tell = useTell();
  useEffect(() => closeChangeKeeper, []);
  return <ChangeKeeperDialog tell={tell} />;
}

interface EditProps {
  reply: Reply;
  editing: NonNullable<Reply["state"]["editing"]>;
}

/** Beside a list the unit's own record takes the call, and nothing else does (decision 0024); on a phone a sheet does. */
function Edit(props: EditProps) {
  const phone = usePhoneLayout();
  const [sheet] = useState(() => phone === true);
  const [opener] = useState(() => document.activeElement);
  if (sheet) return <Panel {...props} />;
  if (!props.editing.open) return null;
  return <InRecord {...props} opener={opener} />;
}

/** What opened it, or what stands in its place once that is gone. */
const backTo = (opener: Element | null): HTMLElement | null =>
  opener instanceof HTMLElement && opener.isConnected
    ? opener
    : (inBlocks("[data-fresh]") ?? inBlocks("button"));

const statusIn = (view: Reply["view"], { listingId }: { listingId: string }) =>
  view.keptUnits.find((unit) => unit.listingId === listingId)?.status;

function InRecord({
  reply: { feed, view },
  editing: { offer },
  opener,
}: EditProps & { opener: Element | null }) {
  const beside = useListingRecord();
  const open = useEffectEvent(() => {
    return beside?.callFrom(offer.listingId, {
      offered: { outcome: offer.outcome, price: offer.to },
      standing: {
        version: offer.version,
        listPrice: offer.from ?? undefined,
        standardStatus: statusIn(view, offer) ?? "Active",
      },
      unit: { unitCode: offer.unitCode, transaction: offer.transaction },
      door: feed.door,
      onTyped: feed.typed,
      onLeft: (dropped) => {
        feed.closePanel(dropped);
        requestAnimationFrame(() => {
          if (focusIsLost()) backTo(opener)?.focus();
        });
      },
    });
  });
  useEffect(() => open(), []);
  return null;
}

function Panel({ reply: { feed, view }, editing: { offer, open } }: EditProps) {
  const [opener] = useState(() => document.activeElement);
  // As it was when the panel opened: its results do not change under the person.
  const [status] = useState(() => statusIn(view, offer));
  return (
    <CallResultPanel
      listing={{
        id: offer.listingId,
        version: offer.version,
        listPrice: offer.from ?? undefined,
        standardStatus: status,
        transaction: offer.transaction,
      }}
      unitName={offer.unitCode}
      words={wordsFor(offer.transaction)}
      open={open}
      onClose={() => feed.closePanel()}
      onTyped={feed.typed}
      onDone={() => {}}
      door={feed.door}
      offered={{ outcome: offer.outcome, price: offer.to }}
      returnFocus={() => backTo(opener)}
    />
  );
}
