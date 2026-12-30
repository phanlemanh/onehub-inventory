"use client";

// The block of one owner on the network, right under their number wherever it stands (row ZL-4): how they stand with the
// brokerage's account and the one thing to do next. Right after a lookup it is a card with the picture and the name, to
// compare with the owner; later it is one line, since neither is kept.
import { UserPlusIcon } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { Working } from "@/components/candidate/pane-state";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import { readPhone } from "@/modules/contacts";
import { usePermitted } from "@/modules/identity/ui";

import { BUYER_COPY } from "../../buyer-copy";
import { fullFor, standing } from "../../relation";
import { findingNumber, noFindSentence } from "../inbox/copy";
import { FULL, fromSentence, PERSON_COPY as C, relationSentence, strangerSentence } from "./copy";
import { GreetingBox } from "./greeting-box";
import { Locked } from "./locked";
import { usePeople, viewOf, type Card } from "./use-people";

/**
 * The sentence of how things stand and its button, alone or beside who was just found. `more` is what comes next about the
 * same person: inside the card when there is one.
 */
function Shown({
  card,
  action,
  more,
  children,
}: {
  card?: Card | undefined;
  action?: ReactNode;
  more?: ReactNode;
  children: ReactNode;
}) {
  // The block around it is read out when it changes; what is typed here is not. A lock or a problem says so by itself.
  const next = more ? (
    <div aria-live="off" className="flex basis-full flex-col gap-2">
      {more}
    </div>
  ) : null;
  if (!card?.name && !card?.avatarUrl)
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="min-w-40 flex-1 text-muted-foreground">{children}</span>
          {action}
        </div>
        {next}
      </>
    );
  const letter = card.name?.trim().split(/\s+/).at(-1)?.charAt(0);
  return (
    <Item variant="muted" size="sm" data-slot="zalo-person">
      <ItemMedia>
        <Avatar size="lg">
          {/* The name stands beside it. */}
          <AvatarImage src={card.avatarUrl} alt="" />
          <AvatarFallback>{letter}</AvatarFallback>
        </Avatar>
      </ItemMedia>
      <div className="flex min-w-32 flex-1">
        <ItemContent>
          <ItemTitle>{card.name}</ItemTitle>
          <p className="text-muted-foreground">{children}</p>
        </ItemContent>
      </div>
      {action ? <ItemActions>{action}</ItemActions> : null}
      {next}
    </Item>
  );
}

export function LookButton({ onClick }: { onClick: () => void }) {
  return (
    <TouchTarget phoneOnly>
      <Button variant="outline" size="sm" data-action="findOwnerOnZalo" onClick={onClick}>
        {C.look}
      </Button>
    </TouchTarget>
  );
}

/** An owner of the unit in view whom the viewer may look up: of a unit they keep, or of any (a team lead, row ZL-3). */
export const isTheirs = (kept: boolean | undefined, everyOwner: boolean) =>
  kept === true || (kept === false && everyOwner);

export function ZaloPerson({
  contactId,
  name,
  photo = true,
  hasPhone = true,
  kept,
  later = false,
  live = false,
  onInvite,
  foot,
}: {
  contactId: string;
  /** The owner's name in the contacts. */
  name: string;
  /** False where the place shows its own face of the owner. */
  photo?: boolean;
  hasPhone?: boolean;
  /** This is an owner of the unit in view: whether the viewer keeps it. Absent where no unit is in view. */
  kept?: boolean;
  /** Not the first person of the record: what is so for all of them is said at the first. */
  later?: boolean;
  /** The place asks by itself, all the time, how the connection and the owner stand: the inbox. */
  live?: boolean;
  /** The greeting is written in another place, which this opens for the conversation it names. */
  onInvite?: (conversationId: string) => void;
  /** Last in the block, also when there is nothing else to say (row ZL-5). */
  foot?: ReactNode;
}) {
  const here = usePeople();
  const permitted = usePermitted();
  const everyOwner = permitted("findOwnerOnZalo", false);
  const theirs = isTheirs(kept, everyOwner);
  const block = useRef<HTMLDivElement>(null);
  const invite = useRef<HTMLButtonElement>(null);
  const [people, state] = here ?? [];
  const view = state?.relations?.[contactId];
  const spot = state?.spots[contactId];
  const writing = state?.boxes[contactId];
  const box = onInvite ? undefined : writing;
  const now = view && standing(view);
  const known = Boolean(state?.offer && state.relations);
  const unread = known && theirs && !view && !box;
  const going = now?.says === "going" && !box && !live;
  const looking = Boolean(spot?.looking);

  useEffect(() => people?.watch(contactId), [people, contactId]);
  useEffect(() => {
    // Written here since the page was read: our own server says what is known of them. The network is not asked.
    if (unread) void people?.read(contactId);
  }, [people, contactId, unread]);
  useEffect(() => {
    // An invitation on its way, a colleague's or one's own before the page was opened again: it ends within minutes.
    if (!going || !people) return;
    // A read that fails is only tried again; one that is answered after this is over starts nothing.
    let over = false;
    let timer: ReturnType<typeof setTimeout>;
    const again = () => {
      if (!over && !people.out)
        timer = setTimeout(() => void people.read(contactId).then(again), GOING_MS);
    };
    again();
    return () => {
      over = true;
      clearTimeout(timer);
    };
  }, [people, contactId, going]);
  useEffect(() => {
    // The button that was pressed is gone: the keyboard goes on from what took its place.
    if (looking && document.activeElement === document.body) block.current?.focus();
  }, [looking]);

  const seen = useRef(spot);
  useEffect(() => {
    // What a press brought may start below the foot of the record: it is brought into view, and nothing is on opening it.
    if (seen.current === spot) return;
    seen.current = spot;
    if (spot) block.current?.scrollIntoView?.({ block: "nearest" });
  }, [spot]);

  if (!people || !state?.offer || !state.relations) return null;
  const { offer } = state;
  const expired = offer.state === "expired";
  // In a record nobody knows that the connection is lost until a press comes to nothing.
  const off = expired || (live && offer.state === "lost");
  const focus = (what: { current: HTMLElement | null }) =>
    requestAnimationFrame(() => (what.current ?? block.current)?.focus());

  let body: ReactNode = null;
  let under: ReactNode = null;
  const spoken = box?.view ?? view;
  if (looking)
    body = (
      <Shown>
        <Working>{findingNumber(spot?.tail)}</Working>
      </Shown>
    );
  else if (!spoken) {
    // Nothing is known of them, not even that they are still this person's: why the press came to nothing is.
    if (spot?.said) body = <Shown>{spot.said}</Shown>;
    else if (!theirs && !live)
      body = everyOwner ? null : <Locked>{strangerSentence(offer)}</Locked>;
  } else {
    const { says, offers } = standing(spoken);
    const [noLook, noInvite] = [
      fullFor(offer, spoken, "lookRoom"),
      fullFor(offer, spoken, "inviteRoom"),
    ];
    const found = photo ? spot?.card : undefined;
    const same = found?.attached
      ? spoken.known === "attached"
      : spoken.known === "person" && found?.conversationId === spoken.conversationId;
    // Somebody else of the same owner was invited: the card stays, and the sentence says that it is not about them.
    const elsewhere = Boolean(found?.conversationId) && !same && says === "asked";
    const card = same || elsewhere ? found : undefined;
    const sentence =
      says &&
      relationSentence(says, spoken, new Date(), {
        elsewhere,
        mayMerge: permitted("mergeContacts"),
      });
    const canLook = hasPhone && !noLook && !off;
    // In the list a greeting begun is written elsewhere: the button goes back to it, to the person it was begun for.
    const begun = onInvite && writing;
    const button =
      box || writing?.sending ? null : offers === "invite" && !noInvite && !off ? (
        <TouchTarget phoneOnly>
          <Button
            ref={invite}
            variant="outline"
            size="sm"
            data-action="sendFriendInvitation"
            onClick={() => {
              if (!begun) people.open(contactId);
              onInvite?.((begun || spoken).conversationId!);
            }}
          >
            <UserPlusIcon aria-hidden />
            {C.invite}
          </Button>
        </TouchTarget>
      ) : offers === "look" && canLook ? (
        <LookButton onClick={() => void people.look(contactId)} />
      ) : null;
    let next: ReactNode = null;
    if (box) {
      const locked = off
        ? live
          ? C.noInvite(offer)
          : C.expired(offer.admins)
        : noInvite
          ? FULL.inviteRoom[noInvite]
          : undefined;
      next = (
        <GreetingBox
          key={box.conversationId}
          conversationId={box.conversationId}
          opened={box.opened}
          sending={Boolean(box.sending)}
          from={fromSentence(spoken)}
          problem={box.problem}
          locked={locked}
          main={live}
          onSend={(greeting) =>
            void people.invite(contactId, name, greeting).then((over) => {
              if (over && document.activeElement === document.body) focus(block);
            })
          }
          onCancel={() => {
            people.close(contactId);
            focus(invite);
          }}
        />
      );
    } else {
      const lines = live
        ? [
            offers === "invite" &&
              !writing?.sending &&
              (off ? C.noInvite(offer) : noInvite && FULL.inviteRoom[noInvite]),
            offers === "look" &&
              !later &&
              (noFindSentence(offer, offer.lookRoom) ?? (noLook && FULL.lookRoom[noLook])),
          ]
        : expired
          ? [!later && C.expired(offer.admins)]
          : [
              offers === "invite" && noInvite && FULL.inviteRoom[noInvite],
              hasPhone && noLook && !later && FULL.lookRoom[noLook],
            ];
      const said = lines.filter((line) => typeof line === "string");
      if (said.length > 0) next = said.map((line) => <Locked key={line}>{line}</Locked>);
    }
    const told = !box && spot?.said !== sentence ? spot?.said : undefined;
    // One button to look again: the sentence below may have it already.
    const again = spot?.failed && canLook && offers !== "look" && (
      <LookButton onClick={() => void people.look(contactId)} />
    );
    body = (told || sentence) && (
      <>
        {told ? <Shown action={again}>{told}</Shown> : null}
        {sentence ? (
          <Shown card={card} action={button} more={next}>
            {sentence}
            {/* Whoever wrote already is answered as they are. */}
            {says === "asked" && spoken.buyer && !spoken.talked && !elsewhere ? (
              <span className="block">{BUYER_COPY["invited-next"]}</span>
            ) : null}
          </Shown>
        ) : null}
      </>
    );
    if (!sentence) under = next;
  }
  // What was known is being asked again, and mostly comes back: the lines below do not move under a finger meanwhile.
  const held = state.held[contactId];
  if (!body && !under && held) {
    const { says, offers } = standing(held);
    if (says) under = <div aria-hidden className={offers ? "h-11 md:h-7" : "h-5"} />;
  }
  return (
    <div
      ref={block}
      tabIndex={-1}
      data-slot="zalo-result"
      // Out of the layout while there is nothing to say: the place that draws it gives it no room either.
      className={body || under || foot ? "flex flex-col gap-2 outline-none" : "hidden"}
    >
      <div aria-live="polite" className="flex flex-col gap-2 empty:hidden">
        {body}
      </div>
      {under}
      {foot}
    </div>
  );
}
const GOING_MS = 3_000;

/** Under the number being typed for a new owner of a unit the viewer keeps: only the one who presses reads it. */
export function TypedNumber({
  listingId,
  phone,
  onIncomplete,
}: {
  listingId: string;
  phone: string;
  onIncomplete: () => void;
}) {
  const here = usePeople();
  const mayMerge = usePermitted()("mergeContacts");
  const people = here?.[0];
  const read = readPhone(phone);
  const digits = read.ok ? read.digits : "";
  // The result is about the number that was in the field: it goes with that number, not with a block that is drawn again.
  useEffect(() => people?.typing(listingId, digits), [people, listingId, digits]);
  if (!here) return null;
  const [, { offer, relations, typed: all }] = here;
  if (!people || !offer || !relations) return null;
  const typed = all[listingId]?.digits === digits ? all[listingId] : undefined;
  const { found, said, missed, unnamed } = typed?.end ?? {};
  const now = found && standing(viewOf(found));
  const canLook = !typed?.looking && (!found || unnamed) && !missed;
  const locked =
    offer.state === "expired" ? C.expired(offer.admins) : offer.lookRoom ? undefined : C.lookFull;
  const next =
    now?.offers !== "invite" || offer.state === "expired" ? null : offer.inviteRoom ? (
      <p className="text-xs text-muted-foreground">{C.saveFirst}</p>
    ) : (
      <Locked>{C.inviteFull}</Locked>
    );
  return (
    <div data-slot="zalo-typed" className="flex flex-col gap-2 empty:hidden">
      <div aria-live="polite" className="flex flex-col gap-2 empty:hidden">
        {typed?.looking ? (
          <Shown>
            <Working>{C.looking}</Working>
          </Shown>
        ) : null}
        {found && now?.says ? (
          <Shown card={found} more={next}>
            {relationSentence(now.says, viewOf(found), new Date(), { mayMerge })}
          </Shown>
        ) : null}
        {said ? <Shown>{said}</Shown> : null}
      </div>
      {!canLook ? null : locked ? (
        <Locked>{locked}</Locked>
      ) : (
        <div className="flex">
          <LookButton
            onClick={() => (read.ok ? void people.lookNumber(listingId, digits) : onIncomplete())}
          />
        </div>
      )}
    </div>
  );
}
