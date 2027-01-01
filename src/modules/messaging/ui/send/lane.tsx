"use client";

// The lane of the brokerage's own account in the send drawer (row ZL-8): whom it goes to, how they stand with that account, the message as
// they will get it, and one press for one message to one buyer (SP-3). What became of a press is kept by the page, not by the drawer:
// closing the drawer stops nothing, and an answer nobody got is still said when it opens again.
import { XIcon } from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";

import { useOwnPress } from "@/components/candidate/own-press";
import { rememberFocus, restoreFocus } from "@/components/candidate/focus-after-remove";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Working } from "@/components/candidate/pane-state";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import type { ContactsDoor } from "@/modules/contacts/ui";
import { MAX_MESSAGE_CHARS, MAX_UNITS_IN_MESSAGE, unitsMessage } from "@/modules/sharing";
import { HeldBackNote, useSendDraft, type SendDraft, type SendLane } from "@/modules/sharing/ui";

import type { NotSentReason } from "../../conversation";
import { fullFor, type RelationView, type ZaloOffer } from "../../relation";
import { UNIT_MOVED } from "../../sent";
import { blockSentence, notSentSentence } from "../inbox/copy";
import { inboxHref } from "../inbox/places";
import type { Ask } from "../inbox/press";
import { LookButton, ZaloPerson } from "../person/person";
import { relationSentence } from "../person/copy";
import { usePeople } from "../person/use-people";
import { BuyerPicker, type ChosenBuyer } from "./buyer-picker";
import { isKnownPress } from "../inbox/kept-press";
import type { UnitPresses, UnitsFor } from "./presses";
import { sendUnits, type MovedUnit } from "./send";
import { SEND_UNITS_COPY as C } from "./send-copy";
import { mayHaveGone, reached, same, saidOver, wentOver, type Told } from "./told";
import type { FindBuyers } from "./use-buyers";

type Lane = {
  ask: Ask;
  presses: UnitPresses;
  find: FindBuyers;
  contacts: Pick<ContactsDoor, "add">;
  everybody: boolean;
  chosen: ChosenBuyer | null;
  choose: (buyer: ChosenBuyer | null) => void;
  going: boolean;
  setGoing: (going: boolean) => void;
  /** This page among those of the session: an opening of the drawer is one of its own. */
  page: string;
  /** The opening the lane was last seen in. */
  openingRef: RefObject<string | null>;
  /** What the lane shows now, for an answer that comes after the press. Null: the drawer is closed, or stands on its other lane. */
  nowRef: RefObject<Shown | null>;
  /** The buyer chosen by now, whichever lane the drawer stands on. */
  buyerRef: RefObject<string | undefined>;
};
type Shown = {
  contactId: string | undefined;
  listingIds: readonly string[];
  words: string;
  edited: boolean;
};

const idsOf = ({ units }: SendDraft) => units.map(({ id }) => id);
/** Somebody the account can write to now; the server decides again at the press. */
const canWrite = (
  view: RelationView | undefined,
): view is RelationView & { conversationId: string } =>
  view?.known === "person" &&
  view.conversationId !== undefined &&
  (view.relation === "friend" || view.talked);

/** A message composed again: to whom, the units of it that may still go, and why others are not on this page. */
export type Again = {
  buyer: ChosenBuyer;
  conversationId: string;
  listingIds: readonly string[];
  gone: Told["gone"];
};

/** For a page with `ZaloPeople` around it. */
export function useUnitsLane(
  doors: Pick<Lane, "ask" | "presses" | "find" | "contacts" | "everybody">,
): SendLane & { again: (of: Again) => void } {
  const [chosen, choose] = useState<ChosenBuyer | null>(null);
  const [going, setGoing] = useState(false);
  const [page] = useState(() => crypto.randomUUID());
  const { tell } = doors.presses.ends;
  const nowRef = useRef<Shown | null>(null);
  const openingRef = useRef<string | null>(null);
  const buyerRef = useRef<string | undefined>(undefined);
  useLayoutEffect(() => void (buyerRef.current = chosen?.contactId));
  const offer = usePeople()?.[1].offer ?? null;
  const again = useCallback(
    ({ buyer, conversationId, listingIds, gone }: Again) => {
      choose(buyer);
      if (gone.length === 0) return;
      tell({
        ...{ contactId: buyer.contactId, conversationId, listingIds, words: null, changed: [] },
        units: listingIds.length + gone.length,
        end: { is: "moved", units: [] },
        opening: null,
        gone,
      });
    },
    [tell],
  );
  const lane: Lane = {
    ...doors,
    ...{ chosen, choose, going, setGoing, page, openingRef, nowRef, buyerRef },
  };
  return {
    label: C.lane,
    body: <Body lane={lane} />,
    foot: <SendFoot lane={lane} />,
    opensFirst: offer?.state === "connected",
    again,
  };
}

/** The message to this buyer that nobody knows the end of, when it is about the units in the drawer. */
function useUnsure({ presses, chosen }: Lane, draft: SendDraft): UnitsFor | undefined {
  useSyncExternalStore(presses.subscribe, presses.version, presses.version);
  const unsure = chosen ? presses.unsure(chosen.contactId) : undefined;
  return unsure && same(unsure.listingIds, idsOf(draft)) ? unsure : undefined;
}

const openingOf = ({ page }: Lane, { opening }: SendDraft) => `${page} ${opening}`;

/** What stands in place of the lane while the account is not connected. */
const offline = (offer: ZaloOffer) =>
  offer.state === "connected"
    ? null
    : blockSentence(
        offer.state,
        { state: offer.state, ...(offer.admins && { admins: offer.admins }) },
        new Date(),
      );

function Body({ lane }: { lane: Lane }) {
  const draft = useSendDraft();
  const here = usePeople();
  const { chosen } = lane;
  const [people, state] = here ?? [];
  const view = chosen ? state?.relations?.[chosen.contactId] : undefined;
  const unread = Boolean(chosen && people && state?.relations && !view);
  const contactId = chosen?.contactId;
  useEffect(() => {
    if (unread && contactId) void people?.read(contactId);
  }, [people, contactId, unread]);

  const unsure = useUnsure(lane, draft);
  const opened = useRef(false);
  const { keepFor } = lane.presses.ends;
  const opening = openingOf(lane, draft);
  useEffect(() => {
    // The drawer opens again on a message nobody knows the end of: with its words, so that the same press stays the same message.
    if (!opened.current && unsure && !draft.edited) draft.setWords(unsure.words);
    opened.current = true;
    keepFor(opening, idsOf(draft));
  });

  if (!state?.offer) return null;
  const off = offline(state.offer);
  if (off) return <p className="text-sm text-muted-foreground">{off}</p>;
  const { units, words } = draft;
  const choose = (buyer: ChosenBuyer | null) => {
    if (buyer?.contactId !== chosen?.contactId) {
      const waiting = buyer ? lane.presses.unsure(buyer.contactId) : undefined;
      if (waiting && same(waiting.listingIds, idsOf(draft))) draft.setWords(waiting.words);
      // What was written to one buyer never goes on to another by itself. Written before anybody was chosen, it was to nobody yet.
      else if (chosen) draft.resetWords();
    }
    lane.choose(buyer);
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <BuyerPicker
          chosen={chosen}
          everybody={lane.everybody}
          find={lane.find}
          contacts={lane.contacts}
          onChoose={choose}
        />
        {chosen ? <Relation buyer={chosen} view={view} offer={state.offer} /> : null}
      </div>
      {draft.wordsField}
      <section aria-label={C.gets} className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">{C.gets}</h3>
        <p className="text-xs text-muted-foreground">{C.getsHint}</p>
        <ul className="flex flex-wrap gap-2">
          {units.map(({ id, code }) => (
            <li key={id} className="flex items-center gap-1 rounded-full border pl-3 text-xs">
              {code}
              <TouchTarget phoneOnly>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label={C.dropUnit(code)}
                  onClick={(event) => {
                    // This button goes with its unit: the keyboard goes on to the next one, as in every list.
                    const from = rememberFocus(event.currentTarget);
                    draft.drop(id);
                    if (from) void restoreFocus(from);
                  }}
                >
                  <XIcon aria-hidden />
                </Button>
              </TouchTarget>
            </li>
          ))}
        </ul>
        <p
          data-slot="units-message"
          className="bg-muted p-3 text-sm break-words whitespace-pre-wrap"
        >
          {unitsMessage(
            words,
            units.map(({ copyText }) => copyText),
          )}
        </p>
        {units.map(({ id, code, heldBack }) => (
          <HeldBackNote key={id} heldBack={heldBack} code={units.length > 1 ? code : undefined} />
        ))}
      </section>
    </div>
  );
}

/** The keyboard has lost its place: it is on the page, or on a drawer as a whole, around where it should go on. */
const isAround = (what: HTMLElement | null) =>
  what !== null && document.activeElement?.contains(what) === true;

/** How the buyer stands with the account: one line when they can be written to, the block of the relation as it is otherwise. */
function Relation({
  buyer: { contactId, name },
  view,
  offer,
}: {
  buyer: ChosenBuyer;
  view: RelationView | undefined;
  offer: ZaloOffer;
}) {
  const [people, state] = usePeople() ?? [];
  const line = useRef<HTMLParagraphElement>(null);
  /** Whose block stood here, with its buttons, before they could be written to. */
  const block = useRef<string | null>(null);
  useEffect(() => {
    // Being read, or read again: what stood here before still counts.
    if (!view) return;
    const writes = canWrite(view);
    // The block went with the button that was pressed in it: the keyboard goes on from what it came to. A drawer that opens on
    // somebody who can be written to had no block, and its name is read first.
    if (writes && block.current === contactId && isAround(line.current))
      line.current?.focus({ preventScroll: true });
    block.current = writes ? null : contactId;
  }, [view, contactId]);
  if (canWrite(view))
    return (
      <Item variant="muted" size="sm" data-slot="buyer-relation">
        <ItemMedia>
          <Avatar>
            <AvatarFallback>{name.trim().split(/\s+/).at(-1)?.charAt(0)}</AvatarFallback>
          </Avatar>
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{name}</ItemTitle>
          <p ref={line} tabIndex={-1} className="text-sm text-success-foreground outline-none">
            {view.relation === "friend" ? relationSentence("friend", view, new Date()) : C.wrote}
          </p>
        </ItemContent>
      </Item>
    );
  const spot = state?.spots[contactId];
  const never = view?.known === "never" && !spot?.looking;
  return (
    <>
      {never ? (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="min-w-40 flex-1 text-muted-foreground">{C.notLooked(name)}</span>
          {fullFor(offer, view, "lookRoom") === null && !spot?.failed ? (
            <LookButton onClick={() => void people?.look(contactId)} />
          ) : null}
        </div>
      ) : null}
      <ZaloPerson key={contactId} contactId={contactId} name={name} />
    </>
  );
}

function SendFoot({ lane }: { lane: Lane }) {
  const draft = useSendDraft();
  const [people, state] = usePeople() ?? [];
  const pressed = useRef(false);
  const says = useRef<HTMLDivElement>(null);
  const above = useRef<HTMLDivElement>(null);
  const unsure = useUnsure(lane, draft);
  const { chosen, going, presses } = lane;
  const ids = idsOf(draft);
  const opening = openingOf(lane, draft);
  const { ends } = presses;
  const all = useSyncExternalStore(ends.subscribe, ends.read, ends.read);
  const about = ((chosen && all.get(chosen.contactId)) ?? []).filter(
    (one) =>
      // Its end may have been seen since, on another screen.
      !(one.press && isKnownPress(one.press)) && saidOver(one, opening, ids),
  );
  const told = about.at(-1);
  // A message that reached the customer stands in place of the button in the opening it was told in. Later, or where the drawer was opened
  // again while it was on its way, it stands above the button: they are told, and the next press is a new message.
  const holds =
    told !== undefined &&
    (!reached(told) || told.opening === opening) &&
    same(told.listingIds, ids) &&
    (told.words === null ? !draft.edited : told.words === draft.words);
  const end = holds ? told.end.is : null;
  /** «Gửi» was pressed since the drawer opened, and what it came to is not read yet. */
  const awaited = useRef(false);
  useEffect(() => {
    if (!end || !awaited.current) return;
    awaited.current = false;
    // The button that was pressed is gone: the keyboard goes on from what it came to, which may stand above another button.
    const said = says.current ?? above.current;
    if (isAround(said)) said?.focus();
  }, [end]);
  const { nowRef, openingRef } = lane;
  const { tell } = ends;
  useLayoutEffect(() => {
    // Back on this lane: a refusal nobody has read is told of what stands here now, whatever was written or taken out on the other
    // lane.
    if (told?.unseen)
      tell({
        ...told,
        opening,
        listingIds: ids,
        words: draft.edited ? draft.words : null,
        unseen: false,
      });
  });
  const { stood } = ends;
  const onRead = (one: Told) => stood(one, opening);
  const contactId = chosen?.contactId;
  useLayoutEffect(() => {
    openingRef.current = opening;
    nowRef.current = {
      contactId,
      listingIds: idsOf(draft),
      words: draft.words,
      edited: draft.edited,
    };
    return () => void (nowRef.current = null);
  }, [nowRef, openingRef, opening, contactId, draft]);
  if (!state?.offer) return null;

  const view = chosen ? state.relations?.[chosen.contactId] : undefined;
  const { units, words } = draft;
  const text = unitsMessage(
    words,
    units.map(({ copyText }) => copyText),
  );

  /** The same press again is still the message nobody knows the end of. */
  const unsureHere = unsure?.words === words;
  const send = async (buyer: ChosenBuyer, conversationId: string) => {
    // Two presses in one breath are one.
    if (pressed.current) return;
    // The page slept past the half hour: the promise that it counts once is taken back before anything is sent.
    if (unsureHere && !presses.unsure(buyer.contactId)) return presses.drawAgain();
    pressed.current = true;
    awaited.current = true;
    lane.setGoing(true);
    const codeOf = (id: string) => units.find((unit) => unit.id === id)?.code ?? "";
    const what = { contactId: buyer.contactId, listingIds: ids, words };
    try {
      const came = await sendUnits(lane.ask, presses, { ...what, conversationId, text });
      const moved = came.is === "moved" ? unlikeShown(came.units, units) : [];
      for (const unit of moved)
        if (unit.gone) draft.drop(unit.listingId);
        else draft.replaceText(unit.listingId, unit.copyText, unit.heldBack);
      const gone = moved.flatMap(({ listingId, gone: why }) =>
        why ? [{ code: codeOf(listingId), gone: why }] : [],
      );
      const left = new Set(moved.filter((unit) => unit.gone).map(({ listingId }) => listingId));
      const changed =
        came.is === "not-sent" && UNIT_MOVED.some((why) => why === came.why)
          ? await movedOf(lane.ask, came.entryId)
          : moved.filter((unit) => !unit.gone).map(({ listingId }) => listingId);
      // The words of this message, to this buyer: what was typed since, or to somebody else, is not theirs to take.
      const shown = nowRef.current;
      const untouched = shown
        ? shown.contactId === buyer.contactId && shown.words === words
        : lane.buyerRef.current === buyer.contactId;
      if (came.is === "sent" && untouched) draft.resetWords(words);
      // Refused whatever it says: told of what the drawer shows by now, or it would be read of a message that can go.
      const here = shown?.contactId === buyer.contactId ? shown : null;
      const about =
        came.is === "refused"
          ? {
              listingIds: here?.listingIds ?? ids,
              words: here?.edited ? here.words : null,
              unseen: here === null,
            }
          : {
              listingIds: ids.filter((id) => !left.has(id)),
              words: (came.is === "sent" && untouched) || !draft.edited ? null : words,
            };
      tell({
        contactId: buyer.contactId,
        ...about,
        opening: openingRef.current ?? opening,
        ...(came.is === "unsure" && { press: presses.idOf(what) }),
        units: ids.length,
        conversationId,
        end: came,
        changed: changed.map(codeOf).filter(Boolean),
        gone,
      });
      // How they stand may be why nothing went.
      if (came.is === "refused" || came.is === "customer-moved") void people?.read(buyer.contactId);
    } finally {
      pressed.current = false;
      lane.setGoing(false);
    }
  };

  const toCopy = (
    <TouchTarget phoneOnly>
      <Button type="button" variant="outline" size="sm" onClick={draft.toCopy}>
        {C.toCopy}
      </Button>
    </TouchTarget>
  );
  if (offline(state.offer)) return toCopy;
  if (going)
    return (
      <Says ref={says}>
        <Working>{C.sending}</Working>
      </Says>
    );
  if (chosen && told && holds && told.end.is !== "moved" && told.end.is !== "unsure")
    return (
      <Says ref={says} next={told.end.is === "refused" ? toCopy : undefined}>
        <EndSentence told={told} name={chosen.name} onRead={onRead} />
      </Says>
    );
  if (!chosen) return <Says>{C.chooseFirst}</Says>;
  const last = (
    <LastMessage
      ref={above}
      told={told}
      went={wentOver(about)}
      unknown={about.findLast(mayHaveGone)}
      name={chosen.name}
      changed={!holds}
      unsureHere={unsureHere}
      onRead={onRead}
    />
  );
  // It is still being read how they stand.
  if (!view) return last;
  const instead = (says: string, next?: ReactNode) => (
    <div className="flex flex-col gap-2">
      {last}
      <Says next={next}>{says}</Says>
    </div>
  );
  if (view.known === "never") return instead(C.lookFirst);
  if (!canWrite(view)) return instead(C.notYet, toCopy);
  if (units.length === 0) return last;
  if (units.length > MAX_UNITS_IN_MESSAGE)
    return instead(C.over(MAX_UNITS_IN_MESSAGE, units.length - MAX_UNITS_IN_MESSAGE));
  if (text.length > MAX_MESSAGE_CHARS) return instead(C.tooLong);
  return (
    <div className="flex flex-col gap-2">
      {last}
      <p className="text-xs text-muted-foreground">{C.from}</p>
      <SendButton
        what={JSON.stringify([
          chosen.contactId,
          view.conversationId,
          ...units.flatMap(({ id, copyText }) => [id, copyText]),
          // A press that went down before the end of a message was there to read was for that message.
          ...about.map(({ nth }) => nth),
          // So was one that went down while it was still promised to be the same message.
          unsure !== undefined,
        ])}
        onSend={() => void send(chosen, view.conversationId)}
      >
        {C.send(units.length, chosen.name)}
      </SendButton>
    </div>
  );
}

/** Above the button, what the person must know of the message before. `changed`: the drawer shows another message by now. */
function LastMessage({
  ref,
  told,
  went,
  unknown,
  name,
  changed,
  unsureHere,
  onRead,
}: {
  ref: React.Ref<HTMLDivElement>;
  told: Told | undefined;
  /** What the customer has of these units, and the last message they may have got: what came after hides neither. */
  went: Told | undefined;
  unknown: Told | undefined;
  name: string;
  changed: boolean;
  /** The same press again is still the message nobody knows the end of. */
  unsureHere: boolean;
  onRead: (told: Told) => void;
}) {
  const moved = told?.end.is === "moved" ? told : undefined;
  useRead(moved, onRead);
  // A refusal was read where the button stood, and says nothing of the one that stands there now.
  const known = told && !reached(told) && told.end.is !== "refused" && !moved && changed;
  // The promise that a press counts once is of that message alone: what went before it is said beside it.
  const others = (unsureHere ? [went] : [known ? told : undefined, went, unknown]).filter(
    (one) => one !== undefined,
  );
  return (
    <div
      ref={ref}
      role="status"
      tabIndex={-1}
      className="flex flex-col gap-1 text-sm outline-none empty:hidden"
    >
      {moved && moved.gone.length > 0 ? <p>{C.dropped(moved.gone)}</p> : null}
      {moved && moved.changed.length > 0 ? <p>{C.changed(moved.changed)}</p> : null}
      {others.map((other) => (
        <p key={other.end.is} className="flex flex-wrap gap-x-2">
          <EndSentence told={other} name={name} onRead={onRead} />
        </p>
      ))}
      {unsureHere ? <p>{C.unsure}</p> : null}
    </div>
  );
}

/** `what`: to whom, the units with their texts, and what is told above it. Not the words: the person writes those, and has read them. */
function SendButton(props: { what: string; onSend: () => void; children: ReactNode }) {
  const own = useOwnPress(props.what);
  return (
    <span className="contents" data-sends-out {...own.guard}>
      <TouchTarget phoneOnly>
        <Button type="button" className="w-full" onClick={props.onSend}>
          {props.children}
        </Button>
      </TouchTarget>
    </span>
  );
}

/** The server tells every unit as it is now; those that read otherwise here. All of them when one changed and changed back. */
function unlikeShown(now: MovedUnit[], shown: SendDraft["units"]): MovedUnit[] {
  const unlike = now.filter(
    ({ listingId, gone, copyText }) =>
      gone || shown.find(({ id }) => id === listingId)?.copyText !== copyText,
  );
  return unlike.length > 0 ? unlike : now;
}

/** Which units of a message that did not go had moved. Empty when our own server does not say. */
async function movedOf(ask: Ask, entryId: string): Promise<string[]> {
  const answer = await ask<{ cards?: { listingId: string; moved?: string }[] }>(`/sent/${entryId}`);
  if (!answer.ok) return [];
  return (answer.body.cards ?? []).flatMap(({ listingId, moved }) => (moved ? [listingId] : []));
}

/** Marked where the sentence is drawn: what the drawer had reason not to say yet was not read. */
function useRead(told: Told | undefined, onRead: (told: Told) => void) {
  useEffect(() => {
    // One that reached the customer is said whether it was read or not.
    if (told && !reached(told) && !told.unseen && !told.readIn) onRead(told);
  }, [told, onRead]);
}

function EndSentence(props: { told: Told; name: string; onRead: (told: Told) => void }) {
  const { told, name } = props;
  const { end } = told;
  useRead(told, props.onRead);
  const talk = (
    <TouchTarget phoneOnly>
      <Link
        className="underline underline-offset-4"
        href={inboxHref(told.contactId, told.conversationId, null)}
      >
        {C.openTalk}
      </Link>
    </TouchTarget>
  );
  switch (end.is) {
    case "sent":
      return (
        <>
          <span className="font-medium">{C.sent(told.units, name)}</span>
          <TouchTarget phoneOnly>
            <Link className="underline underline-offset-4" href="/sent">
              {C.seeSent}
            </Link>
          </TouchTarget>
        </>
      );
    case "not-sent":
      return (
        <>
          <span className="font-medium">
            {told.changed.length > 0
              ? C.notSentMoved(told.changed)
              : notSentSentence(end.why as NotSentReason | undefined)}
          </span>
          {talk}
        </>
      );
    // Read only where the next press is another message: what is said of the same press again is not for here.
    case "unsure":
    case "unclear":
      return (
        <>
          <span className="font-medium">{C.unclear}</span>
          {talk}
        </>
      );
    case "customer-moved":
      return C.customerMoved;
    case "refused":
    case "moved":
      return C.notYet;
  }
}

/** The one sentence where the button would be. */
function Says({
  ref,
  next,
  children,
}: {
  ref?: React.Ref<HTMLDivElement>;
  next?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <div
        ref={ref}
        role="status"
        tabIndex={-1}
        className="flex flex-wrap items-center gap-x-2 outline-none"
      >
        {children}
      </div>
      {next}
    </div>
  );
}
